import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { IconGrid } from "@/components/placement/IconGrid";
import { PosterSplit } from "@/components/placement/Poster";
import { RelatedRail } from "@/components/placement/RelatedRail";
import { Steps } from "@/components/placement/Steps";
import { WHATSAPP } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import { training as t } from "@/lib/placement/content";
import { breadcrumbJsonLd } from "@/lib/placement/pages";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/placement.css";

export const metadata: Metadata = pageMeta(t.meta.title, t.meta.description, "/placement/training");

const AREA_ICONS = ["user", "puzzle", "chat", "people", "mic", "star", "bulb", "chart", "tie", "brain", "rise", "target"];

/** Placement / Placement Training (asetsafety.ac.in/fire-safety-placement-training/). */
export default function TrainingPage() {
  return (
    <PageMain css="about">
      <AboutHero {...t.hero} primary={{ label: "Register for Placement", href: "/placement/registration" }} secondary={{ label: "Training Areas", href: "#areas" }} photo="pl-hero-training" />

      <section className="ab-section" aria-labelledby="pt-intro-title">
        <div className="ab-wrap">
          <Head title={t.h1} id="pt-intro-title" eyebrow="Placement training at ASET College" />
          <PosterSplit poster="pl-poster-training" alt="How we train for placements? ASET Group of Institutions students in uniform and safety helmets in front of the campus.">
            {t.intro.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </PosterSplit>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="pt-industry-title">
        <div className="ab-wrap">
          <Head title={t.industry.title} intro={t.industry.intro} id="pt-industry-title" eyebrow="Industry focus" />
          <IconGrid items={t.industry.items} cols={3} />
          <p className="pl-note" data-reveal="up">
            {t.industry.outro}
          </p>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="pt-dev-title">
        <div className="ab-wrap">
          <Head title={t.development.title} intro={t.development.intro} id="pt-dev-title" eyebrow="Training & development" />
          <p className="pl-lead" data-reveal="up">
            {t.development.lead}
          </p>
          <IconGrid items={t.development.items} cols={4} />
          <p className="pl-note" data-reveal="up">
            {t.development.outro}
          </p>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="pt-method-title">
        <div className="ab-wrap">
          <Head title={t.methodology.title} intro={t.methodology.intro} id="pt-method-title" eyebrow="How we train" />
          <Steps steps={t.methodology.steps} />
        </div>
      </section>

      <section className="ab-section" aria-labelledby="pt-modules-title">
        <div className="ab-wrap">
          <Head title={t.modules.title} id="pt-modules-title" eyebrow="Modules" />
          <div className="ab-prose ab-prose--cols" data-reveal="up">
            {t.modules.paras.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="areas" aria-labelledby="pt-areas-title">
        <div className="ab-wrap">
          <Head title={t.areas.title} id="pt-areas-title" eyebrow="12 training areas" />
          <IconGrid items={t.areas.items.map((label, i) => ({ label, icon: AREA_ICONS[i] }))} cols={4} />
          <div className="ab-dark pl-band" data-reveal="up">
            <p className="ab-eyebrow">The goal</p>
            <p className="ab-dark__title">{t.closing}</p>
          </div>
        </div>
      </section>

      <RelatedRail current="/placement/training" />
      <CtaBand
        title="Placement Training"
        heading="Get ready for campus placements."
        text="Register with the Placement & Training Department, or talk to our admissions counsellors about our programmes."
        primary={{ label: "Student Registration", href: "/placement/registration" }}
        secondary={{ label: "WhatsApp us", href: WHATSAPP, external: true }}
      />
      <JsonLd data={breadcrumbJsonLd("Placement Training", "/placement/training")} />
    </PageMain>
  );
}
