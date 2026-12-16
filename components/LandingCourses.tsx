import type { CSSProperties } from "react";
import { ArrowUpRightIcon } from "./CourseIcons";
import { EmbossRows } from "./EmbossRows";
import { Words } from "./HomeWords";
import type { Course, Programme } from "@/lib/courses/types";

/**
 * "Courses we offer": the department's programmes table (details from ASET's course pages, each
 * row linking to its page there). When it scrolls into view the rows emboss one after another and then
 * keep embossing in turn (EmbossRows); on phones each row becomes a card. Rows with a degree path and a
 * description (Commerce) make a four-column table; the arrow column is left out when no row links anywhere.
 */
export function LandingCourses({ programmes }: { programmes: Course["programmes"] }) {
  const wide = programmes.items.some((p) => p.path);
  const linked = programmes.items.some((p) => p.href);
  if (wide) return <WideTable programmes={programmes} linked={linked} />;
  return (
    <section className={`lp-courses${linked ? "" : " lp-courses--plain"}`} id="programmes">
      <h2 className="lp-title" data-blur-block="">
        <Words lines={[programmes.title]} />
      </h2>
      <div className="lp-table" role="table" aria-label={`${programmes.department} programmes`} data-emboss="">
        <div className="lp-table__head" role="row">
          <span role="columnheader" className="lp-table__dept">
            {programmes.department}
          </span>
          <span role="columnheader" className="lp-table__elig lp-table__durh">
            Duration
          </span>
          <span role="columnheader" className="lp-table__elig">
            Eligibility
          </span>
          {linked && (
            <span role="columnheader" className="sr-only">
              Details
            </span>
          )}
        </div>
        {programmes.items.map((p, i) => (
          <div key={p.id} className="lp-table__row" role="row" style={{ "--i": i } as CSSProperties}>
            <span role="cell" className="lp-table__name">
              {p.href?.startsWith("/") ? <a href={p.href}><Name name={p.name} /></a> : <Name name={p.name} />}
            </span>
            <span role="cell" className="lp-table__dur">
              <em className="lp-table__key">Duration</em>
              {p.duration}
            </span>
            <span role="cell" className="lp-table__req">
              {p.eligibility.length > 0 && <em className="lp-table__key">Eligibility</em>}
              {p.eligibility.map((e) => {
                const [before, after] = e.split("12th");
                return (
                  <span key={e}>
                    {after === undefined ? (
                      e
                    ) : (
                      <>
                        {before}12<sup>th</sup>
                        {after}
                      </>
                    )}
                  </span>
                );
              })}
            </span>
            {linked && <MoreCell p={p} />}
          </div>
        ))}
      </div>
      <EmbossRows />
    </section>
  );
}

/** A programme name with any "(…)" kept on one line, so "(Lateral Entry)" never splits. */
function Name({ name }: { name: string }) {
  const at = name.indexOf(" (");
  if (at < 0) return name;
  return (
    <>
      {name.slice(0, at)} <span className="lp-table__paren">{name.slice(at + 1)}</span>
    </>
  );
}

function MoreCell({ p }: { p: Programme }) {
  return (
    <span role="cell" className="lp-table__more">
      {p.href && (
        <a href={p.href} {...(p.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener" })} aria-label={`${p.full}: course details`}>
          <ArrowUpRightIcon />
        </a>
      )}
    </span>
  );
}

/** Programme · Degree + path · What it is · Duration and eligibility (and the arrow when linked). */
function WideTable({ programmes, linked }: { programmes: Course["programmes"]; linked: boolean }) {
  return (
    <section className={`lp-courses lp-courses--wide${linked ? "" : " lp-courses--plain"}`} id="programmes">
      <h2 className="lp-title" data-blur-block="">
        <Words lines={[programmes.title]} />
      </h2>
      <div className="lp-table" role="table" aria-label={`${programmes.department} programmes`} data-emboss="">
        <div className="lp-table__head" role="row">
          <span role="columnheader">Programme</span>
          <span role="columnheader">Degree + path</span>
          <span role="columnheader">What it is</span>
          <span role="columnheader">Duration · Eligibility</span>
          {linked && (
            <span role="columnheader" className="sr-only">
              Details
            </span>
          )}
        </div>
        {programmes.items.map((p, i) => (
          <div key={p.id} className={`lp-table__row${p.flagship ? " is-flagship" : ""}`} role="row" style={{ "--i": i } as CSSProperties}>
            <span role="cell" className="lp-table__name">
              {p.href?.startsWith("/") ? <a href={p.href}>{p.name}</a> : p.name}
              {p.flagship && <small className="lp-table__flag">★ Flagship</small>}
            </span>
            <span role="cell" className="lp-table__path" data-same={p.path === p.name || undefined}>
              <em className="lp-table__key">Degree + path</em>
              {p.path}
            </span>
            <span role="cell" className="lp-table__what">
              {p.what}
            </span>
            <span role="cell" className="lp-table__req">
              <em className="lp-table__key">Duration · Eligibility</em>
              <span>{p.duration}</span>
              {p.eligibility.map((e) => (
                <span key={e}>{e}</span>
              ))}
            </span>
            {linked && <MoreCell p={p} />}
          </div>
        ))}
      </div>
      <EmbossRows />
    </section>
  );
}

