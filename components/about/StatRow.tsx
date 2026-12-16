import { Count } from "@/components/Count";
import type { Stat } from "@/lib/about/shared";

/** A centred, ruled row of figures (`narrow` for two); numeric values count up, text values (e.g. "Rhythm Art Fest") are set as words. */
export function StatRow({ stats, narrow = false }: { stats: Stat[]; narrow?: boolean }) {
  return (
    <section className="ab-stats" aria-label="ASET in numbers">
      <ul className={`ab-stats__row${narrow ? " ab-stats__row--narrow" : ""}`} data-stagger="90">
        {stats.map((s) => (
          <li key={s.label} className="ab-stat" data-reveal="up">
            {/^\d+(\.\d+)?$/.test(s.value) ? (
              <Count className="ab-stat__value" value={s.value} suffix={s.suffix} aria-label={`${s.value}${s.suffix ?? ""}`} />
            ) : (
              <span className="ab-stat__value ab-stat__value--word">{s.value}</span>
            )}
            <span className="ab-stat__label">{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
