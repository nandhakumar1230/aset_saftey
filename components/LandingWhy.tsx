import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { CSSProperties } from "react";
import { CourseIcon } from "./CourseIcons";
import { WhyMotion } from "./WhyMotion";
import type { Course } from "@/lib/courses/types";

/**
 * "Why choose ASET" / highlights: the heading and intro top left, the course's artwork (aviation: the ASET
 * A320) flying out of a tilted sky disc, and four red-capped cards around it. As the section scrolls
 * through, the artwork grows towards the viewer and the cards slide in one after another (WhyMotion). On
 * phones the artwork sits above stacked cards. Without artwork the disc stands alone.
 */
export function LandingWhy({ why }: { why: Course["why"] }) {
  return (
    <section className="lp-why" id="why">
      <div className="lp-why__head">
        <p className="lp-eyebrow">{why.eyebrow}</p>
        <h2 className="lp-why__title">
          {why.title[0]}{" "}
          <br />
          {why.title[1]}
        </h2>
        <p className="lp-why__intro">{why.intro}</p>
      </div>
      <div className="lp-why__stage" data-why="">
        <div className="lp-why__art" aria-hidden="true">
          <span className="lp-why__sky" style={why.art?.sky ? ({ "--why-sky": `url("${why.art.sky}")` } as CSSProperties) : undefined} />
          {why.art && (why.art.src === "/assets/img/fs-why-engine.webp" ? (
            <svg className="lp-why__plane" viewBox="0 0 1600 784" width="1600" height="784" aria-hidden="true">
              <image href={why.art.src} width="1600" height="784" />
              {/* Keep the truck's panel edges and seam visible while replacing its old lettering. */}
              <defs>
                <clipPath id="safety-truck-panels">
                  <path d="M 690 264 L 954 278 L 954 439 L 690 421 Z M 965 278 L 1320 293 L 1320 468 L 965 441 Z" />
                </clipPath>
              </defs>
              <g clipPath="url(#safety-truck-panels)">
                <svg x="742" y="283" width="212" height="139" viewBox="1105 305 195 115" preserveAspectRatio="none">
                  <image href={why.art.src} width="1600" height="784" />
                </svg>
                <svg x="965" y="291" width="130" height="137" viewBox="1105 305 195 115" preserveAspectRatio="none">
                  <image href={why.art.src} width="1600" height="784" />
                </svg>
                {/* The emblem and wordmark sit on opposite sides of the panel divider. */}
                <svg x="765" y="275" width="145" height="145" viewBox="130 40 370 370">
                  <image href="/assets/img/fs-truck-brand-hq.webp" width="1413" height="471" />
                </svg>
                <g transform="rotate(5 970 288)">
                  <svg x="970" y="288" width="310" height="148" viewBox="510 65 690 330">
                    <image href="/assets/img/fs-truck-brand-hq.webp" width="1413" height="471" />
                  </svg>
                </g>
              </g>
              <path d="M 954 278 L 965 278 L 965 441 L 954 439 Z" fill="#302328" />
            </svg>
          ) : (
            // Phones get the 800px copy next to each artwork (<name>-800.webp).
            <img
              className="lp-why__plane"
              src={why.art.src}
              srcSet={`${why.art.src.replace(/\.webp$/, "-800.webp")} 800w, ${why.art.src} ${optimizedImageWidth(why.art.src, why.art.width)}w`}
              sizes="(max-width: 809.98px) 122vw, 1000px"
              alt=""
              width={why.art.width}
              height={why.art.height}
              loading="lazy"
            />
          ))}
        </div>
        {why.cards.map((c, i) => {
          return (
            <article key={c.title} className={`lp-why__card lp-why__card--${i + 1}`} style={{ "--i": i } as CSSProperties}>
              <h3 className="lp-why__cap">
                {c.title}
                <CourseIcon name={c.icon} className="lp-why__icon" />
              </h3>
              <p className="lp-why__text">{c.text}</p>
            </article>
          );
        })}
      </div>
      <WhyMotion />
    </section>
  );
}
