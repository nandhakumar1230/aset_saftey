import { SiteVisionMotion } from "./SiteVisionMotion";
import { Words } from "./SiteWords";
import { VISION_CARDS } from "@/lib/site-home";

/** Vision & Mission (live "Process Section"): heading plus three cards in a sticky, scroll-animated row. */
export function SiteVision() {
  return (
    <section className="hm" id="vision">
      <div className="hm__head">
        <p className="hm__label" data-blur-block="">
          <Words lines={["VISION & MISSION"]} />
        </p>
        <div className="hm__titlewrap">
          <h2 className="hm__title" data-blur-block="" aria-label="A clear vision for better education">
            <Words lines={["A clear vision for better education"]} single />
          </h2>
          <div className="hm__sticker" data-sticker="">
            <h3>vision</h3>
          </div>
        </div>
        <p className="hm__lede" data-blur-block="">
          <Words
            lines={[
              "ASET College is committed to building an institution recognised for quality education, innovation and career-focused learning, with a vision to create opportunities for students across India.",
            ]}
          />
        </p>
      </div>
      <div className="hm__track">
        <div className="hm__row">
          {VISION_CARDS.map((c) => (
            <div key={c.title} className="hm-card">
              <div className="hm-card__inner">
                <h3>{c.title}</h3>
                <div className="hm-card__icon">
                  <img src={c.icon} alt="" />
                </div>
                <p>{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <SiteVisionMotion />
    </section>
  );
}
