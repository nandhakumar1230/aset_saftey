"use client";

import { useCallback, useEffect, useState } from "react";

export type Story = { quote: string; name: string; org: string; photo: string; tint: [string, string]; logo?: string };

const AUTOPLAY_MS = 5000;
/** Two copies of the stories (as on the live site), so cards never visibly jump across; at least 8 slots. */
const slotsFor = (n: number) => Math.max(8, n * 2);

/** Position of a card relative to the active one. */
function pos(offset: number, SLOTS: number) {
  switch (offset) {
    case 0:
      return "centre";
    case 1:
      return "right";
    case SLOTS - 1:
      return "left";
    case SLOTS - 2:
    case SLOTS - 3:
      return "far-left";
    default:
      return "far-right";
  }
}

function Chevron({ d }: { d: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * "Real success stories" coverflow (live "Testimonials"): a large centre card (quote + photo), smaller
 * photo cards either side, prev/next buttons and a dot bar whose active pill fills over the 5s autoplay.
 */
export function SiteStories({ stories }: { stories: Story[] }) {
  const [v, setV] = useState(0); // virtual index into the 8 slots
  const [cycle, setCycle] = useState(0); // restarts the progress fill + timer
  const n = stories.length;
  const SLOTS = slotsFor(n);

  const go = useCallback(
    (next: number) => {
      setV(((next % SLOTS) + SLOTS) % SLOTS);
      setCycle((c) => c + 1);
    },
    [SLOTS],
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(v + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [v, cycle, go]);

  const active = v % n;

  return (
    <div className="hs__stage">
      {Array.from({ length: SLOTS }, (_, c) => {
        const s = stories[c % n];
        const offset = (((c - v) % SLOTS) + SLOTS) % SLOTS;
        const p = pos(offset, SLOTS);
        return (
          <div
            key={c}
            className="hs-card"
            data-pos={p}
            aria-hidden={p === "centre" ? undefined : "true"}
            style={{ "--t1": s.tint[0], "--t2": s.tint[1] }}
          >
            <div className="hs-card__img">
              <img src={s.photo} alt={s.name} />
            </div>
            <div className="hs-card__content">
              <div className="hs-card__textcol">
                <div className="hs-card__text">
                  <div className="hs-card__quote">{s.quote}</div>
                  <div className="hs-card__rule">
                    <div className="hs-card__accent" />
                  </div>
                  <div className="hs-card__name">{s.name}</div>
                  <div className="hs-card__org">{s.org}</div>
                  {s.logo && <img className="hs-card__logo" src={s.logo} alt={`${s.org} logo`} />}
                </div>
              </div>
              <div className="hs-card__photo">
                <img src={s.photo} alt={s.name} />
              </div>
            </div>
          </div>
        );
      })}
      <div className="hs-controls">
        <button className="hs-controls__btn" type="button" aria-label="Previous story" onClick={() => go(v - 1)}>
          <Chevron d="M9 2.5 L4.5 7 L9 11.5" />
        </button>
        <div className="hs-controls__dots">
          {stories.map((s, i) =>
            i === active ? (
              <div key={`a${cycle}`} className="hs-dot hs-dot--active" aria-current="true">
                <div className="hs-dot__fill" />
              </div>
            ) : (
              <button
                key={i}
                className="hs-dot"
                type="button"
                aria-label={`Show story ${i + 1}`}
                onClick={() => go(v - active + i)}
              />
            ),
          )}
        </div>
        <button className="hs-controls__btn" type="button" aria-label="Next story" onClick={() => go(v + 1)}>
          <Chevron d="M5 2.5 L9.5 7 L5 11.5" />
        </button>
      </div>
    </div>
  );
}
