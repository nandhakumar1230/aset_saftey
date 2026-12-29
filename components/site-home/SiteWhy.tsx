import { SiteWhyMotion } from "./SiteWhyMotion";
import { Words } from "./SiteWords";
import { img } from "@/lib/assets";
import { WHY_LEFT, WHY_RIGHT } from "@/lib/site-home";

/** "Why choose ASET College?" (live "WHY ASET"). */
export function SiteWhy() {
  return (
    <section className="hy" id="why">
      <div className="hy__content">
        <div className="hy__left">
          <div className="hy__text">
            <div className="hy__head">
              <h2 className="hy__title" data-blur-block="">
                <Words lines={["WHY CHOOSE ASET COLLEGE?"]} single />
              </h2>
              <div className="hy__sticker" data-sticker="">
                <h3>choose</h3>
              </div>
            </div>
            <p className="hy__sub" data-blur-block="">
              <span className="hy__sub-red">
                <Words lines={["More Practical"]} />
              </span>{" "}
              <Words lines={["Learnings for Career-Ready Professionals"]} />
            </p>
            <ol className="hy-list hy-list--left">
              {WHY_LEFT.map((p) => (
                <li key={p.title} className={p.muted ? "is-muted" : undefined} data-blur-block="">
                  <p className="hy-list__title">
                    <strong>
                      <Words lines={[p.title]} />
                    </strong>
                  </p>
                  <p>
                    <Words lines={[p.lines.join(" ")]} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <div className="hy-stats">
            <div className="hy-stats__slot">
              <div className="hy-stat">
                <h3>
                  CHENNAI <span>&amp;</span> COIMBATORE
                </h3>
                <p className="hy-stat__text">Professional Education Across Two Campuses</p>
              </div>
            </div>
            <div className="hy-stats__slot">
              <div className="hy-stat">
                <h3>
                  INDUSTRY <span>-</span> ALIGNED
                </h3>
                <p className="hy-stat__text hy-stat__text--alt">We offer over one hundred and twenty academic programs across.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="hy-card">
          <div className="hy-card__img">
            <img src={img("home-why-group")} alt="ASET students in uniform at the ASET reception" style={{ objectPosition: "50% 35%" }} />
          </div>
          <div className="hy-card__body">
            <h4 className="hy-card__title">FROM EDUCATION TO CAREER</h4>
            <ol className="hy-list hy-list--right" start={4}>
              {WHY_RIGHT.map((p) => (
                <li key={p.title}>
                  <p className="hy-list__title">
                    <strong>{p.title}</strong>
                  </p>
                  {/* One flowing paragraph (the live text's hard line breaks left the lines ragged and overflowing). */}
                  <p>{p.lines.join(" ")}</p>
                </li>
              ))}
            </ol>
            <div className="hy-card__btns">
              <a className="hy-card__btn" href="#programmes">
                <span className="hy-card__btn-fill" aria-hidden="true" />
                <h4>View departments</h4>
              </a>
              <a className="hy-card__btn hy-card__btn--solid" href="#counselling">
                <span className="hy-card__btn-fill" aria-hidden="true" />
                <h4>Apply Now</h4>
              </a>
            </div>
            <img className="hy-card__quote" src={img("home-why-quote")} alt="" />
          </div>
        </div>
      </div>
      <SiteWhyMotion />
    </section>
  );
}

