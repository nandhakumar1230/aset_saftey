import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import { CATEGORIES, formatDate, type PostCard } from "@/lib/blog";
import { blogCta } from "@/lib/blog/page";
import { getCards } from "@/lib/blog/source";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/blog.css";

export const metadata: Metadata = pageMeta(
  "Blog | Careers in Aviation, Logistics, Safety & Management | ASET College",
  "Career guides, industry insights and campus stories from ASET College: aviation, logistics and shipping, fire and industrial safety, management, placements and skills.", "/blog");

// Refreshed by the admin when posts change; hourly as a fallback.
export const revalidate = 3600;

/** The ASET blog: the newest article featured, then every article with category filters and search. */
export default async function BlogPage() {
  // Only card fields go to the browser (the sitemap and search extras stay on the server).
  const cards: PostCard[] = (await getCards()).map(({ slug, title, date, category, excerpt, minutes, hero, cover, coverAlt }) => ({ slug, title, date, category, excerpt, minutes, hero, cover, coverAlt }));
  const [latest, ...rest] = cards;
  return (
    <PageMain css="about">
      <section className="bl-top" aria-labelledby="blog-title">
        <div className="ab-wrap">
          <p className="ab-eyebrow">ASET Blog</p>
          <h1 className="bl-top__title" id="blog-title">
            Insights for the careers ahead
          </h1>
          <p className="bl-top__lede">
            Career guides, industry trends and campus stories from ASET College: aviation, logistics and shipping, fire and industrial safety, management, placements and the skills employers want.
          </p>

          <article className="bl-feature" aria-labelledby="blog-feature-title">
            {latest.hero ? (
              <div className="bl-feature__img">
                <img
                  src={`/assets/img/${latest.hero}.webp`}
                  srcSet={`/assets/img/${latest.hero}-640.webp 640w, /assets/img/${latest.hero}.webp ${optimizedImageWidth(`/assets/img/${latest.hero}.webp`, 1600)}w`}
                  sizes="(max-width: 900px) 100vw, 60vw"
                  alt={latest.coverAlt?.trim() || `Image accompanying ${latest.title}`}
                  fetchPriority="high"
                />
              </div>
            ) : (
              latest.cover && (
                <div className="bl-feature__img">
                  <img src={latest.cover} alt={latest.coverAlt?.trim() || `Image accompanying ${latest.title}`} fetchPriority="high" />
                </div>
              )
            )}
            <div className="bl-feature__body">
              <p className="bl-card__cat">Latest · {latest.category}</p>
              <h2 className="bl-feature__title" id="blog-feature-title">
                <Link href={`/blog/${latest.slug}`}>{latest.title}</Link>
              </h2>
              <p className="bl-card__meta">
                <time dateTime={latest.date}>{formatDate(latest.date)}</time>
                <span aria-hidden="true">·</span>
                <span>{latest.minutes} min read</span>
              </p>
              <p className="bl-feature__excerpt">{latest.excerpt}</p>
              <span className="bl-feature__cta" aria-hidden="true">
                Read the article →
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="ab-section bl-all" aria-labelledby="blog-all-title">
        <div className="ab-wrap">
          <h2 className="sr-only" id="blog-all-title">
            All articles
          </h2>
          <BlogIndex posts={rest} all={cards} categories={CATEGORIES} />
        </div>
      </section>

      <CtaBand {...blogCta} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "ASET College Blog",
            url: `${SITE_URL}/blog`,
            blogPost: cards.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.slug}`, datePublished: p.date })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
            ],
          },
        ]}
      />
    </PageMain>
  );
}

