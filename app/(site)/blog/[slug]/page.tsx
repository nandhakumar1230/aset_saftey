import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/blog/ArticleView";
import { related } from "@/lib/blog";
import { getArticle, getCards } from "@/lib/blog/source";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/blog.css";

type Props = { params: Promise<{ slug: string }> };

// Every published article is built ahead; one published later is built on its first visit. The admin refreshes
// pages when it saves (lib/admin/content/posts.ts); the hourly refresh is only a fallback.
export const revalidate = 3600;
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCards()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getArticle((await params).slug);
  if (!post) return {};
  const description = post.seoDescription || post.excerpt;
  const meta = pageMeta(post.seoTitle || `${post.title} | ASET College Blog`, description);
  const image = post.hero ? `/assets/img/${post.hero}.webp` : post.cover;
  return {
    ...meta,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.date,
      ...(image ? { images: [{ url: image }] } : {}),
    },
  };
}

/** One blog article (see components/blog/ArticleView). */
export default async function BlogArticle({ params }: Props) {
  const post = await getArticle((await params).slug);
  if (!post) notFound();
  return <ArticleView post={post} more={related(post, await getCards())} />;
}
