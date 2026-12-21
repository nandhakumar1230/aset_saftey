import { site } from "@/lib/site";

const HOME_FAQS: [string, string][] = [
  [
    "What courses does ASET College of Science & Technology offer?",
    "ASET College of Science & Technology offers undergraduate, postgraduate and professional programmes in Aviation, Pilot Training, Fire & Industrial Safety, Shipping & Logistics, Commerce, Hotel Management and Management Studies.",
  ],
  [
    "Which aviation and pilot training courses are available at ASET College?",
    "ASET offers aviation programmes including B.Sc Aviation, BBA Airline & Airport Management, MBA Airline & Airport Management, Commercial Pilot Licence (CPL) training and DGCA Ground Classes. Students can explore the available programmes, eligibility criteria and admission requirements.",
  ],
  [
    "Does ASET have its own Flying Training Organisation (FTO) in Tamil Nadu?",
    "Yes. ASET College of Science & Technology is the only college in Tamil Nadu with its own approved Flying Training Organisation (FTO). Located at Thoothukudi, ASET's flying school provides aspiring pilots with access to dedicated flight training facilities and practical aviation learning.",
  ],
  [
    "How many aircraft are available for practical flight training at ASET?",
    "ASET's Flying Training Organisation (FTO) at Thoothukudi has three aircraft available for practical flight training. These aircraft provide aspiring pilots with opportunities to gain hands-on flight experience as part of their pilot training.",
  ],
  ["What Fire and Industrial Safety courses does ASET College offer?", "ASET offers programmes in Fire & Industrial Safety, including Certificate Courses, Diploma, B.Sc Fire & Industrial Safety Management, PG Diploma, M.Sc Industrial Safety & Hygiene and MBA Environment & Industrial Safety."],
  [
    "What Shipping and Logistics courses are available at ASET?",
    "ASET offers BBA Shipping & Logistics, MBA Shipping & Logistics and Diploma in Shipping & Logistics. These programmes introduce students to shipping operations, logistics management and supply chain concepts.",
  ],
  [
    "Does ASET offer MBA programmes in Business Analytics and Logistics?",
    "Yes. ASET offers MBA programmes in Business Analytics and Shipping & Logistics, along with specialisations in Finance, Marketing, Human Resources, Operations and other management disciplines.",
  ],
  ["Where are ASET College campuses located?", "ASET College of Science & Technology has campuses in Chennai and Coimbatore, Tamil Nadu. Its Flying Training Organisation (FTO) and flying school are located at Thoothukudi, providing a dedicated facility for practical flight training."],
  [
    "Is ASET College associated with Alagappa University?",
    "ASET College's published institutional information identifies its association with Alagappa University. Students can contact the admissions team to confirm the applicable university affiliation and approval details for their selected programme.",
  ],
  [
    "How can students apply for admission to ASET College?",
    "Students can apply through the official ASET College website or contact the admissions team at +91 91594 99973 for information about available courses, eligibility criteria, admission procedures, fees and required documents.",
  ],
];

/** FAQ (live "FAQ"): search box filtering a numbered accordion (behaviour from SiteEffects). */
export function HomeFaq({ items = HOME_FAQS, numbered = true }: { items?: [string, string][]; numbered?: boolean }) {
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
                {numbered && <span className="faq__n">{String(i + 1).padStart(2, "0")}</span>}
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
