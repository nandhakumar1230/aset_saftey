import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { StatRow } from "@/components/about/StatRow";
import { IconGrid } from "@/components/placement/IconGrid";
import { PhotoRow } from "@/components/placement/PhotoRow";
import { PosterSplit } from "@/components/placement/Poster";
import { RelatedRail } from "@/components/placement/RelatedRail";
import { WHATSAPP } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import { internships as t } from "@/lib/placement/content";
import { breadcrumbJsonLd } from "@/lib/placement/pages";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/placement.css";

export const metadata: Metadata = pageMeta(t.meta.title, t.meta.description, "/placement/internships");

/** Placement / Internship Program (asetsafety.ac.in/fire-safety-internship/). */
export default function InternshipsPage() {
  return (
    <PageMain css="about">
      <AboutHero {...t.hero} primary={{ label: "Register for Placement", href: "/placement/registration" }} secondary={{ label: "Internship Sectors", href: "#sectors" }} photo="pl-hero-internships" />
      <StatRow stats={t.stats} narrow />

      <section className="ab-section" aria-labelledby="in-net-title">
        <div className="ab-wrap">
          <Head title="Internships Through Our Industry Network" id="in-net-title" eyebrow="Industry network" />
          <PosterSplit poster="pl-poster-internships" alt="Internship at ASET: two ASET students with an aircraft, a container ship, trucks and industrial plants behind them.">
            {t.paras.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </PosterSplit>
          <ul className="pl-orgs" aria-label="Organisations where ASET students have interned" data-reveal="up">
            {t.orgs.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="in-enable-title">
        <div className="ab-wrap">
          <Head title="What an Internship Gives You" intro={t.enables.lead} id="in-enable-title" eyebrow="Outcomes" />
          <IconGrid items={t.enables.items} cols={3} numbered />
        </div>
      </section>

      <section className="ab-section" id="sectors" aria-labelledby="in-sectors-title">
        <div className="ab-wrap">
          <Head title="Internship Sectors" intro={t.sectors.lead} id="in-sectors-title" eyebrow="Where you can intern" />
          <IconGrid items={t.sectors.items} cols={4} />
        </div>
      </section>

      <section className="ab-section ab-section--tint pl-flow" aria-labelledby="in-photos-title">
        <div className="ab-wrap">
          <Head title="Out in the Industry" id="in-photos-title" eyebrow="Photos" />
        </div>
        <PhotoRow slots={t.photos} label="Photos of ASET students at airports and on training" />
        <div className="ab-wrap">
          <div className="pl-callout" data-reveal="up">
            {t.closing.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <RelatedRail current="/placement/internships" />
      <CtaBand
        title="Internship Program"
        heading="Start building industry experience."
        text="Register with the Placement & Training Department for internship and placement opportunities."
        primary={{ label: "Student Registration", href: "/placement/registration" }}
        secondary={{ label: "WhatsApp us", href: WHATSAPP, external: true }}
      />
      <JsonLd data={breadcrumbJsonLd("Internship Program", "/placement/internships")} />
    </PageMain>
  );
}
