"use client";

import { useEffect } from "react";

/** Spring stiffness for the card's scroll follow (critically damped), fitted to the live site. */
const OMEGA = 15.5;

/**
 * Footer reveal measured from the live site: the card's size tracks the whole page's scroll progress,
 * from scale(0.5) translateY(436px) at the top of the page to its natural size at the very bottom.
 * It follows that progress through a critically damped spring rather than snapping to it. Its contents
 * also play a staggered entrance the first time they come into view.
 */
export function FooterMotion() {
  useEffect(() => {
    const footer = document.querySelector<HTMLElement>(".site-footer");
    const card = footer?.querySelector<HTMLElement>(".footer-card");
    if (!footer || !card) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const target = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 1;
    };
    const apply = (p: number) => {
      card.style.transform = p >= 0.9999 ? "" : `translateY(${(436 * (1 - p)).toFixed(2)}px) scale(${(0.5 + 0.5 * p).toFixed(4)})`;
    };

    let x = target();
    let v = 0;
    let raf = 0;
    let last = 0;
    apply(x);

    const step = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000);
      last = now;
      const goal = target();
      v += (OMEGA * OMEGA * (goal - x) - 2 * OMEGA * v) * dt;
      x += v * dt;
      if (Math.abs(goal - x) < 0.0005 && Math.abs(v) < 0.001) {
        x = goal;
        v = 0;
        raf = 0;
      } else {
        raf = requestAnimationFrame(step);
      }
      apply(x);
    };
    const request = () => {
      if (reduce) {
        x = target();
        apply(x);
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    // Entrance: the brand, columns, rule and bottom row slide/scale in once the brand block is actually on
    // screen (observed with the card's scroll transform applied, so it waits until you scroll down to it).
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        footer.classList.add("is-in");
        io.disconnect();
      }
    });
    io.observe(footer.querySelector(".footer-brand") ?? footer);
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      cancelAnimationFrame(raf);
      io.disconnect();
      card.style.transform = "";
    };
  }, []);
  return null;
}
