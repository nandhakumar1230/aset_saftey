"use client";

import { useEffect, useState } from "react";

type Slide = { src: string; alt: string };

const EVERY_MS = 4500;

/**
 * Zero to Cockpit photos as a slow crossfade. It pauses while hovered or focused, and doesn't advance with
 * reduced motion (the dots still switch photos). Without scripts the first photo shows.
 */
export function PilotSlides({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (hold || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => (k + 1) % slides.length), EVERY_MS);
    return () => clearInterval(t);
  }, [hold, slides.length]);
  return (
    <figure
      className="lp-pilot__photo lp-pilot__slides"
      aria-roledescription="carousel"
      aria-label="Zero to Cockpit photos"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      {slides.map((s, k) => (
        <img key={s.src} src={s.src} alt={s.alt} className={k === i ? "is-on" : undefined} aria-hidden={k === i ? undefined : true} loading={k === 0 ? "lazy" : "lazy"} />
      ))}
      <div className="lp-pilot__dots">
        {slides.map((s, k) => (
          <button key={s.src} type="button" aria-label={`Show photo ${k + 1} of ${slides.length}`} aria-pressed={k === i} onClick={() => setI(k)} />
        ))}
      </div>
    </figure>
  );
}
