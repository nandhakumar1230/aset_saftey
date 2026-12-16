import type { Course } from "@/lib/courses/types";

/** "Careers": the roles ASET's graduates move into, and the companies named on ASET's site. */
export function LandingCareers({ careers }: { careers: Course["careers"] }) {
  return (
    <section className="lp-careers" id="careers">
      <div className="lp-section-head lp-section-head--center">
        <p className="lp-eyebrow">Careers</p>
        <h2 className="lp-title">{careers.title}</h2>
        {careers.text && <p className="lp-section-head__text">{careers.text}</p>}
      </div>
      <ul className="lp-careers__roles">
        {careers.roles.map((r, i) => (
          <li key={r}>
            <span className="lp-careers__n">{String(i + 1).padStart(2, "0")}</span>
            {r}
          </li>
        ))}
      </ul>
      {careers.companies && (
        <div className="lp-careers__airlines">
          <p>{careers.companiesText}</p>
          <ul>
            {careers.companies.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
