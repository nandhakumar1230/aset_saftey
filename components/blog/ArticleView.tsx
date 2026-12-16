import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { ArticleBody } from "@/components/blog/ArticleBody";
import { PostCard } from "@/components/blog/PostCard";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { ShareLinks } from "@/components/blog/ShareLinks";
import { Toc } from "@/components/blog/Toc";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import { formatDate, splitLead, stripTags, toc, type Block, type PostCard as Card } from "@/lib/blog";
import { blogCta } from "@/lib/blog/page";
import type { Article } from "@/lib/blog/source";
import { site, SITE_URL } from "@/lib/site";

type Lead = { src: string; srcSet?: string; w: number | null; h: number | null; alt: string };

const COURSE_LINKS: Record<string, { href: string; label: string }[]> = {
  Aviation: [{ href: "/aviation", label: "Aviation courses" }],
  "Logistics & Shipping": [{ href: "/logistics", label: "Logistics and shipping courses" }],
  "Fire & Safety": [{ href: "/fire-safety", label: "Fire and industrial safety courses" }],
  "Management & Commerce": [{ href: "/management", label: "Management studies" }, { href: "/commerce", label: "Commerce courses" }],
};

/**
 * The article's opening. Migrated articles keep their original rules (the first image is the lead image, an
 * opening heading is the standfirst); articles from the admin use their cover image and subtitle.
 */
function opening(post: Article): { lead: Lead | null; dek: string | null; body: Block[] } {
  const local = (base: string) => ({ src: `/assets/img/${base}.webp`, srcSet: `/assets/img/${base}-640.webp 640w, /assets/img/${base}.webp ${optimizedImageWidth(`/assets/img/${base}.webp`, 1600)}w` });
  if (post.legacy) {
    const { image, dek, body } = splitLead(post);
    return { lead: image ? { ...local(image.src), w: image.w, h: image.h, alt: image.alt?.trim() || post.coverAlt } : null, dek, body };
  }
  const lead = post.hero ? { ...local(post.hero), w: null, h: null, alt: post.coverAlt } : post.cover ? { src: post.cover, w: null, h: null, alt: post.coverAlt } : null;
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return { lead, dek: post.dek ? esc(post.dek) : null, body: post.blocks };
}

/** One blog article: hero, reading progress, sticky contents, the body, sharing and related posts. */
export function ArticleView({ post, more, preview }: { post: Article; more: Card[]; preview?: boolean }) {
  const { lead, dek, body } = opening(post);
  const headings = toc(body).map((h) => ({ id: h.id, text: stripTags(h.html), level: (h.t === "h2" ? 2 : 3) as 2 | 3 }));
  const url = `${SITE_URL}/blog/${post.slug}`;
  const image = post.hero ? `${SITE_URL}/assets/img/${post.hero}.webp` : post.cover;
  return (
    <PageMain css="about">
      {preview && (
        <p className="bl-preview" role="status">
          Preview of the saved version. Only staff with this link can see it.
        </p>
      )}
      <ReadingProgress target="#article" />
      <article className="bl-article" id="article" aria-labelledby="article-title">
        <header className="bl-hero">
          <div className="ab-wrap">
            <nav className="bl-crumbs" aria-label="Breadcrumb">
              <ol>
                <li>
                  <Link href="/">Home</Link>
                </li>
                <li>
                  <Link href="/blog">Blog</Link>
                </li>
                <li aria-current="page">{post.category}</li>
              </ol>
            </nav>
            <p className="bl-card__cat">{post.category}</p>
            <h1 className="bl-hero__title" id="article-title">
              {post.title}
            </h1>
            {dek && stripTags(dek).trim().toLowerCase() !== post.title.trim().toLowerCase() && <p className="bl-hero__dek" dangerouslySetInnerHTML={{ __html: dek }} />}
            <p className="bl-hero__meta">
              <span>{post.author}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{post.minutes} min read</span>
            </p>
          </div>
          {lead && (
            <figure className="bl-hero__img">
              <img src={lead.src} srcSet={lead.srcSet} sizes={lead.srcSet ? "(max-width: 1200px) 100vw, 1100px" : undefined} width={lead.w ?? undefined} height={lead.h ?? undefined} alt={lead.alt || `Image accompanying ${post.title}`} fetchPriority="high" />
            </figure>
          )}
        </header>

        <div className="ab-wrap bl-layout">
          <aside className="bl-aside">
            {/* One sticky column: the contents scroll inside it, the share row sits under them (never overlapping). */}
            <div className="bl-aside__sticky">
              <Toc items={headings} />
              <ShareLinks url={url} title={post.title} />
            </div>
          </aside>
          <div className="bl-main">
            {headings.length > 1 && (
              <details className="bl-toc-m">
                <summary>On this page</summary>
                <ol>
                  {headings.map((h) => (
                    <li key={h.id} className={`bl-toc__l${h.level}`}>
                      <a href={`#${h.id}`}>{h.text}</a>
                    </li>
                  ))}
                </ol>
              </details>
            )}
            <ArticleBody blocks={body} articleTitle={post.title} />
            {COURSE_LINKS[post.category] && (
              <nav className="bl-end" aria-label="Explore related courses">
                <h2>Explore related courses</h2>
                {COURSE_LINKS[post.category].map((course) => (
                  <Link className="ab-btn ab-btn--line" href={course.href} key={course.href}>{course.label}</Link>
                ))}
              </nav>
            )}
            <div className="bl-end">
              <ShareLinks url={url} title={post.title} />
              <Link className="ab-btn ab-btn--line" href="/blog">
                ← All articles
              </Link>
            </div>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section className="ab-section ab-section--tint bl-related" aria-labelledby="related-title">
          <div className="ab-wrap">
            <header className="ab-head">
              <p className="ab-eyebrow">Keep reading</p>
              <h2 className="ab-title" id="related-title">
                Related articles
              </h2>
              <span className="ab-rule" aria-hidden="true" />
            </header>
            <ul className="bl-grid">
              {more.map((p) => (
                <li key={p.slug}>
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand {...blogCta} />
      {!preview && (
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: post.title,
              description: post.excerpt,
              datePublished: post.published ?? post.date,
              dateModified: post.modified ?? post.published ?? post.date,
              wordCount: post.words,
              articleSection: post.category,
              mainEntityOfPage: url,
              url,
              ...(image ? { image } : {}),
              author: { "@type": "Organization", name: site.name, url: SITE_URL },
              publisher: { "@type": "Organization", name: site.name, logo: { "@type": "ImageObject", url: `${SITE_URL}/assets/img/brand-logo.webp` } },
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ]}
        />
      )}
    </PageMain>
  );
}

