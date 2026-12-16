import type { Card } from "@/lib/about/shared";
import { CareerIcon } from "./Icons";
import { Rich } from "./Rich";

/** Cards under a red top rule (the wireframe's grey card grid), revealed in a stagger. At most two per page. */
export function Cards({ cards, cols = 3, numbered = false }: { cards: Card[]; cols?: 2 | 3 | 4; numbered?: boolean }) {
  return (
    <ul className={`ab-cards ab-cards--${cols}`} data-stagger="70">
      {cards.map((c, i) => (
        <li key={c.title} className="ab-card" data-reveal="up">
          {numbered && <span className="ab-card__n">{String(i + 1).padStart(2, "0")}</span>}
          <h3 className="ab-card__title">{c.title}</h3>
          <p className="ab-card__text">
            <Rich text={c.text} />
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Rows with a round line icon: title and text side by side, separated by hairlines. */
export function IconRows({ items }: { items: (Card & { icon: string })[] }) {
  return (
    <ul className="ab-irows" data-stagger="60">
      {items.map((c) => (
        <li key={c.title} className="ab-irow" data-reveal="up">
          <span className="ab-row__icon">
            <CareerIcon name={c.icon} />
          </span>
          <div>
            <h3 className="ab-card__title">{c.title}</h3>
            <p className="ab-card__text">{c.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** A large-numbered list (01, 02, …), like the course pages' "advantage" lists. */
export function NumberList({ items }: { items: Card[] }) {
  return (
    <ol className="ab-nlist" data-stagger="80">
      {items.map((c, i) => (
        <li key={c.title} data-reveal="up">
          <span className="ab-nlist__n">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3 className="ab-card__title">{c.title}</h3>
            <p className="ab-card__text">{c.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** A two-column tick list: title in bold, text after it. */
export function TickList({ items }: { items: Card[] }) {
  return (
    <ul className="ab-ticks" data-stagger="60">
      {items.map((c) => (
        <li key={`${c.title}-${c.text}`} data-reveal="up">
          <strong>{c.title}.</strong> {c.text}
        </li>
      ))}
    </ul>
  );
}
