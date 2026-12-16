import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { Metadata } from "next";
import { PageMain } from "@/components/PageMain";
import { AboutHero } from "@/components/about/AboutHero";
import { Cards } from "@/components/about/Cards";
import { CtaBand } from "@/components/about/CtaBand";
import { ExamStepper } from "@/components/about/ExamStepper";
import { Head } from "@/components/about/Head";
import * as e from "@/lib/about/examination";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/meta";
import "@/app/styles/pages/about.css";
import "@/app/styles/pages/site-pages.css";

export const metadata: Metadata = pageMeta(e.meta.title, e.meta.description, "/about/examination");

/** About / Examination: the Exam Cell, a semester with it, its core functions, commitment and staff. */
export default function ExaminationPage() {
  return (
    <PageMain css="about">
      <AboutHero {...e.hero} photo="about-hero-exam" />

      <section className="ab-section ab-section--tint" aria-labelledby="exam-intro-title">
        <div className="ab-wrap">
          <Head title={e.intro.title} id="exam-intro-title" eyebrow="Examination Cell" />
          <div className="ab-split">
            <div className="ab-prose" data-reveal="up">
              {e.intro.paras.map((p) => (
                <p key={p.slice(0, 30)}>{p}</p>
              ))}
            </div>
            <figure className="ab-split__photo sp-exam-photo" data-reveal="up">
              <img
                src={`/assets/img/${e.photo.src}.webp`}
                srcSet={`/assets/img/${e.photo.src}-640.webp 640w, /assets/img/${e.photo.src}.webp ${optimizedImageWidth(`/assets/img/${e.photo.src}.webp`, e.photo.w)}w`}
                sizes="(max-width: 809px) 100vw, 520px"
                alt={e.photo.alt}
                width={e.photo.w}
                height={e.photo.h}
                loading="lazy"
              />
              <svg className="sp-exam-photo__brand" viewBox="0 0 1376 768" aria-hidden="true">
                {/* Replace the old badge using the poster's own background. */}
                <svg x="45" y="15" width="335" height="335" viewBox="430 15 200 335" preserveAspectRatio="none">
                  <image href="/assets/img/sp-exam-transparent.webp" width="1376" height="768" />
                </svg>
                <image href="/assets/img/fs-truck-brand-hq.webp" x="20" y="50" width="700" height="233" />
              </svg>
            </figure>
          </div>
        </div>
      </section>

      <section className="ab-section ab-semester" aria-labelledby="exam-does-title">
        <ExamStepper steps={e.semester} head={<Head title={e.does.title} intro={e.does.text} id="exam-does-title" eyebrow="A semester with the Exam Cell" />} />
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="exam-core-title">
        <div className="ab-wrap">
          <Head title={e.core.title} intro={e.core.intro} id="exam-core-title" eyebrow="Core functions" />
          <Cards cards={e.core.cards} numbered />
        </div>
      </section>

      <section className="ab-section" aria-labelledby="exam-trust-title">
        <div className="ab-wrap">
          <Head title={e.commitment.title} id="exam-trust-title" eyebrow="Trust and transparency" />
          <div className="ab-dark ab-commit" data-reveal="up">
            <p className="ab-eyebrow">{e.commitment.eyebrow}</p>
            <p className="ab-dark__title">{e.commitment.heading}</p>
            <p>{e.commitment.text}</p>
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="exam-staff-title">
        <div className="ab-wrap">
          <Head title="Examination Cell Staff" id="exam-staff-title" eyebrow="Staff Details" />
          {/* ⚑ The wireframe gives all three the same number; asetsafety.ac.in's staff table lists it once. */}
          <div className="ab-staff sp-staff" data-reveal="up">
            <table>
              <caption className="fm-sr">Examination Cell staff and phone</caption>
              <thead>
                <tr>
                  <th scope="col">Role</th>
                  <th scope="col">Name</th>
                  <th scope="col">Phone</th>
                </tr>
              </thead>
              <tbody>
                {e.staff.map((s) => (
                  <tr key={s.name}>
                    <th scope="row">{s.role}</th>
                    <td className="ab-staff__name">{s.name}</td>
                    <td>
                      <a className="ab-tel" href={`tel:${s.phone.replace(/\s/g, "")}`}>
                        {s.phone}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="ab-section" aria-labelledby="exam-more-title">
        <div className="ab-wrap">
          <details className="sp-more-text">
            <summary>
              <span id="exam-more-title">{e.source.title}</span>
            </summary>
            <div className="sp-more-text__body">
              {e.source.sections.map((sec) => (
                <div key={sec.title}>
                  <h3>{sec.title}</h3>
                  {sec.paras.map((p) => (
                    <p key={p.slice(0, 30)}>{p}</p>
                  ))}
                </div>
              ))}
            </div>
          </details>
        </div>
      </section>

      <CtaBand
        title={e.cta.title}
        heading={e.cta.heading}
        text={e.cta.text}
        primary={{ label: "Contact Exam Cell", href: `mailto:${site.email}?subject=${encodeURIComponent("Examination Cell enquiry")}` }}
        secondary={{ label: "Call +91 91594 99973", href: "tel:+919159499973" }}
      />
    </PageMain>
  );
}
