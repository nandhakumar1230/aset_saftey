import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CampusVideos } from "@/components/about/CampusVideos";
import { Cards, IconRows, NumberList, TickList } from "@/components/about/Cards";
import { CtaBand } from "@/components/about/CtaBand";
import { Gallery } from "@/components/about/Gallery";
import { Head } from "@/components/about/Head";
import { CareerIcon } from "@/components/about/Icons";
import { PhotoCards } from "@/components/about/PhotoCards";
import { PpeLab } from "@/components/about/PpeLab";
import { Rich } from "@/components/about/Rich";
import { StatRow } from "@/components/about/StatRow";
import * as l from "@/lib/about/campus-life";
import { reels, youtube } from "@/lib/about/videos";
import { WHATSAPP } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";

const hostelPhotos = ["shared", "mess", "insurance", "medical", "visitors", "rules"];

export const metadata: Metadata = pageMeta(l.meta.title, l.meta.description, "/about/campus-life");

/** About / Campus Life: day one, the gallery, YouTube and Instagram videos, events, classrooms, library, hostel, labs and the PPE Laboratory. */
export default function CampusLifePage() {
  return (
    <PageMain css="about">
      <AboutHero {...l.hero} photo="about-hero-campus-life" />
      <StatRow stats={l.stats} />

      <section className="ab-section ab-section--tint" aria-labelledby="day-title">
        <div className="ab-wrap">
          <Head title={l.dayOne.title} id="day-title" eyebrow="Your first weeks" />
          <ol className="ab-timeline" data-progress="">
            {l.dayOne.steps.map((s, i) => (
              <li key={s.n} style={{ "--i": i } as CSSProperties}>
                <span className="ab-timeline__n">{s.n}</span>
                <h3 className="ab-card__title">{s.title}</h3>
                <p className="ab-card__text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-section" id="gallery" aria-labelledby="gallery-title">
        <div className="ab-wrap">
          <Head title="Photos and Videos" id="gallery-title" eyebrow="Life at ASET" />
          <Gallery />
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="videos" aria-labelledby="videos-title">
        <div className="ab-wrap">
          <Head
            title="Campus Life on Video"
            id="videos-title"
            eyebrow="Watch"
            intro="Fests, visits, ceremonies and everyday moments, from ASET’s YouTube channel and Instagram."
          />
          <CampusVideos youtube={youtube} reels={reels} />
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="routine-title">
        <div className="ab-wrap">
          <Head title={l.routine.title} intro={l.routine.intro} id="routine-title" eyebrow="Every week" />
          <PhotoCards cards={l.routine.cards} label="Life on campus" />
        </div>
      </section>

      <section className="ab-section" aria-labelledby="talent-title">
        <div className="ab-wrap">
          <Head title={l.talent.title} intro={l.talent.intro} id="talent-title" eyebrow="Fests and events" />
          <NumberList items={l.talent.cards} />
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="growth-title">
        <div className="ab-wrap">
          <Head title={l.growth.title} intro={l.growth.intro} id="growth-title" eyebrow="Growth" />
          <TickList items={l.growth.cards} />
          <h3 className="ab-subtitle" data-reveal="up">
            {l.moments.title}
          </h3>
          <PhotoCards cards={l.moments.cards} label="Moments you’ll always remember" />
          <div className="ab-dark ab-life-band" data-reveal="up">
            <p className="ab-eyebrow">{l.band.eyebrow}</p>
            <p className="ab-dark__title">{l.band.heading}</p>
            <p>{l.band.text}</p>
          </div>
        </div>
      </section>

      <section className="ab-section" id="facilities" aria-labelledby="class-title">
        <div className="ab-wrap">
          <Head title={l.classrooms.title} id="class-title" eyebrow="Facilities" />
          <p className="ab-quote" data-reveal="up">
            {l.classrooms.quote}
          </p>
          <p className="ab-prose ab-prose--center" data-reveal="up">
            <Rich text={l.classrooms.text} />
          </p>
          <ul className="ab-checks" data-stagger="60">
            {l.classrooms.checks.map((c) => (
              <li key={c} data-reveal="up">
                {c}
              </li>
            ))}
          </ul>
          <Cards cards={l.classrooms.cards} />
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="library-title">
        <div className="ab-wrap">
          <Head title={l.library.title} intro={l.library.intro} id="library-title" eyebrow="Library" />
          <IconRows items={l.library.cards} />
        </div>
      </section>

      <section className="ab-section" aria-labelledby="hostel-title">
        <div className="ab-wrap">
          <Head title={l.hostel.title} intro={l.hostel.intro} id="hostel-title" eyebrow="Hostel" />
          <ul className="ab-hostel-cards" data-stagger="60">
            {l.hostel.cards.map((card, index) => (
              <li className="ab-hostel-card" key={card.title} data-reveal="up">
                <img src={`/assets/img/hostel-${hostelPhotos[index]}.webp`} alt="" width={600} height={338} loading="lazy" />
                <div className="ab-hostel-card__body">
                  <span className="ab-row__icon"><CareerIcon name={card.icon} /></span>
                  <div>
                    <h3 className="ab-card__title">{card.title}</h3>
                    <p className="ab-card__text">{card.text}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="labs-title">
        <div className="ab-wrap">
          <Head title={l.labs.title} intro={l.labs.intro} id="labs-title" eyebrow="Labs" />
          <p className="ab-labs__note">Images are illustrative.</p>
          <ul className="ab-labs" data-stagger="70">
            {l.labs.cards.map((card, index) => (
              <li className="ab-labs__card" key={card.title} data-reveal="up">
                <div className={`ab-labs__image ab-labs__image--${index + 1}`} aria-hidden="true" />
                <div className="ab-labs__body">
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section" id="ppe" aria-labelledby="ppe-title">
        <div className="ab-wrap">
          <Head title={l.ppe.title} id="ppe-title" eyebrow="Fire & safety" />
          <div className="ab-prose ab-prose--center" data-reveal="up">
            {l.ppe.paras.map((p) => (
              <p key={p.slice(0, 30)}>
                <Rich text={p} />
              </p>
            ))}
          </div>
          <PpeLab groups={l.ppe.groups} />
        </div>
      </section>

      <CtaBand
        title={l.cta.title}
        heading={l.cta.heading}
        text={l.cta.text}
        lines={["Chennai: +91 91594 99973 / 74", "Coimbatore: +91 91594 99975 / 77"]}
        primary={{ label: "Book a Campus Visit", href: "tel:+919159499973" }}
        secondary={{ label: "WhatsApp us", href: WHATSAPP, external: true }}
      />
    </PageMain>
  );
}
