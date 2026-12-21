import type { CSSProperties } from "react";
import { PhoneIcon, PinIcon } from "./CourseIcons";
import { CAMPUSES } from "@/lib/courses/campuses";
import type { Course } from "@/lib/courses/types";
import { site } from "@/lib/site";

/** "Admission process": ASET's four steps (when the page has them), the call to action, and both campuses. */
export function LandingAdmission({ admission }: { admission: Course["admission"] }) {
  const tel = (n: string) => `tel:${n.replace(/\s/g, "")}`;
  const campuses = admission.campuses
    ? CAMPUSES.filter((c) => admission.campuses!.some((name) => c.name.toLowerCase().includes(name.toLowerCase())))
    : CAMPUSES;
  return (
    <section className="lp-admission" id="admission">
      {admission.steps.length > 0 && (
        <>
          <div className="lp-section-head lp-section-head--center">
            <p className="lp-eyebrow">Admission 2027-28</p>
            <h2 className="lp-title">YOUR PATH TO ADMISSION</h2>
            {admission.lede && <p className="lp-section-head__text">{admission.lede}</p>}
          </div>
          <ol className="lp-steps">
            {admission.steps.map((s, i) => (
              <li key={s.title} style={{ "--i": i } as CSSProperties}>
                <span className="lp-steps__n">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      <div className="lp-cta">
        <div>
          <h3>
            Start your <mark>{admission.ctaWord}</mark> journey with ASET
          </h3>
          <p>{admission.ctaText ?? `Call ${site.phone.replace("+91 ", "")} / 74 for more details, or request a call back.`}</p>
          {admission.ctaLines?.map((l) => (
            <p key={l} className="lp-cta__line">
              {l}
            </p>
          ))}
        </div>
        <div className="lp-cta__btns">
          <a className="lp-cta__btn" href="#counselling">
            Get Free Counselling
          </a>
          <a className="lp-cta__btn lp-cta__btn--ghost" href={site.whatsapp} target="_blank" rel="noopener">
            WhatsApp us
          </a>
        </div>
      </div>
      <div className={`lp-campuses${campuses.length === 1 ? " lp-campuses--single" : ""}`}>
        {campuses.map((c) => (
          <address key={c.name} className="lp-campus">
            <h3>{c.name}</h3>
            <p>
              <PinIcon />
              {c.address}
            </p>
            <p>
              <PhoneIcon />
              <span>
                {/* The site's phone style: "+91 91594 99973 / 74", the second number shortened to its last digits. */}
                {c.phones.map((n, i) => (
                  <span key={n}>
                    {i > 0 && " / "}
                    <a href={tel(n)} aria-label={i > 0 ? `${n.slice(-2)}: ${n}` : undefined}>
                      {i > 0 ? n.slice(-2) : n}
                    </a>
                  </span>
                ))}
              </span>
            </p>
          </address>
        ))}
      </div>
    </section>
  );
}
