import { PlIcon } from "./PlIcon";

type Item = string | { label: string; icon: string };

/** A grid of short items, each on a tile with a round line icon (a tick when none is given). */
export function IconGrid({ items, cols = 4, numbered = false }: { items: Item[]; cols?: 2 | 3 | 4; numbered?: boolean }) {
  return (
    <ul className={`pl-grid pl-grid--${cols}`} data-stagger="50">
      {items.map((it, i) => {
        const label = typeof it === "string" ? it : it.label;
        const icon = typeof it === "string" ? "check" : it.icon;
        return (
          <li key={label} className="pl-tile" data-reveal="up">
            {numbered ? <span className="pl-tile__n">{String(i + 1).padStart(2, "0")}</span> : (
              <span className="pl-icon">
                <PlIcon name={icon} />
              </span>
            )}
            <span>{label}</span>
          </li>
        );
      })}
    </ul>
  );
}
