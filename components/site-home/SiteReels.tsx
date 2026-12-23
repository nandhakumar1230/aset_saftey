"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia(REDUCE).matches;
const subscribeNothing = () => () => {};

export type Reel = {
  title: string;
  /** Line under the title in the lightbox (as on live). */
  desc: string;
  thumb: string;
  youtubeId: string;
};

/** Measured from the live site: 66.5px/s leftwards; scale 1.12 at the strip centre down to 0.82 at 700px away. */
const SPEED = 0.0665;
const COPIES = 3;
/** Pointer travel (px) before a press on the strip becomes a drag rather than a click. */
const DRAG_START = 6;

const inlineSrc = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&rel=0&enablejsapi=1&playsinline=1`;
const lightboxSrc = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;

/** Sends a command to an embedded YouTube player (IFrame API over postMessage). */
const command = (frame: HTMLIFrameElement | null | undefined, func: string) =>
  frame?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "*");

function YouTubeLogo() {
  return (
    <svg className="reel__yt" viewBox="0 0 68 48" fill="none" aria-hidden="true">
      <path
        d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55C3.97 2.33 2.27 4.81 1.48 7.74.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.63-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z"
        fill="#FF0000"
      />
      <path d="M45 24 27 14v20" fill="#FFF" />
    </svg>
  );
}

const PlayIcon = () => (
  <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
    <path d="M3 2l9 5-9 5V2z" />
  </svg>
);
const PauseIcon = () => (
  <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
    <rect x="3" y="2" width="3" height="10" rx="0.8" />
    <rect x="8" y="2" width="3" height="10" rx="0.8" />
  </svg>
);
const MutedIcon = () => (
  <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
    <path d="M2 5h2l4-3v10L4 9H2V5z" />
    <line x1="10" y1="5" x2="13" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="13" y1="5" x2="10" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const SoundIcon = () => (
  <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
    <path d="M2 5h2l4-3v10L4 9H2V5z" />
    <path d="M10 4.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

type Playback = { paused: boolean; muted: boolean };

/**
 * Campus reels (live "Aset life"): an endless strip of YouTube reel cards scrolling left, scaled up toward
 * the centre, with drag-to-scroll, a "DRAG" cursor, a slight tilt on the hovered card and a Pause toggle.
 * As on live, a card's YouTube logo or play button plays the reel in the card (muted, looping), the sound
 * button unmutes it, and the expand button opens it in a lightbox.
 */
export function SiteReels({ reels }: { reels: Reel[] }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const frames = useRef(new Map<string, HTMLIFrameElement>());
  const reduceMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const [userPaused, setUserPaused] = useState<boolean | null>(null);
  const paused = userPaused ?? reduceMotion;
  const pausedRef = useRef(paused);
  const [playing, setPlaying] = useState<Record<string, Playback>>({});
  const [lightbox, setLightbox] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Strip motion, centre scaling and drag-to-scroll.
  useEffect(() => {
    const strip = stripRef.current;
    const track = trackRef.current;
    const cursor = cursorRef.current;
    if (!strip || !track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    let x = 0;
    let last = performance.now();
    let raf = 0;
    let press: { id: number; start: number; x0: number; dragging: boolean } | null = null;
    let suppressClick = false;

    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const loop = track.scrollWidth / COPIES;
      if (!pausedRef.current && !press?.dragging) x -= dt * SPEED;
      if (loop > 0) x = -(((-x % loop) + loop) % loop);
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
      const sr = strip.getBoundingClientRect();
      const mid = sr.left + sr.width / 2;
      cards.forEach((c) => {
        const cx = c.offsetLeft + x + c.offsetWidth / 2 + sr.left;
        const d = Math.min(1, Math.abs(cx - mid) / 700);
        c.style.setProperty("--s", (1.12 - d * 0.3).toFixed(4));
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      press = { id: e.pointerId, start: e.clientX, x0: x, dragging: false };
    };
    const showCursor = (e: PointerEvent) => {
      if (!cursor || !fine || e.pointerType !== "mouse") return;
      if (e.clientX === 0 && e.clientY === 0) return;
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      cursor.classList.add("is-on");
    };
    const onMove = (e: PointerEvent) => {
      showCursor(e);
      if (!press || e.pointerId !== press.id) return;
      const dx = e.clientX - press.start;
      if (!press.dragging && Math.abs(dx) > DRAG_START) {
        press.dragging = true;
        strip.setPointerCapture(e.pointerId);
      }
      if (press.dragging) x = press.x0 + dx;
    };
    const onUp = () => {
      if (press?.dragging) suppressClick = true;
      press = null;
    };
    // A drag that ends over a button must not also press it.
    const onClick = (e: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.stopPropagation();
      e.preventDefault();
    };
    const onEnter = (e: PointerEvent) => showCursor(e);
    const onLeave = () => cursor?.classList.remove("is-on");
    const onScroll = () => cursor?.classList.remove("is-on");
    strip.addEventListener("pointerdown", onDown);
    strip.addEventListener("pointermove", onMove);
    strip.addEventListener("pointerup", onUp);
    strip.addEventListener("pointercancel", onUp);
    strip.addEventListener("click", onClick, true);
    strip.addEventListener("pointerenter", onEnter);
    strip.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      strip.removeEventListener("pointerdown", onDown);
      strip.removeEventListener("pointermove", onMove);
      strip.removeEventListener("pointerup", onUp);
      strip.removeEventListener("pointercancel", onUp);
      strip.removeEventListener("click", onClick, true);
      strip.removeEventListener("pointerenter", onEnter);
      strip.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Lightbox: focus the close button, Escape closes, the page behind doesn't scroll, focus returns.
  useEffect(() => {
    if (lightbox === null) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      lastFocus.current?.focus();
    };
  }, [lightbox]);

  const play = (key: string) =>
    setPlaying((p) => {
      const cur = p[key];
      if (!cur) return { ...p, [key]: { paused: false, muted: true } };
      command(frames.current.get(key), cur.paused ? "playVideo" : "pauseVideo");
      return { ...p, [key]: { ...cur, paused: !cur.paused } };
    });
  const toggleSound = (key: string) =>
    setPlaying((p) => {
      const cur = p[key];
      // Not started yet: start it with sound (unmuted once the player has loaded, see onFrameLoad).
      if (!cur) return { ...p, [key]: { paused: false, muted: false } };
      command(frames.current.get(key), cur.muted ? "unMute" : "mute");
      return { ...p, [key]: { ...cur, muted: !cur.muted } };
    });
  const onFrameLoad = (key: string) => {
    if (playing[key] && !playing[key].muted) command(frames.current.get(key), "unMute");
  };
  const openLightbox = (i: number, from: HTMLElement) => {
    lastFocus.current = from;
    setLightbox(i);
  };

  const box = lightbox === null ? null : reels[lightbox];

  return (
    <div className="reels">
      <div className="reels__strip" id="gallery" ref={stripRef} role="region" aria-label="Campus life videos">
        <div className="reels__track" ref={trackRef}>
          {Array.from({ length: COPIES }, (_, copy) =>
            reels.map((r, i) => {
              const key = `${copy}-${i}`;
              const state = playing[key];
              const title = r.title.trim();
              return (
                <div
                  className={state ? "reel is-playing" : "reel"}
                  key={key}
                  role="group"
                  aria-label={title}
                  aria-hidden={copy ? "true" : undefined}
                  inert={copy > 0}
                >
                  <img src={r.thumb} alt="" draggable={false} />
                  {state && (
                    <iframe
                      className="reel__frame"
                      ref={(el) => {
                        if (el) frames.current.set(key, el);
                        else frames.current.delete(key);
                      }}
                      src={inlineSrc(r.youtubeId)}
                      title={title}
                      allow="autoplay; encrypted-media"
                      tabIndex={-1}
                      onLoad={() => onFrameLoad(key)}
                    />
                  )}
                  <button
                    className="reel__play"
                    type="button"
                    aria-label={`Play video: ${title}`}
                    tabIndex={state ? -1 : undefined}
                    onClick={() => play(key)}
                  >
                    <YouTubeLogo />
                  </button>
                  <button
                    className="reel__btn reel__btn--expand"
                    type="button"
                    aria-label={`Open ${title} in a lightbox`}
                    onClick={(e) => openLightbox(i, e.currentTarget)}
                  >
                    <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <path d="M9 2h3v3M5 12H2V9M2 2l4 4M12 12l-4-4" />
                    </svg>
                  </button>
                  <button
                    className="reel__btn reel__btn--play"
                    type="button"
                    aria-label={`${state && !state.paused ? "Pause" : "Play"} ${title}`}
                    onClick={() => play(key)}
                  >
                    {state && !state.paused ? <PauseIcon /> : <PlayIcon />}
                  </button>
                  <button
                    className="reel__btn reel__btn--mute"
                    type="button"
                    aria-label={`${state && !state.muted ? "Mute" : "Unmute"} ${title}`}
                    onClick={() => toggleSound(key)}
                  >
                    {state && !state.muted ? <SoundIcon /> : <MutedIcon />}
                  </button>
                </div>
              );
            }),
          )}
        </div>
      </div>
      <div className="reels__pause">
        <button type="button" aria-pressed={paused} onClick={() => setUserPaused(!paused)}>
          <span className="reels__pause-icon" aria-hidden="true">
            {paused ? "▸" : "⏸"}
          </span>
          <span>{paused ? "Autoplay" : "Pause"}</span>
        </button>
      </div>
      <div className="reels__cursor" ref={cursorRef} aria-hidden="true">
        <span>DRAG</span>
      </div>
      {mounted &&
        box &&
        createPortal(
          <div
            className="sh-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={box.title.trim()}
            data-lenis-prevent=""
            onClick={(e) => e.target === e.currentTarget && setLightbox(null)}
          >
            <div className="sh-lightbox__inner">
              <button className="sh-lightbox__close" type="button" aria-label="Close lightbox" ref={closeRef} onClick={() => setLightbox(null)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
              <iframe
                src={lightboxSrc(box.youtubeId)}
                title={box.title.trim()}
                allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="sh-lightbox__info" onClick={() => setLightbox(null)}>
              <p className="sh-lightbox__title">{box.title.trim()}</p>
              <p className="sh-lightbox__desc">{box.desc}</p>
              <p className="sh-lightbox__label">Press ESC or click outside to close</p>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
