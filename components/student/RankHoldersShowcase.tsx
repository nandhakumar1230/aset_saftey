"use client";

import { optimizedImageWidth } from "@/lib/optimized-image-widths";
import type { RankBatch, RankPoster } from "@/lib/site-pages/rank-holders";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * 2026 Alagappa University Gold Medalist posters in a four-card grid. Clicking any card opens its full-size
 * poster in a keyboard-accessible lightbox (Escape closes, Arrow keys step, focus returns to the card).
 */
export function RankPostersGallery({ posters }: { posters: RankPoster[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = useRef<number | null>(null);

  const close = useCallback(() => {
    setOpen((cur) => {
      last.current = cur;
      return null;
    });
  }, []);

  const step = useCallback(
    (delta: number) => setOpen((cur) => (cur === null ? null : (cur + delta + posters.length) % posters.length)),
    [posters.length],
  );

  useEffect(() => {
    if (open === null) {
      if (last.current !== null) triggers.current[last.current]?.focus();
      return;
    }
    closeBtn.current?.focus();
    const targets = [
      document.getElementById("main"),
      document.querySelector<HTMLElement>("[data-nav]"),
      document.querySelector<HTMLElement>("footer"),
    ].filter((el): el is HTMLElement => Boolean(el));
    targets.forEach((el) => {
      el.inert = true;
    });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => {
      targets.forEach((el) => {
        el.inert = false;
      });
      document.body.style.overflow = prevOverflow;
      removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  const current = open === null ? null : posters[open];

  return (
    <>
      <ul className="rk-posters" data-stagger="70">
        {posters.map((p, i) => (
          <li key={p.id} className="rk-poster" data-reveal="up">
            <button
              type="button"
              ref={(el) => void (triggers.current[i] = el)}
              className="rk-poster__trigger"
              onClick={() => setOpen(i)}
              aria-haspopup="dialog"
              aria-label={`View gold medal poster for ${p.name}, ${p.programme}`}
            >
              <span className="rk-poster__img">
                <img
                  src={`/assets/img/${p.img}-640.webp`}
                  srcSet={`/assets/img/${p.img}-640.webp 640w, /assets/img/${p.img}.webp ${optimizedImageWidth(`/assets/img/${p.img}.webp`, p.w)}w`}
                  sizes="(max-width: 579px) 92vw, (max-width: 1199px) 45vw, 280px"
                  width={p.w}
                  height={p.h}
                  alt={p.alt}
                  loading={i < 2 ? "eager" : "lazy"}
                />
                <span className="rk-poster__zoom" aria-hidden="true">
                  View Poster
                </span>
              </span>
              <span className="rk-poster__body">
                <span className="rk-poster__kicker">
                  {p.batch} Batch · {p.year}
                </span>
                <span className="rk-poster__name">{p.name}</span>
                <span className="rk-poster__prog">{p.programme}</span>
                <span className="rk-poster__medal">★ {p.honour}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {current &&
        createPortal(
          <div className="css-about ab-portal">
            <div
              className="ab-lightbox rk-box"
              role="dialog"
              aria-modal="true"
              aria-label={`${current.name} - ${current.honour}`}
              onClick={(e) => e.target === e.currentTarget && close()}
            >
              <figure>
                <img src={`/assets/img/${current.img}.webp`} width={current.w} height={current.h} alt={current.alt} />
                <figcaption>
                  <strong>{current.name}</strong>
                  <span>
                    {current.programme} · {current.batch} ({current.honour})
                  </span>
                </figcaption>
              </figure>
              <button type="button" ref={closeBtn} className="ab-lightbox__btn ab-lightbox__close" onClick={close} aria-label="Close">
                ×
              </button>
              <button type="button" className="ab-lightbox__btn ab-lightbox__prev" onClick={() => step(-1)} aria-label="Previous poster">
                ‹
              </button>
              <button type="button" className="ab-lightbox__btn ab-lightbox__next" onClick={() => step(1)} aria-label="Next poster">
                ›
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/**
 * Year-wise Gold Medal Student List with batch filter pills (`All Batches`, 2026, 2025, 2024, 2023).
 * Without scripts, all graduating batches render cleanly in descending order.
 */
export function RankBatchLedger({ batches }: { batches: RankBatch[] }) {
  const [selectedYear, setSelectedYear] = useState<number | "all">("all");
  const totalCount = batches.reduce((sum, b) => sum + b.students.length, 0);
  const visible = selectedYear === "all" ? batches : batches.filter((b) => b.year === selectedYear);

  return (
    <div className="rk-ledger">
      <div className="ab-ptabs__list rk-tabs" role="group" aria-label="Filter rank holders by passed-out year">
        <button
          type="button"
          className={selectedYear === "all" ? "is-active" : undefined}
          aria-pressed={selectedYear === "all"}
          onClick={() => setSelectedYear("all")}
        >
          <span>All Batches</span>
          <span className="ab-ptabs__count">{totalCount}</span>
        </button>
        {batches.map((b) => (
          <button
            key={b.year}
            type="button"
            className={selectedYear === b.year ? "is-active" : undefined}
            aria-pressed={selectedYear === b.year}
            onClick={() => setSelectedYear(b.year)}
          >
            <span>{b.year} Batch</span>
            <span className="ab-ptabs__count">{b.students.length}</span>
          </button>
        ))}
      </div>

      <div className="rk-batches">
        {visible.map((batch) => (
          <article key={batch.year} className="ab-staff sp-staff rk-batch" aria-labelledby={`rk-year-${batch.year}`}>
            <header className="rk-batch__head">
              <div>
                <p className="rk-batch__eyebrow">Passed Out Batch · {batch.year}</p>
                <h3 className="rk-batch__title" id={`rk-year-${batch.year}`}>
                  {batch.heading}
                </h3>
              </div>
              <span className="rk-batch__badge">
                {batch.students.length} {batch.students.length === 1 ? "Rank Holder" : "Rank Holders"}
              </span>
            </header>

            <div className="rk-table-wrap">
              <table>
                <caption className="fm-sr">{batch.heading}</caption>
                <thead>
                  <tr>
                    <th scope="col">S.No</th>
                    <th scope="col">Student Name</th>
                    <th scope="col">Convocation Certificate Status</th>
                    <th scope="col">Course</th>
                  </tr>
                </thead>
                <tbody>
                  {batch.students.map((st) => (
                    <tr key={`${batch.year}-${st.sno}`}>
                      <td className="rk-sno">{String(st.sno).padStart(2, "0")}</td>
                      <th scope="row" className="ab-staff__name">
                        {st.name}
                      </th>
                      <td>
                        <span className="rk-status">★ {st.status}</span>
                      </td>
                      <td className="rk-course">{st.course}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
