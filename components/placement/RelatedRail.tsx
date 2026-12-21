import Link from "next/link";
import { PLACEMENT_PAGES } from "@/lib/placement/pages";
import { PlIcon } from "./PlIcon";

/** "More from Placement": cards linking the other placement pages (the current one is left out). */
export function RelatedRail({ current, exclude = [] }: { current: string; exclude?: string[] }) {
  return (
    <section className="ab-section pl-rail" aria-labelledby="pl-rail-title">
      <div className="ab-wrap">
        <header className="ab-head" data-reveal="up">
          <p className="ab-eyebrow">Placement</p>
          <h2 className="ab-title ab-title--sm" id="pl-rail-title">
            More From Placement
          </h2>
        </header>
        <ul className="pl-rail__list">
          {PLACEMENT_PAGES.filter((p) => p.href !== current && !exclude.includes(p.href)).map((p) => (
            <li key={p.href}>
              <Link className="pl-rail__card" href={p.href} prefetch={false}>
                <span className="pl-icon">
                  <PlIcon name={p.icon} />
                </span>
                <span className="pl-rail__label">{p.label}</span>
                <span className="pl-rail__blurb">{p.blurb}</span>
                <span className="pl-rail__go" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
