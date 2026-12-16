import { SiteJourneyNav } from "./SiteJourneyNav";
import { Words } from "./SiteWords";
import { img } from "@/lib/assets";
import { JOURNEY_CARDS } from "@/lib/site-home";

function Arrow() {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z" />
    </svg>
  );
}

/** "From classroom to career" (live "Stacked draw"): sticky sidebar + four cards. */
export function SiteJourney() {
  return (
    <section className="hx" id="classroom">
      <h2 className="hx__title">FROM CLASSROOM TO CAREER</h2>
      <p className="hx__lede" data-blur-block="">
        <Words lines={["WE PREPARE YOU FOR THE INDUSTRY, NOT JUST THE EXAM."]} />
      </p>
      <p className="hx__lede hx__lede--second" data-blur-block="" data-blur-continue="">
        <Words lines={["At ASET College, students get opportunities to experience the industries they are preparing to enter."]} />
      </p>
      <div className="hx__body">
        <SiteJourneyNav plane={img("home-plane")} />
        <div className="hx__cards">
          {JOURNEY_CARDS.map((c, i) => (
            <div key={c.title} className="hx-card" id={`journey-${i + 1}`}>
              <div className="hx-card__text">
                <h3 className="hx-card__title" data-blur-block="">
                  <Words lines={[c.title]} single />
                </h3>
                <div className="hx-card__rule" />
                {c.points.map((p) => (
                  <div key={p} className="hx-card__point">
                    <span className="hx-card__check" aria-hidden="true" />
                    <p>{p}</p>
                  </div>
                ))}
              </div>
              <div className="hx-card__details">
                <h3>View Details</h3>
                <span className="hx-card__icon">
                  <Arrow />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

