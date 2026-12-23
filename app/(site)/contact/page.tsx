import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { MapEmbed } from "@/components/about/MapEmbed";
import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { OfficeCard } from "@/components/site-pages/OfficeCard";
import * as c from "@/lib/site-pages/contact";
import { CONTACT, CONTACT_HERO } from "@/lib/site-pages/forms";
import { CALL, SITE_URL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";
import "@/app/styles/pages/contact-intro.css";

export const metadata: Metadata = {
  ...pageMeta(c.meta.title, c.meta.description, "/contact"),
  robots: { index: true, follow: true },
};

const ICONS: Record<string, string> = {
  phone: "M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z",
  whatsapp: "M4 20l1.3-4A8.5 8.5 0 1 1 8 18.7zM9 8.5c0 3 3.5 6.5 6.5 6.5l1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2z",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
};

const ldPlace = (name: string, street: string, locality: string, postalCode: string, telephone: string) => ({
  "@type": "Place",
  name,
  telephone,
  address: {
    "@type": "PostalAddress",
    streetAddress: street,
    addressLocality: locality,
    postalCode,
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
});

/** Contact Us: quick call / WhatsApp / email, the admission enquiry numbers, both campuses with maps, the overseas offices and an enquiry form. */
export default function ContactPage() {
  return (
    <PageMain css="about" bodyClass="sp-page">
      <JsonLd
        data={[
          breadcrumbJsonLd([["Contact Us", "/contact"]]),
          {
            "@context": "https://schema.org",
            "@type": "CollegeOrUniversity",
            name: "ASET College of Science & Technology",
            url: SITE_URL,
            email: site.email,
            telephone: site.phoneHref,
            location: [
              ldPlace("ASET College, Chennai", "No. 28, Irulapalayam, Kuthambakkam", "Chennai", "600124", "+919159499973"),
              ldPlace("ASET College, Coimbatore", "Varathaiyangar Palayam, Saravanampatti", "Coimbatore", "641110", "+919159499975"),
            ],
          },
        ]}
      />
            <section className="ct-intro" aria-labelledby="contact-intro-title">
        <div className="ct-intro__showcase" aria-label="Life and learning at ASET">
          <div className="ct-intro__gallery" aria-hidden="true">
            <img src="/assets/img/contact-ticker-1.webp" alt="" width="800" height="800" />
            <img src="/assets/img/contact-ticker-2.webp" alt="" width="1200" height="465" />
            <img src="/assets/img/contact-ticker-3.webp" alt="" width="1200" height="465" />
          </div>
          <div className="ct-intro__ribbon">
            <div className="ct-intro__marquee">
              {[0, 1].map((copy) => (
                <span key={copy} aria-hidden={copy === 1 ? true : undefined}>
                  Industry-Focused Courses &nbsp; • &nbsp; Practical Hands-On Training &nbsp; • &nbsp; Expert Faculty &amp; Mentorship &nbsp; • &nbsp; Industry Exposure &amp; Visits &nbsp; • &nbsp; Placement &amp; Career Support &nbsp; • &nbsp; Career-Ready Skills &nbsp; • &nbsp;
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="ct-intro__inner">
          <div className="ct-intro__heading">
            <p className="ab-eyebrow">Get in touch</p>
            <h1 id="contact-intro-title">Contact Us</h1>
            <span className="ab-rule" aria-hidden="true" />
            <p>Explore your future with ASET. Tell us about your interests and our admissions team will get in touch.</p>
          </div>
          <div className="ct-intro__grid">
            <div className="ct-intro__visual">
              <img src="/assets/img/contact-student.webp" alt="ASET student in aviation uniform" width="900" height="1125" />
            </div>
            <div className="ct-intro__form">
              <div className="ct-intro__formhead">
                <p className="ct-intro__kicker">ASET College · Chennai &amp; Coimbatore</p>
                <h2>Get Free Counselling</h2>
                <p>Reply within one working day</p>
              </div>
              <MultiStepForm schema={CONTACT_HERO} instanceId="contact-hero" />
            </div>
          </div>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="ct-enquiry-title">
        <div className="ab-wrap">
          <Head title={c.enquiry.title} id="ct-enquiry-title" eyebrow="Talk to us" />
          <ul className="sp-quick" data-stagger="70">
            {c.quick.map((q) => (
              <li key={q.label} data-reveal="up">
                <a className="sp-quick__item" href={q.href} {...("external" in q ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  <span className="sp-quick__icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d={ICONS[q.icon]} />
                    </svg>
                  </span>
                  <span className="sp-quick__label">{q.label}</span>
                  <span className="sp-quick__value">{q.value}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="sp-offices sp-offices--2">
            {c.enquiry.blocks.map((b) => (
              <div key={b.title} data-reveal="up">
                <OfficeCard title={b.title} lines={b.lines} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="ct-campus-title">
        <div className="ab-wrap">
          <Head title="Our Campuses" id="ct-campus-title" eyebrow="Find Us" />
          <div className="sp-campuses">
            {c.campuses.map((k) => (
              <div key={k.key} className="sp-campus" data-reveal="up">
                <OfficeCard title={k.title} address={k.address} lines={k.lines}>
                  <div className="ab-btns">
                    <a className="ab-btn ab-btn--red" href={k.directions} target="_blank" rel="noopener noreferrer">
                      Get Directions
                    </a>
                    <a className="ab-btn ab-btn--line" href={k.whatsapp} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  </div>
                </OfficeCard>
                <MapEmbed src={k.embed} title={`Map: ${k.title}`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="ct-world-title">
        <div className="ab-wrap">
          <Head title="Our Offices Abroad" id="ct-world-title" eyebrow="International" />
          <div className="sp-offices sp-offices--3" data-stagger="80">
            {c.overseas.map((o) => (
              <div key={o.key} data-reveal="up">
                <OfficeCard title={o.title} kicker={o.country} lines={o.lines} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" id="enquiry" aria-labelledby="ct-form-title">
        <div className="ab-wrap sp-formwrap">
          <div className="sp-formhead">
            <p className="ab-eyebrow">Enquiry</p>
            <h2 className="ab-title ab-title--sm" id="ct-form-title">
              {CONTACT.title}
            </h2>
            <span className="ab-rule sp-rule-left" aria-hidden="true" />
          </div>
          <aside className="sp-formnotes" aria-label="About this form">
            <p className="ab-card__text">Ask about courses, admission, fees, hostel or anything else. Our admissions office replies within one working day.</p>
          </aside>
          <div className="sp-formcard">
            <MultiStepForm schema={CONTACT} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Admission Open for 2026 - 27"
        heading="Start your journey with ASET"
        text="Apply online, or call our admissions office to plan a campus visit."
        primary={{ label: "Apply Online", href: "/admission/apply" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
