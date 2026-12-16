import type { Card, Faq, Stat } from "./shared";

/** About / Campuses (`/about/campuses`): the wireframe's "About -> Campuses" page, verbatim. */

export const meta = {
  title: "ASET Campuses | Chennai, Coimbatore and ASET Flying School, Thoothukudi",
  description:
    "Two career-focused campuses in Chennai and Coimbatore and our own flying school at Thoothukudi: addresses, admissions numbers, directions and campus facilities.",
};

export const hero = {
  eyebrow: ["Chennai", "Coimbatore", "Thoothukudi"],
  title: ["ASET Campuses: Chennai, Coimbatore and", "Our Own Flying School at Thoothukudi"],
  lede: "Two career-focused campuses in Chennai and Coimbatore, and ASET Flying School at Thoothukudi for pilot training. Learn with hands-on labs, industry exposure, and hostel and transport facilities, with a dedicated admissions team to guide you.",
  primary: { label: "Book a Campus Visit", href: "#counselling" },
  secondary: { label: "Call Admissions", href: "tel:+919159499973" },
};

export const stats: Stat[] = [
  { value: "2", label: "Campuses: Chennai & Coimbatore" },
  { value: "1", label: "Own flying school at Thoothukudi" },
  { value: "13", label: "Years of excellence" },
  { value: "3000", suffix: "+", label: "Alumni in India and abroad" },
];

/** "Find Your Campus" cards, keyed to CAMPUSES. */
export const find: { key: "chennai" | "coimbatore" | "flying"; label: string; text: string; phones: string }[] = [
  { key: "chennai", label: "Chennai", text: "Our Chennai campus on Bangalore Highway, where pilot trainees complete their DGCA theory papers.", phones: "+91 91594 99973 / 74" },
  { key: "coimbatore", label: "Coimbatore", text: "Our Coimbatore campus at Saravanampatti, with hostel and transport facilities for students.", phones: "+91 91594 99975 / 77" },
  { key: "flying", label: "ASET Flying School", text: "Our own flying school at Thoothukudi for pilot flight training and aircraft maintenance exposure.", phones: "+91 95970 80844 / 22" },
];

export const chennai = {
  photo: "/assets/img/about-campus-chennai.webp",
  paras: [
    "Our Chennai campus is located at Kuthambakkam on Bangalore Highway. It is a green, multi-cultural campus with modern classrooms and hands-on training, where students learn through industry-driven teaching, industrial visits, workshops, seminars and internships. As a leading **aviation institute in Chennai** and a trusted **fire and safety institute in Chennai**, ASET also supports **logistics college in Chennai** aspirants with industry-focused programmes.",
    "Chennai is also where aspiring pilots study the theory papers, including DGCA ground classes, the RTR exam and DGCA exam preparation, before moving to ASET Flying School in Thoothukudi for flight training. Hostel and transport facilities are available.",
  ],
};

export const coimbatore = {
  photo: "/assets/img/about-campus-coimbatore.webp",
  paras: [
    // ⚑ in the wireframe.
    "Our Coimbatore campus is located at Varathaiyangar Palayam, Saravanampatti, a well-connected part of the city. Students here benefit from industry-driven training, specialist practice facilities, industrial visits, seminars and strong placement support. If you are comparing **aviation course colleges in Coimbatore**, ASET offers a practical, career-focused route into aviation, safety, logistics, management and hospitality careers.",
    // ⚑ in the wireframe.
    "Hospitality students train in practical spaces including a training kitchen, front office lab, training bar, training restaurant, bakery and confectionery unit, housekeeping lab and training guest room. Hostel and transport facilities are available.",
  ],
};

export const flying = {
  photo: "/assets/img/about-campus-flying.webp",
  eyebrow: ["Learn", "Fly", "Excel"],
  heading: "Study pilot theory with ASET. Train to fly in Thoothukudi.",
  text: "ASET Flying School is our own flying school at Thoothukudi, built on three values: discipline, knowledge and skills. Aspiring pilots complete their theory papers at our Chennai campus, then take flight training at Thoothukudi, all within one institution.",
  steps: [
    { n: "01", title: "Theory in Chennai", text: "DGCA ground classes, RTR exam and DGCA exam preparation at the Chennai campus. 6 months. Eligibility: PCM in HSC." },
    { n: "02", title: "Fly in Thoothukudi", text: "Hands-on flight training at ASET Flying School. Commercial Pilot License (CPL) programme: 18 months. Eligibility: PCM in HSC." },
    { n: "03", title: "B.Sc Aviation visits", text: "B.Sc Aviation students are taken to Thoothukudi for industrial visits and hands-on aircraft maintenance experience." },
  ],
};

export const life: Card[] = [
  { title: "Modern Classrooms", text: "Comfortable, well-equipped classrooms with experienced faculty and industry mentors." },
  { title: "Hands-On Training Labs", text: "Practice facilities for aviation, safety and hospitality programmes that turn theory into skill." },
  { title: "Hostel Facilities", text: "Hostel accommodation for outstation students, so you can focus on your studies." },
  { title: "Transport Facilities", text: "Transport available to the campus for day scholars." },
  { title: "Industrial Visits & Internships", text: "Regular industrial visits, workshops, seminars and internship opportunities." },
  { title: "Education Loan Support", text: "Easy education loan guidance so finances do not stand between you and your career." },
];

export const faqs: Faq[] = [
  [
    "Where are the ASET College campuses located?",
    "ASET College has two campuses: Chennai at No. 28, Irulapalayam, Bangalore Highway, Kuthambakkam, Chennai – 600124, and Coimbatore at Varathaiyangar Palayam, Saravanampatti, Coimbatore – 641110. ASET Flying School is located at Thoothukudi.",
  ],
  [
    "What are the contact numbers for admissions?",
    "For Chennai, call +91 91594 99973 or +91 91594 99974 (landline 044 26810078). For Coimbatore, call +91 91594 99975 or +91 91594 99977 (landline 0422 714 0772). You can also message us on WhatsApp at any of these mobile numbers.",
  ],
  ["Are hostel and transport facilities available?", "Yes. Hostel and transport facilities are available for ASET students. Please contact the admissions team for details for your campus."],
  [
    "Where do pilot trainees study and train?",
    "Pilot trainees study the theory papers, including DGCA ground classes and exam preparation, at the Chennai campus, and take flight training at ASET Flying School in Thoothukudi.",
  ],
  ["Do B.Sc Aviation students visit the flying school?", "Yes. B.Sc Aviation students are taken to Thoothukudi for industrial visits and hands-on aircraft maintenance experience."],
  [
    // ⚑ in the wireframe.
    "Which campus should I choose?",
    "Programme availability can vary by campus, so please call the admissions team of the campus nearest to you. A counsellor will help you choose the right programme and campus.",
  ],
  [
    "Can I visit the campus before applying?",
    "Yes. Book a campus visit by calling or messaging us on WhatsApp, and our counsellors will arrange a time to show you the campus and answer your questions.",
  ],
];

/** The wireframe has no CTA on this page; every About page ends with the counselling band. */
export const cta = {
  title: "Visit an ASET Campus",
  heading: "See the campus before you apply.",
  text: "Book a campus visit by calling or messaging us on WhatsApp, and our counsellors will arrange a time to show you the campus and answer your questions.",
};
