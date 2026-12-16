import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { StatRow } from "@/components/about/StatRow";
import { IconGrid } from "@/components/placement/IconGrid";
import { PlIcon } from "@/components/placement/PlIcon";
import { PhotoRow } from "@/components/placement/PhotoRow";
import { PosterSplit } from "@/components/placement/Poster";
import { RelatedRail } from "@/components/placement/RelatedRail";
import { WHATSAPP } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import { visits as t } from "@/lib/placement/content";
import { breadcrumbJsonLd } from "@/lib/placement/pages";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/placement.css";
import "@/app/styles/pages/industrial-visits.css";

export const metadata: Metadata = pageMeta(t.meta.title, t.meta.description, "/placement/industrial-visits");

/** Placement / Industrial Visits (asetsafety.ac.in/fire-safety-industrial-visit/). */
export default function IndustrialVisitsPage() {
  return (
    <PageMain css="about">
      <AboutHero {...t.hero} primary={{ label: "Get Free Counselling", href: "#counselling" }} secondary={{ label: "Where We Go", href: "#places" }} photo="pl-hero-visits" />
      <StatRow stats={t.stats} narrow />

      <section className="ab-section" aria-labelledby="iv-why-title">
        <div className="ab-wrap">
          <Head title="Learning Beyond the Classroom" id="iv-why-title" eyebrow="Experiential learning" />
          <PosterSplit poster="pl-poster-visits" alt="Visit ISRO & Airports! ASET students with a faculty member study a jet engine, with an ISRO rocket and an air traffic control room behind. ISRO visit, airports visit, ATC exposure, practical learning.">
            <p>{t.para}</p>
          </PosterSplit>
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="places" aria-labelledby="iv-places-title">
        <div className="ab-wrap">
          <Head title="Where Our Students Have Visited" intro={t.places.lead} id="iv-places-title" eyebrow="Industrial visits" />
          <p className="iv-places__caption">Illustrative images of learning experiences</p>
          <ul className="iv-places__grid">
            {t.places.items.map((place, i) => (
              <li className="iv-places__card" key={place.label}>
                <div className="iv-places__image" aria-hidden="true" style={{ "--image-x": `${(i % 4) * 100 / 3}%`, "--image-y": `${Math.floor(i / 4) * 50}%` } as CSSProperties} />
                <div className="iv-places__body">
                  <span className="pl-icon" aria-hidden="true"><PlIcon name={place.icon} /></span>
                  <h3>{place.label}</h3>
                </div>
              </li>
            ))}
          </ul>
          <p className="pl-note" data-reveal="up">
            {t.places.outro}
          </p>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="iv-enable-title">
        <div className="ab-wrap">
          <Head title="What an Industrial Visit Gives You" intro={t.enables.lead} id="iv-enable-title" eyebrow="Outcomes" />
          <IconGrid items={t.enables.items} cols={4} numbered />
          <div className="ab-prose ab-prose--cols pl-after" data-reveal="up">
            <p>{t.departments}</p>
            <p>{t.observe}</p>
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint pl-flow" aria-labelledby="iv-photos-title">
        <div className="ab-wrap">
          <Head title="On the Road With ASET" id="iv-photos-title" eyebrow="Photos" />
        </div>
        <PhotoRow slots={t.photos} label="Photos from ASET industrial visits and trips" />
        <div className="ab-wrap">
          <div className="pl-callout" data-reveal="up">
            {t.closing.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <RelatedRail current="/placement/industrial-visits" />
      <CtaBand
        title="Industrial Visits (IV)"
        heading="See industry up close."
        text="Monthly industrial visits for every department. Talk to our admissions counsellors to find the right programme."
        primary={{ label: "WhatsApp us", href: WHATSAPP, external: true }}
        secondary={{ label: "Call +91 91594 99973", href: "tel:+919159499973" }}
      />
      <JsonLd data={breadcrumbJsonLd("Industrial Visits (IV)", "/placement/industrial-visits")} />
    </PageMain>
  );
}
