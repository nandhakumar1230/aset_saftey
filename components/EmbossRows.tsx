"use client";

import { useEffect } from "react";

/** Time for the staggered entrance to finish (last row's delay + duration, see landing.css). */
const ENTRANCE_MS = 1700;

/**
 * Courses table motion. When a [data-emboss] table first comes into view it gets .is-in (rows emboss in one
 * after another), then .is-live: a repeating emboss wave runs down the rows on its own. .is-visible tracks
 * whether the table is on screen, so the wave pauses when it isn't.
 */
export function EmbossRows() {
  useEffect(() => {
    const tables = document.querySelectorAll<HTMLElement>("[data-emboss]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tables.forEach((t) => t.classList.add("is-in"));
      return;
    }
    const timers: number[] = [];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const t = e.target as HTMLElement;
          t.classList.toggle("is-visible", e.isIntersecting);
          if (!e.isIntersecting || t.classList.contains("is-in")) return;
          t.classList.add("is-in");
          timers.push(window.setTimeout(() => t.classList.add("is-live"), ENTRANCE_MS));
        }),
      { threshold: 0.15 },
    );
    tables.forEach((t) => io.observe(t));
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);
  return null;
}
