import { FAQS } from "@/lib/site-home";

/** FAQ (live "FAQ"): search box filtering a numbered accordion (behaviour from the global SiteEffects). */
export function SiteFaq() {
  return (
    <section className="faq" id="faq">
      <div className="faq__inner">
        <h2 className="faq__title">Frequently Asked Questions</h2>
        <p className="faq__sub">Everything you need to know.</p>
        <label className="faq__search">
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" strokeWidth="1.3" />
            <line x1="10.5" y1="10.5" x2="14" y2="14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search questions</span>
          <input type="search" placeholder="Search questions…" data-filter="#faq-list" id="faq-search" />
        </label>
        <div className="faq__list" id="faq-list" data-accordion="" data-single="">
          {FAQS.map(([q, a], i) => (
            <div key={q} className="acc-item faq__item" data-filter-item="">
              <button className="acc-head" type="button">
                <span className="faq__n">{String(i + 1).padStart(2, "0")}</span>
                <span className="faq__q">{q}</span>
                <span className="faq__plus acc-icon acc-icon--plus">
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <line x1="5" y1="1" x2="5" y2="9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    <line x1="1" y1="5" x2="9" y2="5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </span>
              </button>
              <div className="acc-body">
                <div>
                  <p>{a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
