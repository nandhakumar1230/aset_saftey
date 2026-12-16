import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutFaq } from "@/components/about/AboutFaq";
import { AboutHero } from "@/components/about/AboutHero";
import { CampusContact } from "@/components/about/CampusContact";
import { CampusFinder } from "@/components/about/CampusFinder";
import { Cards } from "@/components/about/Cards";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { PhotoStrip } from "@/components/about/PhotoStrip";
import { Rich } from "@/components/about/Rich";
import { StatRow } from "@/components/about/StatRow";
import * as c from "@/lib/about/campuses";
import { CAMPUSES, WHATSAPP, collegeJsonLd, faqJsonLd } from "@/lib/about/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";

export const metadata: Metadata = pageMeta(c.meta.title, c.meta.description, "/about/campuses");

/** About / Campuses: the campus finder map, Chennai, Coimbatore and ASET Flying School, then campus life. */
export default function CampusesPage() {
  return (
    <PageMain css="about">
      <AboutHero {...c.hero} photo="about-hero-campuses" />
      <StatRow stats={c.stats} />
      <PhotoStrip set="campuses" />

      <section className="ab-section" aria-labelledby="find-title">
        <div className="ab-wrap">
          <Head title="Find Your Campus" id="find-title" eyebrow="Three locations" />
          <CampusFinder cards={c.find} />
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="campus-chennai" aria-labelledby="campus-chennai-title">
        <div className="ab-wrap">
          <Head title={CAMPUSES.chennai.name} id="campus-chennai-title" eyebrow="Chennai campus" />
          <div className="ab-split ab-split--campus">
            <div className="ab-prose" data-reveal="up">
              {c.chennai.paras.map((p) => (
                <p key={p.slice(0, 30)}>
                  <Rich text={p} />
                </p>
              ))}
            </div>
            <figure className="ab-split__photo ab-parallax" data-progress="">
              <img src={c.chennai.photo} alt="The ASET College campus in Chennai" width={768} height={512} loading="lazy" />
            </figure>
          </div>
          <CampusContact campus={CAMPUSES.chennai} label="Chennai campus contact" />
        </div>
      </section>

      <section className="ab-section" id="campus-coimbatore" aria-labelledby="campus-coimbatore-title">
        <div className="ab-wrap">
          <Head title={CAMPUSES.coimbatore.name} id="campus-coimbatore-title" eyebrow="Coimbatore campus" />
          <div className="ab-prose ab-prose--center" data-reveal="up">
            {c.coimbatore.paras.map((p) => (
              <p key={p.slice(0, 30)}>
                <Rich text={p} />
              </p>
            ))}
          </div>
          {/* The only photo is the wireframe's 512 × 231 extract: shown under the text at no more than 1.5× its size. */}
          <figure className="ab-photo-natural" data-reveal="up">
            <img src={c.coimbatore.photo} alt="The ASET College campus in Coimbatore" width={512} height={231} loading="lazy" />
          </figure>
          <CampusContact campus={CAMPUSES.coimbatore} label="Coimbatore campus contact" />
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="campus-flying" aria-labelledby="campus-flying-title">
        <div className="ab-wrap">
          <Head title={CAMPUSES.flying.name} id="campus-flying-title" eyebrow="Pilot training" />
          <figure className="ab-fly__photo" data-reveal="up">
            <img src={c.flying.photo} alt="ASET Flying School hangar and training aircraft at Thoothukudi" width={1096} height={618} loading="lazy" />
          </figure>
          <div className="ab-dark ab-fly__band" data-reveal="up">
            <p className="ab-eyebrow ab-eyebrow--dots">
              {c.flying.eyebrow.map((e) => (
                <span key={e}>{e}</span>
              ))}
            </p>
            <h3 className="ab-dark__title">{c.flying.heading}</h3>
            <p>{c.flying.text}</p>
          </div>
          <ol className="ab-steps" data-stagger="90">
            {c.flying.steps.map((s) => (
              <li key={s.n} className="ab-card" data-reveal="up">
                <span className="ab-card__n">{s.n}</span>
                <h3 className="ab-card__title ab-card__title--caps">{s.title}</h3>
                <p className="ab-card__text">{s.text}</p>
              </li>
            ))}
          </ol>
          <CampusContact campus={CAMPUSES.flying} label="Flying school enquiries" />
        </div>
      </section>

      <section className="ab-section" aria-labelledby="life-title">
        <div className="ab-wrap">
          <Head title="Life and Learning at ASET" id="life-title" eyebrow="Facilities" />
          <Cards cards={c.life} />
        </div>
      </section>

      <AboutFaq faqs={c.faqs} />
      <CtaBand
        title={c.cta.title}
        heading={c.cta.heading}
        text={c.cta.text}
        lines={["Chennai: +91 91594 99973 / 74", "Coimbatore: +91 91594 99975 / 77"]}
        primary={{ label: "Book a Campus Visit", href: WHATSAPP, external: true }}
        secondary={{ label: "Call Admissions", href: "tel:+919159499973" }}
      />
      <JsonLd data={[collegeJsonLd(), faqJsonLd(c.faqs)]} />
    </PageMain>
  );
}
