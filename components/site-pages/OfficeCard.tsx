import type { ReactNode } from "react";
import type { Line } from "@/lib/site-pages/contact";

/** An office's contact card: its name, address, labelled lines (tap-to-call and mailto links) and actions. */
export function OfficeCard({
  title,
  kicker,
  address,
  lines,
  children,
  headingLevel = 3,
}: {
  title: string;
  kicker?: string;
  address?: string[];
  lines: Line[];
  children?: ReactNode;
  headingLevel?: 2 | 3;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className="sp-office">
      {kicker && <p className="ab-eyebrow">{kicker}</p>}
      <H className="sp-office__title">{title}</H>
      {address && (
        <address className="sp-office__address">
          {address.map((a) => (
            <span key={a}>{a}</span>
          ))}
        </address>
      )}
      <dl className="sp-office__lines">
        {lines.map((l) => (
          <div key={l.label + l.value}>
            <dt>{l.label}</dt>
            <dd>{l.href ? <a href={l.href}>{l.value}</a> : l.value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </div>
  );
}
