import { Count } from "./Count";
import type { Course } from "@/lib/courses/types";

/** Key figures, counting up exactly as the old homepage stats did (750ms ease-out once 40% visible). */
export function LandingStats({ stats }: { stats: Course["stats"] }) {
  return (
    <section className="lp-stats" id="stats" aria-label="ASET in numbers">
      {stats.map((s) => (
        <div key={s.label} className={`lp-stat${(s.prefix ?? "").length + s.value.length + (s.suffix ?? "").length > 6 ? " lp-stat--long" : ""}`}>
          <p className="hw-stat__num">
            <span className="hw-stat__ghost" aria-hidden="true">
              {s.prefix}
              {s.value}
              {s.suffix}
            </span>
            <Count className="hw-stat__count" value={s.value} prefix={s.prefix} suffix={s.suffix} duration={750} />
          </p>
          <p className="lp-stat__label">{s.label}</p>
        </div>
      ))}
    </section>
  );
}
