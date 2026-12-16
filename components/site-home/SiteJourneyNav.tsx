"use client";

import { useEffect, useState } from "react";

const ITEMS = ["Learn", "Practice", "Experience", "Start Your Career"];
/** A card becomes current once its top passes this distance from the top of the viewport. */
const LINE = 555;
/**
 * Progress line (measured on live): the red filler slides down the 394px track while a 1374px span that
 * ends 19px below the bottom of the cards scrolls past the middle of the viewport.
 */
const TRACK = { overhang: 19, length: 1374, travel: 394 };

function Chevron() {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M184.49,136.49l-80,80a12,12,0,0,1-17-17L159,128,87.51,56.49a12,12,0,1,1,17-17l80,80A12,12,0,0,1,184.49,136.49Z" />
    </svg>
  );
}

/**
 * Sticky sidebar for "From classroom to career". A red line with the plane at its tip grows down the
 * track as the cards scroll by. Highlights the item for the last card whose top has passed the line;
 * nothing is highlighted before the first card gets there, and (as on the live site)
 * the last item ("Start Your Career") never becomes active.
 */
export function SiteJourneyNav({ plane }: { plane: string }) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".hx-card"));
    const list = document.querySelector<HTMLElement>(".hx__cards");
    const fill = document.querySelector<HTMLElement>(".hx-side__fill");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (list && fill) {
        const start = list.getBoundingClientRect().bottom + TRACK.overhang - TRACK.length - window.innerHeight / 2;
        const p = Math.min(1, Math.max(0, -start / TRACK.length));
        fill.style.transform = `translateY(${(p * TRACK.travel).toFixed(2)}px)`;
      }
      let k = -1;
      cards.forEach((c, i) => {
        if (c.getBoundingClientRect().top < LINE) k = i;
      });
      setActive(k === cards.length - 1 ? -1 : k);
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hx-side">
      {ITEMS.map((label, i) => (
        <a key={label} className={i === active ? "hx-side__item is-active" : "hx-side__item"} href={`#journey-${i + 1}`}>
          <Chevron />
          <p>{label}</p>
        </a>
      ))}
      <div className="hx-side__track">
        <div className="hx-side__line">
          <div className="hx-side__fill">
            <img className="hx-side__plane" src={plane} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
}
