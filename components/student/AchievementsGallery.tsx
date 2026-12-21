"use client";

import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { AchievementPhoto } from "@/lib/site-pages/achievements";
import { StudentLightboxPortal, useStudentLightbox, type LightboxSlide } from "./MediaLightbox";

/**
 * Two-column gallery of achievement photographs. Clicking either photo opens it full size in a
 * keyboard-accessible lightbox.
 */
export function AchievementsGallery({ photos }: { photos: AchievementPhoto[] }) {
  const { open, setOpen, triggers, closeBtn, close, step } = useStudentLightbox(photos.length);
  const current = open === null ? null : photos[open];
  const slide: LightboxSlide | null = current
    ? {
        src: `/assets/img/${current.img}.webp`,
        w: current.w,
        h: current.h,
        alt: current.alt,
        label: current.title,
        heading: current.title,
        subtext: current.caption,
      }
    : null;

  return (
    <>
      <ul className="ach-grid" data-stagger="90">
        {photos.map((p, i) => (
          <li key={p.id} className="ach-card" data-reveal="up">
            <button
              type="button"
              ref={(el) => void (triggers.current[i] = el)}
              className="ach-card__trigger"
              onClick={() => setOpen(i)}
              aria-haspopup="dialog"
              aria-label={`View photo: ${p.title}`}
            >
              <span className="ach-card__img">
                <img
                  src={`/assets/img/${p.img}-640.webp`}
                  srcSet={`/assets/img/${p.img}-640.webp 640w, /assets/img/${p.img}.webp ${optimizedImageWidth(`/assets/img/${p.img}.webp`, p.w)}w`}
                  sizes="(max-width: 809px) 92vw, 540px"
                  width={p.w}
                  height={p.h}
                  alt={p.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                />
                <span className="rk-poster__zoom" aria-hidden="true">
                  View Photo
                </span>
              </span>
              <span className="ach-card__body">
                <span className="rk-poster__kicker">{p.meta}</span>
                <span className="ach-card__title">{p.title}</span>
                <span className="ach-card__cap">{p.caption}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <StudentLightboxPortal slide={slide} closeBtn={closeBtn} onClose={close} onStep={step} prevLabel="Previous photo" nextLabel="Next photo" />
    </>
  );
}
