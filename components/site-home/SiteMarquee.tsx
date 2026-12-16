"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";

type MarqueeProps = {
  /** Scroll speed in px/s. */
  speed?: number;
  trackStyle?: CSSProperties;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<"div">, "children">;

const MAX_SETS = 13;

/**
 * Infinite ticker (markup: .marquee > .marquee__track > items). The items are repeated until one half
 * of the track is at least as wide as the marquee, then that half is rendered a second time
 * (aria-hidden) and the CSS `marquee` animation slides the track by half its width.
 * Supports data-direction="right" and data-pause-hover like the original markup.
 */
export function SiteMarquee({ speed = 60, trackStyle, children, ...rest }: MarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [sets, setSets] = useState(1);
  const [dur, setDur] = useState<string>();
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<Record<string, unknown>>[];
  const perSet = items.length;

  // Decide how many copies of the items make up one half of the track.
  useEffect(() => {
    let cancelled = false;
    const fit = () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (cancelled || !root || !track || !perSet) return;
      const kids = track.children;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const first = kids[0] as HTMLElement;
      const nextSet = kids[perSet] as HTMLElement;
      // Width of one set including the gap that follows it.
      const period = nextSet.offsetLeft - first.offsetLeft;
      if (period <= 0) return;
      const needed = Math.ceil((root.clientWidth * 1.05 + gap) / period);
      setSets((s) => Math.min(MAX_SETS, Math.max(s, needed)));
    };
    (document.fonts?.ready ?? Promise.resolve()).then(fit);
    window.addEventListener("load", fit);
    window.addEventListener("resize", fit);
    return () => {
      cancelled = true;
      window.removeEventListener("load", fit);
      window.removeEventListener("resize", fit);
    };
  }, [perSet]);

  // Keep the loop duration proportional to the track width so the speed stays constant.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const update = () => setDur(`${track.scrollWidth / 2 / speed}s`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(track);
    return () => ro.disconnect();
  }, [sets, speed]);

  const copies: ReactNode[] = [];
  for (let half = 0; half < 2; half++) {
    for (let s = 0; s < sets; s++) {
      items.forEach((item, i) => {
        const key = `${half}-${s}-${i}`;
        copies.push(half === 0 ? cloneElement(item, { key }) : cloneElement(item, { key, "aria-hidden": "true" }));
      });
    }
  }

  return (
    <div ref={rootRef} data-marquee="" {...rest}>
      <div ref={trackRef} className="marquee__track" style={dur ? { ...trackStyle, "--dur": dur } : trackStyle}>
        {copies}
      </div>
    </div>
  );
}
