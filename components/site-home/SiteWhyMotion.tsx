"use client";

import { useEffect } from "react";

const DESKTOP = "(min-width: 1200px)";

/**
 * "Why choose ASET" motion (desktop only, as on the live site; word blur-in is SiteBlurWords):
 *  - .hy-stat cards flip in, scroll-linked: from translateX(∓190px) rotateY(±80deg) scale(0.6) at 20% opacity
 *    to flat while the card's top moves from 1.05x to 0.79x the viewport height.
 *  - .hy-card slides in from 80px to the right when it enters the viewport.
 */
export function SiteWhyMotion() {
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.querySelector<HTMLElement>(".hy");
    if (!root) return;

    // Card slide-in.
    const card = root.querySelector<HTMLElement>(".hy-card");
    const cardIO = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            cardIO.unobserve(e.target);
          }
        }),
      { threshold: 0.05 },
    );
    if (reduce) card?.classList.add("is-in");
    else if (card) cardIO.observe(card);

    // Scroll-linked stat card flip.
    const stats = Array.from(root.querySelectorAll<HTMLElement>(".hy-stat"));
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      stats.forEach((el, i) => {
        if (!mq.matches || reduce) {
          el.style.transform = "";
          el.style.opacity = "";
          return;
        }
        const top = el.parentElement!.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, (vh * 1.05 - top) / (vh * 0.26)));
        const dir = i === 0 ? -1 : 1;
        el.style.transform = `translateX(${(dir * 190 * (1 - p)).toFixed(1)}px) rotateY(${(-dir * 80 * (1 - p)).toFixed(2)}deg) scale(${(0.6 + 0.4 * p).toFixed(4)})`;
        el.style.opacity = (0.2 + 0.8 * p).toFixed(3);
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
      cardIO.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      mq.removeEventListener("change", request);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
