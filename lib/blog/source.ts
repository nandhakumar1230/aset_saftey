import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { and, desc, eq, lte } from "drizzle-orm";
import { db, posts, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import { posts as legacyPosts, splitLead, stripTags, type Block, type Post, type PostCard } from "./index";
import { htmlToBlocks, readingMinutes, wordCount } from "./html";
import legacyImageAlts from "./legacy-image-alts.json";

/*
 * Where the public blog reads its articles: published posts in MySQL (the 43 migrated articles plus everything
 * written in the admin). If MySQL isn't set up, the query fails or it has no published posts yet, the site falls back
 * to the bundled posts.json, so the blog never breaks.
 *
 * Results are cached with the "blog" tag (and refreshed hourly as a fallback); the admin's save, publish and
 * delete actions expire that tag, so changes show on the next visit.
 */

export const BLOG_TAG = "blog";

/** A blog card plus what the sitemap and site search need. */
export type ArticleCard = PostCard & { modified: string | null; headings: string[] };

/** One article, ready for the page. `legacy` articles keep the migration's opening rules (lead image, standfirst). */
export type Article = ArticleCard & {
  id: string | null;
  dek: string | null;
  published: string | null;
  words: number;
  coverAlt: string;
  blocks: Block[];
  legacy: boolean;
  author: string;
  seoTitle: string | null;
  seoDescription: string | null;
};

type Row = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  body_html: string | null;
  blocks: Block[] | null;
  cover_url: string | null;
  cover_alt: string | null;
  dek: string | null;
  author_name: string | null;
  published_at: string | null;
  updated_at: string;
  seo_title: string | null;
  seo_description: string | null;
  reading_minutes: number | null;
};

/** Images in our own blog folder have 640 and 1600 px versions; cards and the hero use those. */
const LOCAL_HERO = /^\/assets\/img\/(blog-[a-z0-9-]+)\.webp$/;
const legacyAlt = (src: string | undefined) => (src ? (legacyImageAlts as Record<string, string>)[src] ?? "" : "");

/** The calendar day (IST) of a timestamp, as YYYY-MM-DD. */
export const istDay = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const headingsOf = (blocks: Block[]) => blocks.filter((b) => b.t === "h2" || b.t === "h3").map((b) => stripTags((b as { html: string }).html));

export function rowToArticle(r: Row): Article {
  const legacy = Array.isArray(r.blocks);
  const blocks = legacy ? (r.blocks as Block[]) : htmlToBlocks(r.body_html ?? "");
  const words = wordCount(blocks);
  const local = r.cover_url ? LOCAL_HERO.exec(r.cover_url) : null;
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    date: istDay(r.published_at ?? r.updated_at),
    category: r.category ?? "",
    excerpt: r.excerpt ?? "",
    minutes: r.reading_minutes ?? readingMinutes(words),
    hero: local ? local[1] : null,
    cover: local ? null : r.cover_url,
    coverAlt: r.cover_alt?.trim() || legacyAlt(local?.[1]),
    modified: r.updated_at,
    headings: headingsOf(blocks),
    dek: r.dek,
    published: r.published_at,
    words,
    blocks,
    legacy,
    author: r.author_name || "ASET College",
    seoTitle: r.seo_title,
    seoDescription: r.seo_description,
  };
}

function legacyArticle(p: Post): Article {
  const lead = splitLead(p).image;
  return {
    id: null,
    slug: p.slug,
    title: p.title,
    date: p.date,
    category: p.category,
    excerpt: p.excerpt,
    minutes: p.minutes,
    hero: p.hero,
    cover: null,
    coverAlt: lead?.alt?.trim() || legacyAlt(p.hero ?? undefined),
    modified: p.modified,
    headings: headingsOf(p.blocks),
    dek: null,
    published: p.published,
    words: p.words,
    blocks: p.blocks,
    legacy: true,
    author: "ASET College",
    seoTitle: null,
    seoDescription: null,
  };
}

const toCard = ({ slug, title, date, category, excerpt, minutes, hero, cover, coverAlt, modified, headings }: Article): ArticleCard => ({
  slug,
  title,
  date,
  category,
  excerpt,
  minutes,
  hero,
  cover,
  coverAlt,
  modified,
  headings,
});

function toRow(r: typeof posts.$inferSelect): Row {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.category,
    body_html: r.bodyHtml,
    blocks: r.blocks as Block[] | null,
    cover_url: r.coverUrl,
    cover_alt: r.coverAlt,
    dek: r.dek,
    author_name: r.authorName,
    published_at: r.publishedAt,
    updated_at: r.updatedAt,
    seo_title: r.seoTitle,
    seo_description: r.seoDescription,
    reading_minutes: r.readingMinutes,
  };
}

// Errors are thrown inside the cached functions so a failed query is never cached; the callers fall back.
const cachedCards = unstable_cache(
  async (): Promise<ArticleCard[]> => {
    const nowIso = toMySqlDateTime();
    const rows = await db
      .select()
      .from(posts)
      .where(and(eq(posts.status, "published"), lte(posts.publishedAt, nowIso)))
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(2000);
    return rows.map((r) => toCard(rowToArticle(toRow(r))));
  },
  ["blog-cards-v1"],
  { tags: [BLOG_TAG], revalidate: 3600 },
);

const cachedArticle = unstable_cache(
  async (slug: string): Promise<Article | null> => {
    const nowIso = toMySqlDateTime();
    const [row] = await db
      .select()
      .from(posts)
      .where(and(eq(posts.status, "published"), lte(posts.publishedAt, nowIso), eq(posts.slug, slug)))
      .limit(1);
    return row ? rowToArticle(toRow(row)) : null;
  },
  ["blog-article-v1"],
  { tags: [BLOG_TAG], revalidate: 3600 },
);

/** Whether the database has the blog (configured, reachable and imported); otherwise posts.json is used. */
const fromDatabase = cache(async (): Promise<ArticleCard[] | null> => {
  if (!isDbConfigured()) return null;
  try {
    const cards = await cachedCards();
    return cards.length ? cards : null;
  } catch (e) {
    console.error("[blog] MySQL read failed, using posts.json:", e instanceof Error ? e.message : e);
    return null;
  }
});

/** Every published article as a card, newest first. */
/** The bundled articles (posts.json) as cards: no database read, for fully static pages. */
export const bundledCards = (): ArticleCard[] => legacyPosts.map((p) => toCard(legacyArticle(p)));

export const getCards = cache(async (): Promise<ArticleCard[]> => (await fromDatabase()) ?? bundledCards());

/** One published article, or null. */
export const getArticle = cache(async (slug: string): Promise<Article | null> => {
  if (await fromDatabase()) {
    try {
      return await cachedArticle(slug);
    } catch (e) {
      console.error("[blog] MySQL read failed, using posts.json:", e instanceof Error ? e.message : e);
    }
  }
  const p = legacyPosts.find((x) => x.slug === slug);
  return p ? legacyArticle(p) : null;
});
