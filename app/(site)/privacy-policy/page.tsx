import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import * as p from "@/lib/site-pages/privacy";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(p.meta.title, p.meta.description, "/privacy-policy");

/** Privacy Policy: the ASET Privacy Statement, with a contents list beside the long prose. */
export default function PrivacyPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd data={breadcrumbJsonLd([["Privacy Policy", "/privacy-policy"]])} />
      <AboutHero {...p.hero} photo="about-hero-overview" />

      <section className="ab-section" id="policy" aria-labelledby="pp-title">
        <div className="ab-wrap sp-legal">
          <nav className="sp-legal__toc" aria-labelledby="pp-toc-title">
            <p className="ab-eyebrow" id="pp-toc-title">
              Contents
            </p>
            <ol>
              {p.sections.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`}>{s.title}</a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="sp-legal__body">
            <h2 className="ab-title ab-title--sm" id="pp-title">
              ASET Privacy Statement
            </h2>
            {p.sections.map((s) => (
              <section key={s.id} id={s.id} className="sp-legal__section" aria-labelledby={`${s.id}-h`}>
                <h3 id={`${s.id}-h`}>{s.title}</h3>
                {s.paras.map((t) => (
                  <p key={t.slice(0, 24)}>{t}</p>
                ))}
                {s.email && (
                  <p>
                    ASET webmail: <a href={`mailto:${s.email}`}>{s.email}</a>
                  </p>
                )}
              </section>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Questions and concerns"
        heading="Ask us about your privacy"
        text="Write to us about this privacy policy, or the content or practices of our website."
        primary={{ label: "Email ASET", href: "mailto:contact@asetsafety.ac.in?subject=Privacy%20policy" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
