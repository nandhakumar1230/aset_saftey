"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CATEGORIES, GALLERY, INSTAGRAM_PROFILE, galleryImage, type GalleryCategory, type GalleryItem } from "@/lib/about/gallery";
import { Carousel } from "./Carousel";

/**
 * A muted loop clip that plays only while it is on screen (never with reduced motion). Its poster and video
 * attach only when the card comes within about a screen of the viewport, so nothing downloads early.
 */
function LoopClip({ item }: { item: GalleryItem }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px" });
    nearIO.observe(v);
    return () => nearIO.disconnect();
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v || !near || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [near]);
  const src = galleryImage(item);
  return (
    <video
      ref={ref}
      src={near ? src.video : undefined}
      poster={near ? src.sm : undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-label={item.alt}
      width={960}
      height={540}
      draggable={false}
    />
  );
}

/**
 * "Life at ASET": the client's photos and clips as a flowing card carousel; category chips filter it. Each
 * category's Instagram reels are one "Watch on Instagram ↗" button plus numbered reel chips (no embeds).
 * Clicking a photo opens the lightbox, which renders in a portal, makes the rest of the page inert while open,
 * and returns focus to the photo on close. Clips play muted while their card is in view.
 */
export function Gallery() {
  const [cat, setCat] = useState<GalleryCategory | "all">("all");
  const [open, setOpen] = useState<number | null>(null);
  const shown = cat === "all" ? GALLERY : GALLERY.filter((g) => g.cat === cat);
  const category = CATEGORIES.find((c) => c.key === cat);

  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)), [shown.length]);
  const close = useCallback(() => setOpen(null), []);
  const dialog = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close, step]);

  useEffect(() => {
    if (!isOpen) return;
    document.documentElement.classList.add("ab-locked");
    // Everything but the lightbox is inert while it is open, so Tab stays inside it.
    const others = Array.from(document.body.children).filter((el) => !el.contains(dialog.current));
    others.forEach((el) => el.setAttribute("inert", ""));
    dialog.current?.focus();
    const opener = lastFocus.current;
    return () => {
      document.documentElement.classList.remove("ab-locked");
      others.forEach((el) => el.removeAttribute("inert"));
      opener?.focus({ preventScroll: true });
    };
  }, [isOpen]);

  const swipe = useRef<number | null>(null);
  const current = open === null ? null : shown[open];

  return (
    <div className="ab-gallery">
      <div className="ab-gallery__chips" role="toolbar" aria-label="Filter photos">
        {[{ key: "all" as const, label: "All" }, ...CATEGORIES].map((c) => (
          <button key={c.key} type="button" aria-pressed={cat === c.key} className={cat === c.key ? "is-active" : undefined} onClick={() => setCat(c.key)}>
            {c.label}
          </button>
        ))}
      </div>
      <div className="ab-gallery__insta">
        {category && category.instagram.length > 0 ? (
          category.instagram.map((ig) => (
            <div key={ig.label} className="ab-insta">
              <a className="ab-insta__btn" href={ig.urls[0]} target="_blank" rel="noopener noreferrer">
                {ig.label}: Watch on Instagram <span aria-hidden="true">↗</span>
              </a>
              {ig.urls.length > 1 &&
                ig.urls.map((u, i) => (
                  <a key={u} className="ab-insta__reel" href={u} target="_blank" rel="noopener noreferrer" aria-label={`${ig.label}, reel ${i + 1} of ${ig.urls.length} (Instagram)`}>
                    {i + 1}
                  </a>
                ))}
            </div>
          ))
        ) : (
          <div className="ab-insta">
            <a className="ab-insta__btn" href={INSTAGRAM_PROFILE} target="_blank" rel="noopener noreferrer">
              Recreational Activities: Watch on Instagram <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}
      </div>
      <Carousel
        label="Campus life photos and videos"
        className="ab-car--gallery"
        items={shown}
        getKey={(g) => g.slot}
        paused={current !== null}
        renderItem={(g, i, clone) =>
          g.video ? (
            <div className="ab-media ab-gallery__clip">
              <LoopClip item={g} />
            </div>
          ) : (
            <button
              type="button"
              className="ab-media"
              tabIndex={clone ? -1 : undefined}
              onClick={(e) => {
                lastFocus.current = e.currentTarget;
                setOpen(i);
              }}
              aria-label={`Open photo: ${g.alt}`}
            >
              <img src={galleryImage(g).sm} alt={g.alt} width={640} height={Math.round((640 * g.h) / g.w)} loading="lazy" draggable={false} />
            </button>
          )
        }
      />
      {current &&
        createPortal(
          <div className="css-about ab-portal">
          <div
            className="ab-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={current.alt}
            tabIndex={-1}
            ref={dialog}
            onClick={(e) => e.target === e.currentTarget && close()}
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerUp={(e) => {
              if (swipe.current === null) return;
              const dx = e.clientX - swipe.current;
              swipe.current = null;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            }}
          >
            <figure>
              {current.video ? (
                <video src={galleryImage(current).video} poster={galleryImage(current).lg} muted loop autoPlay playsInline controls />
              ) : (
                <img src={galleryImage(current).lg} alt={current.alt} />
              )}
              <figcaption>
                {current.alt} <span>{(open ?? 0) + 1} / {shown.length}</span>
              </figcaption>
            </figure>
            <button type="button" className="ab-lightbox__btn ab-lightbox__prev" onClick={() => step(-1)} aria-label="Previous photo">
              ←
            </button>
            <button type="button" className="ab-lightbox__btn ab-lightbox__next" onClick={() => step(1)} aria-label="Next photo">
              →
            </button>
            <button type="button" className="ab-lightbox__btn ab-lightbox__close" onClick={close} aria-label="Close">
              ×
            </button>
          </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
