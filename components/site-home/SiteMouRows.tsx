"use client";

import { useEffect, useRef } from "react";

export type MouLogo = {
  src: string;
  /** Slot width (the logo is left-aligned inside it) and the logo's displayed size. */
  slot: number;
  w: number;
  h: number;
};

const GAP = 32;
/** Desktop and tablet: ticker offset = 0.6 * scrollY (measured on live), eased with a ~200ms lag. */
const SCROLL_FACTOR = 0.6;
const SMOOTH_TAU = 200;
/** Phones: the rows drift on their own at 50px/s instead (measured on live). */
const MOBILE_SPEED = 0.05;

const loopLength = (logos: MouLogo[]) => logos.reduce((s, l) => s + l.slot + GAP, 0);
/** Width of one logo set including its trailing gap, measured from the rendered track. */
const measureLoop = (track: HTMLElement, perSet: number) => {
  const a = track.children[0] as HTMLElement | undefined;
  const b = track.children[perSet] as HTMLElement | undefined;
  return a && b ? b.offsetLeft - a.offsetLeft : 0;
};

/**
 * MoU logo rows (rows 1 and 3 travel left, row 2 right, wrapping at each row's set length). On desktop
 * and tablet they don't move on their own but slide with page scroll; on phones they drift steadily.
 * With reduced motion they stay put.
 */
export function SiteMouRows({ rows }: { rows: MouLogo[][] }) {
  const tracks = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 809.98px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let loops: number[] = [];
    const measure = () => {
      loops = tracks.current.map((el, i) => (el ? measureLoop(el, rows[i].length) : 0) || loopLength(rows[i]));
    };
    measure();
    const target = () => window.scrollY * SCROLL_FACTOR;
    let cur = mobile.matches ? 0 : target();
    let last = performance.now();
    let raf = 0;
    let visible = false;
    const render = () => {
      tracks.current.forEach((el, i) => {
        if (!el) return;
        const loop = loops[i];
        const m = ((cur % loop) + loop) % loop;
        // rows 1 and 3 move left, row 2 moves right
        const x = i === 1 ? m - loop : -m;
        el.style.transform = `translate3d(${x.toFixed(2)}px, -50%, 0)`;
      });
    };
    const frame = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      raf = 0;
      if (reduce.matches) return;
      if (mobile.matches) {
        if (!visible) return;
        cur += dt * MOBILE_SPEED;
        render();
        raf = requestAnimationFrame(frame);
        return;
      }
      const t = target();
      cur += (t - cur) * (1 - Math.exp(-dt / SMOOTH_TAU));
      render();
      if (Math.abs(t - cur) > 0.05) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    const root = tracks.current[0]?.closest(".mou__rows");
    if (root) io.observe(root);
    render();
    const onScroll = () => {
      if (!mobile.matches) kick();
    };
    const onChange = () => {
      measure();
      if (!mobile.matches) cur = target();
      render();
      kick();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onChange);
    mobile.addEventListener("change", onChange);
    reduce.addEventListener("change", onChange);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onChange);
      mobile.removeEventListener("change", onChange);
      reduce.removeEventListener("change", onChange);
      cancelAnimationFrame(raf);
    };
  }, [rows]);

  return (
    <div className="mou__rows">
      {rows.map((logos, i) => {
        // enough copies to cover the visible width plus one full loop
        const copies = Math.max(3, Math.ceil(3200 / loopLength(logos)));
        return (
          <div className="mou__row" key={i}>
            <div className="mou__track" ref={(el) => void (tracks.current[i] = el)}>
              {Array.from({ length: copies }, (_, c) =>
                logos.map((l, k) => (
                  <div className="mou__logo" key={`${c}-${k}`} style={{ "--slot": `${l.slot}px` }} aria-hidden={c > 0 ? "true" : undefined}>
                    <img src={l.src} alt="" style={{ width: l.w, height: l.h }} />
                  </div>
                )),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
