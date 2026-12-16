import type { CSSProperties } from "react";
import { CheckIcon, PlaneIcon } from "./CourseIcons";
import { PilotPull } from "./PilotPull";
import { PilotSlides } from "./PilotSlides";
import { PILOT } from "@/lib/courses/aviation";

/**
 * "Zero to Cockpit": ASET's flagship pilot programme on a dark band. Photo and key facts, the DGCA
 * subjects covered, the five ASET advantages, and the career ladder with ASET's published salary ranges.
 * Before it, an ASET airliner seen from above flies across and pulls the section in behind it (PilotPull).
 */
export function LandingPilot() {
  return (
    <>
      <PilotPull />
      <section className="lp-pilot" id="pilot">
        <div className="lp-pilot__inner">
          <div className="lp-pilot__intro">
            <p className="lp-eyebrow lp-eyebrow--light">{PILOT.eyebrow}</p>
            <h2 className="lp-pilot__title">{PILOT.title}</h2>
            <p className="lp-pilot__sub">{PILOT.subtitle}</p>
            <p className="lp-pilot__text">{PILOT.intro}</p>
            <dl className="lp-pilot__facts">
              {PILOT.facts.map((f) => (
                <div key={f.k}>
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
            <p className="lp-pilot__why">
              <PlaneIcon className="lp-pilot__why-icon" />
              {PILOT.why}
            </p>
          </div>
          <PilotSlides slides={PILOT.photos} />
        </div>

        <div className="lp-pilot__grid">
          <div className="lp-pilot__panel">
            <h3>DGCA CPL subjects &amp; training modules</h3>
            <ul className="lp-pilot__modules">
              {PILOT.modules.map((m) => (
                <li key={m}>
                  <CheckIcon />
                  {m}
                </li>
              ))}
            </ul>
          </div>
          <div className="lp-pilot__panel">
            <h3>The ASET advantage</h3>
            <ol className="lp-pilot__adv">
              {PILOT.advantages.map((a, i) => (
                <li key={a.title} style={{ "--i": i } as CSSProperties}>
                  <span className="lp-pilot__n">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <strong>{a.title}</strong>
                    {a.text}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="lp-ladder" aria-label="Pilot career pathway and salary growth in India">
          <h3 className="lp-ladder__title">Career pathway &amp; salary growth in India</h3>
          <ol className="lp-ladder__steps">
            {PILOT.ladder.map((l, i) => (
              <li key={l.step} style={{ "--i": i } as CSSProperties}>
                <span className="lp-ladder__step">Step {i + 1}</span>
                <strong>{l.step}</strong>
                <span className="lp-ladder__pay">{l.pay}</span>
                <span className="lp-ladder__note">{l.note}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
