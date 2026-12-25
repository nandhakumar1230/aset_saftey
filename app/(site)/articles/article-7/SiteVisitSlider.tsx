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
    let paused = false;
    let pos = track.scrollLeft;
    let lastTime = performance.now();
    const GLIDE_DURATION_MS = 220;
    const SPEED_PX_PER_SEC = 48;

    const getHalfWidth = () => track.scrollWidth / 2;

    const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const half = getHalfWidth();

      if (isAnimating) {
        const elapsed = now - animStart;
        const progress = Math.min(1, elapsed / GLIDE_DURATION_MS);
        const eased = easeInOutCubic(progress);
        let nextPos = animFrom + animDelta * eased;
        if (half > 0) {
          if (nextPos >= half) nextPos -= half;
          else if (nextPos < 0) nextPos += half;
        }
        pos = nextPos;
        track.scrollLeft = pos;
        if (progress >= 1) {
          isAnimating = false;
        }
      } else if (!paused && half > 0) {
        pos += SPEED_PX_PER_SEC * dt;
        if (pos >= half) pos -= half;
        track.scrollLeft = pos;
      } else {
        pos = track.scrollLeft;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const stepBy = (dir: -1 | 1) => {
      const firstSlide = track.querySelector<HTMLElement>(".a7-slider__slide");
      const gap = parseFloat(window.getComputedStyle(track).columnGap || window.getComputedStyle(track).gap || "16") || 16;
      const slideWidth = firstSlide ? firstSlide.getBoundingClientRect().width + gap : 420;
      const half = getHalfWidth();
      let startPos = isAnimating ? pos : track.scrollLeft;
      if (dir < 0 && startPos < slideWidth && half > 0) {
        startPos += half;
        pos = startPos;
        track.scrollLeft = pos;
      }
      const queuedTarget = isAnimating ? animFrom + animDelta : startPos;
      animFrom = startPos;
      animDelta = queuedTarget + dir * slideWidth - startPos;
      animStart = performance.now();
      isAnimating = true;
    };

    const onPrev = () => stepBy(-1);
    const onNext = () => stepBy(1);
    const onPause = () => {
      paused = true;
    };
    const onResume = () => {
      paused = false;
      pos = track.scrollLeft;
      lastTime = performance.now();
    };
    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);
    slider.addEventListener("pointerenter", onPause);
    slider.addEventListener("pointerleave", onResume);
    slider.addEventListener("touchstart", onPause, { passive: true });
    slider.addEventListener("touchend", onResume, { passive: true });

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
      slider.removeEventListener("pointerenter", onPause);
      slider.removeEventListener("pointerleave", onResume);
      slider.removeEventListener("touchstart", onPause);
      slider.removeEventListener("touchend", onResume);
    };
  }, [scope]);

  return null;
}
