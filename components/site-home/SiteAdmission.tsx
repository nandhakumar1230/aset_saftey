import type { CSSProperties } from "react";
import { Words } from "./SiteWords";
import { img } from "@/lib/assets";

// The live site's images (home-adm-1..6), the new college crest (replacing home-adm-7) and the photos the
// client added (oct28 corrections, p1), split between the two tickers.
const COLUMNS = [
  {
    dir: "up",
    slots: ["1", "2", "3", "4", "pilots", "cabin-crew", "safety-team", "drone-lab", "airport-model", "freshers-stage", "graduation", "iwexpo"],
  },
  {
    dir: "down",
    slots: ["5", "6", "crest", "laptop-group", "hangar", "welcome-stage", "grooming", "fire-drill", "lotus-temple", "freshers-quest", "dance"],
  },
] as const;

/**
 * Admission card (live "Admission"). Text on the left; on desktop two vertical image tickers on the right
 * (first scrolls up, second down, 40px/s); on tablet/mobile they become two horizontal rows under the text
 * (first left, second right; 40px/s tablet, 30px/s mobile). Rendered three times per track for a seamless loop.
 */
export function SiteAdmission() {
  return (
    <section className="ha" id="admission">
      <div className="ha__card">
        <div className="ha__text">
          <div className="ha__head">
            <h2 className="ha__title" data-blur-block="" aria-label="Take admission now and shape your bright future with us">
              <Words lines={["Take admission now and shape your bright future with us"]} single />
            </h2>
            <div className="ha__sticker" data-sticker="">
              <h3>admission</h3>
            </div>
          </div>
          <p className="ha__sub" data-blur-block="">
            <strong>
              <Words lines={["CAREER-FOCUSED EDUCATION IN CHENNAI & COIMBATORE"]} />
            </strong>
          </p>
          <p className="ha__body" data-blur-block="">
            <strong>
              <Words
                lines={[
                  "ASET College has campuses in Chennai and Coimbatore, offering career-focused programs across Aviation, Fire & Industrial Safety, Logistics & Shipping, Business Analytics, Management and emerging fields.",
                ]}
              />
            </strong>
          </p>
          <p className="ha__branch" data-blur-block="">
            <strong>
              <Words lines={["Chennai Branch"]} />
            </strong>
          </p>
          <p className="ha__address" data-blur-block="">
            <strong>
              <Words lines={["No: 28, Irulapalayam, Kuthambakkam, Chennai - 600124, Tamil Nadu"]} />
            </strong>{" "}
            <span className="wb ha__phone-icon">📞</span>{" "}
            <strong>
              <Words lines={["+91\u00a091594\u00a099973 / +91\u00a091594\u00a099974"]} />
            </strong>
          </p>
          <p className="ha__branch ha__branch--second" data-blur-block="">
            <strong>
              <Words lines={["Coimbatore Branch"]} />
            </strong>
          </p>
          <p className="ha__address ha__address--second" data-blur-block="">
            <strong>
              <Words
                lines={["ASET College, Varathaiyangar Palayam, Saravanampatti – 641110, Coimbatore, Tamil Nadu 📞\u00a0+91\u00a091594\u00a099975 / +91\u00a091594\u00a099977"]}
              />
            </strong>
          </p>
          <a className="ha__apply" href="#counselling">
            Apply Now <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="ha__tickers">
          {COLUMNS.map((col, c) => (
            <div key={c} className={`ha-ticker ha-ticker--${col.dir}`} style={{ "--n": col.slots.length } as CSSProperties}>
              <div className="ha-ticker__track">
                {[0, 1, 2].map((copy) =>
                  col.slots.map((n) => (
                    <div key={`${copy}-${n}`} className="ha-ticker__item" aria-hidden={copy > 0 ? "true" : undefined}>
                      <img src={img(`home-adm-${n}`)} alt={/^\d+$/.test(n) ? "ASET College campus life" : `ASET College ${n.replace(/-/g, " ")}`} />
                    </div>
                  )),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
