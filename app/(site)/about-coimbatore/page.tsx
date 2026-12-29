import type { Metadata } from "next";
import { Noto_Serif_Tamil } from "next/font/google";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutFaq } from "@/components/about/AboutFaq";
import { AboutHero } from "@/components/about/AboutHero";
import { Cards } from "@/components/about/Cards";
import { CareerPaths } from "@/components/about/CareerPaths";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { CareerIcon } from "@/components/about/Icons";
import { JsonLd } from "@/components/about/JsonLd";
import { Leadership } from "@/components/about/Leadership";
import { PhotoStrip } from "@/components/about/PhotoStrip";
import { PilotRoute } from "@/components/about/PilotRoute";
import { Rich } from "@/components/about/Rich";
import { StatRow } from "@/components/about/StatRow";
import { BrochureButton } from "@/components/site-home/BrochureButton";
import * as o from "@/lib/about/overview-coimbatore";
import { CAMPUSES, collegeJsonLd, faqJsonLd } from "@/lib/about/shared";
import { img } from "@/lib/assets";
import { DEPARTMENTS } from "@/lib/courses";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";

// The CEO's couplet only: Tamil glyphs, loaded on this page alone.
const tamil = Noto_Serif_Tamil({ subsets: ["tamil"], weight: ["500"], display: "swap" });

export const metadata: Metadata = {
  ...pageMeta(o.meta.title, o.meta.description, "/about-coimbatore"),
  robots: { index: true, follow: true },
};

const paths = o.careerPaths.map(({ dept, ...p }) => ({ ...p, href: DEPARTMENTS.find((d) => d.label === dept)?.href ?? "/" }));

/** About / Overview — Coimbatore: who ASET Coimbatore is, its leadership, departments, pilot pathway, partnerships and campuses. */
export default function AboutCoimbatorePage() {
  return (
    <PageMain css="about">
      <AboutHero {...o.hero} photo="about-hero-overview" />
      <PhotoStrip set="overview" />
      <StatRow stats={o.stats} />

      <section className="ab-section" aria-labelledby="why-title">
        <div className="ab-wrap">
          <Head title={o.why.title} id="why-title" eyebrow="About ASET Coimbatore" />
          <div className="ab-split">
            <div className="ab-prose ab-prose--hl" data-reveal="up">
              {o.why.paras.map((p) => (
                <p key={p.slice(0, 30)}>
                  <Rich text={p} />
                </p>
              ))}
            </div>
            <figure className="ab-split__photo" data-reveal="up">
              <img src="/assets/img/about-campus-coimbatore.webp" alt="The ASET College campus in Coimbatore" width={768} height={512} loading="lazy" />
            </figure>
          </div>
          <div className="ab-why-content ab-prose" data-reveal="up">
            <h3>Academic Excellence &amp; Recognition</h3>
            <ul className="ab-why-list">
              {o.why.recognition.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h3>Industry Exposure &amp; Career Opportunities</h3>
            <p>ASET College of Science &amp; Technology combines academic learning with practical training and industry exposure. Coimbatore campus students benefit from monthly industrial visits, expert-led seminars, technical workshops and internship opportunities.</p>
            <p>The institution facilitates 100% internship opportunities and provides 100% placement assistance, supported by final-year placement drives and professional development activities. Its industry collaborations include an MoU with the Airports Authority of India (AAI) for internship and industry exposure, and a student exchange MoU with NITTTR for academic development.</p>
            <div className="ab-why-industries">
              {o.why.opportunities.map((industry) => (
                <div key={industry.title}>
                  <h4>{industry.title}</h4>
                  <p>{industry.names}</p>
                </div>
              ))}
            </div>

            <h3>What Makes ASET Different?</h3>
            <ul className="ab-why-list">
              {o.why.differences.map((item) => <li key={item}><Rich text={item} /></li>)}
            </ul>

            <h3>Your Career. Our Commitment.</h3>
            {o.why.closing.map((paragraph) => <p key={paragraph}><Rich text={paragraph} /></p>)}
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="lead-title">
        <div className="ab-wrap">
          <Head title="Messages From Our Leadership" id="lead-title" eyebrow="Leadership" />
          <Leadership leaders={o.leaders} tamilClass={tamil.className} />
          <aside className="ab-callout" data-reveal="up">
            <p className="ab-eyebrow">Our vision</p>
            <p>{o.why.vision}</p>
          </aside>
        </div>
      </section>

      <section className="ab-section" id="careers" aria-labelledby="paths-title">
        <div className="ab-wrap">
          <Head title="Choose Your Career Path" id="paths-title" eyebrow="Departments" />
          <CareerPaths paths={paths} />
        </div>
      </section>

      <section className="ab-section ab-section--tint ab-pilot" id="pilot" aria-labelledby="pilot-title">
        <div className="ab-wrap">
          <Head title={o.pilot.title} id="pilot-title" eyebrow="Pilot training" />
          <div className="ab-dark ab-pilot__band" data-reveal="up">
            <div className="ab-pilot__copy">
              <p className="ab-eyebrow">{o.pilot.eyebrow}</p>
              <h3 className="ab-dark__title">{o.pilot.heading}</h3>
              <p>{o.pilot.text}</p>
              <Link className="ab-arrow ab-arrow--light" href="/about/campuses#campus-flying">
                The three steps at ASET Flying School <span aria-hidden="true">→</span>
              </Link>
            </div>
            <PilotRoute city="coimbatore" />
          </div>
          <div className="ab-box" data-reveal="up">
            <p className="ab-eyebrow">{o.pilot.degree.eyebrow}</p>
            <p>
              <Rich text={o.pilot.degree.text} />
            </p>
          </div>
          <ul className="ab-bullets" data-reveal="up">
            {o.pilot.bullets.map((b) => (
              <li key={b}>
                <Rich text={b} />
              </li>
            ))}
          </ul>
          <div className="ab-btns ab-btns--center" data-reveal="up">
            <a className="ab-btn ab-btn--red" href="#counselling">
              Enquire Now
            </a>
            <BrochureButton brochureUrl="/brochures/aset-2026.pdf" className="ab-btn ab-btn--line">
              Download Brochure
            </BrochureButton>
          </div>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="choose-title">
        <div className="ab-wrap">
          <Head title="Why Students Choose ASET College of Science & Technology" id="choose-title" eyebrow="Why ASET" />
          <Cards cards={o.whyChoose} />
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="partners-title">
        <div className="ab-wrap">
          <Head title="Partnerships and Recognition" id="partners-title" eyebrow="Partnerships" />
          <ul className="ab-ledger" data-stagger="70">
            {o.partnerships.map((c) => (
              <li key={c.title} data-reveal="up">
                <p className="ab-eyebrow">{c.title}</p>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
          <ul className="ab-mou" aria-label="MoU and industry partners" data-stagger="30">
            {o.mouLogos.map((m) => (
              <li key={m.slot} data-reveal="up">
                <img src={img(m.slot)} alt="" loading="lazy" />
                <span>{m.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="grad-title">
        <div className="ab-wrap">
          <Head title="Where ASET Graduates Build Careers" id="grad-title" eyebrow="Careers" />
          <ul className="ab-rows" data-stagger="70">
            {o.careers.map((c) => (
              <li key={c.name} className="ab-row" data-reveal="up">
                <span className="ab-row__icon">
                  <CareerIcon name={c.icon} />
                </span>
                <h3 className="ab-row__name">{c.name}</h3>
                <p className="ab-row__text">
                  <Rich text={c.text} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="iqac-title">
        <div className="ab-wrap">
          <Head title={o.iqac.title} intro={o.iqac.intro} id="iqac-title" eyebrow="Quality" />
          <ul className="ab-quality" data-stagger="70">
            {o.iqac.cards.map((card) => {
              return (
                <li className="ab-quality__card" key={card.title} data-reveal="up">
                  <div className="ab-quality__visual" aria-hidden="true">
                    <span className="ab-quality__art" />
                  </div>
                  <h3>{card.title}</h3>
                  <ol className="ab-quality__steps" aria-label={`${card.title} process`}>
                    {card.steps.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="campuses-title">
        <div className="ab-wrap">
          <Head title="Our Campuses" id="campuses-title" eyebrow="Coimbatore & Chennai" />
          <ul className="ab-ledger" data-stagger="80">
            {[CAMPUSES.coimbatore, CAMPUSES.chennai].map((c) => (
              <li key={c.key} data-reveal="up">
                <p className="ab-eyebrow">{c.short}</p>
                <h3 className="ab-card__title">ASET College</h3>
                <p>{c.address.replace(/^ASET College, /, "").replace(/, Bangalore Highway/, "").replace(/, Tamil Nadu$/, "")}</p>
                <a className="ab-tel" href={`tel:${c.tel}`}>
                  {c.mobile}
                </a>
              </li>
            ))}
          </ul>
          <p className="ab-campusline" data-reveal="up">
            <span>{o.campusLine.flying}</span>
            <span>{o.campusLine.whatsapp}</span>
            <a className="ab-tel" href={`mailto:${o.campusLine.email}`}>
              {o.campusLine.email}
            </a>
            <span>{o.campusLine.web}</span>
          </p>
          <p className="ab-center">
            <Link className="ab-arrow" href="/about/campuses">
              Explore our campuses <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <AboutFaq faqs={o.faqs} />
      <CtaBand
        title={o.cta.title}
        heading={o.cta.heading}
        text={o.cta.text}
        primary={{ label: "Apply Now", href: o.COIMBATORE_WHATSAPP, external: true }}
        secondary={{ label: "Call +91 91594 99975", href: "tel:+919159499975" }}
      />
      <JsonLd data={[collegeJsonLd(), faqJsonLd(o.faqs)]} />
    </PageMain>
  );
}
