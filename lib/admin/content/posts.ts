"use server";

import { revalidatePath, updateTag } from "next/cache";
import { and, eq, ne } from "drizzle-orm";
import { db, posts, toMySqlDateTime } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { CATEGORIES, stripTags, type Block } from "@/lib/blog";
import { htmlToBlocks, readingMinutes, sanitizePostHtml, wordCount } from "@/lib/blog/html";
import { previewPath } from "@/lib/blog/preview";
import { BLOG_TAG, istDay } from "@/lib/blog/source";
import { MEDIA_PATH } from "@/lib/supabase/env";
import { audit } from "./audit";
import { publicOrigin } from "./origin";

/** What the editor sends. Every field is checked again here. */
export type PostInput = {
  id: string | null;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  dek: string;
  coverUrl: string;
  coverAlt: string;
  bodyHtml: string;
  seoTitle: string;
  seoDescription: string;
  author: string;
  /** YYYY-MM-DD (IST) or "" */
  publishDate: string;
};

export type Intent = "save" | "publish" | "unpublish";

export type SaveResult =
  | { ok: true; id: string; slug: string; status: "draft" | "published"; publishedAt: string | null; updatedAt: string; previewUrl: string; message: string }
  | { ok: false; message: string; errors: Partial<Record<keyof PostInput, string>> };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const RESERVED = new Set(["preview", "new", "page", "category", "feed", "rss"]);

const clean = (s: unknown, max: number) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/** The public pages that show posts: the list, the article, the sitemap and the home page search (all tagged "blog"). */
function refresh(...slugs: string[]) {
  updateTag(BLOG_TAG);
  revalidatePath("/blog");
  for (const s of new Set(slugs)) if (s) revalidatePath(`/blog/${s}`);
}

/** Save, publish or unpublish a post (creating it if it has no id yet). */
export async function savePost(raw: PostInput, intent: Intent): Promise<SaveResult> {
  const staff = await requireStaff("blog");
  const errors: Partial<Record<keyof PostInput, string>> = {};

  const id = raw.id && UUID.test(raw.id) ? raw.id : null;
  const title = clean(raw.title, 200);
  const slug = clean(raw.slug, 120).toLowerCase();
  const category = clean(raw.category, 60);
  const dek = clean(raw.dek, 300);
  const coverUrl = clean(raw.coverUrl, 1000);
  const coverAlt = clean(raw.coverAlt, 300);
  const seoTitle = clean(raw.seoTitle, 120);
  const seoDescription = clean(raw.seoDescription, 320);
  const author = clean(raw.author, 80) || "ASET College";
  const publishDate = clean(raw.publishDate, 10);
  const bodyHtml = sanitizePostHtml(String(raw.bodyHtml ?? "").slice(0, 1_000_000));
  const blocks = htmlToBlocks(bodyHtml);
  const words = wordCount(blocks);
  // Without an excerpt, the opening of the first paragraph is used on cards and in search results.
  const firstPara = blocks.find((b) => b.t === "p") as { html: string } | undefined;
  const excerpt = clean(raw.excerpt, 400) || (firstPara ? clean(stripTags(firstPara.html), 220).replace(/\s+\S*$/, "…") : "");

  if (!title) errors.title = "Give the post a title.";
  if (!slug) errors.slug = "Give the post a web address.";
  else if (!SLUG.test(slug)) errors.slug = "Use lowercase letters, numbers and single hyphens only (for example: campus-placement-week).";
  else if (RESERVED.has(slug)) errors.slug = "This address is reserved. Choose another.";
  if (!(CATEGORIES as readonly string[]).includes(category)) errors.category = "Choose a category.";
  // Our media library (the site's /files/ address, http when testing locally), the site's own images, or https.
  const libraryUrl = coverUrl.startsWith(`${await publicOrigin()}${MEDIA_PATH}`) || coverUrl.startsWith(`/files/`);
  if (coverUrl && !libraryUrl && !/^(https:\/\/|\/assets\/)/.test(coverUrl)) errors.coverUrl = "Pick the cover from the media library.";
  if (publishDate && !/^\d{4}-\d{2}-\d{2}$/.test(publishDate)) errors.publishDate = "Enter a valid date.";

  const [before] = id
    ? await db
        .select()
        .from(posts)
        .where(eq(posts.id, id))
        .limit(1)
    : [null];

  if (id && !before) return { ok: false, message: "This post no longer exists (it may have been deleted).", errors: {} };
  // A new or changed cover needs a description (some migrated covers came without one; they can still be saved).
  if (coverUrl && !coverAlt && coverUrl !== before?.coverUrl) errors.coverAlt = "Describe the cover image for people who can't see it.";

  const status = intent === "publish" ? "published" : intent === "unpublish" ? "draft" : (before?.status ?? "draft");
  if (status === "published") {
    if (!words) errors.bodyHtml = "Write the article before publishing it.";
    if (!excerpt) errors.excerpt = "Add a short summary for the blog cards.";
  }
  if (slug && !errors.slug) {
    const [clash] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(and(eq(posts.slug, slug), id ? ne(posts.id, id) : undefined))
      .limit(1);
    if (clash) errors.slug = "Another post already uses this address. Change it slightly.";
  }
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  // Publish date: the chosen day (today means now; a future day means it appears from midnight that day, IST).
  const today = istDay(new Date().toISOString());
  let publishedAt: string | null = before?.publishedAt ?? null;
  if (publishDate) {
    if (!publishedAt || istDay(publishedAt) !== publishDate) publishedAt = publishDate === today ? toMySqlDateTime() : toMySqlDateTime(`${publishDate}T00:00:00+05:30`);
  } else if (status === "published" && !publishedAt) publishedAt = toMySqlDateTime();
  else if (!publishDate && status === "draft") publishedAt = null;

  // Reading time: an edited post keeps its stated time, scaled by how much the text grew or shrank (the migrated
  // articles' times came from the old site); a new post gets about 220 words a minute.
  const oldWords = before ? wordCount(Array.isArray(before.blocks) ? (before.blocks as unknown as Block[]) : htmlToBlocks(before.bodyHtml ?? "")) : 0;
  const minutes = before?.readingMinutes && oldWords ? Math.max(1, Math.round((before.readingMinutes * words) / oldWords)) : readingMinutes(words);

  const postId = id ?? crypto.randomUUID();
  const nowIso = toMySqlDateTime();

  if (id) {
    await db
      .update(posts)
      .set({
        slug,
        title,
        category,
        excerpt: excerpt || null,
        dek: dek || null,
        coverUrl: coverUrl || null,
        coverAlt: coverAlt || null,
        bodyHtml,
        blocks: null,
        seoTitle: seoTitle || null,
        seoDescription: seoDescription || null,
        authorName: author,
        status,
        publishedAt,
        readingMinutes: minutes,
        updatedBy: staff.id,
      })
      .where(eq(posts.id, id));
  } else {
    await db.insert(posts).values({
      id: postId,
      slug,
      title,
      category,
      excerpt: excerpt || null,
      dek: dek || null,
      coverUrl: coverUrl || null,
      coverAlt: coverAlt || null,
      bodyHtml,
      blocks: null,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      authorName: author,
      status,
      publishedAt,
      readingMinutes: minutes,
      createdBy: staff.id,
      updatedBy: staff.id,
    });
  }

  const [saved] = await db
    .select({
      id: posts.id,
      slug: posts.slug,
      status: posts.status,
      publishedAt: posts.publishedAt,
      updatedAt: posts.updatedAt,
    })
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  const action = !id ? "post.create" : intent === "publish" && before?.status !== "published" ? "post.publish" : intent === "unpublish" ? "post.unpublish" : "post.update";
  await audit(null, staff.id, action, "post", saved.id, { title, slug, status, ...(before && before.slug !== slug ? { from_slug: before.slug } : {}) });

  // Only published posts (and ones just taken down) change the public site.
  if (status === "published" || before?.status === "published") refresh(slug, before?.slug ?? "");

  const message =
    intent === "publish"
      ? saved.publishedAt && Date.parse(saved.publishedAt) > Date.now()
        ? `Scheduled: the post appears on the site on ${new Date(saved.publishedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}.`
        : "Published. It's now live on the blog."
      : intent === "unpublish"
        ? "Unpublished. The post is a draft again and no longer on the site."
        : status === "published"
          ? "Changes saved and live on the site."
          : "Draft saved. It isn't on the site until you publish it.";
  return {
    ok: true,
    id: saved.id,
    slug: saved.slug,
    status: saved.status,
    publishedAt: saved.publishedAt,
    updatedAt: saved.updatedAt,
    previewUrl: previewPath(saved.id),
    message,
  };
}

/** Deletes a post for good. */
export async function deletePost(id: string): Promise<{ ok: boolean; message: string }> {
  const staff = await requireStaff("blog");
  if (!UUID.test(id)) return { ok: false, message: "Unknown post." };

  const [post] = await db
    .select({ id: posts.id, slug: posts.slug, title: posts.title, status: posts.status })
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1);

  if (!post) return { ok: false, message: "This post no longer exists." };
  await db.delete(posts).where(eq(posts.id, id));

  await audit(null, staff.id, "post.delete", "post", id, { title: post.title, slug: post.slug, status: post.status });
  if (post.status === "published") refresh(post.slug);
  return { ok: true, message: `Deleted “${post.title}”.` };
}
