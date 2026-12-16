"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { SearchEntry } from "./searchIndex";

const MAX = 8;
const tokens = (q: string) => q.toLowerCase().match(/[a-z0-9₹+]+/g) ?? [];

/** Ranks entries that contain every query word, weighting title, then snippet, then page text. */
function search(index: SearchEntry[], q: string) {
  const qs = tokens(q);
  if (!qs.length) return [];
  const scored: [number, SearchEntry][] = [];
  for (const e of index) {
    const title = ` ${tokens(e.title).join(" ")} `;
    const snippet = ` ${tokens(e.snippet).join(" ")} `;
    const words = ` ${e.words} `;
    let score = 0;
    let all = true;
    for (const t of qs) {
      // Words of 1-3 letters ("ca", "mba", "iv") must match whole words; longer ones match word starts.
      const key = t.length <= 3 ? ` ${t} ` : ` ${t}`;
      const inWords = words.includes(key);
      const inTitle = title.includes(key);
      const inSnippet = snippet.includes(key);
      if (!inWords && !inTitle && !inSnippet) {
        all = false;
        break;
      }
      score += (inTitle ? 6 : 0) + (inSnippet ? 2 : 0) + (inWords ? 1 : 0);
    }
    if (!all) continue;
    if (title.includes(` ${qs.join(" ")}`)) score += 8;
    if (e.kind === "Department" || e.kind === "Page") score += 1;
    scored.push([score, e]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map(([, e]) => e);
}

/** Wraps the query words found in `text` in <mark>. */
function Highlight({ text, q }: { text: string; q: string }) {
  const qs = tokens(q).filter((t) => t.length > 1);
  if (!qs.length) return <>{text}</>;
  const re = new RegExp(`(${qs.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return (
    <>
      {text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}
    </>
  );
}

/**
 * The search pill with live results: typing lists matching pages, departments, blog articles, news and FAQ
 * answers underneath (arrow keys move between them, Enter opens one, Escape clears).
 */
export function SiteSearchBox({ index: initial, orb, refreshUrl }: { index: SearchEntry[]; orb: string; refreshUrl?: string }) {
  // The build-time index, replaced on first use by the current one (articles published since the build).
  const [index, setIndex] = useState(initial);
  const refreshed = useRef(false);
  const refresh = () => {
    if (!refreshUrl || refreshed.current) return;
    refreshed.current = true;
    fetch(refreshUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((fresh: SearchEntry[] | null) => {
        if (Array.isArray(fresh) && fresh.length) setIndex(fresh);
      })
      .catch(() => {});
  };
  const [q, setQ] = useState("");
  const deferred = useDeferredValue(q);
  const results = useMemo(() => search(index, deferred), [index, deferred]);
  const listId = useId();
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const shown = results.slice(0, MAX);
  const open = deferred.trim().length > 0;

  const input = useRef<HTMLInputElement>(null);
  // Phones: a placeholder short enough to show in full beside the search button.
  useEffect(() => {
    if (input.current && window.matchMedia("(max-width: 809.98px)").matches) input.current.placeholder = "Search programs & courses...";
  }, []);
  // Arrow keys move between the input and the result links; Escape clears and returns to the input.
  const onKey = (e: KeyboardEvent<HTMLElement>, from: number) => {
    const n = shown.length;
    if (e.key === "ArrowDown" && n) {
      e.preventDefault();
      links.current[(from + 1) % n]?.focus();
    } else if (e.key === "ArrowUp" && n) {
      e.preventDefault();
      if (from <= 0) input.current?.focus();
      else links.current[from - 1]?.focus();
    } else if (e.key === "Escape") {
      setQ("");
      input.current?.focus();
    }
  };

  return (
    <div className={open ? "search-box is-open" : "search-box"}>
      <form
        className="search-pill"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          links.current[0]?.click();
        }}
      >
        <label className="sr-only" htmlFor="home-search">
          Search the ASET website
        </label>
        <input
          id="home-search"
          className="f-cond"
          type="search"
          placeholder={"Search for Programs, Services & Course Details..."}
          autoComplete="off"
          ref={input}
          aria-controls={listId}
          aria-describedby={`${listId}-count`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => onKey(e, -1)}
          onFocus={refresh}
        />
        <button className="search-pill__btn" type="submit" aria-label="Search">
          <span className="search-pill__orb" aria-hidden="true">
            <img src={orb} alt="" />
          </span>
          <span className="search-pill__label">
            Search
            <span className="search-pill__dots" aria-hidden="true">
              <i>.</i>
              <i>.</i>
              <i>.</i>
            </span>
          </span>
        </button>
      </form>
      <div className="search-results" hidden={!open}>
        <p className="search-results__count" id={`${listId}-count`} role="status">
          {open && (results.length ? `${results.length} result${results.length > 1 ? "s" : ""} for “${deferred.trim()}”` : `No results for “${deferred.trim()}”. Try a course name, such as aviation, logistics or MBA.`)}
        </p>
        <ul id={listId} aria-label="Search results">
          {shown.map((r, i) => (
            <li key={`${r.url}-${r.title}`}>
              <Link
                href={r.url}
                prefetch={false}
                ref={(el) => {
                  links.current[i] = el;
                }}
                className="search-hit"
                onKeyDown={(e) => onKey(e, i)}
              >
                <span className="search-hit__kind">{r.kind}</span>
                <span className="search-hit__title">
                  <Highlight text={r.title} q={deferred} />
                </span>
                <span className="search-hit__snippet">
                  <Highlight text={r.snippet} q={deferred} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
