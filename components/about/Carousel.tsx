"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

type Props<T> = {
  items: T[];
  /** Renders one card. `clone` is true for the repeated copies that make the loop seamless: they must not be focusable. */
  renderItem: (item: T, index: number, clone: boolean) => ReactNode;
  getKey: (item: T) => string;
  label: string;
  /** Drift speed in px/s. */
  speed?: number;
  /** Extra pause from the parent (e.g. a lightbox or a playing video). */
  paused?: boolean;
  className?: string;
};

const DOTS_MAX = 8;
const TWEEN_MS = 520;

/**
 * A flowing card carousel for the About pages' photos and videos. The cards drift slowly and loop seamlessly
 * (the set repeats as needed); they can be dragged or swiped, stepped with the prev/next buttons, or jumped to
 * with the dots. The drift pauses on hover, keyboard focus, touch, while off screen and with the pause button,
 * and never runs under reduced motion. Images inside stay lazy: only cards near the viewport load.
 */
export function Carousel<T>({ items, renderItem, getKey, label, speed = 26, paused = false, className }: Props<T>) {
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const setW = useRef(0);
  const pos = useRef<number[]>([]);
  const tween = useRef<{ from: number; to: number; t0: number } | null>(null);
  const drag = useRef<{ x: number; start: number; moved: boolean; id: number } | null>(null);
  const holds = useRef({ hover: false, focus: false, touch: 0, offscreen: true });
  const [sets, setSets] = useState(2);
  const [current, setCurrent] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const n = items.length;
  const itemsKey = items.map(getKey).join("|");

  // Measure one set (its width and each card's start) and repeat the set until the loop covers the view.
  const measure = useCallback(() => {
    const t = track.current;
    const v = view.current;
    if (!t || !v) return;
    const first = t.children[0] as HTMLElement | undefined;
    if (!first) return;
    setW.current = first.offsetWidth;
    pos.current = Array.from(first.children).map((c) => (c as HTMLElement).offsetLeft);
    const need = Math.max(2, Math.ceil(v.clientWidth / Math.max(1, setW.current)) + 1);
    setSets((s) => (s === need ? s : need));
  }, []);

  useEffect(() => {
    offset.current = 0;
    tween.current = null;
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current?.children[0]) ro.observe(track.current.children[0]);
    if (view.current) ro.observe(view.current);
    return () => ro.disconnect();
  }, [itemsKey, measure]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Only drift while on screen.
  useEffect(() => {
    const v = view.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (holds.current.offscreen = !e.isIntersecting));
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const wrap = (x: number) => {
    const w = setW.current;
    return w > 0 ? ((x % w) + w) % w : 0;
  };

  const indexAt = (x: number) => {
    const p = pos.current;
    let i = 0;
    for (let k = 0; k < p.length; k++) if (p[k] <= x + 2) i = k;
    return i;
  };

  // The animation loop: drift, tween and drag all write `offset`; the track follows it.
  const stopped = paused || userPaused || reduce;
  const stoppedRef = useRef(stopped);
  useEffect(() => {
    stoppedRef.current = stopped;
  }, [stopped]);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const h = holds.current;
      if (tween.current) {
        const { from, to, t0 } = tween.current;
        const k = reduce ? 1 : Math.min(1, (now - t0) / TWEEN_MS);
        offset.current = from + (to - from) * (1 - Math.pow(1 - k, 3));
        if (k >= 1) tween.current = null;
      } else if (!drag.current && !stoppedRef.current && !h.hover && !h.focus && !h.offscreen && now > h.touch) {
        offset.current += (speed * dt) / 1000;
      }
      const x = wrap(offset.current);
      if (!tween.current && !drag.current) offset.current = x;
      if (track.current) track.current.style.transform = `translate3d(${-x}px, 0, 0)`;
      const i = indexAt(x);
      setCurrent((c) => (c === i ? c : i));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [speed, reduce]);

  const goTo = (target: number, exact = false) => {
    // Take the short way round the loop, unless the real (first-set) card must be the one on screen.
    const w = setW.current;
    const from = wrap(offset.current);
    let to = target;
    if (!exact && w > 0 && Math.abs(to - from) > w / 2) to += to > from ? -w : w;
    tween.current = { from, to, t0: performance.now() };
  };
  const step = (d: number) => {
    const p = pos.current;
    if (!p.length) return;
    const x = wrap(offset.current);
    const i = indexAt(x);
    if (d > 0) goTo(i + 1 < p.length ? p[i + 1] : setW.current);
    else goTo(x - p[i] > 4 ? p[i] : p[(i - 1 + p.length) % p.length] - (i === 0 ? setW.current : 0));
  };

  return (
    <div
      className={`ab-car${className ? ` ${className}` : ""}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onFocus={(e) => {
        holds.current.focus = true;
        // Bring a focused card fully into view.
        const card = (e.target as HTMLElement).closest<HTMLElement>("[data-car-i]");
        const v = view.current;
        if (card && v && card.parentElement === track.current?.children[0]) {
          const left = card.offsetLeft;
          const x = wrap(offset.current);
          if (left < x || left + card.offsetWidth > x + v.clientWidth) goTo(Math.max(0, left - v.clientWidth * 0.06), true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) holds.current.focus = false;
      }}
    >
      <div
        className="ab-car__view"
        ref={view}
        onPointerEnter={(e) => e.pointerType === "mouse" && (holds.current.hover = true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && (holds.current.hover = false)}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          tween.current = null;
          drag.current = { x: e.clientX, start: offset.current, moved: false, id: e.pointerId };
          if (e.pointerType !== "mouse") holds.current.touch = Infinity;
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) > 6) {
            d.moved = true;
            view.current?.setPointerCapture(e.pointerId);
          }
          if (d.moved) offset.current = d.start - dx;
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (e.pointerType !== "mouse") holds.current.touch = performance.now() + 2500;
          if (!d) return;
          if (d.moved) view.current?.releasePointerCapture(e.pointerId);
          // Keep `moved` until the click that follows a drag has been swallowed.
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerCancel={() => {
          drag.current = null;
          holds.current.touch = performance.now() + 2500;
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        // Focusing a card makes the browser scroll this clipped box; the track's transform does the moving instead.
        onScroll={(e) => {
          e.currentTarget.scrollLeft = 0;
        }}
      >
        <div className="ab-car__track" ref={track}>
          {Array.from({ length: sets }, (_, s) => (
            <div key={s} className="ab-car__set" aria-hidden={s > 0 ? true : undefined}>
              {items.map((it, i) => (
                <div key={getKey(it)} className="ab-car__item" data-car-i={s === 0 ? i : undefined} role={s === 0 ? "group" : undefined} aria-roledescription={s === 0 ? "slide" : undefined} aria-label={s === 0 ? `${i + 1} of ${n}` : undefined}>
                  {renderItem(it, i, s > 0)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="ab-car__controls">
        <button type="button" className="ab-car__btn" onClick={() => step(-1)} aria-label="Previous">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        {n <= DOTS_MAX ? (
          <div className="ab-car__dots">
            {items.map((it, i) => (
              <button key={getKey(it)} type="button" className={i === current ? "is-active" : undefined} aria-label={`Go to ${i + 1} of ${n}`} aria-current={i === current ? true : undefined} onClick={() => goTo(pos.current[i] ?? 0)}>
                <span />
              </button>
            ))}
          </div>
        ) : (
          <div className="ab-car__progress" aria-hidden="true">
            <span className="ab-car__bar">
              <span style={{ width: `${((current + 1) / n) * 100}%` }} />
            </span>
            <span className="ab-car__count">
              {current + 1} / {n}
            </span>
          </div>
        )}
        <button type="button" className="ab-car__btn" onClick={() => step(1)} aria-label="Next">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
        {!reduce && (
          <button type="button" className="ab-car__btn ab-car__btn--pause" onClick={() => setUserPaused(!userPaused)} aria-pressed={userPaused} aria-label={userPaused ? "Play the slideshow" : "Pause the slideshow"}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {userPaused ? <path d="M8 5v14l11-7z" className="is-fill" /> : <path d="M9 5v14M15 5v14" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
