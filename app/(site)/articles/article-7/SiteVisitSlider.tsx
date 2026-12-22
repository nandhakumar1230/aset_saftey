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

    let paused = false;
    let rafId = 0;
    let lastTime = 0;
    let animStart = 0;
    let animFrom = 0;
    let animDelta = 0;
    let isAnimating = false;
    const SPEED_PX_PER_SEC = 44;
    const GLIDE_DURATION_MS = 560;

    const getHalfWidth = () => track.scrollWidth / 2;

    const wrapScroll = () => {
      const half = getHalfWidth();
      if (half <= 0) return;
      if (track.scrollLeft >= half) {
        track.scrollLeft -= half;
      } else if (track.scrollLeft < 0) {
        track.scrollLeft += half;
      }
    };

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
      } else if (lastTime > 0 && !paused) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        track.scrollLeft += SPEED_PX_PER_SEC * dt;
        wrapScroll();
      }
      lastTime = now;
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
      animFrom = startPos;
      animDelta = dir * slideWidth;
      animStart = performance.now();
      isAnimating = true;
    };

    const onPrev = () => stepBy(-1);
    const onNext = () => stepBy(1);
    const onEnter = () => {
      paused = true;
    };
    const onLeave = () => {
      paused = false;
      lastTime = performance.now();
    };
    const onTouchStart = () => {
      paused = true;
      isAnimating = false;
    };
    const onTouchEnd = () => {
      paused = false;
      lastTime = performance.now();
    };

    prevBtn?.addEventListener("click", onPrev);
    nextBtn?.addEventListener("click", onNext);
    slider.addEventListener("mouseenter", onEnter);
    slider.addEventListener("mouseleave", onLeave);
    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchend", onTouchEnd, { passive: true });

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      prevBtn?.removeEventListener("click", onPrev);
      nextBtn?.removeEventListener("click", onNext);
      slider.removeEventListener("mouseenter", onEnter);
      slider.removeEventListener("mouseleave", onLeave);
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchend", onTouchEnd);
    };
  }, [scope]);

  return null;
}
