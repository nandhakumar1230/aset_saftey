"use client";

import { useState } from "react";
import type { Leader } from "@/lib/about/overview";

/** A message paragraph; one that starts with "> " is a saying the text quotes, set as a pull quote. */
function Para({ text }: { text: string }) {
  return text.startsWith("> ") ? <blockquote className="ab-lead__pull">{text.slice(2)}</blockquote> : <p>{text}</p>;
}

/**
 * Leadership messages: CEO · Principal · Director tabs, each with a large portrait (sticky on desktop)
 * and the message's opening line as a pull quote. The first two paragraphs show; "Read the full message"
 * unfolds the rest. The CEO's Tamil couplet is set in Noto Serif Tamil (`tamilClass`, loaded on /about only).
 */
export function Leadership({ leaders, tamilClass }: { leaders: Leader[]; tamilClass: string }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const l = leaders[active];
  const select = (i: number) => {
    setActive(i);
    setOpen(false);
  };
  const lead = l.body.slice(0, 2);
  const rest = l.body.slice(2);
  return (
    <div className="ab-lead">
      <div className="ab-lead__tabs" role="tablist" aria-label="Leadership messages">
        {leaders.map((x, i) => (
          <button
            key={x.key}
            type="button"
            role="tab"
            id={`lead-tab-${x.key}`}
            aria-selected={i === active}
            aria-controls="lead-panel"
            className={i === active ? "is-active" : undefined}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                const n = (active + (e.key === "ArrowRight" ? 1 : leaders.length - 1)) % leaders.length;
                select(n);
                document.getElementById(`lead-tab-${leaders[n].key}`)?.focus();
              }
            }}
            tabIndex={i === active ? 0 : -1}
          >
            {x.tab}
          </button>
        ))}
      </div>
      <div className="ab-lead__panel" id="lead-panel" role="tabpanel" aria-labelledby={`lead-tab-${l.key}`} key={l.key}>
        <figure className="ab-lead__photo">
          <img src={l.photo} alt={l.name} width={540} height={810} style={l.photoPosition ? { objectPosition: l.photoPosition } : undefined} />
        </figure>
        <div className="ab-lead__body">
          <p className="ab-eyebrow">{l.role}</p>
          <blockquote className="ab-lead__quote">
            {l.quote.tamil && (
              <p className={`ab-lead__tamil ${tamilClass}`} lang="ta">
                {l.quote.tamil}
              </p>
            )}
            <p className="ab-lead__q">{l.quote.text}</p>
            {l.quote.source && (
              <cite lang={l.quote.tamil ? "ta" : undefined} className={l.quote.tamil ? tamilClass : undefined}>
                — {l.quote.source}
              </cite>
            )}
          </blockquote>
          <p className="ab-lead__name">{l.name}</p>
          {l.title && <p className="ab-lead__title">{l.title}</p>}
          <div className="ab-lead__text">
            {lead.map((p) => (
              <Para key={p.slice(0, 40)} text={p} />
            ))}
          </div>
          {rest.length > 0 && (
            <>
              <div className={`ab-lead__more ab-lead__text${open ? " is-open" : ""}`} id="lead-more">
                <div>
                  {rest.map((p) => (
                    <Para key={p.slice(0, 40)} text={p} />
                  ))}
                </div>
              </div>
              <button type="button" className="ab-arrow ab-lead__toggle" aria-expanded={open} aria-controls="lead-more" onClick={() => setOpen(!open)}>
                {open ? "Show less" : "Read the full message"} <span aria-hidden="true">{open ? "↑" : "↓"}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
