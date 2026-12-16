import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutFaq } from "@/components/about/AboutFaq";
import { AboutHero } from "@/components/about/AboutHero";
import { NumberList } from "@/components/about/Cards";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { Checklist } from "@/components/site-pages/Checklist";
import { faqJsonLd } from "@/lib/about/shared";
import { office, requirements as r } from "@/lib/site-pages/admission";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(r.meta.title, r.meta.description, "/admission/requirements");

/** Requirement For Admission: the steps, the admissions office, direct admission, documents (UG / PG) and the rules. */
export default function RequirementsPage() {
  return (
    <PageMain css="about" bodyClass="sp-page">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            ["Admission", "/admission"],
            ["Requirement For Admission", "/admission/requirements"],
          ]),
          faqJsonLd(r.faqs),
        ]}
      />
      <AboutHero {...r.hero} photo="sp-hero-admission" />

      <section className="ab-section" aria-labelledby="req-steps-title">
        <div className="ab-wrap">
          <Head title={r.procedure.title} id="req-steps-title" eyebrow="How to apply" />
          <div className="sp-split">
            <div className="ab-prose" data-reveal="up">
              {r.intro.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <p>{r.procedure.text}</p>
            </div>
            <aside className="sp-office sp-office--accent" aria-labelledby="req-office-title" data-reveal="up">
              <p className="ab-eyebrow">{office.title}</p>
              <h3 className="sp-office__title" id="req-office-title">
                {office.role}
              </h3>
              <dl className="sp-office__lines">
                <div>
                  <dt>Direct</dt>
                  <dd>
                    <a href={office.direct.href}>{office.direct.label}</a>
                  </dd>
                </div>
                <div>
                  <dt>Mobile</dt>
                  <dd>
                    <a href={office.mobile.href}>{office.mobile.label}</a>
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${office.email}`}>{office.email}</a>
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="req-direct-title">
        <div className="ab-wrap">
          <Head title={r.direct.title} id="req-direct-title" eyebrow="Step by step" />
          <ol className="sp-timeline" data-stagger="100">
            {r.direct.steps.map((s, i) => (
              <li key={s.title} data-reveal="up">
                <span className="sp-timeline__n" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="ab-card__title">{s.title}</h3>
                <p className="ab-card__text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-section" id="documents" aria-labelledby="req-docs-title">
        <div className="ab-wrap">
          <Head title="Documents to Enclose" id="req-docs-title" eyebrow="Photocopies with your application" />
          <div className="sp-docs" data-reveal="up">
            {[r.documents.ug, r.documents.pg].map((d) => (
              <div key={d.title} className="sp-docs__col">
                <h3 className="sp-docs__title">{d.title}</h3>
                <Checklist items={d.items} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="req-rules-title">
        <div className="ab-wrap">
          <Head title="Rules and Regulations" id="req-rules-title" eyebrow="Admission confirmation" />
          <NumberList items={r.rules} />
          <p className="ab-center sp-more">
            <Link className="ab-arrow" href="/admission/fee-payment">
              Next: how to pay your fees <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <AboutFaq faqs={r.faqs} />

      <CtaBand
        title="Admission Open for 2026 - 27"
        heading="Ready to apply?"
        text="Fill in the application online, then submit it at the admission office with the admission booking fee and your documents."
        primary={{ label: "Apply Online", href: "/admission/apply" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
