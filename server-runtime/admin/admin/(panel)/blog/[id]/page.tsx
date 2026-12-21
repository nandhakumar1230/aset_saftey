import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { PageHeader } from "@/components/admin/ui";
import { PostEditor } from "@/components/admin/content/PostEditor";
import { requireStaff } from "@/lib/admin/auth";
import { publicOrigin } from "@/lib/admin/content/origin";
import { CATEGORIES, splitLead, stripTags, type Block } from "@/lib/blog";
import { blocksToHtml, sanitizePostHtml } from "@/lib/blog/html";
import { previewPath } from "@/lib/blog/preview";
import { istDay } from "@/lib/blog/source";
import { db, posts } from "@/lib/db";
import "../../../content.css";

export const metadata: Metadata = { title: "Edit post" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export default async function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  await requireStaff("blog");
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const [p] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!p) notFound();

  // A migrated article opens as editor HTML. Its lead image is the cover and an opening heading that differs
  // from the title becomes the subtitle, exactly as the article page shows them.
  let bodyHtml = sanitizePostHtml(p.bodyHtml ?? "");
  let dek: string = p.dek ?? "";
  const migrated = Array.isArray(p.blocks);
  if (migrated) {
    const lead = splitLead({ blocks: p.blocks as Block[] });
    bodyHtml = sanitizePostHtml(blocksToHtml(lead.body));
    const d = lead.dek ? stripTags(lead.dek).trim() : "";
    if (d && d.toLowerCase() !== p.title.trim().toLowerCase()) dek = d;
  }

  return (
    <>
      <PageHeader title="Edit post" description="Change the article and its details. Published posts update on the site as soon as you save." back={{ href: "/blog", label: "All posts" }} />
      <PostEditor
        siteOrigin={await publicOrigin()}
        categories={CATEGORIES}
        initial={{
          id: p.id,
          title: p.title,
          slug: p.slug,
          category: p.category ?? "",
          excerpt: p.excerpt ?? "",
          dek,
          coverUrl: p.coverUrl ?? "",
          coverAlt: p.coverAlt ?? "",
          bodyHtml,
          seoTitle: p.seoTitle ?? "",
          seoDescription: p.seoDescription ?? "",
          author: p.authorName ?? "ASET College",
          publishDate: p.publishedAt ? istDay(p.publishedAt) : "",
          status: p.status,
          publishedAt: p.publishedAt,
          updatedAt: p.updatedAt,
          migrated,
          previewUrl: previewPath(p.id),
        }}
      />
    </>
  );
}
