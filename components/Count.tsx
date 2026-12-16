"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef, type ElementType } from "react";

type CountProps = {
  /** Final value, as a string so the number of decimals is preserved ("4.5" counts with one decimal). */
  value: string;
  /** Shown before the number, e.g. "₹2.64–" for a range ending at the value. */
  prefix?: string;
  suffix?: string;
  /** Animation length in ms. */
  duration?: number;
  as?: ElementType;
} & Omit<ComponentPropsWithoutRef<"span">, "children">;

/**
 * Counts up from 0 once the element is 40% visible. The final value is in the server-rendered HTML (for
 * search engines and readers without JS); the client resets it to 0 just before counting. Numbers are
 * plain digits ("5000+"), as written in ASET's copy.
 */
export function Count({ value, prefix = "", suffix = "", duration = 1800, as: Tag = "span", ...rest }: CountProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const end = parseFloat(value);
    const decimals = (value.split(".")[1] || "").length;
    const fmt = (v: number) =>
      prefix +
      v.toFixed(decimals) + suffix;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    // Already on screen when the page loads: leave the final value rather than flash 0.
    const r = el.getBoundingClientRect();
    if (!reduce && r.top > innerHeight) el.textContent = fmt(0);
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (reduce) {
          el.textContent = fmt(end);
          return;
        }
        const t0 = performance.now();
        const tick = (now: number) => {
          const k = Math.min(1, (now - t0) / duration);
          el.textContent = fmt(end * (1 - Math.pow(1 - k, 4)));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, prefix, suffix, duration]);

  return (
    <Tag ref={ref} {...rest}>
      {`${prefix}${value}${suffix}`}
    </Tag>
  );
}
