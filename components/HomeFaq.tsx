import { site } from "@/lib/site";

const HOME_FAQS: [string, string][] = [
  [
    "What courses does ASET College offer?",
    "ASET College offers Pilot training, undergraduate, postgraduate and professional programs in Aviation, Airline & Airport Management, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and CA, CMA, CS, ACCA with B.Com.",
  ],
  [
    "Which aviation courses are available at ASET College?",
    "ASET offers programs related to Pilot training, Aviation, Airline & Airport Management at undergraduate and postgraduate levels.",
  ],
  [
    "Is ASET College a good aviation institute in Chennai and Coimbatore?",
    "ASET focuses on industry-oriented aviation education, practical exposure and career development for students interested in aviation and airport-related careers.",
  ],
  [
    "Does ASET offer fire and safety courses in Chennai and Coimbatore?",
    "Yes. ASET offers programs focused on Fire & Industrial Safety, including undergraduate, postgraduate and professional-level options.",
  ],
  ["Does ASET offer logistics courses in Chennai and Coimbatore?", "Yes. ASET offers programs in Logistics & Shipping, including BBA and MBA-level programs."],
  [
    "Does ASET offer an MBA in Logistics and Supply Chain Management?",
    "ASET offers an MBA in Logistics & Shipping, with learning focused on logistics, shipping and supply chain-related areas.",
  ],
  [
    "Does ASET offer an MBA in Business Analytics?",
    "Yes. ASET offers a two-year MBA in Business Analytics focused on analytics, business intelligence, practical projects and industry exposure.",
  ],
  ["Does ASET College have campuses in Chennai and Coimbatore?", "Yes. ASET has campuses in Chennai and Coimbatore."],
  [
    "Is ASET College associated with Alagappa University?",
    "Yes, ASET is academically approved in association with Alagappa University.",
  ],
  [
    "How can I apply to ASET College?",
    "Students can contact the admissions team or submit an online admission enquiry to learn about eligibility, course availability, fees and admission procedures.",
  ],
];

/** FAQ (live "FAQ"): search box filtering a numbered accordion (behaviour from SiteEffects). */
export function HomeFaq({ items = HOME_FAQS }: { items?: [string, string][] }) {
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
          {items.map(([q, a], i) => (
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
        <p className="faq__empty" data-filter-empty="" hidden>
          No questions match your search. Ask us on{" "}
          <a href={site.whatsapp} target="_blank" rel="noopener">
            WhatsApp
          </a>{" "}
          or call {site.phone}.
        </p>
      </div>
    </section>
  );
}
