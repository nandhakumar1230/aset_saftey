import type { ReactNode } from "react";
import { CourseIcon } from "./CourseIcons";
import type { IconCard, SchoolSection, SectionHead } from "@/lib/courses/types";

/*
 * The section types of the School of Commerce and Hotel Management pages (lib/courses/types.ts,
 * SchoolSection). Everything reveals on scroll through SiteEffects' [data-reveal] / [data-stagger].
 */

/** "**bold**" spans in a line of copy. */
function Rich({ text }: { text: string }) {
  return text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** Section heading in the course pages' style: eyebrow label, title, optional lead line. */
function Head({ title, eyebrow, lead, children }: { title: string; children?: ReactNode } & SectionHead) {
  return (
    <div className="lp-section-head lp-section-head--center">
      {eyebrow && <p className="lp-eyebrow">{eyebrow}</p>}
      <h2 className="lp-title">{title}</h2>
      {lead && <p className="lp-section-head__text">{lead}</p>}
      {children}
    </div>
  );
}

function Cards({ items, className }: { items: IconCard[]; className: string }) {
  return (
    <ul className={className} data-stagger="90">
      {items.map((c) => (
        <li key={c.title} className="sc-card" data-reveal="up">
          <span className="sc-card__icon" aria-hidden="true">
            <CourseIcon name={c.icon} />
          </span>
          <h3>{c.title}</h3>
          <p>{c.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** A heading and lead paragraph, with optional pillar cards (Commerce: "From Classroom to Boardroom"). */
function Intro({ s }: { s: Extract<SchoolSection, { kind: "intro" }> }) {
  return (
    <section className="sc-intro" id="why">
      <Head title={s.title} eyebrow={s.eyebrow} lead={s.lead} />
      <div className="sc-intro__lead" data-reveal="up">
        {s.heading && <h3>{s.heading}</h3>}
        <p>{s.text}</p>
      </div>
      {s.cards && <Cards items={s.cards} className="sc-pillars" />}
    </section>
  );
}

/** The flagship programme as a dark feature card, with who it is for beside it. */
function Flagship({ s }: { s: Extract<SchoolSection, { kind: "flagship" }> }) {
  return (
    <section className="sc-flagship" id="flagship">
      <div className="sc-flagship__card" data-reveal="up">
        <p className="lp-eyebrow lp-eyebrow--light">{s.eyebrow}</p>
        <h2 className="sc-flagship__name">
          {s.name}
          <span className="sc-flagship__star" aria-hidden="true">
            ★
          </span>
        </h2>
        <p className="sc-flagship__path">{s.path}</p>
        <p className="sc-flagship__text">{s.text}</p>
      </div>
      <div className="sc-flagship__who" data-reveal="up" data-delay="120">
        <h3>{s.whoTitle}</h3>
        <ul>
          {s.who.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Numbered points: one column with text (Commerce: "The ASET advantage") or two columns of short lines. */
function Numbered({ s }: { s: Extract<SchoolSection, { kind: "numbered" }> }) {
  return (
    <section className={`sc-numbered${s.columns === 2 ? " sc-numbered--two" : ""}`}>
      <Head title={s.title} eyebrow={s.eyebrow} lead={s.lead} />
      <ol className="sc-numbered__list" data-stagger="70">
        {s.items.map((it, i) => (
          <li key={it.title} data-reveal="up">
            <span className="sc-numbered__n">{String(i + 1).padStart(2, "0")}</span>
            <span className="sc-numbered__body">
              <strong>{it.title}</strong>
              {it.text && <span>{it.text}</span>}
            </span>
          </li>
        ))}
      </ol>
      {s.note && <p className="sc-numbered__note">{s.note}</p>}
    </section>
  );
}

/** A grid of icon cards (Hotel Management: "Choose to Be Practical"). */
function CardGrid({ s }: { s: Extract<SchoolSection, { kind: "cards" }> }) {
  return (
    <section className="sc-cards" id="practical">
      <Head title={s.title} eyebrow={s.eyebrow} lead={s.lead} />
      <Cards items={s.items} className="sc-cards__grid" />
    </section>
  );
}

/** Ticks drawn one after another (Hotel Management: "Who Is This Course For?"). */
function Checklist({ s }: { s: Extract<SchoolSection, { kind: "checklist" }> }) {
  return (
    <section className="sc-check">
      <Head title={s.title} eyebrow={s.eyebrow} lead={s.lead} />
      <ul className="sc-check__list" data-stagger="110">
        {s.items.map((it) => (
          <li key={it} data-reveal="fade">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {it}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Where the first job leads: starting roles, the roles they grow into, and the placement banner. */
function Ladder({ s }: { s: Extract<SchoolSection, { kind: "ladder" }> }) {
  return (
    <section className="sc-ladder" id="careers">
      {s.title && <Head title={s.title} eyebrow={s.eyebrow} lead={s.lead} />}
      <div className="sc-ladder__cols">
        <div className="sc-ladder__col" data-reveal="up">
          <p className="sc-ladder__label">{s.start.title}</p>
          <ul data-stagger="40">
            {s.start.roles.map((r) => (
              <li key={r} data-reveal="fade">
                {r}
              </li>
            ))}
          </ul>
        </div>
        <span className="sc-ladder__arrow" aria-hidden="true">
          <svg viewBox="0 0 48 48">
            <path d="M8 40 40 8M18 8h22v22" />
          </svg>
        </span>
        <div className="sc-ladder__col sc-ladder__col--up" data-reveal="up" data-delay="150">
          <p className="sc-ladder__label">{s.grow.title}</p>
          <ul data-stagger="60">
            {s.grow.roles.map((r) => (
              <li key={r} data-reveal="fade">
                {r}
              </li>
            ))}
          </ul>
          <p className="sc-ladder__note">{s.grow.note}</p>
        </div>
      </div>
      <div className="sc-card sc-banner" data-reveal="up">
        <p className="lp-eyebrow">{s.banner.title}</p>
        <p className="sc-banner__text">
          <Rich text={s.banner.text} />
        </p>
      </div>
    </section>
  );
}

export function SchoolSectionView({ section }: { section: SchoolSection }) {
  switch (section.kind) {
    case "intro":
      return <Intro s={section} />;
    case "flagship":
      return <Flagship s={section} />;
    case "numbered":
      return <Numbered s={section} />;
    case "cards":
      return <CardGrid s={section} />;
    case "checklist":
      return <Checklist s={section} />;
    case "ladder":
      return <Ladder s={section} />;
    default:
      return null;
  }
}

