"use client";

import { useEffect } from "react";

const DESKTOP = "(min-width: 1200px)";
/** Scroll distance (px past the section top) where each card starts rising, and how long it takes. */
const STARTS = [40, 491, 940];
const RANGE = 452;

/**
 * Vision & Mission cards (desktop only, measured from the live site): inside a sticky row, each card
 * rises 80px -> 0 as the page scrolls; cards 2 and 3 also fade in. The first card is always opaque.
 */
export function SiteVisionMotion() {
  useEffect(() => {
    const sec = document.querySelector<HTMLElement>(".hm");
    if (!sec) return;
    const cards = Array.from(sec.querySelectorAll<HTMLElement>(".hm-card"));
    const mq = window.matchMedia(DESKTOP);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const s = -sec.getBoundingClientRect().top;
      cards.forEach((c, i) => {
        if (!mq.matches || reduce) {
          c.style.transform = "";
          c.style.opacity = "";
          return;
        }
        const p = Math.min(1, Math.max(0, (s - STARTS[i]) / RANGE));
        c.style.transform = `translateY(${(80 * (1 - p)).toFixed(2)}px)`;
        c.style.opacity = i === 0 ? "1" : p.toFixed(3);
      });
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    mq.addEventListener("change", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      mq.removeEventListener("change", request);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
