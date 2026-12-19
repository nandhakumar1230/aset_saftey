import type { Faq } from "./shared";
import {
  campusLine,
  iqac,
  leaders,
  mouLogos,
  partnerships,
  stats,
  whyChoose,
  type CareerPath,
} from "./overview";

/** About / Overview — Coimbatore (`/about/coimbatore`): Coimbatore campus counterpart to `/about`. */

export { campusLine, iqac, leaders, mouLogos, partnerships, stats, whyChoose };

export const COIMBATORE_WHATSAPP = "https://wa.me/919159499975";

export const meta = {
  title: "About ASET College Coimbatore | Aviation, Fire & Safety, Logistics, Commerce & Management",
  description:
    "ASET College of Science & Technology, Coimbatore (Saravanampatti): 13+ years of skill-based education approved by Alagappa University, with our own flying school at Thoothukudi.",
};

export const hero = {
  eyebrow: ["13+ YEARS OF ACADEMIC EXPERIENCE", "Coimbatore Campus"],
  title: ["ASET IS TAMIL NADU’S ONLY AVIATION COLLEGE WITH ITS OWN FLYING TRAINING ORGANISATION (FTO)"],
  lede: "ASET College of Science & Technology, with its Coimbatore campus at Saravanampatti, offers programmes in Aviation, Pilot Training, Fire & Industrial Safety, Shipping & Logistics, Commerce, Hotel Management and Management Studies. ASET is the only college in Tamil Nadu with its own Flying Training Organisation (FTO), featuring three aircraft for practical flight training at its Thoothukudi flying school.",
  primary: { label: "Apply Now", href: "#counselling" },
  secondary: { label: "Explore Courses", href: "#careers" },
};

export const why = {
  title: "Why Choose ASET College of Science & Technology – Coimbatore?",
  paras: [
    "ASET College of Science & Technology is an established educational institution with its Coimbatore campus located at Varathaiyangar Palayam, Saravanampatti, Coimbatore, Tamil Nadu. The institution offers academic programmes across professional fields, including Aviation, Fire & Industrial Safety, Shipping & Logistics, Commerce, Management Studies and Hospitality. Its academic approach focuses on building subject knowledge, practical understanding and professional competencies through structured learning and student development initiatives. The institution is approved by Alagappa University (AU/DCP/799/897).",
    "At ASET Coimbatore, academic learning is supported by practical exposure, industry interaction and professional development activities. Students have opportunities to participate in industrial visits, technical workshops, expert-led seminars and internship-related activities. Aviation education is further supported by the institution's dedicated approved Flying Training Organisation (FTO) at Thoothukudi, which has three aircraft available for practical flight training. Through these academic and practical learning initiatives, ASET aims to prepare students with the knowledge and skills relevant to their chosen professional fields.",
  ],
  recognition: [
    "13+ Years of academic experience in professional and higher education",
    "5,000+ Alumni across India and international destinations.",
    "100+ University Rank Holders across various academic disciplines.",
    "200+ MoUs and Tie-ups with academic institutions and industry organisations.",
    "Alagappa University Recognition under reference number AU/DCP/799/897.",
    "QS I-GAUGE Accreditation recognising ASET College's institutional quality initiatives.",
    "NAAC A++ Grade: Alagappa University is accredited with an A++ grade by NAAC.",
  ],
  opportunities: [
    { title: "Aviation & Airlines", names: "Emirates | Qatar Airways | Singapore Airlines | Air India | IndiGo | Lufthansa | SpiceJet | Gulf Air" },
    { title: "Logistics & Supply Chain", names: "DHL | Blue Dart | Flipkart | Maersk | CMA CGM | DP World | Hyundai Glovis | Air Cargo AAI | NTC" },
    { title: "Corporate & Other Industries", names: "Zoho | Tata | Amazon | Voltech | SPR City | Casa Grande | Coca-Cola" },
  ],
  differences: [
    "**Dedicated Approved FTO** – ASET's own Flying Training Organisation at Thoothukudi.",
    "**Three Aircraft for Flight Training** – Dedicated aircraft for practical pilot training.",
    "**Free In-Flight Training** – Available to eligible aviation students.",
    "**CPL Training Facility** – Commercial Pilot Licence training through M.R. ASET Aviation Pvt. Ltd.",
    "**Professional Language Training** – Corporate English, spoken Hindi and German classes.",
    "**Practical Learning Facilities** – Well-equipped laboratories, specialised hospitality and safety training facilities, and industry-relevant learning resources that support practical training across academic departments.",
    "**Industry-Oriented Academic Programmes** – Professional courses designed to develop specialised knowledge and practical competencies.",
  ],
  closing: [
    "At ASET College of Science & Technology, Coimbatore, we believe education should open pathways to knowledge, personal growth and professional opportunities. Our commitment extends beyond academic qualifications to nurturing responsible, capable and confident individuals prepared to contribute to their chosen fields.",
    "With a focus on continuous development and student potential, ASET strives to create meaningful educational experiences that support every student's journey towards a fulfilling future.",
    "ASET College of Science & Technology – Learn. Lead. Succeed.",
  ],
  vision:
    "To establish a Centre of Excellence that upholds global standards in education and innovation, while empowering students through quality education to realise their full potential.",
};

/** "Choose Your Career Path": hrefs come from DEPARTMENTS (lib/courses) by label. */
export const careerPaths: (Omit<CareerPath, "href"> & { dept: string })[] = [
  {
    n: "01",
    name: "Aviation & Pilot Training - Zero to Cockpit",
    highlight: "Pilot Training - Zero to Cockpit",
    dept: "Aviation",
    text: "ASET College of Science & Technology offers Aviation and Pilot Training programmes at its Coimbatore campus in Saravanampatti, combining academic education with industry exposure and practical aviation training. The programmes include B.Sc. Aviation, BBA Airline & Airport Management, MBA Airline & Airport Management, Commercial Pilot Licence (CPL) training and DGCA Ground Classes. The department's industry engagement includes an MoU with the Airports Authority of India (AAI), providing opportunities for internships and practical exposure. Students also benefit from aviation-related visits and learning activities involving Coimbatore International Airport, ISRO and Air Traffic Control. For aspiring pilots, ASET provides a connected training pathway through its dedicated approved Flying Training Organisation (FTO), M.R. ASET Aviation Pvt. Ltd., at Thoothukudi. The facility has three aircraft for practical flight training, supporting eligible students in their pilot-training journey.",
    programmes: ["B.Sc Aviation", "BBA Airline & Airport Management", "MBA Airline & Airport Management", "Commercial Pilot License (CPL)", "DGCA Ground Classes"],
  },
  {
    n: "02",
    name: "Industrial Safety",
    dept: "Fire & Industrial Safety",
    text: "ASET College of Science & Technology offers Fire & Industrial Safety programmes at its Coimbatore campus, including Certificate and Diploma courses, B.Sc. Fire & Industrial Safety Management, Lateral Entry, PG Diploma, M.Sc. Industrial Safety & Hygiene and MBA Environment & Industrial Safety. The programmes combine academic learning with industrial visits, workshops and seminars. Students can also pursue professional certifications such as NEBOSH, HABC, AOSH, IOSH and Lead Auditor courses. These qualifications provide learning pathways towards careers in workplace safety, occupational health and industrial risk management across various sectors.",
    programmes: ["Certificate", "Diploma in Fire & Industrial Safety", "B.Sc Fire & Industrial Safety Management (and Lateral Entry)", "PG Diploma", "M.Sc Industrial Safety & Hygiene", "MBA Environment & Industrial Safety"],
  },
  {
    n: "03",
    name: "Shipping & Logistics",
    dept: "Logistics & Shipping",
    text: "Global supply chains require skilled professionals. ASET College of Science & Technology offers BBA, MBA and Diploma programmes in Shipping & Logistics at its Coimbatore campus, supported by industry-oriented learning and collaborations with the Logistics Sector Skill Council. For the past six years, ASET students in Shipping & Logistics have secured university-level gold medals at Alagappa University, reflecting their academic achievements. Students also gain exposure to career opportunities with organisations such as DHL, Flipkart and Maersk.",
    programmes: ["BBA Shipping & Logistics", "MBA Shipping & Logistics", "Diploma in Shipping & Logistics", "Professional Diploma in Logistics / Aviation Management"],
  },
  {
    n: "04",
    name: "Management Studies",
    dept: "Management Studies",
    text: "ASET College of Science & Technology offers MBA specialisations in Human Resource Management, Marketing, Systems, Operations, Finance, Logistics & Shipping and Data Analytics, along with MBA Business Analytics and B.Com in Banking, Financial Services and Insurance (BFSI) at Coimbatore. The programmes focus on developing managerial, analytical and business skills through industry-oriented learning. The MBA in Business Analytics is supported by collaborations with SAS and KPMG, providing students with opportunities to build knowledge relevant to today's business environment.",
    programmes: ["MBA (HR, Marketing, Systems, Operations, Finance, L&S, DA)", "MBA Business Analytics", "B.Com in BFSI"],
  },
  {
    n: "05",
    name: "ASET School of Commerce",
    dept: "School of Commerce",
    text: "ASET School of Commerce in Coimbatore offers integrated CA, CMA, CS and ACCA programmes alongside B.Com, enabling students to pursue an undergraduate degree while preparing for a recognised professional qualification. The programmes focus on developing knowledge in accounting, finance, taxation, auditing and corporate practices, helping students build a strong academic foundation for careers in commerce and finance.",
    programmes: ["CA + B.Com", "CMA + B.Com", "CS + B.Com", "ACCA + B.Com"],
  },
  {
    n: "06",
    name: "Hotel Management & Hospitality",
    dept: "Hotel Management",
    text: "ASET College of Science & Technology offers catering, hospitality and hotel administration programmes at its Coimbatore campus in Saravanampatti. Students train in practical spaces including a training kitchen, front office lab, training bar, training restaurant, bakery and confectionery unit, housekeeping lab and training guest room to prepare for careers across hotels, resorts, airlines and cruise lines.",
    programmes: [
      "B.Sc. Catering & Hotel Administration",
      "B.Sc. Catering & Hotel Administration (Lateral Entry)",
      "MBA Hospitality Management",
      "Professional Diploma in Aviation & Hospitality Management",
    ],
  },
];

export const pilot = {
  title: "Pilot Training with ASET Flying School, Thoothukudi",
  eyebrow: "Your pathway from student to pilot",
  heading: "Study Aviation Theory in Coimbatore. Train to Fly in Thoothukudi.",
  text: "ASET College of Science & Technology combines pilot theory classes at its Coimbatore campus in Saravanampatti with practical flight training at M.R. ASET Aviation Pvt. Ltd., Thoothukudi. Its approved Flying Training Organisation (FTO), equipped with three aircraft, provides aspiring pilots with a dedicated training pathway towards a Commercial Pilot Licence (CPL).",
  steps: [
    { n: "01", title: "Theory in Coimbatore", text: "DGCA ground classes, RTR exam and DGCA exam preparation at the Coimbatore campus in Saravanampatti. 6 months. Eligibility: PCM in HSC." },
    { n: "02", title: "Fly in Thoothukudi", text: "Hands-on flight training at ASET Flying School, with pilot pathway modules for CPL, PPL, ATPL and Radio Telephony. CPL programme: 18 months. Eligibility: PCM in HSC." },
    { n: "03", title: "Take off", text: "Zero to Cockpit guidance from your first class until you become a licensed pilot, with instruction by CPL licence holders." },
  ],
  degree: {
    eyebrow: "Prefer a degree first? B.Sc Aviation at ASET Coimbatore",
    text: "Students pursuing B.Sc. Aviation at ASET's Coimbatore campus gain practical exposure through visits to the Thoothukudi Flying School, including industrial visits and hands-on aircraft maintenance training. Students can also benefit from international student exchange opportunities involving Malaysia, Singapore, Dubai and Thailand.",
  },
  bullets: [
    "**Practical Aviation Exposure:** Opportunities to experience flying school facilities and aircraft maintenance activities at Thoothukudi.",
    "**International Learning:** Student exchange opportunities that broaden academic and cultural perspectives.",
  ],
};

export const careers: { name: string; icon: string; text: string }[] = [
  {
    name: "Aviation & Pilot Training",
    icon: "plane",
    text: "Career pathways in commercial aviation, airline operations, airport management, cabin crew services, ground handling and air cargo. Pilot training students can pursue the commercial pilot licensing pathway, subject to meeting applicable requirements.",
  },
  {
    name: "Industrial Safety",
    icon: "helmet",
    text: "Career opportunities as safety officers, fire and safety officers, HSE executives and industrial safety supervisors across construction, manufacturing, oil and gas, shipping, aviation and infrastructure.",
  },
  {
    name: "Shipping & Logistics",
    icon: "ship",
    text: "Career pathways in logistics coordination, shipping operations, supply chain management, warehouse operations, freight forwarding and cargo management across ports, shipping companies, e-commerce and logistics organisations.",
  },
  {
    name: "Management & Analytics",
    icon: "chart",
    text: "Opportunities in human resources, marketing, business operations, finance, business analysis, logistics management and organisational administration across corporate and service sectors.",
  },
  {
    name: "Commerce",
    icon: "ledger",
    text: "Career pathways in accounting, taxation, auditing, financial services, corporate compliance and business administration, supported by commerce education and professional qualification pathways such as CA, CMA, CS and ACCA.",
  },
  {
    name: "Hotel Management & Hospitality",
    icon: "cloche",
    text: "Career opportunities in hotel operations, culinary arts, food and beverage service, front office management, housekeeping, resorts, airlines and international hospitality brands.",
  },
];

export const faqs: Faq[] = [
  [
    "Where is the ASET College Coimbatore campus located?",
    "The ASET College Coimbatore campus is located at Varathaiyangar Palayam, Saravanampatti, Coimbatore – 641110, Tamil Nadu. For Coimbatore admissions enquiries, call +91 91594 99975 or +91 91594 99977 (landline 0422 714 0772).",
  ],
  [
    "How does ASET College of Science & Technology support students beyond classroom teaching?",
    "ASET offers programmes in Aviation and Pilot Training, Industrial Safety, Shipping & Logistics, Management Studies, ASET School of Commerce (CA / CMA / CS / ACCA + B.Com), Hotel Management and Information Technology, from certificate and diploma to undergraduate and postgraduate levels, at our Coimbatore and Chennai campuses.",
  ],
  [
    "What practical learning opportunities do students receive at ASET Coimbatore?",
    "Students participate in department-specific practical activities, laboratory sessions, hospitality training labs, industrial visits and technical workshops. These experiences help them understand how academic concepts are applied in professional environments.",
  ],
  [
    "How does ASET College help students understand industry requirements?",
    "ASET organises monthly industrial visits, expert-led seminars and workshops to familiarise students with workplace practices, industry expectations and developments in their respective fields.",
  ],
  [
    "What facilities are available to support practical education at ASET Coimbatore?",
    "ASET Coimbatore provides modern classrooms, specialised laboratories, hospitality training spaces (training kitchen, front office lab, training bar, training restaurant, bakery and confectionery unit, housekeeping lab and training guest room), computer laboratories, a library, hostel and transport facilities.",
  ],
  [
    "How does ASET help students improve their communication and professional skills?",
    "Students can participate in Corporate English, spoken Hindi and German language classes, along with bridge courses and outbound training programmes that support communication, confidence and personal development.",
  ],
  [
    "What academic achievements has ASET College recorded?",
    "ASET reports more than 100 university rank holders and gold medallists across its academic programmes, along with a network of over 5,000 alumni in India and abroad.",
  ],
  [
    "How does ASET support students in preparing for employment?",
    "ASET provides placement assistance through career guidance, placement preparation, final-year placement drives and professional development activities to help students prepare for recruitment opportunities.",
  ],
  [
    "What international learning opportunities are available at ASET?",
    "ASET provides international academic exposure through institutional collaborations and student exchange initiatives involving countries such as Malaysia, Singapore, Thailand and Indonesia.",
  ],
  [
    "What extracurricular activities can students participate in at ASET?",
    "Students can participate in AERO EXPO, ASET Rhythm Fest, annual sports events, cultural celebrations, student council activities, conferences and alumni gatherings.",
  ],
];

export const cta = {
  title: "Start Your Career Journey at ASET Coimbatore",
  heading: "Your career starts here.",
  text: "Talk to our Coimbatore admissions counsellors about aviation, pilot training, fire and safety, logistics, commerce, hotel management and MBA programmes at Saravanampatti. Hostel and transport facilities available.",
};
