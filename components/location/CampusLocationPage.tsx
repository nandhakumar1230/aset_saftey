import { PageMain } from "@/components/PageMain";
import { AboutFaq } from "@/components/about/AboutFaq";
import { AboutHero } from "@/components/about/AboutHero";
import { CampusContact } from "@/components/about/CampusContact";
import { CtaBand } from "@/components/about/CtaBand";
import { Head } from "@/components/about/Head";
import { JsonLd } from "@/components/about/JsonLd";
import { Rich } from "@/components/about/Rich";
import { CAMPUSES, WHATSAPP, collegeJsonLd, faqJsonLd, type Campus } from "@/lib/about/shared";
import "@/app/styles/pages/about.css";

const DOCX_FAQS: [string, string][] = [
  [
    "1. What courses does ASET College of Science & Technology offer?",
    "ASET College of Science & Technology offers undergraduate, postgraduate and professional programmes in Aviation, Pilot Training, Fire & Industrial Safety, Shipping & Logistics, Commerce, Hotel Management and Management Studies.",
  ],
  [
    "2. Which aviation and pilot training courses are available at ASET College?",
    "ASET offers aviation programmes including B.Sc Aviation, BBA Airline & Airport Management, MBA Airline & Airport Management, Commercial Pilot Licence (CPL) training and DGCA Ground Classes. Students can explore the available programmes, eligibility criteria and admission requirements.",
  ],
  [
    "3. Does ASET have its own Flying Training Organisation (FTO) in Tamil Nadu?",
    "Yes. ASET College of Science & Technology is the only college in Tamil Nadu with its own approved Flying Training Organisation (FTO). Located at Thoothukudi, ASET's flying school provides aspiring pilots with access to dedicated flight training facilities and practical aviation learning.",
  ],
  [
    "4. How many aircraft are available for practical flight training at ASET?",
    "ASET's Flying Training Organisation (FTO) at Thoothukudi has three aircraft available for practical flight training. These aircraft provide aspiring pilots with opportunities to gain hands-on flight experience as part of their pilot training.",
  ],
  [
    "5. What Fire and Industrial Safety courses does ASET College offer?",
    "ASET offers programmes in Fire & Industrial Safety, including Certificate Courses, Diploma, B.Sc Fire & Industrial Safety Management, PG Diploma, M.Sc Industrial Safety & Hygiene and MBA Environment & Industrial Safety.",
  ],
  [
    "6. What Shipping and Logistics courses are available at ASET?",
    "ASET offers BBA Shipping & Logistics, MBA Shipping & Logistics and Diploma in Shipping & Logistics. These programmes introduce students to shipping operations, logistics management and supply chain concepts.",
  ],
  [
    "7. Does ASET offer MBA programmes in Business Analytics and Logistics?",
    "Yes. ASET offers MBA programmes in Business Analytics and Shipping & Logistics, along with specialisations in Finance, Marketing, Human Resources, Operations and other management disciplines.",
  ],
  [
    "8. Where are ASET College campuses located?",
    "ASET College of Science & Technology has campuses in Chennai and Coimbatore, Tamil Nadu. Its Flying Training Organisation (FTO) and flying school are located at Thoothukudi, providing a dedicated facility for practical flight training.",
  ],
  [
    "9. Is ASET College associated with Alagappa University?",
    "ASET College's published institutional information identifies its association with Alagappa University. Students can contact the admissions team to confirm the applicable university affiliation and approval details for their selected programme.",
  ],
  [
    "10. How can students apply for admission to ASET College?",
    "Students can apply through the official ASET College website or contact the admissions team at +91 91594 99973 for information about available courses, eligibility criteria, admission procedures, fees and required documents.",
  ],
];

const ABOUT_PARAS = [
  "ASET College of Science & Technology is an established, career-focused institution offering undergraduate, postgraduate and professional programmes in Aviation, Fire & Industrial Safety, Shipping & Logistics, Commerce, Management Studies and other professional fields. Its academic approach combines structured education with practical learning and professional skill development.",
  "ASET is Tamil Nadu’s only college with its own Flying Training Organisation (FTO), located at Thoothukudi, with three ASET-owned aircraft for practical flight training. ASET also serves as a Board Member of the Directorate General of Civil Aviation (DGCA), reflecting its engagement with the aviation sector.",
  "With over 13 years of academic experience, ASET supports student development through experienced faculty, industry collaborations, practical exposure and professional skill-building activities across its campuses.",
  "ASET College is academically supported by Alagappa University, providing students with a foundation for higher education and career-oriented learning.",
];

export function CampusLocationPage({ city }: { city: "chennai" | "coimbatore" }) {
  const campus: Campus = CAMPUSES[city];
  const isCoimbatore = city === "coimbatore";
  const label = isCoimbatore ? "Coimbatore Campus" : "Chennai Campus";
  const slug = isCoimbatore ? "/coimbatore" : "/chennai";

  return (
    <PageMain css="about">
      <AboutHero
        eyebrow={[label, "ASET College of Science & Technology"]}
        title={["ASET IS A ONLY AVIATION COLLEGE IN TAMIL NADU WITH ITS OWN FLYING TRAINING ORGANISATION (FTO)"]}
        lede="Explore career-focused programmes in Aviation, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and Management at ASET College. ASET is Tamil Nadu’s only college with its own Flying Training Organisation (FTO), offering students practical aviation exposure and industry-oriented training."
        photo="about-hero-campuses"
        primary={{ label: "View Our Courses", href: "/admission" }}
        secondary={{ label: "Get Brochure", href: "/contact" }}
      />

      <section className="ab-section" aria-labelledby="about-aset-title">
        <div className="ab-wrap">
          <Head
            title="RECOGNISED AS INDIA’S NO. 1 INSTITUTION FOR INNOVATIVE COURSES"
            id="about-aset-title"
            eyebrow="ABOUT ASET"
            intro="At the International Innovative Summit & Awards, organised by Elevate Global Forums in collaboration with UIMSAM-UN ECOSOC."
          />
          <div className="ab-prose" data-reveal="up">
            {ABOUT_PARAS.map((p) => (
              <Rich key={p} text={p} />
            ))}
          </div>
        </div>
      </section>

      <section className="ab-section ab-section--tint" aria-labelledby="campus-contact-title">
        <div className="ab-wrap">
          <Head title={campus.name} id="campus-contact-title" eyebrow={label} />
          <CampusContact campus={campus} label={label} />
        </div>
      </section>

      <section className="ab-section" aria-labelledby="location-faq-title">
        <div className="ab-wrap">
          <Head title="Frequently Asked Questions" id="location-faq-title" eyebrow="Admissions & Programmes" />
          <AboutFaq faqs={DOCX_FAQS} />
        </div>
      </section>

      <CtaBand
        title={label}
        heading={`Enquire for ${label} Admissions`}
        text="Contact our admissions team for information about available courses, eligibility criteria, admission procedures, fees and required documents."
        primary={{ label: "Apply Now", href: "/admission/apply" }}
        secondary={{ label: "WhatsApp Admissions", href: WHATSAPP }}
      />

      <JsonLd data={[collegeJsonLd(), faqJsonLd(DOCX_FAQS)]} />
    </PageMain>
  );
}
