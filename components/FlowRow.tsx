"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type FlowRowProps = {
  /** Number of distinct items; render(i, copy) draws item i in copy `copy` (copy 1 is the real one). */
  count: number;
  render: (i: number, copy: number) => ReactNode;
  /** Accessible name of the row. */
  label: string;
  /** Drift speed in px/s. */
  speed?: number;
  /** Hold the row still (e.g. while a video in it plays). */
  hold?: boolean;
  className?: string;
};

const SNAP_MS = 480;

/**
 * A row of cards that drifts slowly to the left on an endless loop (photo and video rows on the course
 * pages). The items are drawn in several copies side by side (copy 1 is the real, focusable one; the others
 * are aria-hidden) and the track is moved with a transform, wrapping by one copy's width, so the loop never
 * jumps. It pauses while hovered, focused or touched, and while `hold` is set. It can be dragged or swiped
 * (with a little momentum) and stepped with the arrow buttons; a focused card is brought into view. With
 * reduced motion it does not drift, but can still be dragged and stepped.
 */
export function FlowRow({ count, render, label, speed = 22, hold = false, className = "" }: FlowRowProps) {
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const holdRef = useRef(hold);
  const [copies, setCopies] = useState(3);
  useEffect(() => {
    holdRef.current = hold;
  }, [hold]);

  // Enough copies that the row stays full across the viewport while it wraps.
  useEffect(() => {
    const view = viewRef.current;
    const track = trackRef.current;
    if (!view || !track) return;
    const fit = () => {
      const set = track.children[0] as HTMLElement | undefined;
      if (!set || !set.offsetWidth) return;
      setCopies(Math.max(3, 2 + Math.ceil(view.clientWidth / set.offsetWidth)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(view);
    return () => ro.disconnect();
  }, [count]);

  // The motion: one rAF loop driving the track's transform.
  const api = useRef<{ step: (dir: number) => void; reveal: (el: HTMLElement) => void } | null>(null);
  useEffect(() => {
    const view = viewRef.current;
    const track = trackRef.current;
    if (!view || !track) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0; // track offset in px (<= 0)
    let period = 0; // one copy's width
    let hover = false;
    let focus = false;
    let touchUntil = 0;
    let visible = false;
    let raf = 0;
    let last = 0;
    let vel = 0; // momentum after a drag (px/s)
    let tween: { from: number; to: number; t0: number } | null = null;
    let drag: { id: number; x0: number; start: number; moved: boolean; lastX: number; lastT: number } | null = null;

    const measure = () => {
      const set = track.children[1] as HTMLElement | undefined;
      period = set ? set.offsetLeft - (track.children[0] as HTMLElement).offsetLeft : 0;
      if (period && x === 0) x = -period; // start on the real copy
    };
    const wrap = (v: number) => {
      if (!period) return v;
      while (v > -period * 0.5) v -= period;
      while (v < -period * 1.5) v += period;
      return v;
    };
    let shown = NaN;
    const apply = () => {
      if (x === shown) return;
      shown = x;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    };
    const running = () => visible || drag || tween || Math.abs(vel) > 1;
    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (tween) {
        const k = Math.min(1, (now - tween.t0) / SNAP_MS);
        const e = 1 - (1 - k) ** 3;
        x = tween.from + (tween.to - tween.from) * e;
        if (k >= 1) tween = null;
      } else if (!drag) {
        if (Math.abs(vel) > 1) {
          x += vel * dt;
          vel *= Math.exp(-dt * 4);
        } else if (!reduced.matches && !hover && !focus && !holdRef.current && now > touchUntil) {
          x -= speed * dt;
        }
      }
      // Wrap by whole copies (also shifting a running tween so it continues seamlessly).
      const w = wrap(x);
      if (w !== x && tween) {
        tween.from += w - x;
        tween.to += w - x;
      }
      x = w;
      apply();
      if (running()) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const itemWidth = () => {
      const first = track.querySelector<HTMLElement>("[data-flow-item]");
      if (!first) return 300;
      const gap = parseFloat(getComputedStyle(first.parentElement!).columnGap) || 0;
      return first.offsetWidth + gap;
    };
    api.current = {
      step(dir) {
        vel = 0;
        const base = tween ? tween.to : x;
        tween = { from: x, to: base - dir * itemWidth(), t0: performance.now() };
        kick();
      },
      // Bring a focused card fully into view.
      reveal(el) {
        const v = view.getBoundingClientRect();
        const r = el.getBoundingClientRect();
        let dx = 0;
        if (r.left < v.left + 8) dx = v.left + 8 - r.left;
        else if (r.right > v.right - 8) dx = v.right - 8 - r.right;
        if (!dx) return;
        vel = 0;
        tween = { from: x, to: x + dx, t0: performance.now() };
        kick();
      },
    };

    // Dragging and swiping (horizontal; vertical page scroll still works on touch via touch-action: pan-y).
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.pointerType === "touch") touchUntil = Infinity;
      tween = null;
      vel = 0;
      drag = { id: e.pointerId, x0: e.clientX, start: x, moved: false, lastX: e.clientX, lastT: performance.now() };
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        view.setPointerCapture(e.pointerId);
        view.classList.add("is-dragging");
      }
      if (!drag.moved) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.lastT) / 1000;
      vel = vel * 0.6 + ((e.clientX - drag.lastX) / dt) * 0.4;
      drag.lastX = e.clientX;
      drag.lastT = now;
      x = wrap(drag.start + dx);
      drag.start = x - dx;
      apply();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      view.classList.remove("is-dragging");
      if (e.pointerType === "touch") touchUntil = performance.now() + 2500;
      if (moved) {
        vel = Math.max(-1600, Math.min(1600, vel));
        // Swallow the click that follows a drag, so a dragged video card doesn't start playing.
        const stop = (ev: Event) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        view.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => view.removeEventListener("click", stop, { capture: true }), 0);
      } else vel = 0;
      kick();
    };
    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && (hover = true);
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hover = false;
      kick();
    };
    const onFocusIn = (e: FocusEvent) => {
      focus = true;
      if (e.target instanceof HTMLElement && view.contains(e.target)) api.current?.reveal(e.target.closest<HTMLElement>("[data-flow-item]") ?? e.target);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!view.contains(e.relatedTarget as Node | null)) {
        focus = false;
        kick();
      }
    };

    measure();
    apply();
    const ro = new ResizeObserver(() => {
      const before = period;
      measure();
      if (before && period && before !== period) x = wrap((x / before) * period);
      apply();
    });
    ro.observe(track);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) kick();
    });
    io.observe(view);
    view.addEventListener("pointerdown", onDown);
    view.addEventListener("pointermove", onMove);
    view.addEventListener("pointerup", onUp);
    view.addEventListener("pointercancel", onUp);
    view.addEventListener("pointerenter", onEnter);
    view.addEventListener("pointerleave", onLeave);
    view.addEventListener("focusin", onFocusIn);
    view.addEventListener("focusout", onFocusOut);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      view.removeEventListener("pointerdown", onDown);
      view.removeEventListener("pointermove", onMove);
      view.removeEventListener("pointerup", onUp);
      view.removeEventListener("pointercancel", onUp);
      view.removeEventListener("pointerenter", onEnter);
      view.removeEventListener("pointerleave", onLeave);
      view.removeEventListener("focusin", onFocusIn);
      view.removeEventListener("focusout", onFocusOut);
      api.current = null;
    };
  }, [speed, copies]);

  const sets: ReactNode[] = [];
  for (let c = 0; c < copies; c++) {
    sets.push(
      <ul key={c} className="flow__set" aria-hidden={c === 1 ? undefined : true}>
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flow__item" data-flow-item="">
            {render(i, c)}
          </li>
        ))}
      </ul>,
    );
  }

  return (
    <div className={`flow ${className}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={viewRef} className="flow__view">
        <div ref={trackRef} className="flow__track">
          {sets}
        </div>
      </div>
      <div className="flow__controls">
        <button type="button" className="flow__btn" aria-label="Previous" onClick={() => api.current?.step(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
        <button type="button" className="flow__btn" aria-label="Next" onClick={() => api.current?.step(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
