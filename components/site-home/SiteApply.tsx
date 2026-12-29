import { CounsellingForm } from "@/components/CounsellingForm";
import { site } from "@/lib/site";

const DEPARTMENTS = [
  "Aviation",
  "Logistics & Shipping",
  "Fire & Industrial Safety",
  "Management Studies",
  "Commerce",
  "Hotel Management",
] as const;

/**
 * Homepage "Apply Now" section (#counselling): uses the exact same 4-field
 * CounsellingForm as the popup in a clean two-column editorial card.
 */
export function SiteApply() {
  return (
    <section className="sh-apply" id="counselling" aria-labelledby="sh-apply-title">
      <div className="sh-apply__card">
        <div className="sh-apply__copy">
          <p className="sh-apply__eyebrow">Admissions Open {site.admissionsYear}</p>
          <h2 className="sh-apply__title" id="sh-apply-title">
            Apply Now &amp; Get Career Guidance
          </h2>
          <p className="sh-apply__sub">
            Share your details and our admissions team for Chennai &amp; Coimbatore will get in touch within one working day.
          </p>
          <div className="sh-apply__meta">
            <div>
              <span>Chennai Helpline</span>
              <a href="tel:+919159499973">+91 91594 99973</a>
            </div>
            <div>
              <span>Coimbatore Helpline</span>
              <a href="tel:+919159499975">+91 91594 99975</a>
            </div>
          </div>
        </div>
        <div className="sh-apply__form">
          <CounsellingForm id="home-apply-form" courses={DEPARTMENTS} campuses={site.campuses} />
        </div>
      </div>
    </section>
  );
}
