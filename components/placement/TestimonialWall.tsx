"use client";

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Department } from "@/lib/testimonials";

export type WallCard = {
  name: string;
  quote: string;
  photo: string;
  company: string;
  dept: Department;
  course?: string;
  batch?: string;
};

const DEPTS: { key: Department | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "aviation", label: "Aviation" },
  { key: "logistics", label: "Logistics & Shipping" },
  { key: "safety", label: "Fire & Industrial Safety" },
];

/**
 * Alumni testimonial cards with a department filter and a search box (name, course, company or words in the
 * quote). Server-rendered in full, so every card shows without JavaScript.
 *
 * Layout: without JS the cards flow in CSS columns. With JS they are measured and dealt, tallest first, into
 * the currently shortest column (each column then keeps the list order), so the columns end at nearly the same height (CSS columns can only break between
 * cards, which left the last column hundreds of pixels longer). Re-dealt on filter, search and resize.
 */
export function TestimonialWall({ cards }: { cards: WallCard[] }) {
  const [dept, setDept] = useState<Department | "all">("all");
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return cards.filter(
      (c) => (dept === "all" || c.dept === dept) && (!needle || [c.name, c.course, c.batch, c.company, c.quote].join(" ").toLowerCase().includes(needle)),
    );
  }, [cards, dept, q]);
  const grid = useRef<HTMLUListElement>(null);
  const [width, setWidth] = useState(0);
  const shownKey = shown.map((c) => c.name).join("|");
  // The dealt columns are tagged with the filter and width they were measured for; anything else re-measures.
  const [layout, setLayout] = useState<{ key: string; cols: number[][] } | null>(null);
  const layoutKey = `${shownKey}@${width}`;
  const cols = layout && layout.key === layoutKey ? layout.cols : null;

  // Measure in the CSS-columns layout (same card width), then deal the cards into balanced columns.
  useLayoutEffect(() => {
    const el = grid.current;
    if (!el || cols) return;
    const n = parseInt(getComputedStyle(el).columnCount, 10) || 1;
    if (n < 2) return;
    const heights = Array.from(el.children).map((c) => (c as HTMLElement).offsetHeight);
    const out: number[][] = Array.from({ length: n }, () => []);
    const h = new Array(n).fill(0);
    // Tallest first into the shortest column (near-equal sums), then each column keeps the list order.
    heights
      .map((ht, i) => [ht, i] as const)
      .sort((a, b) => b[0] - a[0])
      .forEach(([ht, i]) => {
        const k = h.indexOf(Math.min(...h));
        out[k].push(i);
        h[k] += ht;
      });
    out.forEach((col) => col.sort((a, b) => a - b));
    setLayout({ key: layoutKey, cols: out });
  }, [cols, layoutKey]);

  useLayoutEffect(() => {
    const on = () => setWidth((w) => (w === window.innerWidth ? w : window.innerWidth));
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const card = (c: WallCard): ReactNode => (
    <li key={c.name} className="pl-tcard">
      <div className="pl-tcard__head">
        <img className="pl-tcard__photo" src={c.photo} alt={c.name} width={96} height={96} loading="lazy" />
        <div>
          <h3 className="pl-tcard__name">{c.name}</h3>
          <dl className="pl-tcard__meta">
            {c.course && (
              <div>
                <dt>Course</dt>
                <dd>{c.course}</dd>
              </div>
            )}
            {c.batch && (
              <div>
                <dt>Batch</dt>
                <dd>{c.batch}</dd>
              </div>
            )}
            <div>
              <dt>Placed in</dt>
              <dd>{c.company}</dd>
            </div>
          </dl>
        </div>
      </div>
      <blockquote className="pl-tcard__quote">{c.quote}</blockquote>
    </li>
  );
  const count = (k: Department | "all") => (k === "all" ? cards.length : cards.filter((c) => c.dept === k).length);

  return (
    <div className="pl-wall">
      <div className="pl-wall__bar">
        <div className="pl-wall__chips" role="group" aria-label="Filter by department">
          {DEPTS.map((d) => (
            <button key={d.key} type="button" aria-pressed={dept === d.key} className={dept === d.key ? "is-active" : undefined} onClick={() => setDept(d.key)}>
              {d.label} <span className="pl-wall__n">{count(d.key)}</span>
            </button>
          ))}
        </div>
        <label className="pl-wall__search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5" />
          </svg>
          <span className="sr-only">Search testimonials</span>
          <input type="search" placeholder="Search by name, course or company…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>
      <p className="pl-wall__status" role="status">
        {shown.length === cards.length ? `${cards.length} alumni stories` : `${shown.length} of ${cards.length} alumni stories`}
      </p>
      {cols ? (
        <div className="pl-wall__cols">
          {cols.map((col, k) => (
            <ul key={k} className="pl-wall__col">
              {col.map((i) => card(shown[i]))}
            </ul>
          ))}
        </div>
      ) : (
        <ul className="pl-wall__grid" ref={grid}>
          {shown.map(card)}
        </ul>
      )}
      {shown.length === 0 && (
        <p className="pl-wall__empty">
          No stories match. <button type="button" onClick={() => { setQ(""); setDept("all"); }}>Show all</button>
        </p>
      )}
    </div>
  );
}
