import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { CSSProperties } from "react";

type Link = { label: string; href: string };

/**
 * About-page hero: the wireframe's eyebrow, title, lede and buttons in a static editorial layout. The title
 * rises in line by line (on phones it flows as one balanced block), and a campus photo pans slowly (Ken Burns)
 * behind a soft white veil. `photo` is the base name; 640 / 1024 / 1920 px copies are served by srcset.
 */
export function AboutHero({
  eyebrow,
  title,
  lede,
  primary,
  secondary,
  photo,
}: {
  eyebrow: string[];
  title: string[];
  lede: string | string[];
  primary: Link;
  secondary?: Link;
  photo: string;
}) {
  const src = `/assets/img/${photo}`;
  return (
    <section className="ab-hero" aria-labelledby="ab-hero-title">
      <div className="ab-hero__bg" aria-hidden="true">
        <img
          src={`${src}.webp`}
          srcSet={`${src}-640.webp 640w, ${src}-1024.webp 1024w, ${src}.webp ${optimizedImageWidth(`${src}.webp`, 1920)}w`}
          sizes="100vw"
          alt=""
          fetchPriority="high"
        />
      </div>
      <div className="ab-hero__inner">
        <p className="ab-eyebrow ab-hero__eyebrow">
          {eyebrow.map((e) => (
            <span key={e}>{e}</span>
          ))}
        </p>
        <h1 className="ab-hero__title" id="ab-hero-title">
          {title.map((line, i) => (
            <span key={line} className="ab-line" style={{ "--i": i } as CSSProperties}>
              <span>{line}</span>{" "}
            </span>
          ))}
        </h1>
        {(Array.isArray(lede) ? lede : [lede]).map((p) => (
          <p key={p} className="ab-hero__lede">
            {p}
          </p>
        ))}
        <div className="ab-btns">
          <a className="ab-btn ab-btn--red" href={primary.href}>
            {primary.label}
          </a>
          {secondary && (
            <a className="ab-btn ab-btn--line" href={secondary.href}>
              {secondary.label}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
