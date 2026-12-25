import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import { formatDate, type PostCard } from "@/lib/blog";
import { blogCta } from "@/lib/blog/page";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/blog.css";

export const metadata: Metadata = {
  ...pageMeta(
    "Articles | Aviation & Industrial Safety Insights | ASET College",
    "In-depth articles and site visit reports from ASET College covering aviation operations, pilot careers, aircraft technology and industrial safety.",
    "/articles",
  ),
  robots: { index: true, follow: true },
};

const ARTICLE_CATEGORIES = ["Aviation", "Fire & Safety"] as const;

const ARTICLES_LIST: PostCard[] = [
  {
    slug: "article-7",
    title: "Industrial Safety Site Visit Report - Global Infocity, Perungudi, Chennai",
    date: "2026-12-15",
    category: "Fire & Safety",
    excerpt:
      "An industrial safety site visit was conducted at Global Infocity, Perungudi, Chennai, on 15 December 2026, around 10:00 AM. The primary objective of the visit was to gain practical exposure to industrial safety arrangements, electrical power distribution systems, hazardous energy control procedures, emergency response equipment, fire protection systems and sewage transportation planning.",
    minutes: 7,
    hero: null,
    cover: "/assets/img/article-7-industrial-safety-site-visit.jpg",
    coverAlt: "Industrial Safety Site Visit Report - Global Infocity, Perungudi, Chennai",
  },
  {
    slug: "article-1",
    title: "Why Do Flights Get Delayed? 7 Common Reasons Explained",
    date: "2026-12-10",
    category: "Aviation",
    excerpt:
      "Have you ever arrived at the airport on time, completed check-in and waited at the boarding gate, only to hear that your flight has been delayed? Flight delays can disrupt travel plans, affect connecting journeys and create uncertainty for passengers. However, a delayed departure is not necessarily caused by a single problem.",
    minutes: 6,
    hero: null,
    cover: "/assets/img/article-1-why-do-flights-get-delayed.jpg",
    coverAlt: "Why Do Flights Get Delayed? 7 Common Reasons Explained",
  },
  {
    slug: "article-2",
    title: "Beyond the Cockpit: 10 Exciting Career Opportunities in Aviation Other Than Becoming a Pilot",
    date: "2026-12-08",
    category: "Aviation",
    excerpt:
      "When people think about the aviation industry, becoming a pilot is often the first career that comes to mind. However, the aviation sector is much broader than the cockpit. Every commercial flight depends on a coordinated network of professionals working across aircraft maintenance, air traffic management, airport operations, airline administration, passenger services, aviation safety, security, logistics and commercial planning.",
    minutes: 7,
    hero: null,
    cover: "/assets/img/article-2-beyond-the-cockpit.jpg",
    coverAlt: "Beyond the Cockpit: 10 Exciting Career Opportunities in Aviation Other Than Becoming a Pilot",
  },
  {
    slug: "article-3",
    title: "Airbus vs Boeing 2026: Who's Winning the Aircraft Delivery Race?",
    date: "2026-12-05",
    category: "Aviation",
    excerpt:
      "Airbus is ahead of Boeing in cumulative commercial aircraft deliveries and gross orders through November 2026. Airbus delivered 709 aircraft between January and November, compared with Boeing's 569. This gives Airbus a lead of 140 aircraft in deliveries.",
    minutes: 6,
    hero: null,
    cover: "/assets/img/article-3-airbus-vs-boeing-2026.jpg",
    coverAlt: "Airbus vs Boeing 2026: Who's Winning the Aircraft Delivery Race?",
  },
  {
    slug: "article-4",
    title: "What Is a Black Box? How It Helps Solve Air Accidents",
    date: "2026-12-03",
    category: "Aviation",
    excerpt:
      "An aircraft accident can leave investigators with many unanswered questions. What happened inside the cockpit? How did the aircraft perform before the incident? Were there technical problems or unusual flight conditions? To answer these questions, aviation investigators rely on an important recording system known as the aircraft black box.",
    minutes: 6,
    hero: null,
    cover: "/assets/img/article-4-black-box.jpg",
    coverAlt: "What Is a Black Box? How It Helps Solve Air Accidents",
  },
  {
    slug: "article-5",
    title: "Aviation Courses After 12th: Complete Guide to Courses, Eligibility and Career Opportunities",
    date: "2026-12-01",
    category: "Aviation",
    excerpt:
      "Choosing the right course after completing the 12th standard is an important step towards building a successful career. For students interested in aircraft, airports, airlines and air transportation, the aviation industry offers several educational and professional pathways. These include aviation management, airport operations, commercial pilot training, aircraft maintenance, cabin crew services, airline operations and travel management.",
    minutes: 7,
    hero: null,
    cover: "/assets/img/article-5-aviation-courses-after-12th.jpg",
    coverAlt: "Aviation Courses After 12th: Complete Guide to Courses, Eligibility and Career Opportunities",
  },
  {
    slug: "article-6",
    title: "How Did a Boeing 777-300ER Land at Madurai Airport Despite Its Short Runway?",
    date: "2026-11-28",
    category: "Aviation",
    excerpt:
      "The landing of a Boeing 777 at Madurai Airport has attracted attention because of the airport's relatively short runway and the size of the aircraft. The Boeing 777 is a wide-body, long-haul aircraft designed to carry hundreds of passengers over long distances. Naturally, this raises an important question: how can such a large aircraft land at an airport with a runway measuring just 2,285 metres?",
    minutes: 6,
    hero: null,
    cover: "/assets/img/article-6-boeing-777-madurai-airport.jpg",
    coverAlt: "How Did a Boeing 777-300ER Land at Madurai Airport Despite Its Short Runway?",
  },
];

/** The ASET Articles index: featured article at the top, followed by all articles with category filters and search. */
export default function ArticlesPage() {
  const [latest] = ARTICLES_LIST;
  return (
    <PageMain css="about">
      <section className="bl-top" aria-labelledby="articles-title">
        <div className="ab-wrap">
          <p className="ab-eyebrow">ASET Articles</p>
          <h1 className="bl-top__title" id="articles-title">
            In-depth guides &amp; field reports
          </h1>
          <p className="bl-top__lede">
            Explore ASET College&apos;s featured articles on aviation operations, aircraft engineering, career pathways after 12th and industrial safety site visits.
          </p>

          <article className="bl-feature" aria-labelledby="articles-feature-title">
            {latest.cover && (
              <div className="bl-feature__img">
                <img src={latest.cover} alt={latest.coverAlt?.trim() || `Image accompanying ${latest.title}`} fetchPriority="high" />
              </div>
            )}
            <div className="bl-feature__body">
              <p className="bl-card__cat">Latest · {latest.category}</p>
              <h2 className="bl-feature__title" id="articles-feature-title">
                <Link href={`/articles/${latest.slug}`}>{latest.title}</Link>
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

      <section className="ab-section bl-all" aria-labelledby="articles-all-title">
        <div className="ab-wrap">
          <h2 className="sr-only" id="articles-all-title">
            All articles
          </h2>
          <BlogIndex posts={ARTICLES_LIST} all={ARTICLES_LIST} categories={ARTICLE_CATEGORIES} basePath="/articles" />
        </div>
      </section>

      <CtaBand {...blogCta} />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "ASET College Articles",
            url: `${SITE_URL}/articles`,
            mainEntity: ARTICLES_LIST.map((p) => ({ "@type": "Article", headline: p.title, url: `${SITE_URL}/articles/${p.slug}`, datePublished: p.date })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Articles", item: `${SITE_URL}/articles` },
            ],
          },
        ]}
      />
    </PageMain>
  );
}
