import type { School } from "./types";

/**
 * ASET School of Commerce (/commerce). Text follows the client's wireframe (fixes/oct19, "COMMERCE LANDING
 * PAGE"). Durations the wireframe leaves open ("Duration ⚑") are from ASET's own site: B.Com 3 years, MBA
 * 2 years. Items the wireframe flags ⚑ for confirmation are built as written.
 */
const UG = { duration: "3 Years", eligibility: ["After Class XII"] };
const PG = { duration: "2 Years", eligibility: ["After an undergraduate degree"] };

export const commerce: School = {
  path: "/commerce",
  department: "School of Commerce",
  meta: {
    title: "Commerce courses in Chennai | Commerce courses in Coimbatore",
    description:
      "ASET College's B.Com and MBA programmes in Chennai and Coimbatore focus on accounting, taxation, financial management and professional qualifications.",
  },
  hero: {
    board: ["Chennai & Coimbatore", "ASET School of Commerce", "Admissions open 2027-28"],
    // Non-breaking spaces keep "CS / ACCA" and "IN CHENNAI" together, so no word is left alone on a line.
    titleLines: ["CA\u00a0/ CMA\u00a0/ CS\u00a0/\u00a0ACCA\u00a0+\u00a0B.COM", "COURSES IN\u00a0CHENNAI AND COIMBATORE"],
    icon: "rupee",
    programmes: ["CA + B.Com", "CMA + B.Com", "CS + B.Com", "ACCA + B.Com"],
    ledes: [
      "Earn a UGC-recognised B.Com degree and prepare for CA, CMA, CS and ACCA under one roof, with expert faculty, structured learning and continuous mentoring. From Classroom to Boardroom.",
    ],
    brochure: "/brochures/aset-2026.pdf",
    counsellorSubtitle: "ASET College · School of Commerce",
  },
  stats: [
    { value: "5", label: "Integrated programmes" },
    { value: "4", label: "Professional paths: CA, CMA, CS, ACCA" },
    { value: "2", label: "Campuses: Chennai & Coimbatore" },
    { value: "1", label: "Roof for degree and professional prep" },
  ],
  programmes: {
    title: "Commerce Programmes We Offer",
    department: "ASET School of Commerce",
    items: [
      {
        id: "trinity", href: "/commerce/aset-trinity",
        name: "ASET Trinity",
        full: "CA + CMA + B.Com (ASET Trinity)",
        path: "CA + CMA + B.Com",
        what: "The complete professional powerhouse with maximum professional advantage.",
        flagship: true,
        ...UG,
      },
      { id: "vertex", href: "/commerce/aset-vertex", name: "ASET Vertex", full: "CA + B.Com (ASET Vertex)", path: "CA + B.Com", what: "Your pathway to becoming a Chartered Accountant.", ...UG },
      {
        id: "catalyst", href: "/commerce/aset-catalyst",
        name: "ASET Catalyst",
        full: "CMA + B.Com (ASET Catalyst)",
        path: "CMA + B.Com",
        what: "Your pathway to becoming a Cost & Management Accountant.",
        ...UG,
      },
      { id: "bcom-cs", href: "/commerce/cs-bcom", name: "CS + B.Com", full: "CS + B.Com", path: "CS + B.Com", what: "Your pathway to becoming a Company Secretary.", ...UG },
      {
        id: "bcom-acca", href: "/commerce/acca-bcom",
        name: "ACCA + B.Com",
        full: "ACCA + B.Com",
        path: "ACCA + B.Com",
        what: "Your pathway to a globally recognised ACCA qualification.",
        ...UG,
      },
      { id: "nexus", href: "/commerce/aset-nexus", name: "ASET Nexus", full: "MBA + CA (ASET Nexus)", path: "MBA + CA", what: "Where management meets financial leadership.", ...PG },
      {
        id: "vantage", href: "/commerce/aset-vantage",
        name: "ASET Vantage",
        full: "MBA + CMA (ASET Vantage)",
        path: "MBA + CMA",
        what: "Advance your management career with cost and financial expertise.",
        ...PG,
      },
    ],
  },
  sections: [
    {
      kind: "intro",
      eyebrow: "Why ASET",
      title: "From Classroom to Boardroom",
      heading: "First Ever Integrated Campus Designed for CA | CMA | CS Aspirants.",
      text: "ASET redefines commerce education by integrating a UGC-recognised degree with professional preparation for CA, CMA and CS. Every part of the academic journey is designed to help students excel through expert faculty, structured learning, continuous mentoring and professional development. More than a college, ASET is a purpose-built professional learning environment where ambitious commerce students grow into confident finance professionals.",
      cards: [
        { icon: "book", title: "College + CA / CMA / CS under one roof", text: "Study your degree and prepare for professional exams in a single, integrated plan." },
        { icon: "users", title: "Expert Faculty & Mentoring", text: "Learn from India’s top-most faculties with professional mentoring for academic success." },
        { icon: "briefcase", title: "Industry Exposure", text: "Internships, live projects and industry interactions for real-world readiness." },
        { icon: "award", title: "Campus Life & Leadership", text: "Student clubs, events and campus activities for all-round development." },
      ],
    },
    { kind: "programmes" },
    {
      kind: "flagship",
      eyebrow: "Flagship programme",
      name: "ASET TRINITY",
      path: "CA + CMA + B.Com",
      text: "The complete professional powerhouse. Earn a UGC-recognised B.Com degree while preparing for both Chartered Accountancy (CA) and Cost & Management Accountancy (CMA), all under one roof, with a structured roadmap aimed at clearing Foundation, Inter and Final in your first attempt.",
      whoTitle: "Who is ASET Trinity for?",
      who: [
        "Students starting right after Class XII who want a recognised degree and the CA and CMA qualifications together.",
        "Commerce aspirants who want maximum professional advantage rather than a single qualification.",
        "Students who prefer structured classes, mentoring and campus life over studying for professional exams alone.",
      ],
    },
    {
      kind: "numbered",
      eyebrow: "Advantage",
      title: "The ASET advantage",
      items: [
        { title: "Degree and professional prep under one roof", text: "No juggling between a college and a coaching centre. Everything is planned together on one campus." },
        { title: "Integrated academic planning", text: "One academic plan that balances college classes with CA and CMA exam preparation." },
        { title: "Expert faculty and professional mentoring", text: "Continuous guidance from experienced faculty, from concept clarity to exam strategy." },
        { title: "Professional skills that go beyond exams", text: "Communication, analytical, leadership and soft skills training for the boardroom." },
        { title: "Real-world industry exposure", text: "Internships, live projects and industry interactions for real-world readiness." },
      ],
    },
    { kind: "careers" },
  ],
  careers: {
    title: "Where Finance Can Take You",
    roles: [
      "Chartered Accountant",
      "Cost & Management Accountant",
      "Company Secretary",
      "ACCA Finance Professional",
      "Auditor",
      "Tax Consultant",
      "Financial Analyst",
      "Corporate Finance Executive",
      "Compliance and Governance Specialist",
      "Investment and Banking Professional",
    ],
  },
  admission: {
    steps: [],
    ctaWord: "CA | CMA | CS | ACCA",
    ctaText: "Your future deserves the right beginning. Call us or request a call back.",
    ctaLines: ["Admissions helpline: 91594 99003 / 04", "Mon–Sat 9:00 AM – 7:00 PM · Sun 10:00 AM – 4:00 PM", "Campus admissions: 91594 99973 / 74"],
  },
  faqs: [
    [
      "What is ASET Trinity?",
      "ASET Trinity is our flagship integrated programme: CA + CMA + B.Com. Students earn a UGC-recognised B.Com degree while preparing for both Chartered Accountancy and Cost & Management Accountancy under one roof, with professional mentoring and structured learning.",
    ],
    [
      "What does integrated CA / CMA / CS + B.Com mean at ASET?",
      "It means your degree classes and your professional exam preparation are planned together on one campus, so you do not have to manage a separate college and coaching centre. ASET combines expert faculty, continuous mentoring and professional development in a single learning environment.",
    ],
    [
      "Can I join after Class XII?",
      "Yes. Our undergraduate professional programmes (ASET Trinity, Vertex and Catalyst, and the CS + B.Com and ACCA + B.Com options) are designed for students starting right after Class XII.",
    ],
    [
      "Can graduates join a CA or CMA programme?",
      "Yes. ASET Nexus (MBA + CA) and ASET Vantage (MBA + CMA) are postgraduate professional programmes for students planning their next step after an undergraduate degree.",
    ],
    [
      "Is the B.Com degree UGC-recognised?",
      "Yes. ASET integrates a UGC-recognised degree with professional preparation. Please contact our admissions team for affiliation and approval details of your chosen programme.",
    ],
    [
      "Which CA stages will I prepare for?",
      "You will prepare for CA Foundation, Intermediate (Inter) and Final, with a roadmap designed to help you clear each stage in your first attempt.",
    ],
    [
      "Do you offer CS and ACCA along with B.Com?",
      "Yes. Besides CA and CMA, ASET offers CS + B.Com and ACCA + B.Com options. Please contact our counsellors for the latest details.",
    ],
    [
      "What practical exposure will I get?",
      "Students gain real-world exposure through internships, live projects and industry interactions, along with student clubs, events and campus activities for all-round development.",
    ],
    [
      "Will I learn skills beyond exam preparation?",
      "Yes. ASET develops communication, analytical, leadership and soft skills, and provides professional career guidance to prepare you for the boardroom.",
    ],
    [
      "Which campuses offer these programmes, and how do I contact you?",
      "ASET offers commerce programmes in Chennai and Coimbatore. Call the admissions helpline at 91594 99003 / 04 (Mon–Sat 9:00 AM – 7:00 PM, Sun 10:00 AM – 4:00 PM), or call the campus admissions team at 91594 99973 / 74 (Chennai) or 91594 99975 / 77 (Coimbatore).",
    ],
  ],
};

