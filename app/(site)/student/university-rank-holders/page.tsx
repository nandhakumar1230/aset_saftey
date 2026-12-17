import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { RankBatchLedger, RankPostersGallery } from "@/components/student/RankHoldersShowcase";
import { pageMeta } from "@/lib/meta";
import * as r from "@/lib/site-pages/rank-holders";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { SITE_URL } from "@/lib/site";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(r.meta.title, r.meta.description, "/student/university-rank-holders");

/** Student / University Rank Holders: Alagappa University Gold Medalists gallery and 2023-2026 Roll of Honour. */
export default function UniversityRankHoldersPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            ["Student Events", "/student/events"],
            ["University Rank Holders", "/student/university-rank-holders"],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "ASET College Alagappa University Rank Holders",
            itemListElement: r.batches.flatMap((batch) =>
              batch.students.map((st, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: `${st.name} (${st.course}, ${batch.year} Batch) - ${st.status}`,
                url: `${SITE_URL}/student/university-rank-holders#rk-year-${batch.year}`,
              })),
            ),
          },
        ]}
      />

      <AboutHero {...r.hero} photo="about-hero-exam" />

      <section className="ab-section" aria-label="Academic honour highlights">
        <div className="ab-wrap">
          <ul className="sp-dates">
            {r.highlights.map((h) => (
              <li key={h.label}>
                <span className="sp-dates__day">{h.value}</span>
                <strong className="sp-office__title" style={{ marginBottom: 0, fontSize: "20px" }}>
                  {h.label}
                </strong>
                <span className="sp-dates__what">{h.detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="gold-medalists" aria-labelledby="rk-posters-title">
        <div className="ab-wrap">
          <Head
            title="Proud of ASET · 2026 Gold Medalists"
            id="rk-posters-title"
            eyebrow="ASET Achievers · 2026"
            intro="Celebrating our proud ASET students honoured as Gold Medalists (Alagappa University). Select any poster to view full size."
          />
          <RankPostersGallery posters={r.posters} />
        </div>
      </section>

      <section className="ab-section" id="roll-of-honour" aria-labelledby="rk-list-title">
        <div className="ab-wrap">
          <Head
            title="ASET Gold Medal Student List (2023 – 2026)"
            id="rk-list-title"
            eyebrow="Proud ASET Roll of Honour"
            intro="Year-wise University Rank Holders from ASET College (Alagappa University)."
          />
          <RankBatchLedger batches={r.batches} />
        </div>
      </section>

      <CtaBand
        title="Excellence in every batch"
        heading="Prepare for university honours at ASET"
        text="Explore career-focused UG and PG programmes in Aviation, Logistics & Shipping, Fire & Industrial Safety and Management Studies across Chennai and Coimbatore."
        primary={{ label: "Apply for Admission", href: "/admission/apply" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
