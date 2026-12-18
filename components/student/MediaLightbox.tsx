"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type LightboxSlide = {
  src: string;
  w: number;
  h: number;
  alt: string;
  label: string;
  heading: string;
  subtext: string;
};

/**
 * Keyboard-accessible portal lightbox shared across Student showcase galleries.
 * Traps focus via `inert`, supports Escape/Left/Right navigation, and restores trigger focus on close.
 */
export function useStudentLightbox(count: number) {
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = useRef<number | null>(null);

  const close = useCallback(() => {
    setOpen((cur) => {
      last.current = cur;
      return null;
    });
  }, []);

  const step = useCallback((delta: number) => setOpen((cur) => (cur === null ? null : (cur + delta + count) % count)), [count]);

  useEffect(() => {
    if (open === null) {
      if (last.current !== null) triggers.current[last.current]?.focus();
      return;
    }
    closeBtn.current?.focus();
    const targets = [
      document.getElementById("main"),
      document.querySelector<HTMLElement>("[data-nav]"),
      document.querySelector<HTMLElement>("footer"),
    ].filter((el): el is HTMLElement => Boolean(el));
    targets.forEach((el) => {
      el.inert = true;
    });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => {
      targets.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = prevOverflow;
      removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  return { open, setOpen, triggers, closeBtn, close, step };
}

export function StudentLightboxPortal({
  slide,
  closeBtn,
  onClose,
  onStep,
  prevLabel,
  nextLabel,
}: {
  slide: LightboxSlide | null;
  closeBtn: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onStep: (delta: number) => void;
  prevLabel: string;
  nextLabel: string;
}) {
  if (!slide) return null;
  return createPortal(
    <div className="css-about ab-portal">
      <div className="ab-lightbox rk-box" role="dialog" aria-modal="true" aria-label={slide.label} onClick={(e) => e.target === e.currentTarget && onClose()}>
        <figure>
          <img src={slide.src} width={slide.w} height={slide.h} alt={slide.alt} />
          <figcaption>
            <strong>{slide.heading}</strong>
            <span>{slide.subtext}</span>
          </figcaption>
        </figure>
        <button type="button" ref={closeBtn} className="ab-lightbox__btn ab-lightbox__close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <button type="button" className="ab-lightbox__btn ab-lightbox__prev" onClick={() => onStep(-1)} aria-label={prevLabel}>
          ‹
        </button>
        <button type="button" className="ab-lightbox__btn ab-lightbox__next" onClick={() => onStep(1)} aria-label={nextLabel}>
          ›
        </button>
      </div>
    </div>,
    document.body,
  );
}
