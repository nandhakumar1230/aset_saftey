"use client";

import { useEffect, useState } from "react";

type Item = { id: string; text: string; level: 2 | 3 };

/**
 * "On this page": the article's headings, sticky beside the text on wide screens. The section being read is
 * highlighted (works without scripts as a plain list of anchors).
 */
export function Toc({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  if (items.length < 2) return null;
  return (
    <nav className="bl-toc" aria-label="On this page">
      <p className="bl-toc__title">On this page</p>
      <ol>
        {items.map((i) => (
          <li key={i.id} className={`bl-toc__l${i.level}${active === i.id ? " is-active" : ""}`}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
