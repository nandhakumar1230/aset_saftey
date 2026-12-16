"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

export type Story = {
  quote: string;
  name: string;
  org: string;
  photo: string;
  tint: [string, string];
  /** Company logo shown under the name. */
  logo?: string;
  /** Small source photo: shown as a round portrait on a tinted panel naming the airline. */
  portrait?: { airline: string };
};

const AUTOPLAY_MS = 5000;

function Chevron({ d }: { d: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Success stories as a layered carousel: the story in the spotlight sits in front at full size and the
 * others are layered behind it (smaller, offset to either side and dimmed) with their full card visible.
 * Prev/next buttons, swipe on touch, and a dot bar whose active pill fills over the 5s autoplay.
 */
export function HomeStories({ stories }: { stories: Story[] }) {
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0); // restarts the progress fill + timer
  const n = stories.length;
  const swipe = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback(
    (next: number) => {
      setActive(((next % n) + n) % n);
      setCycle((c) => c + 1);
    },
    [n],
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(active + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [active, cycle, go]);

  return (
    <div
      className="hs__stage"
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        const s = swipe.current;
        swipe.current = null;
        if (!s) return;
        const dx = e.clientX - s.x;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(active + (dx < 0 ? 1 : -1));
      }}
      onPointerCancel={() => (swipe.current = null)}
    >
      {stories.map((s, i) => {
        // Signed distance from the spotlight, wrapped so the deck is balanced on both sides.
        let d = (i - active + n) % n;
        if (d > n / 2) d -= n;
        const layer = Math.abs(d);
        return (
          <div
            key={s.name}
            className="hs-card"
            data-layer={layer > 2 ? "hidden" : layer}
            data-side={d < 0 ? "left" : d > 0 ? "right" : "centre"}
            aria-hidden={d === 0 ? undefined : "true"}
            onClick={d !== 0 ? () => go(i) : undefined}
            style={{ "--t1": s.tint[0], "--t2": s.tint[1], "--d": d, zIndex: 10 - layer } as CSSProperties}
          >
            <div className="hs-card__content">
              <div className="hs-card__textcol">
                <div className="hs-card__text">
                  <div className="hs-card__quote" data-len={s.quote.length > 290 ? "xxl" : s.quote.length > 200 ? "xl" : s.quote.length > 95 ? "l" : s.quote.length > 70 ? "m" : undefined}>
                    {s.quote}
                  </div>
                  <div className="hs-card__rule" />
                  <div className="hs-card__name">{s.name}</div>
                  <div className="hs-card__org">{s.org}</div>
                  {s.logo && <img className="hs-card__logo" src={s.logo} alt="" loading="lazy" decoding="async" />}
                </div>
              </div>
              <div className={`hs-card__photo${s.portrait ? " hs-card__photo--portrait" : ""}`}>
                <img src={s.photo} alt={s.name} loading="lazy" decoding="async" />
                {s.portrait && (
                  <span className="hs-card__airline">
                    <small>Placed at</small>
                    {s.portrait.airline}
                  </span>
                )}
              </div>
            </div>
            <div className="hs-card__veil" />
          </div>
        );
      })}
      <div className="hs-controls">
        <button className="hs-controls__btn" type="button" aria-label="Previous story" onClick={() => go(active - 1)}>
          <Chevron d="M9 2.5 L4.5 7 L9 11.5" />
        </button>
        <div className="hs-controls__dots">
          {stories.map((s, i) =>
            i === active ? (
              <div key={`a${cycle}`} className="hs-dot hs-dot--active" aria-current="true">
                <div className="hs-dot__fill" />
              </div>
            ) : (
              <button key={i} className="hs-dot" type="button" aria-label={`Show story ${i + 1}`} onClick={() => go(i)} />
            ),
          )}
        </div>
        <button className="hs-controls__btn" type="button" aria-label="Next story" onClick={() => go(active + 1)}>
          <Chevron d="M5 2.5 L9.5 7 L5 11.5" />
        </button>
      </div>
    </div>
  );
}
