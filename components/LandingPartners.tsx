import type { Course } from "@/lib/courses/types";

/** Partners and MoUs: logos without boxes on a quiet grid, coloured on hover. */
export function LandingPartners({ partners }: { partners: Course["partners"] }) {
  return (
    <section className={`lp-partners${partners.items.length <= 3 ? " lp-partners--few" : ""}`} id="partners">
      <div className="lp-section-head lp-section-head--center">
        <p className="lp-eyebrow">Industry &amp; academic ties</p>
        <h2 className="lp-title">
          {partners.title} PARTNERS <mark>&amp;</mark> <span className="lp-keepcase">MoUs</span>
        </h2>
      </div>
      <ul className="lp-partners__grid">
        {partners.items.map((p) => (
          <li key={p.name}>
            <img src={p.src} alt={p.name} loading="lazy" />
          </li>
        ))}
      </ul>
    </section>
  );
}
