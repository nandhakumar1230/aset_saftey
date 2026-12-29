import type { CSSProperties } from "react";
import { CounsellingForm } from "./CounsellingForm";
import { CourseIcon, TicketIcon } from "./CourseIcons";
import { ScrollCue } from "./ScrollCue";
import { BrochureButton } from "./site-home/BrochureButton";
import type { Course } from "@/lib/courses/types";
import { img } from "@/lib/assets";
import { site } from "@/lib/site";

/**
 * Course page hero: a departures-board strip, the title with the department's badge icon, programmes,
 * intro, optional "Popular searches" tags, calls to action (a pill whose icon takes off on hover and a
 * boarding-pass brochure button) and the counsellor card on the left; a translucent "Get Free
 * Counselling" card on the right, over the page's 3D scene (aviation) or a soft backdrop photo.
 */
export function LandingHero({ course }: { course: Pick<Course, "hero" | "programmes"> }) {
  const { hero } = course;
  const cut = hero.titleLines[0].lastIndexOf(" ");
  const head = hero.titleLines[0].slice(0, cut + 1);
  const last = hero.titleLines[0].slice(cut + 1);
  return (
    <section className="lp-hero" id="top">
      <div className="lp-hero__scene" aria-hidden="true">
        {hero.backdrop && <img className="lp-hero__backdrop" src={hero.backdrop} alt="" />}
      </div>
      <div className="lp-hero__inner">
        <div className="lp-hero__copy">
          <p className="lp-board lp-in" style={{ "--d": 0 } as CSSProperties}>
            {/* Every entry starts with its icon; the strip's left edge clips the icon that starts a line, so
                a wrapped line never begins with a stray separator. */}
            <span className="lp-board__in">
              {hero.board.map((b, i) => (
                <span key={b} className={i === 1 && hero.board.length > 2 ? "lp-board__dept" : undefined}>
                  <CourseIcon name={hero.icon} className="lp-board__plane" />
                  {b}
                </span>
              ))}
            </span>
          </p>
          <h1 className="lp-hero__title lp-in" style={{ "--d": 1 } as CSSProperties}>
            <span className="lp-hero__line">
              {head}
              {/* The last word and the badge never part, so the badge can't wrap onto a line of its own. */}
              <span className="lp-hero__tail">
                {last}
                <span className="lp-badge" aria-hidden="true">
                  <CourseIcon name={hero.icon} />
                </span>
              </span>
            </span>{" "}
            <span className="lp-hero__line lp-hero__line--red">{hero.titleLines[1]}</span>
          </h1>
          <p className="lp-hero__programmes lp-in" style={{ "--d": 2 } as CSSProperties}>
            {/* Each item's dot sits before it, in a strip clipped off the left edge, so a dot that would start a
                wrapped line is hidden and none dangles at a line's end. */}
            {hero.programmes.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </p>
          {/* The first paragraph leads into the buttons; any more follow the counsellor card, so the calls to
              action stay in the first view. */}
          <p className="lp-hero__lede lp-in" style={{ "--d": 3 } as CSSProperties}>
            {hero.ledes[0]}
          </p>
          <div className="lp-hero__btns lp-in" style={{ "--d": 4 } as CSSProperties}>
            <a className="lp-apply" href="/#counselling">
              <span>Apply Now</span>
              <span className="lp-apply__icon" aria-hidden="true">
                <CourseIcon name={hero.icon} />
              </span>
            </a>
            {hero.brochure ? (
              <BrochureButton brochureUrl={hero.brochure} className="lp-pass">
                <TicketIcon className="lp-pass__icon" />
                <span>Download Brochure</span>
              </BrochureButton>
            ) : (
              <a className="lp-pass" href="#counselling">
                <TicketIcon className="lp-pass__icon" />
                <span>Download Brochure</span>
              </a>
            )}
            <a className="lp-wa" href={site.whatsapp} target="_blank" rel="noopener" aria-label="Chat with admissions on WhatsApp">
              <img src="/assets/img/whatsapp.webp" alt="" />
            </a>
          </div>
          <div className="lp-counsellor lp-in" style={{ "--d": 5 } as CSSProperties}>
            <img className="lp-counsellor__photo" src={img("lp-counsellor")} alt="" />
            <div className="lp-counsellor__text">
              <p className="lp-counsellor__title">Admissions Counsellor</p>
              <p className="lp-counsellor__sub">{hero.counsellorSubtitle}</p>
            </div>
            <a className="lp-counsellor__cta" href={`tel:${site.phoneHref}`}>
              Talk to us
              <span aria-hidden="true" />
            </a>
          </div>
          {hero.ledes.slice(1).map((l) => (
            <p key={l} className="lp-hero__lede lp-hero__lede--more lp-in" style={{ "--d": 6 } as CSSProperties}>
              {l}
            </p>
          ))}
          {hero.searches && (
            <p className="lp-searches lp-in" style={{ "--d": 6 } as CSSProperties}>
              <span className="lp-searches__label">Popular searches</span>
              {hero.searches.map((q) => (
                <span key={q} className="lp-searches__tag">
                  {q}
                </span>
              ))}
            </p>
          )}
        </div>
        <div className="lp-hero__form lp-in" style={{ "--d": 3 } as CSSProperties}>
          <CounsellingForm courses={course.programmes.items.map((p) => p.full)} campuses={hero.campuses ?? site.campuses} />
        </div>
      </div>
      <ScrollCue />
    </section>
  );
}
