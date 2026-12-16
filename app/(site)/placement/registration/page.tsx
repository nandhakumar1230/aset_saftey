import type { Metadata } from "next";
import Link from "next/link";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { CtaBand } from "@/components/about/CtaBand";
import { JsonLd } from "@/components/about/JsonLd";
import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { FormNotes } from "@/components/site-pages/FormNotes";
import { REGISTRATION } from "@/lib/site-pages/forms";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(
  "Student Registration | ASET Placement Cell",
  "Register with the ASET Placement Cell: personal and contact details, résumé, permanent address, last academic qualification and the programme you are applying for.", "/placement/registration");

const hero = {
  eyebrow: ["Placement", "Student Registration"],
  title: ["Register with the", "Placement Cell"],
  lede: "Register with the ASET Placement Cell: your details, your résumé, your last academic qualification and the programme you are applying for.",
  primary: { label: "Start registration", href: "#registration-form" },
  secondary: { label: "Our placements", href: "/about/placement" },
};

/** Student Registration (Placement): the source's every field, including the résumé upload, as a multi-step form. */
export default function RegistrationPage() {
  return (
    <PageMain css="about" bodyClass="sp-page sp-compact">
      <JsonLd
        data={breadcrumbJsonLd([
          ["Placement", "/placement"],
          ["Student Registration", "/placement/registration"],
        ])}
      />
      <AboutHero {...hero} photo="sp-hero-registration" />

      <section className="ab-section ab-section--tint" id="registration-form" aria-labelledby="reg-title">
        <div className="ab-wrap sp-formwrap">
          <div className="sp-formhead">
            <p className="ab-eyebrow">Placement Cell</p>
            <h2 className="ab-title ab-title--sm" id="reg-title">
              {REGISTRATION.title}
            </h2>
            <span className="ab-rule sp-rule-left" aria-hidden="true" />
          </div>
          <FormNotes summary="Before you register">
            <div className="sp-formside__block">
              <h3 className="ab-card__title">Four short steps</h3>
              <p className="ab-card__text">
                Personal details, contact and résumé, your permanent address, then your education and the programme you are applying for. Review everything
                before you send.
              </p>
            </div>
            <div className="sp-formside__block">
              <h3 className="ab-card__title">Your résumé</h3>
              <p className="ab-card__text">Attach it as a PDF, a Word file or an image, up to 4 MB.</p>
            </div>
            <p className="sp-formside__links">
              <Link className="ab-arrow" href="/about/placement" prefetch={false}>
                Placement & training <span aria-hidden="true">→</span>
              </Link>
            </p>
          </FormNotes>
          <div className="sp-formcard">
            <MultiStepForm schema={REGISTRATION} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Placement Cell"
        heading="Questions about placements?"
        text="Talk to our Placement & Training team about training, internships, industrial visits and recruiters."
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
