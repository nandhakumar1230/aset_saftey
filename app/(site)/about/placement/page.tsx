import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { PlacementTabs } from "@/components/about/PlacementTabs";
import { StatRow } from "@/components/about/StatRow";
import { IconGrid } from "@/components/placement/IconGrid";
import { PosterSplit } from "@/components/placement/Poster";
import { RelatedRail } from "@/components/placement/RelatedRail";
import * as p from "@/lib/about/placement";
import { WHATSAPP } from "@/lib/about/shared";
import { img } from "@/lib/assets";
import { pageMeta } from "@/lib/meta";
import { STORIES, VIDEOS } from "@/lib/testimonials";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/placement.css";

export const metadata: Metadata = pageMeta(p.meta.title, p.meta.description, "/about/placement");

/** About / Placement: the Placement & Training Department, alumni stories by department, recruiters. */
export default function PlacementPage() {
  return (
    <PageMain css="about">
      <AboutHero {...p.hero} photo="about-hero-placement" />
      <StatRow stats={p.stats} narrow />

      <section className="ab-section" aria-labelledby="dept-title">
        <div className="ab-wrap">
          <Head title={p.department.title} id="dept-title" eyebrow="Our placement cell" />
          <PosterSplit poster="pl-poster-placement" alt="Your path to placement: ASET Group of Institutions students in uniform at the ASET reception.">
            {p.department.paras.map((x) => (
              <p key={x.slice(0, 30)}>{x}</p>
            ))}
          </PosterSplit>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="org-title">
        <div className="ab-wrap">
          <Head title={p.organises.title} id="org-title" eyebrow="Placement & training" />
          <ul className="ab-chips ab-chips--lg ab-chips--center" data-reveal="up">
            {p.organises.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <div className="ab-prose ab-prose--cols pl-after" data-reveal="up">
            {p.organisesAfter.map((x) => (
              <p key={x.slice(0, 30)}>{x}</p>
            ))}
          </div>
          <p className="ab-center pl-links">
            <Link className="ab-arrow" href="/placement/training" prefetch={false}>
              Placement training <span aria-hidden="true">→</span>
            </Link>
            <Link className="ab-arrow" href="/placement/registration" prefetch={false}>
              Student registration <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="obj-title">
        <div className="ab-wrap">
          <Head title={p.objectives.title} intro={p.objectives.intro} id="obj-title" eyebrow="Objectives" />
          <p className="pl-lead" data-reveal="up">
            {p.objectives.lead}
          </p>
          <IconGrid items={p.objectives.items} cols={3} numbered />
          <p className="pl-note" data-reveal="up">
            {p.objectives.outro}
          </p>
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="stories" aria-labelledby="stories-title">
        <div className="ab-wrap">
          <Head title="Alumni Stories" id="stories-title" eyebrow="Placed with" />
          <PlacementTabs tabs={p.tabs} stories={STORIES} videos={VIDEOS} />
          <p className="ab-center">
            <Link className="ab-arrow" href="/placement/testimonials" prefetch={false}>
              All alumni testimonials <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="process-title">
        <div className="ab-wrap">
          <Head title={p.process.title} intro={p.process.intro} id="process-title" eyebrow="How it works" />
          <ol className="ab-process" data-stagger="80">
            {p.process.steps.map((s, i) => (
              <li key={s.title} data-reveal="up">
                <span className="ab-process__n">Step {i + 1}</span>
                <h3 className="ab-card__title">{s.title}</h3>
                <p className="ab-card__text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="recruiters-title">
        <div className="ab-wrap">
          <Head title="Our Recruiters" id="recruiters-title" eyebrow="Recruiters" />
          <ul className="ab-logos-wall" data-stagger="40">
            {p.recruiters.map((r) => (
              <li key={r.slot} data-reveal="up">
                <img src={img(r.slot)} alt={r.name} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <RelatedRail current="/about/placement" />
      <CtaBand
        title={p.cta.title}
        heading={p.cta.heading}
        text={p.cta.text}
        primary={{ label: "Get Free Counselling", href: WHATSAPP, external: true }}
        secondary={{ label: "Call +91 91594 99973", href: "tel:+919159499973" }}
      />
    </PageMain>
  );
}
