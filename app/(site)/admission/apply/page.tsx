import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { FormNotes } from "@/components/site-pages/FormNotes";
import { apply } from "@/lib/site-pages/admission";
import { APPLY } from "@/lib/site-pages/forms";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(apply.meta.title, apply.meta.description, "/admission/apply");

/** Application Form: the source's every field and its 17-course list, as a multi-step form with a review step. */
export default function ApplyPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd
        data={breadcrumbJsonLd([
          ["Admission", "/admission"],
          ["Application Form", "/admission/apply"],
        ])}
      />
      <AboutHero {...apply.hero} photo="sp-hero-apply" />

      <section className="ab-section ab-section--tint" id="apply-form" aria-labelledby="apply-title">
        <div className="ab-wrap sp-formwrap">
          <div className="sp-formhead">
            <p className="ab-eyebrow">Admission 2026 - 27</p>
            <h2 className="ab-title ab-title--sm" id="apply-title">
              {APPLY.title}
            </h2>
            <span className="ab-rule sp-rule-left" aria-hidden="true" />
          </div>
          <FormNotes summary="Before you start">
            {apply.aside.map((a) => (
              <div key={a.title} className="sp-formside__block">
                <h3 className="ab-card__title">{a.title}</h3>
                <p className="ab-card__text">{a.text}</p>
              </div>
            ))}
            <p className="sp-formside__links">
              <Link className="ab-arrow" href="/admission/requirements#documents" prefetch={false}>
                Documents needed <span aria-hidden="true">→</span>
              </Link>
              <Link className="ab-arrow" href="/admission/fee-payment" prefetch={false}>
                Mode of fee payment <span aria-hidden="true">→</span>
              </Link>
            </p>
          </FormNotes>
          <div className="sp-formcard">
            <MultiStepForm
              schema={APPLY}
              done={
                <Link className="ab-btn ab-btn--red" href="/admission/fee-payment">
                  Mode of Fee Payment
                </Link>
              }
            />
          </div>
        </div>
      </section>

      <CtaBand
        title="Need help with your application?"
        heading="Our admissions team is here for you"
        text="Questions about eligibility, courses, campuses or hostel? Call or WhatsApp us and we will guide you."
        primary={{
          label: "WhatsApp Us",
          href: "https://wa.me/919159499973",
          external: true,
        }}
        secondary={CALL}
      />
    </PageMain>
  );
}
