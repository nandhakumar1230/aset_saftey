import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { Cards } from "@/components/about/Cards";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { MultiStepForm } from "@/components/forms/MultiStepForm";
import { ALUMNI } from "@/lib/site-pages/forms";
import { alumni as a } from "@/lib/site-pages/student";
import { CALL, breadcrumbJsonLd } from "@/lib/site-pages/shared";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(a.meta.title, a.meta.description, "/student/alumni");

/** Alumni: the association's welcome, its two meets in photos, what it does, and the alumni registration form. */
export default function AlumniPage() {
  return (
    <PageMain css="about" bodyClass="sp-page">
      <JsonLd data={breadcrumbJsonLd([["Alumni", "/student/alumni"]])} />
      <AboutHero {...a.hero} photo="sp-hero-alumni" />

      <section className="ab-section" aria-labelledby="al-welcome-title">
        <div className="ab-wrap">
          <Head title="For the Rest of One’s Life" id="al-welcome-title" eyebrow="ASET Alumni Association" />
          <blockquote className="sp-pull" data-reveal="up">
            <p>{a.welcomeQuote}</p>
          </blockquote>
          <div className="ab-prose sp-body" data-reveal="up">
            <p>{a.welcome}</p>
          </div>
          <ul className="sp-photos" data-stagger="100">
            {a.photos.map((p) => (
              <li key={p.src} data-reveal="up">
                <img src={`/assets/img/${p.src}.webp`} alt={p.alt} width={p.w} height={p.h} loading="lazy" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="al-roles-title">
        <div className="ab-wrap">
          <Head title="What the Association Does" id="al-roles-title" eyebrow="Giving back" />
          <Cards cards={a.roles} numbered />
        </div>
      </section>

      <section className="ab-section" id="alumni-form" aria-labelledby="al-form-title">
        <div className="ab-wrap">
          <Head title={ALUMNI.title} id="al-form-title" eyebrow="Register as a member" intro={a.register} />
          <div className="sp-formcard sp-formcard--narrow">
            <MultiStepForm schema={ALUMNI} />
          </div>
        </div>
      </section>

      <CtaBand
        title="Stay connected"
        heading="Once ASET, always ASET"
        text="Share your journey, mentor current students or come back for a guest lecture. Our team would love to hear from you."
        primary={{ label: "Email the alumni team", href: "mailto:contact@asetsafety.ac.in?subject=ASET%20Alumni" }}
        secondary={CALL}
      />
    </PageMain>
  );
}
