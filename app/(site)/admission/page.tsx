import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { Checklist } from "@/components/site-pages/Checklist";
import { hub, office, requirements } from "@/lib/site-pages/admission";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(hub.meta.title, hub.meta.description, "/admission");

/** Admission hub: the three ways in (requirements, fee payment, application), the admissions office and the documents at a glance. */
export default function AdmissionPage() {
  return (
    <PageMain css="about" bodyClass="sp-page">
      <JsonLd data={breadcrumbJsonLd([["Admission", "/admission"]])} />
      <AboutHero {...hub.hero} photo="sp-hero-hub" />

      <section className="ab-section" aria-labelledby="adm-paths-title">
        <div className="ab-wrap">
          <Head title="Your Path to ASET" id="adm-paths-title" eyebrow="Admission 2027 - 28" intro={requirements.intro[0]} />
          <ol className="sp-paths" data-stagger="90">
            {hub.paths.map((p) => (
              <li key={p.href} data-reveal="up">
                <Link className="sp-path" href={p.href}>
                  <span className="sp-path__n" aria-hidden="true">
                    {p.n}
                  </span>
                  <h3 className="sp-path__title">{p.title}</h3>
                  <p className="sp-path__text">{p.text}</p>
                  <span className="ab-arrow" aria-hidden="true">
                    {p.cta} <span>→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="adm-docs-title">
        <div className="ab-wrap">
          <Head
            title="Documents at a Glance"
            id="adm-docs-title"
            eyebrow="What to bring"
            intro="Along with the filled application, photocopies of the following testimonials should be enclosed."
          />
          <ul className="sp-docsum" data-stagger="90">
            {[
              { d: requirements.documents.ug, key: requirements.documents.ug.items.slice(0, 4) },
              { d: requirements.documents.pg, key: requirements.documents.pg.items.slice(0, 4) },
            ].map(({ d, key }) => (
              <li key={d.title} className="sp-docsum__card" data-reveal="up">
                <p className="sp-docsum__count">
                  <span>{d.items.length}</span> documents
                </p>
                <h3 className="sp-docs__title">{d.title}</h3>
                <Checklist items={key} />
                <p className="sp-docsum__more">+ {d.items.length - key.length} more, including photographs and an Aadhaar card copy</p>
              </li>
            ))}
          </ul>
          <p className="ab-center sp-more">
            <Link className="ab-arrow" href="/admission/requirements#documents">
              See every document, with the rules and regulations <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="adm-office-title">
        <div className="ab-wrap">
          <Head title="Talk to the Admissions Office" id="adm-office-title" eyebrow={office.role} />
          <ul className="sp-quick" data-stagger="70">
            <li data-reveal="up">
              <a className="sp-quick__item" href={office.direct.href}>
                <span className="sp-quick__label">Direct line</span>
                <span className="sp-quick__value">{office.direct.label}</span>
              </a>
            </li>
            <li data-reveal="up">
              <a className="sp-quick__item" href={office.mobile.href}>
                <span className="sp-quick__label">Mobile</span>
                <span className="sp-quick__value">{office.mobile.label}</span>
              </a>
            </li>
            <li data-reveal="up">
              <a className="sp-quick__item" href={`mailto:${office.email}`}>
                <span className="sp-quick__label">Email</span>
                <span className="sp-quick__value">{office.email}</span>
              </a>
            </li>
          </ul>
        </div>
      </section>

      <CtaBand
        title="Admission Open"
        heading="Ready to join ASET in 2027 - 28?"
        text="Apply online today, or talk to our admissions team about courses, campuses, fees and hostel."
        primary={{ label: "Apply Online", href: "/admission/apply" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
