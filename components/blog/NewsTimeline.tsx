"use client";

import { optimizedImageWidth } from "@/lib/optimized-image-widths";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { formatDate } from "@/lib/blog";
import type { NewsItem } from "@/lib/blog/news";

/**
 * News & Events as a dated timeline of poster cards. A card opens its poster full size in a lightbox (arrow
 * keys step through, Escape closes, focus stays inside and returns to the card). A post with a full write-up
 * unfolds it under "Read the full story" (native <details>). The "Select time period" picker (the client's
 * design, p10) narrows the timeline to a year or a month. Without scripts every card shows in full.
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function NewsTimeline({ items: all }: { items: NewsItem[] }) {
  const years = useMemo(() => [...new Set(all.map((n) => Number(n.date.slice(0, 4))))].sort((a, b) => b - a), [all]);
  const [period, setPeriod] = useState<{ year: number; month: number | null; all: boolean }>({ year: years[0], month: null, all: true });
  const items = period.all ? all : all.filter((n) => Number(n.date.slice(0, 4)) === period.year && (period.month === null || Number(n.date.slice(5, 7)) - 1 === period.month));
  const has = (y: number, m: number) => all.some((n) => Number(n.date.slice(0, 4)) === y && Number(n.date.slice(5, 7)) - 1 === m);
  const yi = years.indexOf(period.year);
  const [open, setOpen] = useState<number | null>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const last = useRef<number | null>(null);

  const close = useCallback(() => {
    setOpen((o) => {
      last.current = o;
      return null;
    });
  }, []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) {
      if (last.current !== null) triggers.current[last.current]?.focus();
      return;
    }
    closeBtn.current?.focus();
    const main = document.getElementById("main");
    const header = document.querySelector<HTMLElement>("[data-nav]");
    const footer = document.querySelector<HTMLElement>("footer");
    const inert = [main, header, footer].filter((e): e is HTMLElement => !!e);
    inert.forEach((e) => (e.inert = true));
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => {
      inert.forEach((e) => (e.inert = false));
      document.body.style.overflow = prev;
      removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  const cur = open === null ? null : items[open];
  return (
    <>
      <div className="nw-period" role="group" aria-labelledby="nw-period-label">
        <div className="nw-period__head">
          <p className="nw-period__label" id="nw-period-label">
            Select time period
          </p>
          <p className="nw-period__year" aria-live="polite">
            {period.year}
          </p>
          <div className="nw-period__arrows">
            <button type="button" onClick={() => setPeriod({ year: years[yi + 1], month: null, all: false })} disabled={yi >= years.length - 1} aria-label="Earlier year">
              ‹
            </button>
            <button type="button" onClick={() => setPeriod({ year: years[yi - 1], month: null, all: false })} disabled={yi <= 0} aria-label="Later year">
              ›
            </button>
          </div>
        </div>
        <ul className="nw-period__months">
          {MONTHS.map((m, i) => (
            <li key={m}>
              <button
                type="button"
                aria-pressed={!period.all && period.month === i}
                disabled={!has(period.year, i)}
                onClick={() => setPeriod({ year: period.year, month: i, all: false })}
                aria-label={`${m} ${period.year}`}
              >
                {m}
              </button>
            </li>
          ))}
        </ul>
        <p className="nw-period__status" aria-live="polite">
          {period.all ? `All ${all.length} posts` : `${items.length} ${items.length === 1 ? "post" : "posts"} from ${period.month === null ? "" : `${MONTHS[period.month]} `}${period.year}`}
          {!period.all && (
            <button type="button" className="nw-period__all" onClick={() => setPeriod({ ...period, month: null, all: true })}>
              Show all
            </button>
          )}
        </p>
      </div>
      <ol className="nw-timeline">
        {items.map((n, i) => (
          <li key={n.id} id={n.id} className="nw-item">
            <p className="nw-when">
              <time dateTime={n.date}>{formatDate(n.date)}</time>
              <span>{n.kind}</span>
            </p>
            <article className="nw-card" aria-labelledby={`nw-${n.id}`}>
              <button type="button" ref={(el) => void (triggers.current[i] = el)} onClick={() => setOpen(i)} aria-haspopup="dialog" aria-label={`View poster: ${n.title}`}>
                <span className="nw-card__img" style={n.w > n.h ? { aspectRatio: `${n.w} / ${n.h}` } : undefined}>
                  <img src={`/assets/img/${n.img}-640.webp`} srcSet={`/assets/img/${n.img}-640.webp 640w, /assets/img/${n.img}.webp ${optimizedImageWidth(`/assets/img/${n.img}.webp`, 1600)}w`} sizes="(max-width: 810px) 90vw, 440px" width={n.w} height={n.h} alt="" loading={i === 0 ? "eager" : "lazy"} />
                </span>
              </button>
              <div className="nw-card__body">
                <h2 className="nw-card__title" id={`nw-${n.id}`}>
                  {n.title}
                </h2>
                <p className="nw-card__text">{n.text}</p>
                {n.more && (
                  <details className="nw-more">
                    <summary>Read the full story</summary>
                    {n.more.map((t) => (
                      <p key={t.slice(0, 40)}>{t}</p>
                    ))}
                    {n.photos && (
                      <ul className="nw-photos">
                        {n.photos.map((ph) => (
                          <li key={ph.img}>
                            <img src={`/assets/img/${ph.img}.webp`} width={ph.w} height={ph.h} alt={ph.alt} loading="lazy" />
                          </li>
                        ))}
                      </ul>
                    )}
                  </details>
                )}
                <span className="nw-card__zoom" aria-hidden="true">
                  Tap the {n.w > n.h ? "picture" : "poster"} to view it full size
                </span>
              </div>
            </article>
          </li>
        ))}
      </ol>
      {cur &&
        createPortal(
          <div className="css-about">
            <div className="nw-box" role="dialog" aria-modal="true" aria-label={cur.title} onClick={(e) => e.target === e.currentTarget && close()}>
              <figure>
                <img src={`/assets/img/${cur.img}.webp`} width={cur.w} height={cur.h} alt={`Poster: ${cur.title}. ${cur.text}`} />
                <figcaption>
                  {cur.title} · {formatDate(cur.date)}
                </figcaption>
              </figure>
              <button type="button" ref={closeBtn} className="nw-box__btn nw-box__close" onClick={close} aria-label="Close">
                ×
              </button>
              <button type="button" className="nw-box__btn nw-box__prev" onClick={() => step(-1)} aria-label="Previous poster">
                ‹
              </button>
              <button type="button" className="nw-box__btn nw-box__next" onClick={() => step(1)} aria-label="Next poster">
                ›
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
