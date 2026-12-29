import Link from "next/link";
import { BrochureButton } from "./BrochureButton";
import { SiteCount } from "./SiteCount";
import { SiteCourses } from "./SiteCourses";
import { SiteCursorDot } from "./SiteCursorDot";
import { SiteHeroMotion } from "./SiteHeroMotion";
import { SiteMarquee } from "./SiteMarquee";
import { img } from "@/lib/assets";
import { ABOUT_PARAGRAPHS, COIMBATORE_SECTION, COURSES, PARTNERS, SOCIALS, STATS, STORIES } from "@/lib/site-home";
import { site } from "@/lib/site";

/* Icons copied from the live site's SVGs. */
function ChipIcon() {
  return (
    <svg className="hw-chip__icon" viewBox="0 0 34 36" aria-hidden="true">
      <path
        d="M 12 36 C 5.373 36 0 30.627 0 24 L 0 12 C 0 5.373 5.373 0 12 0 L 22 0 C 28.627 0 34 5.373 34 12 L 34 24 C 34 30.627 28.627 36 22 36 Z"
        fill="#1c1c1c"
      />
      <path d="M 22 18 C 22 20.761 19.761 23 17 23 C 14.239 23 12 20.761 12 18 C 12 15.239 14.239 13 17 13 C 19.761 13 22 15.239 22 18 Z" fill="#d71920" />
    </svg>
  );
}

function TrendBadge() {
  return (
    <svg className="hw-title__badge" viewBox="0 0 50 50" aria-hidden="true">
      <path
        d="M 16.657 49.929 C 10.231 50.832 4.29 46.355 3.386 39.929 L 0.116 16.657 C -0.787 10.231 3.69 4.29 10.116 3.386 L 33.387 0.116 C 39.814 -0.787 45.755 3.69 46.658 10.116 L 49.929 33.387 C 50.832 39.814 46.355 45.755 39.929 46.658 Z"
        fill="#d71920"
      />
      <path
        d="M 15.278 34.569 C 15.054 35.074 15.281 35.665 15.786 35.889 C 16.291 36.113 16.882 35.886 17.106 35.381 L 16.192 34.975 Z M 33.671 13.786 C 33.473 13.27 32.895 13.013 32.379 13.211 L 23.979 16.442 C 23.463 16.64 23.206 17.219 23.404 17.734 C 23.603 18.25 24.181 18.507 24.697 18.309 L 32.164 15.437 L 35.035 22.904 C 35.233 23.419 35.812 23.677 36.327 23.478 C 36.843 23.28 37.1 22.702 36.902 22.186 Z M 24.042 25.513 L 23.635 26.427 Z M 28.436 23.823 L 27.522 23.417 Z M 19.647 27.203 L 18.733 26.797 Z M 16.192 34.975 L 17.106 35.381 L 20.561 27.609 L 19.647 27.203 L 18.733 26.797 L 15.278 34.569 Z M 28.436 23.823 L 29.35 24.229 L 33.652 14.551 L 32.738 14.145 L 31.824 13.739 L 27.522 23.417 Z M 24.042 25.513 L 23.635 26.427 C 25.82 27.398 28.379 26.414 29.35 24.229 L 28.436 23.823 L 27.522 23.417 C 27 24.592 25.623 25.122 24.448 24.599 Z M 19.647 27.203 L 20.561 27.609 C 21.083 26.433 22.46 25.904 23.635 26.427 L 24.042 25.513 L 24.448 24.599 C 22.263 23.628 19.704 24.612 18.733 26.797 Z"
        fill="#f4f4f4"
      />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg className="hw-btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg className="hw-acc__check" viewBox="0 0 24 24" fill="none" strokeWidth="1.6" aria-hidden="true">
      <path d="M7 12.5l3 3 7-7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg className="hw-cbe__pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 5.5-8 12-8 12s-8-6.5-8-12a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function Stats({ items, className }: { items: typeof STATS.desktop; className: string }) {
  return (
    <div className={`hw-stats ${className}`}>
      {items.map((s) => (
        <div key={s.label} className="hw-stat">
          <h3 className="hw-stat__num">
            <span className="hw-stat__ghost" aria-hidden="true">
              {Number(s.value).toLocaleString("en-IN")}
              {s.suffix}
            </span>
            <SiteCount className="hw-stat__count" value={s.value} suffix={s.suffix} duration={750} />
          </h3>
          <p className="hw-stat__label">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * Hero wrapper (live "OutterWraper"): background photo + lines, the hero intro and placement partners,
 * a sticky video card that grows into a dark full-screen backdrop on scroll (SiteHeroMotion), and the
 * "What can you study?" accordion + "About ASET" content scrolling over it.
 */
export function SiteHero() {
  return (
    <section className="hw" id="top">
      <div className="hw__bg" aria-hidden="true">
        <div className="hw__photo">
          <img src={img("home-hero-campus")} alt="" />
        </div>
        <div className="hw__fade" />
        <div className="hw__glow" />
      </div>
      <div className="hw__lines" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6, 7].map((k) => (
          <span key={k} />
        ))}
      </div>

      <div className="hw__stage">
        <div className="hw__card">
          <div className="hw__media">
            <SiteHeroMotion
              video="/assets/video/home-hero.mp4"
              mobileVideo="/assets/video/home-hero-mobile.mp4"
              poster="/assets/img/home-hero-poster.webp"
              mobilePoster="/assets/img/home-hero-mobile-poster.webp"
            />
          </div>
          <div className="hw__shade" />
        </div>

        <div className="hw__intro">
          <div className="hw-intro__main">
            <div className="hw-chip">
              <ChipIcon />
              <p className="hw-chip__label">
                <span>{`Admissions Open ${site.admissionsYear}`}</span>
              </p>
            </div>
            <h1 className="hw-title">
              <span className="hw-title__line">
                <span className="aset">ASET IS A ONLY AVIATION COLLEGE</span>
                <TrendBadge />
              </span>{" "}
              <span className="hw-title__rest aset-1">IN TAMIL NADU WITH ITS OWN FLYING TRAINING ORGANISATION (FTO) </span>
            </h1>
            <p className="hw-lede">
              <strong>
               Explore career-focused programmes in Aviation, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and Management at ASET College
              </strong>
            </p>
            <p className="hw-lede hw-lede--second">
              <strong>
               ASET is Tamil Nadu’s only college with its own Flying Training Organisation (FTO), offering students practical aviation exposure and industry-oriented training. 
              </strong>
            </p>
            <div className="hw-btns">
              <Link className="hw-btn hw-btn--solid" href="#programmes">
                <span className="hw-btn__fill" aria-hidden="true" />
                <span className="hw-btn__label">View Our Courses</span>
                <ArrowIcon />
              </Link>
              <a className="hw-btn hw-btn--apply" href="#counselling">
                <span className="hw-btn__fill" aria-hidden="true" />
                <span className="hw-btn__label">Apply Now</span>
                <ArrowIcon />
              </a>
              <BrochureButton brochureUrl="/brochures/aset-2026.pdf" />
            </div>
          </div>
          <div className="hw-bottom">
            <div className="hw-proof">
              <div className="hw-proof__avatars">
                {STORIES.slice(4, 8).map((story) => (
                  <img key={story.name} src={story.photo} alt={`ASET student ${story.name}`} />
                ))}
                <span className="hw-proof__count">
                  <span>10000+</span>
                </span>
              </div>
              <p className="hw-proof__label">Students Enrolled</p>
            </div>
            <p className="hw-tagline">
              Industry-Focused Learning • Practical Exposure • Internship Opportunities • Placement Support
            </p>
          </div>
        </div>

        <div className="hw__partners">
          <p className="hw-partners__title">
            PLACEMENT <span>PARTNERS</span>
          </p>
          <div className="hw-partners__ticker" data-cursor-dot="">
            <SiteMarquee className="marquee hw-partners__track" speed={110} trackStyle={{ "--gap": "40px" }}>
              {PARTNERS.map((p, i) => (
                <a key={i} className="hw-partners__logo">
                  <img src={p.src} alt={p.name} />
                </a>
              ))}
            </SiteMarquee>
            <div className="hw-partners__hover" aria-hidden="true">
              <img src={img("home-partner-hover")} alt="" />
              <span className="hw-partners__veil" />
              <SiteMarquee className="marquee hw-partners__words" speed={200} trackStyle={{ "--gap": "36px" }}>
                <span>ASET</span>
                <span>↗</span>
              </SiteMarquee>
            </div>
          </div>
        </div>
      </div>

      <div className="hw__content">
        <div className="hw-cbe" id="coimbatore-campus" aria-labelledby="hw-cbe-title">
          <div className="hw-cbe__grid">
            <div className="hw-cbe__copy">
              <p className="hw-cbe__eyebrow">
                <span className="hw-cbe__dot" aria-hidden="true" />
                <span>{COIMBATORE_SECTION.eyebrow}</span>
              </p>
              <h2 className="hw-h2" id="hw-cbe-title">
                {COIMBATORE_SECTION.title}
              </h2>
              <p className="hw-cbe__claim">
                {COIMBATORE_SECTION.claimPrefix}
                <mark className="hw-mark hw-mark--red">{COIMBATORE_SECTION.claimHighlight}</mark>
              </p>
              {COIMBATORE_SECTION.paragraphs.map((para) => (
                <p key={para.slice(0, 32)} className="hw-cbe__para">
                  {para}
                </p>
              ))}
              <ul className="hw-cbe__list">
                {COIMBATORE_SECTION.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircleIcon />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link className="hw-cbe__btn" href={COIMBATORE_SECTION.cta.href}>
                <span className="hw-cbe__btn-label">{COIMBATORE_SECTION.cta.label}</span>
                <ArrowIcon />
              </Link>
            </div>
            <figure className="hw-cbe__media">
              <img
                src={COIMBATORE_SECTION.image}
                alt={COIMBATORE_SECTION.imageAlt}
                width={768}
                height={512}
                loading="lazy"
              />
              <figcaption className="hw-cbe__caption">
                <MapPinIcon />
                <span>{COIMBATORE_SECTION.locationCaption}</span>
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="hw-study" id="programmes">
          <h2 className="hw-h2">WHAT CAN YOU STUDY?</h2>
          <p className="hw-study__lede">
            Industry-focused programs designed to build practical skills and prepare you for your career.
          </p>
          <SiteCourses courses={COURSES} />
        </div>

        <div className="hw-about" id="about">
          <div className="hw-about__text">
            <h2 className="hw-h2">About ASET</h2>
            <h3 className="hw-about__claim">
              Recognized as iNDIA’S <mark className="hw-mark hw-mark--red">NO 1 INSTITUTION</mark> FOR INNOVATIVE COURSES
            </h3>
            <h3 className="hw-about__claim hw-about__claim--award">
              <mark className="hw-mark hw-mark--gold">
                At the International Innovative Summit &amp; Awards, organised by Elevate Global Forums in collaboration
                with IIMSAM–UN ECOSOC.
              </mark>
            </h3>
            {/* One block with blank lines between the paragraphs, as on live: Chrome balances only the first
                lines of a block, so this wraps exactly like live's text. */}
            <p className="hw-about__body" data-words="" data-words-start="1" data-words-end="0.5">
              {ABOUT_PARAGRAPHS.map((lines, k) => (
                <span key={lines[0]}>
                  {k > 0 && (
                    <>
                      <br />
                      <br />
                    </>
                  )}
                  {lines.map((line, l) => (
                    <span key={l}>
                      {l > 0 && <><br className="hw-about__line-break" />{" "}</>}
                      {line.split(" ").map((w, i) => (
                        <span key={i}>
                          {i > 0 && " "}
                          <span className="w">{w}</span>
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              ))}
            </p>
          </div>
          <Stats items={STATS.desktop} className="hw-stats--desktop" />
          <Stats items={STATS.compact} className="hw-stats--compact" />
          <div className="hw-contact">
            <div className="hw-contact__item">
              <p className="hw-contact__label">Call Today :</p>
              <div className="hw-contact__groups">
                <div className="hw-contact__group">
                  <p className="hw-contact__campus">Chennai</p>
                  <a className="hw-contact__link" href="tel:+919159499973">
                    +91 91594 99973
                  </a>
                  <a className="hw-contact__link" href="tel:+919159499974">
                    +91 91594 99974
                  </a>
                </div>
                <div className="hw-contact__group">
                  <p className="hw-contact__campus">Coimbatore</p>
                  <a className="hw-contact__link" href="tel:+919159499975">
                    +91 91594 99975
                  </a>
                  <a className="hw-contact__link" href="tel:+919159499977">
                    +91 91594 99977
                  </a>
                </div>
              </div>
            </div>
            <div className="hw-contact__item">
              <p className="hw-contact__label">Email :</p>
              <a className="hw-contact__link hw-contact__link--email" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </div>
          </div>
          <div className="hw-socials">
            {SOCIALS.map((s) => (
              <a key={s.label} href={s.href} target={s.blank ? "_blank" : undefined} aria-label={s.label}>
                <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                  <path d={s.d} />
                </svg>
              </a>
            ))}
          </div>
          <div className="hw-about__actions">
            <Link className="hw-readmore" href="/about">
              <h4>Read More</h4>
            </Link>
            <a className="hw-readmore hw-readmore--outline" href="#counselling">
              <h4>Apply Now</h4>
            </a>
          </div>
        </div>
      </div>
      <SiteCursorDot />
    </section>
  );
}
