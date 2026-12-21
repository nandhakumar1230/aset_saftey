import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { AchievementsGallery } from "@/components/student/AchievementsGallery";
import { pageMeta } from "@/lib/meta";
import * as a from "@/lib/site-pages/achievements";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { SITE_URL } from "@/lib/site";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(a.meta.title, a.meta.description, "/student/achievements");

/** Student / Achievements: ASET College students honoured with awards by the Hon'ble Governor of Tamil Nadu. */
export default function AchievementsPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            ["Student Events", "/student/events"],
            ["Achievements", "/student/achievements"],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "ASET College Student Achievements",
            itemListElement: a.governorAward.photos.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: p.title,
              url: `${SITE_URL}/student/achievements#${p.id}`,
            })),
          },
        ]}
      />

      <AboutHero {...a.hero} photo="about-hero-exam" />

      <section className="ab-section ab-section--tint" id="governor-awards" aria-labelledby="ach-gov-title">
        <div className="ab-wrap">
          <Head title={a.governorAward.title} id="ach-gov-title" eyebrow={a.governorAward.eyebrow} />
          <div className="ach-lead" data-reveal="up">
            {a.governorAward.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <AchievementsGallery photos={a.governorAward.photos} />
        </div>
      </section>

      <CtaBand
        title="Proud of our achievers"
        heading="Explore ASET's academic milestones"
        text="See our Gold Medalists, student events and career-focused programmes across Chennai and Coimbatore."
        primary={{ label: "View Rank Holders", href: "/student/university-rank-holders" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
