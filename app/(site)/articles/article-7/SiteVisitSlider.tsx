"use client";

import { useEffect } from "react";

export function SiteVisitSlider({ scope = ".a7-layout" }: { scope?: string }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(scope);
    if (!root) return;
    const slider = root.querySelector<HTMLElement>("[data-a7-slider]");
    if (!slider) return;
    const track = slider.querySelector<HTMLElement>("[data-a7-track]");
    const prevBtn = slider.querySelector<HTMLButtonElement>("[data-a7-prev]");
    const nextBtn = slider.querySelector<HTMLButtonElement>("[data-a7-next]");
    if (!track) return;

    let rafId = 0;
    let animStart = 0;
    let animFrom = 0;
    let animDelta = 0;
    let isAnimating = false;
    const GLIDE_DURATION_MS = 220;

    const getHalfWidth = () => track.scrollWidth / 2;

    const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const tick = (now: number) => {
      if (isAnimating) {
        const elapsed = now - animStart;
        const progress = Math.min(1, elapsed / GLIDE_DURATION_MS);
        const eased = easeInOutCubic(progress);
        const half = getHalfWidth();
        let nextPos = animFrom + animDelta * eased;
        if (half > 0) {
          if (nextPos >= half) nextPos -= half;
          else if (nextPos < 0) nextPos += half;
        }
        track.scrollLeft = nextPos;
        if (progress >= 1) {
          isAnimating = false;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const stepBy = (dir: -1 | 1) => {
      const firstSlide = track.querySelector<HTMLElement>(".a7-slider__slide");
      const gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || "18") || 18;
      const slideWidth = firstSlide ? firstSlide.getBoundingClientRect().width + gap : 420;
      const half = getHalfWidth();
      let startPos = track.scrollLeft;
      if (dir < 0 && startPos < slideWidth && half > 0) {
        startPos += half;
        track.scrollLeft = startPos;
      }
      const queuedTarget = isAnimating ? animFrom + animDelta : startPos;
      animFrom = startPos;
      animDelta = queuedTarget + dir * slideWidth - startPos;
      animStart = performance.now();
      isAnimating = true;
    };

    const onPrev = () => stepBy(-1);
    const onNext = () => stepBy(1);
    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
    };
  }, [scope]);

  return null;
}
