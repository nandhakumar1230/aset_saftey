"use client";

import { useState } from "react";

/** Share the article: WhatsApp, LinkedIn, X, or copy the link. */
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, icon: "M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Zm4.6 11.9c-.2.6-1.1 1.1-1.6 1.2-.4.1-1 .1-1.6-.1-.4-.1-.8-.3-1.4-.5-2.5-1.1-4.1-3.6-4.2-3.8-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.5.2.5.3.1.2.1.6-.1 1.2Z" },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: "M6.5 8.8H3.7V20h2.8V8.8ZM5.1 4a1.6 1.6 0 1 0 0 3.3 1.6 1.6 0 0 0 0-3.3ZM20.3 13.6c0-3-1.6-4.9-4.2-4.9a3.6 3.6 0 0 0-3.2 1.7V8.8h-2.7V20H13v-5.8c0-1.6.6-2.8 2-2.8 1.5 0 1.8 1.2 1.8 2.9V20h2.8v-6.4Z" },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${t}&url=${u}`, icon: "M17.8 3.5h3l-6.6 7.5 7.7 10.2h-6l-4.7-6.2-5.4 6.2H2.7l7-8L2.4 3.5h6.2l4.3 5.7 4.9-5.7Zm-1.1 15.9h1.7L7.6 5.2H5.8l10.9 14.2Z" },
  ];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the address bar still works */
    }
  };
  return (
    <div className="bl-share">
      <p className="bl-share__title">Share this article</p>
      <ul>
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${l.label}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={l.icon} />
              </svg>
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copy} aria-label="Copy link to this article">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="bl-share__stroke">
              <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
            </svg>
          </button>
        </li>
      </ul>
      <p className="bl-share__status" role="status">
        {copied ? "Link copied" : ""}
      </p>
    </div>
  );
}
