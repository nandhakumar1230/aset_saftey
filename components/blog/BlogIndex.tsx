"use client";

import { useDeferredValue, useMemo, useState, useSyncExternalStore } from "react";
import { PostCard } from "./PostCard";
import type { PostCard as Card } from "@/lib/blog";

const PAGE = 12;
const noop = () => () => {};

/**
 * The article grid: category chips, a search over titles and excerpts, and "Load more". Without scripts every
 * card is listed (the filters need JS); with them, twelve at a time.
 */
export function BlogIndex({ posts, all, categories, basePath = "/blog" }: { posts: Card[]; all: Card[]; categories: readonly string[]; basePath?: string }) {
  const [cat, setCat] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  // False while rendering on the server (and hydrating): then every card is in the HTML.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  const q = useDeferredValue(query.trim().toLowerCase());
  // Changing a filter starts again from the first page.
  const pick = (c: string | null) => {
    setCat(c);
    setLimit(PAGE);
  };
  const search = (v: string) => {
    setQuery(v);
    setLimit(PAGE);
  };

  // Chip counts include the featured post shown above the grid.
  const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c, all.filter((p) => p.category === c).length])), [all, categories]);
  const shown = useMemo(
    () => posts.filter((p) => (!cat || p.category === cat) && (!q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q))),
    [posts, cat, q],
  );
  const visible = ready ? shown.slice(0, limit) : shown;

  return (
    <div className="bl-index">
      <div className="bl-filters">
        <div className="bl-chips" role="group" aria-label="Filter by category">
          <button type="button" className="bl-chip" aria-pressed={cat === null} onClick={() => pick(null)}>
            All <span>{all.length}</span>
          </button>
          {categories.map((c) => (
            <button key={c} type="button" className="bl-chip" aria-pressed={cat === c} onClick={() => pick(cat === c ? null : c)}>
              {c} <span>{counts[c]}</span>
            </button>
          ))}
        </div>
        <label className="bl-search">
          <span className="sr-only">Search articles</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input type="search" placeholder="Search articles…" value={query} onChange={(e) => search(e.target.value)} />
        </label>
      </div>
      <p className="bl-count" role="status" aria-live="polite">
        {shown.length === posts.length ? `${posts.length} articles` : `${shown.length} of ${posts.length} articles`}
      </p>
      {shown.length === 0 ? (
        <div className="bl-empty">
          <p>No articles match “{query}”.</p>
          <button
            type="button"
            className="ab-btn ab-btn--line"
            onClick={() => {
              search("");
              pick(null);
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="bl-grid">
          {visible.map((p) => (
            <li key={p.slug}>
              <PostCard post={p} basePath={basePath} />
            </li>
          ))}
        </ul>
      )}
      {ready && shown.length > limit && (
        <div className="bl-more">
          <button type="button" className="ab-btn ab-btn--red" onClick={() => setLimit((l) => l + PAGE)}>
            Load more articles <span>({shown.length - limit} more)</span>
          </button>
        </div>
      )}
    </div>
  );
}
