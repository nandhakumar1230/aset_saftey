"use client";

import { FlowRow } from "./FlowRow";
import type { Course } from "@/lib/courses/types";

/** "Beyond the classroom": hands-on learning at ASET as a slowly flowing row of photo cards (FlowRow). */
export function LandingBeyond({ beyond }: { beyond: Course["beyond"] }) {
  return (
    <section className="lp-beyond" id="practical">
      <div className="lp-section-head lp-section-head--center">
        <p className="lp-eyebrow">{beyond.eyebrow}</p>
        <h2 className="lp-title">{beyond.title}</h2>
        <p className="lp-section-head__text">{beyond.text}</p>
      </div>
      <FlowRow
        className="lp-beyond__row"
        label={beyond.title}
        count={beyond.items.length}
        render={(i, copy) => {
          const b = beyond.items[i];
          return (
            <article className="lp-beyond__card" tabIndex={copy === 1 ? 0 : -1}>
              <img src={b.img} alt={b.title} loading="lazy" draggable={false} />
              <div className="lp-beyond__body">
                <h3>{b.title}</h3>
                <p>{b.text}</p>
              </div>
            </article>
          );
        }}
      />
    </section>
  );
}
