import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import { NewsTimeline } from "@/components/blog/NewsTimeline";
import { news } from "@/lib/blog/news";
import { blogCta } from "@/lib/blog/page";
import { pageMeta } from "@/lib/meta";
import { SITE_URL } from "@/lib/site";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/blog.css";

export const metadata: Metadata = pageMeta(
  "News & Events | ASET College",
  "Latest news and events at ASET College of Science and Technology: the Food Safety Awareness Programme 2026, international MoUs with INTI International University and Multimedia University, Malaysia, and the International Rural Entrepreneurship Summit.", "/student/news");

/** Student / News & Events: a dated timeline (the client's Food Safety programme post, then the source's three poster posts) with a lightbox. */
export default function NewsPage() {
  return (
    <PageMain css="about">
      <section className="bl-top nw-top" aria-labelledby="news-title">
        <div className="ab-wrap">
          <p className="ab-eyebrow">Student · News &amp; Events</p>
          <h1 className="bl-top__title" id="news-title">
            News &amp; Events
          </h1>
          <p className="bl-top__lede">Events, international partnerships, summits and milestones from ASET College of Science and Technology, Chennai and Coimbatore.</p>
        </div>
      </section>

      <section className="ab-section" aria-label="Timeline of news and events">
        <div className="ab-wrap">
          <NewsTimeline items={news} />
        </div>
      </section>

      <CtaBand {...blogCta} title="Be Part of What’s Next" heading="Join a campus with a global outlook" />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "ASET College News & Events",
            itemListElement: news.map((n, i) => ({ "@type": "ListItem", position: i + 1, name: n.title, url: `${SITE_URL}/student/news#${n.id}` })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "News & Events", item: `${SITE_URL}/student/news` },
            ],
          },
        ]}
      />
    </PageMain>
  );
}
