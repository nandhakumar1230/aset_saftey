import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArticleView } from "@/components/blog/ArticleView";
import { related, type Block } from "@/lib/blog";
import { verifyPreview } from "@/lib/blog/preview";
import { getCards, rowToArticle } from "@/lib/blog/source";
import { db, posts } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/blog.css";

export const metadata: Metadata = { title: "Article preview", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** A staff preview of a saved article, draft or published, through a signed link from the admin (lib/blog/preview). */
export default async function BlogPreview({ params, searchParams }: PageProps<"/blog/preview/[id]">) {
  const { id } = await params;
  const q = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  if (!UUID.test(id) || !isDbConfigured() || !verifyPreview(id, one(q.exp), one(q.sig))) notFound();

  const [data] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!data) notFound();

  const post = rowToArticle({
    id: data.id,
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    category: data.category,
    body_html: data.bodyHtml,
    blocks: data.blocks as Block[] | null,
    cover_url: data.coverUrl,
    cover_alt: data.coverAlt,
    dek: data.dek,
    author_name: data.authorName,
    published_at: data.publishedAt,
    updated_at: data.updatedAt,
    seo_title: data.seoTitle,
    seo_description: data.seoDescription,
    reading_minutes: data.readingMinutes,
  });

  return <ArticleView post={post} more={related(post, await getCards())} preview />;
}
