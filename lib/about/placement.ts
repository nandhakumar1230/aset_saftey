import type { Stat } from "./shared";

/**
 * About / Placement (`/about/placement`). The wireframe has only the testimonials (lib/testimonials.ts,
 * shared with the course pages); the intro and the process are from ASET's Placement Cell page
 * (asetsafety.ac.in/aset-college-placement-cell/), verbatim; with the department text, the objectives and the
 * closing line, this page carries all of that page's content.
 */

export const meta = {
  title: "Placements & Alumni Stories | ASET College Placement Cell",
  description:
    "ASET College's Department of Placement & Training: 99% placement records, 5000+ alumni, and stories from graduates in aviation, logistics and industrial safety.",
};

export const hero = {
  eyebrow: ["Placement & Training", "Chennai & Coimbatore"],
  title: ["Department of Placement & Training –", "Building Careers at ASET College"],
  lede: "The Department of Placement & Training at ASET College plays a vital role in shaping students into confident professionals ready to meet today’s industry expectations. With a strong focus on career development, skill enhancement, and industry interaction, ASET College provides students with the right guidance, training, and opportunities to build successful careers.",
  primary: { label: "Get Free Counselling", href: "#counselling" },
  secondary: { label: "Alumni Stories", href: "#stories" },
};

export const stats: Stat[] = [
  { value: "99", suffix: "%", label: "Placement records" },
  { value: "5000", suffix: "+", label: "Alumni in India and abroad" },
];

/** The rest of the source page's opening section. */
export const department = {
  title: "How the Department Builds Careers",
  paras: [
    "At ASET College, the Placement & Training Department is committed to helping students improve their employability through practical and result-oriented training methods. Modern training facilities, innovative learning approaches, and continuous career support help students gain confidence and prepare for real-world corporate environments.",
    "The department works closely with leading industries, companies, and organizations to create strong connections between students and employers. Through regular interaction with recruiters, students receive valuable exposure to industry standards, recruitment expectations, and professional work culture.",
    "A dedicated placement committee at ASET College actively supports students in developing essential career skills such as communication, aptitude, leadership, interview handling, and professional decision-making. Students are guided with resume preparation, application support, mock interviews, group discussions, and personality development activities to ensure they are fully prepared for placement opportunities.",
  ],
};

export const organisesAfter = [
  "Regular mock interviews and group discussion sessions help final-year and pre-final-year students understand recruitment challenges and improve their performance with confidence. After every placement drive, the department evaluates student performance and provides guidance for continuous improvement.",
  "The Career Guidance Cell at ASET College functions under the leadership of the institution’s management and experienced faculty members. A team of professors and trainers work together to guide students toward the right career opportunities based on current industry trends and future employment demands.",
];

export const objectives = {
  title: "Objectives of the Placement & Training Department",
  intro: "The primary objective of the Placement & Training Department at ASET College is to ensure students are equipped with the knowledge, confidence, and professional skills required for successful careers.",
  lead: "Key objectives include:",
  items: [
    "Enhancing employability skills among students",
    "Providing industry-focused professional training",
    "Conducting seminars and career development workshops",
    "Organizing aptitude training, mock interviews, and group discussions",
    "Improving communication and presentation abilities",
    "Building confidence and leadership qualities",
    "Offering career guidance based on industry trends",
    "Creating internship and placement opportunities",
    "Connecting students with alumni and industry professionals",
  ],
  outro:
    "ASET College believes that career development is not limited to academics alone. The institution focuses on the overall personality development of students, helping them become industry-ready professionals with strong technical knowledge and professional ethics.",
};

export const organises = {
  title: "The Placement & Training Department at ASET College Also Organizes",
  lead: "The Placement & Training Department at ASET College also organizes:",
  items: [
    "On-campus recruitment drives",
    "Off-campus placement opportunities",
    "Industry interaction sessions",
    "Career guidance programs",
    "Aptitude and reasoning training",
    "Group discussions and mock interviews",
    "Presentation and communication skill development",
    "Personality enhancement sessions",
    "Internship opportunities with industries",
  ],
};

export const process = {
  title: "Placement Process at ASET College",
  intro: "The placement process at ASET College is designed to ensure smooth coordination between recruiters and students.",
  steps: [
    { title: "Company Invitations", text: "Leading companies and organizations are invited for on-campus recruitment through official communication and placement registration procedures." },
    { title: "Recruitment Coordination", text: "Companies share their recruitment requirements, eligibility criteria, and job details with the Placement & Training Department at ASET College." },
    { title: "Student Registration", text: "Interested students register with the department after receiving company details and placement information." },
    { title: "Shortlisting Process", text: "If required, student resumes are shared with companies for preliminary shortlisting before interviews." },
    { title: "Campus Recruitment Drive", text: "Companies visit ASET College to conduct presentations, aptitude tests, technical rounds, group discussions, and personal interviews." },
    { title: "Final Selection", text: "Selected candidates are announced by the company after completion of the recruitment process." },
  ],
};

export const tabs = [
  { key: "aviation", label: "Aviation" },
  { key: "logistics", label: "Logistics" },
  { key: "safety", label: "Industrial Safety" },
] as const;

/** Recruiter logos already on the site (course pages' logo strips). */
export const recruiters: { slot: string; name: string }[] = [
  { slot: "lp-airline-indigo", name: "IndiGo" },
  { slot: "lp-airline-spicejet", name: "SpiceJet" },
  { slot: "lp-airline-akasa", name: "Akasa Air" },
  { slot: "lp-airline-airindia-sats", name: "Air India SATS" },
  { slot: "lp-logistics-dhl", name: "DHL" },
  { slot: "lp-logistics-maersk", name: "Maersk" },
  { slot: "lp-logistics-msc", name: "MSC" },
  { slot: "lp-logistics-dbschenker", name: "DB Schenker" },
  { slot: "lp-logistics-tvs", name: "TVS" },
  { slot: "lg-logo-ntc", name: "NTC Logistics" },
  { slot: "lg-logo-delhivery", name: "Delhivery" },
  { slot: "fs-logo-tenneco", name: "Tenneco" },
  { slot: "fs-logo-spr", name: "SPR" },
  { slot: "fs-logo-casagrand", name: "Casagrand" },
  { slot: "fs-logo-dlf", name: "DLF" },
  { slot: "fs-logo-zoho", name: "Zoho" },
  { slot: "mg-logo-kpmg", name: "KPMG" },
  { slot: "mg-logo-cocacola", name: "Coca-Cola" },
];

export const cta = {
  title: "Your Career Starts Here",
  heading: "Talk to our admissions counsellors.",
  text: "Through continuous training, industry exposure, and placement support, ASET College remains committed to helping students transform their academic journey into successful professional careers.",
};
