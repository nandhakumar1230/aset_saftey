"use client";

import { useState } from "react";
import { CAMPUSES, type Campus } from "@/lib/about/shared";
import { TN_PATH, TN_VIEWBOX, project } from "@/lib/about/tn";

type FindCard = { key: Campus["key"]; label: string; text: string; phones: string };

/**
 * "Find Your Campus": a drawn Tamil Nadu map with three pulsing pins beside the three campus cards. Hovering
 * a pin or a card highlights its partner; clicking either goes to that campus's section.
 */
export function CampusFinder({ cards }: { cards: FindCard[] }) {
  const [hot, setHot] = useState<Campus["key"] | null>(null);
  const label: Record<Campus["key"], [number, number, "start" | "end"]> = { chennai: [-14, 5, "end"], coimbatore: [14, 5, "start"], flying: [14, 5, "start"] };
  return (
    <div className="ab-finder">
      <svg className="ab-finder__map" viewBox={TN_VIEWBOX} role="group" aria-label="Map of ASET campuses in Tamil Nadu">
        <path d={TN_PATH} className="ab-finder__state" />
        {cards.map((c) => {
          const [x, y] = project(CAMPUSES[c.key].lonLat);
          const [lx, ly, anchor] = label[c.key];
          return (
            <a
              key={c.key}
              href={`#campus-${c.key}`}
              className={`ab-finder__pin${hot === c.key ? " is-hot" : ""}`}
              onPointerEnter={() => setHot(c.key)}
              onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(c.key)}
              onBlur={() => setHot(null)}
              aria-label={`${CAMPUSES[c.key].short}: go to ${c.label === CAMPUSES[c.key].short ? "the campus" : c.label}`}
            >
              <g transform={`translate(${x} ${y})`}>
                <circle r="22" className="ab-finder__pulse" />
                <circle r="8" className="ab-finder__dot" />
                <text x={lx} y={ly} textAnchor={anchor}>
                  {CAMPUSES[c.key].short}
                </text>
              </g>
            </a>
          );
        })}
      </svg>
      <ul className="ab-finder__cards">
        {cards.map((c) => (
          <li
            key={c.key}
            className={`ab-card ab-finder__card${hot === c.key ? " is-hot" : ""}`}
            onPointerEnter={() => setHot(c.key)}
            onPointerLeave={() => setHot(null)}
          >
            <p className="ab-eyebrow">{c.label}</p>
            <p className="ab-card__text">{c.text}</p>
            <a className="ab-finder__phone" href={`tel:${CAMPUSES[c.key].tel}`}>
              {c.phones}
            </a>
            <a className="ab-arrow" href={`#campus-${c.key}`}>
              View campus <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
