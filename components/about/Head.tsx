import type { ReactNode } from "react";
import { Rich } from "./Rich";

/**
 * Section heading, centred: a red eyebrow (the course pages' pattern, which ties the two families together),
 * the serif title, the wireframe's red rule, and an optional intro (a long one is marked so phones can set it
 * left-aligned, like other long prose).
 */
export function Head({ title, intro, id, eyebrow, children }: { title: string; intro?: string; id?: string; eyebrow: string; children?: ReactNode }) {
  return (
    <header className="ab-head" data-reveal="up">
      <p className="ab-eyebrow">{eyebrow}</p>
      <h2 className="ab-title" id={id}>
        {title}
      </h2>
      <span className="ab-rule" aria-hidden="true" />
      {intro && (
        <p className={intro.length > 240 ? "ab-intro ab-intro--long" : "ab-intro"}>
          <Rich text={intro} />
        </p>
      )}
      {children}
    </header>
  );
}
