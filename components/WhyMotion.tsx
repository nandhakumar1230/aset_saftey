"use client";

import { useEffect } from "react";

/**
 * Scroll motion for "Why choose ASET": while the stage crosses the screen the plane grows from 0.82× to
 * 1.32× and drifts up a little (flying towards the viewer, as on the reference site but gentler, so it
 * never covers the cards); each card slides in once it is on screen, one after another.
 */
export function WhyMotion() {
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>("[data-why]");
    if (!stage) return;
    const plane = stage.querySelector<HTMLElement>(".lp-why__plane");
    const cards = Array.from(stage.querySelectorAll<HTMLElement>(".lp-why__card"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      cards.forEach((c) => c.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    cards.forEach((c) => io.observe(c));

    let raf = 0;
    let visible = false;
    const frame = () => {
      raf = 0;
      if (!plane) return;
      const r = stage.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      plane.style.setProperty("--s", (0.82 + 0.5 * t).toFixed(4));
      plane.style.setProperty("--y", `${(18 - 36 * t).toFixed(2)}px`);
    };
    const kick = () => {
      if (visible && !raf) raf = requestAnimationFrame(frame);
    };
    const vis = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    vis.observe(stage);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      io.disconnect();
      vis.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);
  return null;
}
