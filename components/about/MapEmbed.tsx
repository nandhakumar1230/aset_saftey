"use client";

import { useState } from "react";

/** A Google Map that loads only on click: a static preview first, so pages never load three map iframes. */
export function MapEmbed({ src, title }: { src: string; title: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="ab-map">
      {on ? (
        <iframe src={src} title={title} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <button type="button" className="ab-map__preview" onClick={() => setOn(true)}>
          <svg viewBox="0 0 320 200" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
            <rect width="320" height="200" className="ab-map__land" />
            <path d="M-10 140 C 60 120 100 160 170 130 S 280 90 330 110" className="ab-map__road" />
            <path d="M40 -10 C 70 60 60 120 110 210" className="ab-map__road ab-map__road--thin" />
            <path d="M210 -10 C 200 60 240 120 220 210" className="ab-map__road ab-map__road--thin" />
            <path d="M160 64c-15 0-26 11-26 25 0 19 26 45 26 45s26-26 26-45c0-14-11-25-26-25z" className="ab-map__pin" />
            <circle cx="160" cy="89" r="9" fill="#fff" />
          </svg>
          <span className="ab-map__label">Load map</span>
        </button>
      )}
    </div>
  );
}
