"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CareerPath } from "@/lib/about/overview";
import { Rich } from "./Rich";

/**
 * "Choose Your Career Path": six department rows like an accordion. Clicking or tapping a row opens it:
 * programme chips first, then the text clamped to 4 lines with "More", then the course link. (Rows don't open
 * on hover: the row above collapsing would shift the page under the pointer.)
 */
export function CareerPaths({ paths }: { paths: CareerPath[] }) {
  const [open, setOpen] = useState(0);
  const [full, setFull] = useState<number | null>(null);
  // "More" shows only when the open row's text is actually clipped by the 4-line clamp.
  const texts = useRef<(HTMLParagraphElement | null)[]>([]);
  const [clipped, setClipped] = useState(false);
  useEffect(() => {
    const el = texts.current[open];
    if (!el) return;
    const check = () => setClipped(el.scrollHeight > el.clientHeight + 2);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [open, full]);
  return (
    <ol className="ab-paths">
      {paths.map((p, i) => {
        const isOpen = open === i;
        return (
          <li
            key={p.n}
            className={`ab-path${isOpen ? " is-open" : ""}`}
          >
            <h3 className="ab-path__head">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`path-${p.n}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                <span className="ab-path__n">{p.n}</span>
                <span className="ab-path__name">
                  {p.highlight && p.name.includes(p.highlight) ? (
                    <>
                      {p.name.slice(0, p.name.indexOf(p.highlight))}
                      <span className="ab-path__highlight">{p.highlight}</span>
                      {p.name.slice(p.name.indexOf(p.highlight) + p.highlight.length)}
                    </>
                  ) : (
                    p.name
                  )}
                </span>
                <span className="ab-path__plus" aria-hidden="true" />
              </button>
            </h3>
            <div className="ab-path__body" id={`path-${p.n}`}>
              <div>
                <p className="ab-path__label">Programmes</p>
                <ul className="ab-chips">
                  {p.programmes.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <p className={`ab-path__text${full === i ? " is-full" : ""}`} id={`path-text-${p.n}`} ref={(el) => void (texts.current[i] = el)}>
                  <Rich text={p.text} />
                </p>
                <div className="ab-path__links">
                  {isOpen && full !== i && clipped && (
                    <button type="button" className="ab-arrow ab-arrow--quiet" aria-controls={`path-text-${p.n}`} aria-expanded={false} onClick={() => setFull(i)} tabIndex={isOpen ? 0 : -1}>
                      More <span aria-hidden="true">↓</span>
                    </button>
                  )}
                  <Link className="ab-arrow" href={p.href} tabIndex={isOpen ? 0 : -1}>
                    Explore {p.name} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
