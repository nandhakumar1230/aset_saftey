import type { Card, Faq, Stat } from "./shared";

/** About / Overview (`/about`): the wireframe's "About -> overview" page, verbatim. */

export const meta = {
  title: "About ASET College | Aviation, Fire & Safety, Logistics and Business in Chennai & Coimbatore",
  description:
    "ASET College of Science & Technology: 13 years of skill-based education in Chennai and Coimbatore, approved by Alagappa University, with our own flying school at Thoothukudi.",
};

export const hero = {
  eyebrow: ["13+ YEARS OF ACADEMIC EXPERIENCE", "Chennai & Coimbatore"],
  title: ["ASET IS TAMIL NADU’S ONLY AVIATION COLLEGE WITH ITS OWN FLYING TRAINING ORGANISATION (FTO)"],
  lede: "ASET College of Science & Technology, with campuses in Chennai, offers programmes in Aviation, Pilot Training, Fire & Industrial Safety, Shipping & Logistics, Commerce and Management Studies. ASET is the only college in Tamil Nadu with its own Flying Training Organisation (FTO), featuring three aircraft for practical flight training at its Thoothukudi flying school.",
  primary: { label: "Apply Now", href: "#counselling" },
  secondary: { label: "Explore Courses", href: "#careers" },
};

export const stats: Stat[] = [
  { value: "13", label: "Years of excellence" },
  { value: "5000", suffix: "+", label: "Alumni in India and abroad" },
  { value: "99", suffix: "%", label: "Placement records" },
  { value: "200", suffix: "+", label: "MoUs and tie-ups" },
  { value: "200", suffix: "Lacs", label: "Highest Package " },
];

export const why = {
  title: "Why Choose ASET College of Science & Technology – Chennai?",
  paras: [
    "ASET College of Science & Technology is an established educational institution with its Chennai campus located at Kuthambakkam, Tamil Nadu. The institution offers academic programmes across professional fields, including Aviation, Fire & Industrial Safety, Shipping & Logistics, Commerce, Management Studies and Hospitality. Its academic approach focuses on building subject knowledge, practical understanding and professional competencies through structured learning and student development initiatives. The institution approved by Alagappa University (AU/DCP/799/897) .",
    "At ASET, academic learning is supported by practical exposure, industry interaction and professional development activities. Students have opportunities to participate in industrial visits, technical workshops, expert-led seminars and internship-related activities. Aviation education is further supported by the institution's dedicated approved Flying Training Organisation (FTO) at Thoothukudi, which has three aircraft available for practical flight training. Through these academic and practical learning initiatives, ASET aims to prepare students with the knowledge and skills relevant to their chosen professional fields.",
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
    "**CPL Training Facilit** – Commercial Pilot Licence training through M.R. ASET Aviation Pvt. Ltd.",
   
    "**Professional Language Training** – Corporate English, spoken Hindi and German classes.",
     "**Practical Learning Facilities** – Well-equipped laboratories, specialised equipment and industry-relevant learning resources that support practical training across academic departments.",
    "**Industry-Oriented Academic Programmes** – Professional courses designed to develop specialised knowledge and practical competencies.",
  ],
  closing: [
    "At ASET College of Science & Technology, we believe education should open pathways to knowledge, personal growth and professional opportunities. Our commitment extends beyond academic qualifications to nurturing responsible, capable and confident individuals prepared to contribute to their chosen fields.",
    "With a focus on continuous development and student potential, ASET strives to create meaningful educational experiences that support every student's journey towards a fulfilling future.",
    "ASET College of Science & Technology – Learn. Lead. Succeed.",
   
  ],
  vision:
    "To establish a Centre of Excellence that upholds global standards in education and innovation, while empowering students through quality education to realise their full potential.",
};

export type Leader = {
  key: string;
  tab: string;
  role: string;
  name: string;
  /** A line under the name, e.g. the Director's full title. */
  title?: string;
  photo: string;
  /** object-position for the portrait's 4:5 crop (default 50% 25%). */
  photoPosition?: string;
  /** Opening quotation shown as the pull quote. */
  quote: { text: string; source?: string; tamil?: string };
  body: string[];
};

export const leaders: Leader[] = [
  {
    key: "ceo",
    tab: "CEO",
    role: "CEO Message",
    name: "Dr. A. Mohamed Rizwan, MBA., PGDEHSM",
    photo: "/assets/img/about-lead-ceo.webp",
    quote: {
      tamil: "மன்னனும் மாசறக் கற்றோனும் சீர்தூக்கின் மன்னனில் கற்றோன் சிறப்புடையன்",
      source: "ஔவையார் – மூதுரை",
      text: "If the merits of a king are weighed against those of a learned man, the learned man will triumph, because the king is only respected in his own country, whereas the learned are respected and esteem everywhere they go.",
    },
    body: [
      "Although I cannot speak to you in person, I would like to share a few things on our website.",
      "I am delighted to welcome you to the Aset Group of Institutions, which is approved by Alagappa University, Karaikudi. Since 2016, our institution has had a strong presence in the area of education for the last half-decade. One of the most important achievements of ASET was the conception and design of the UG/PG safety program, which was approved by Alagappa University. I feel more privileged to announce that Aset Group of Institutions is the pioneering professional institution offering Industrial Safety, Logistics, and Shipping courses.",
      "Professional education has become an integral and inevitable part of modern society. A country is only as developed as the availability of quality education.",
      "Approximately 90% of students are first-generation graduates. Even in the midst of poverty, parents believe that their children should not be subjected to the same sufferings that they experienced. Parents who unknowingly depend on glitzy advertisements and misleading promises in order to study for pride and wander without getting a job finally. Even a decent salary in such an educated core sector is acceptable. Most students do not have access to this. They are pushed to work in an area unrelated to their studies in a competitive environment far from their main education. With this in mind, our institution offers students a high-quality education in the fields of safety and logistics. Many work opportunities are opening up for those taking these courses, both locally and internationally. Our graduates work in India, the Gulf and European nations, earning considerable money and holding prominent positions in a variety of enterprises as officers. Also, some of them are getting dual offers with lucrative packages through campus placement. In the Tamil language, there is one saying in thirukural.",
      // Shown as a pull quote (the Thirukkural saying the paragraph above introduces).
      "> A mother who hears her son referred to as “a smart man” would be overjoyed even more than she was when he was born.",
      "As a proud parent, I am happy that my mind has offered a comprehensive education in the field of safety and logistics. However, I will be content that my mind has offered a complete education only when each of my students obtains good employment, completes the soft phases of life, meets me, and discusses their positions with me.",
      "For this reason, it compares with some of the institutions in the country. AIT stands tall among many institutions in the southern state of India. Students here can look forward to the greatest infrastructure, as well as highly trained and experienced faculty members who are motivated by noble instructional goals and knowledgeable and efficient management.",
      "Classrooms have been modernized for the benefit of the students, as have well-equipped labs with modern equipment, a library with access to a variety of books, national and international journals, and computers with internet access. We host guest lectures, organize and participate in numerous national and international conferences, workshops, seminars, journal clubs, quiz programs, and other events to improve the knowledge of our professors and students.",
      "Discipline is a fundamental pillar of any profession. That’s why ASET moulds them into disciplined students. Student grooming is an essential part of ASET institutions, and all students are focused on grooming compliance at all times.",
      "The mere transmission of knowledge is not what an educational institution is meant to do. Every student possesses a diverse set of traits as well as limitless potential. Educators are supposed to redirect their qualities into constructive areas. Along with this, there is a remarkable feature called “character” that is present in all students. In addition to giving the needed knowledge and qualities that make up a safety and logistics graduate, it is the bounden obligation of places of learning to present adequate difficulties so that students’ character is carefully landscaped. At ASET, we believe in holistic learning.",
      "While I am honoured to be the CEO of the institution and its management, I assure every stakeholder that they will get a high-quality education.",
      "I wish you all a very happy education at the Aset Group of Institutions.",
    ],
  },
  {
    key: "principal",
    tab: "Principal",
    role: "Principal Message",
    name: "Prof. K. Santhosh Kumar",
    photo: "/assets/img/about-lead-principal-updated.webp",
    quote: {
      text: "Education is for improving the lives of others and leaving your community and the world better than you found it.",
      // The wireframe spells the author “Marian Wright Elderman”.
      source: "Marian Wright Edelman",
    },
    body: [
      "True education goes beyond dissemination of knowledge and acquisition of skills. It is all about how it moulds your character, shapes your thinking and prepares you for a future. ASET established on the principles of Imparting Technical skills for the youth not just intellectual curiosity but also the spirit of tolerance and humaneness. Today, the institutions has seen a phenomenal growth and is poised for achieving greater glory. Now is the moment to reckon with. The spiralling growth registered over the years has to be sustained and quality assurance should be the top most priority. It is through the concerted efforts of the management, principal, teaching fraternity and the admin staff that we have been able to create new bench marks for ourselves, to be recognized and acknowledged as one of the premier centres of higher learning. The exemplary prowess shown by the students in curricular and co-curricular activities is sure to enable us to realise our potential and transform the vision of the institutions of imparting quality education into a reality.",
      "I am confident that this group of professionals will be the torchbearers of your organisations as well as of India, and I recommend them enthusiastically for your consideration.",
    ],
  },
  {
    key: "vice-principal",
    tab: "Vice Principal",
    role: "Vice Principal Message",
    name: "Prof. Dr. N. V. Suresh",
    title: "Vice Principal, ASET College of Science and Technology, Chennai",
    photo: "/assets/img/about-lead-vice-principal.jpg",
    photoPosition: "50% 20%",
    quote: {
      text: "When a fire alarm rings, there is no time to look up the answer. People act on what they have learned and practised.",
    },
    body: [
      "Dear Students,",
      "When a fire alarm rings, there is no time to look up the answer. People act on what they have learned and practised. I often think of education in the same way. What you study here should stay with you when your employer, your team or a stranger needs your help.",
      "At ASET College of Science and Technology, you may be training for work in fire and industrial safety, logistics and shipping, or aviation. Whichever you have chosen, others will depend on you to check things carefully and to speak up when something is wrong.",
      "You can start building that habit now. Come to class on time. Finish your practical work even when nobody is checking it. If you have not understood a lesson, say so. I would much rather answer the same question twice than have you guess later at a work site.",
      "College is also the place to find out what you are good at. Take part in a seminar, help organise an event or join a team. You may feel nervous the first time, and that is perfectly normal.",
      "Our faculty and I are here to guide you. I wish you a safe and successful time at ASET.",
    ],
  },
  {
    // The client's "Director Message" (Website corrections.pdf, 28 Oct 2026, p2), word for word; it replaces the
    // Vice-Principal's message.
    key: "director",
    tab: "Director",
    role: "Director Message",
    name: "Mohamed Fahad",
    title: "Director, ASET College of Science & Technology",
    photo: "/assets/img/about-lead-director.webp",
    photoPosition: "50% 20%",
    quote: { text: "Leadership and learning are indispensable to one another.", source: "John F. Kennedy" },
    body: [
      "At ASET College, our visionary commitment is to empower the next generation with industry-ready excellence, critical thinking, and leadership. We believe that true professional development extends far beyond textbooks—it lies in bridging technical competence with practical innovation and global industry standards.",
      "From our state-of-the-art infrastructure to hands-on practical exposure, we strive to build an environment where talent meets opportunity. Through continuous academic growth, strategic partnerships, and a dedicated team of educators, ASET stands committed to shaping confident leaders capable of navigating and succeeding in dynamic global industries. We welcome you to join us on this transformative journey toward excellence.",
    ],
  },
];

export type CareerPath = { n: string; name: string; highlight?: string; href: string; text: string; programmes: string[] };

/** "Choose Your Career Path": hrefs come from DEPARTMENTS (lib/courses) by label. */
export const careerPaths: (Omit<CareerPath, "href"> & { dept: string })[] = [
  {
    n: "01",
    name: "Aviation & Pilot Training - Zero to Cockpit",
    highlight: "Pilot Training - Zero to Cockpit",
    dept: "Aviation",
    text: "ASET College of Science & Technology offers Aviation and Pilot Training programmes at its Chennai campus, combining academic education with industry exposure and practical aviation training. The programmes include B.Sc. Aviation, BBA Airline & Airport Management, MBA Airline & Airport Management, Commercial Pilot Licence (CPL) training and DGCA Ground Classes.The department's industry engagement includes an MoU with the Airports Authority of India (AAI), providing opportunities for internships and practical exposure. Students also benefit from aviation-related visits and learning activities involving Chennai International Airport, ISRO and Air Traffic Control.For aspiring pilots, ASET provides a connected training pathway through its dedicated approved Flying Training Organisation (FTO), M.R. ASET Aviation Pvt. Ltd., at Thoothukudi. The facility has three aircraft for practical flight training, supporting eligible students in their pilot-training journey.",
    programmes: ["B.Sc Aviation", "BBA Airline & Airport Management", "MBA Airline & Airport Management", "Commercial Pilot License (CPL)", "DGCA Ground Classes"],
  },
  {
    n: "02",
    name: "Industrial Safety",
    dept: "Fire & Industrial Safety",
    text: "ASET College of Science & Technology offers Fire & Industrial Safety programmes at its Chennai campus, including Certificate and Diploma courses, B.Sc. Fire & Industrial Safety Management, Lateral Entry, PG Diploma, M.Sc. Industrial Safety & Hygiene and MBA Environment & Industrial Safety.The programmes combine academic learning with industrial visits, workshops and seminars. Students can also pursue professional certifications such as NEBOSH, HABC, AOSH, IOSH and Lead Auditor courses.These qualifications provide learning pathways towards careers in workplace safety, occupational health and industrial risk management across various sectors.",
    programmes: ["Certificate", "Diploma in Fire & Industrial Safety", "B.Sc Fire & Industrial Safety Management (and Lateral Entry)", "PG Diploma", "M.Sc Industrial Safety & Hygiene", "MBA Environment & Industrial Safety"],
  },
  {
    n: "03",
    name: "Shipping & Logistics",
    dept: "Logistics & Shipping",
    text: "Global supply chains require skilled professionals. ASET College of Science & Technology offers BBA, MBA and Diploma programmes in Shipping & Logistics at its Chennai campus, supported by industry-oriented learning and collaborations with the Logistics Sector Skill Council. For the past six years, ASET students in Shipping & Logistics have secured university-level gold medals at Alagappa University, reflecting their academic achievements. Students also gain exposure to career opportunities with organisations such as DHL, Flipkart and Maersk.",
    programmes: ["BBA Shipping & Logistics", "MBA Shipping & Logistics", "Diploma in Shipping & Logistics", "Professional Diploma in Logistics / Aviation Management"],
  },
  {
    n: "04",
    name: "Management Studies",
    dept: "Management Studies",
    text: "ASET College of Science & Technology offers MBA specialisations in Human Resource Management, Marketing, Systems, Operations, Finance, Logistics & Shipping and Data Analytics, along with MBA Business Analytics and B.Com in Banking, Financial Services and Insurance (BFSI). The programmes focus on developing managerial, analytical and business skills through industry-oriented learning. The MBA in Business Analytics is supported by collaborations with SAS and KPMG, providing students with opportunities to build knowledge relevant to today's business environment.",
    programmes: ["MBA (HR, Marketing, Systems, Operations, Finance, L&S, DA)", "MBA Business Analytics", "B.Com in BFSI"],
  },
  {
    n: "05",
    name: "ASET School of Commerce",
    dept: "School of Commerce",
    text: "ASET School of Commerce offers integrated CA, CMA, CS and ACCA programmes alongside B.Com, enabling students to pursue an undergraduate degree while preparing for a recognised professional qualification. The programmes focus on developing knowledge in accounting, finance, taxation, auditing and corporate practices, helping students build a strong academic foundation for careers in commerce and finance.",
    programmes: ["CA + B.Com", "CMA + B.Com", "CS + B.Com", "ACCA + B.Com"],
  },

];

export const pilot = {
  title: "Pilot Training with ASET Flying School, Thoothukudi",
  eyebrow: "Your pathway from student to pilot",
  heading: "Study Aviation Theory in Chennai. Train to Fly in Thoothukudi.",
  text: "ASET College of Science & Technology combines pilot theory classes at its Chennai campus with practical flight training at M.R. ASET Aviation Pvt. Ltd., Thoothukudi. Its approved Flying Training Organisation (FTO), equipped with three aircraft, provides aspiring pilots with a dedicated training pathway towards a Commercial Pilot Licence (CPL).",
  steps: [
    { n: "01", title: "Theory in Chennai", text: "DGCA ground classes, RTR exam and DGCA exam preparation at the Chennai campus. 6 months. Eligibility: PCM in HSC." },
    { n: "02", title: "Fly in Thoothukudi", text: "Hands-on flight training at ASET Flying School, with pilot pathway modules for CPL, PPL, ATPL and Radio Telephony. CPL programme: 18 months. Eligibility: PCM in HSC." },
    // ⚑ in the wireframe.
    { n: "03", title: "Take off", text: "Zero to Cockpit guidance from your first class until you become a licensed pilot, with instruction by CPL licence holders." },
  ],
  degree: {
    eyebrow: "Prefer a degree first? B.Sc Aviation at ASET",
    text: "Students pursuing B.Sc. Aviation at ASET's Chennai campus gain practical exposure through visits to the Thoothukudi Flying School, including industrial visits and hands-on aircraft maintenance training. Students can also benefit from international student exchange opportunities involving Malaysia, Singapore, Dubai and Thailand.",
  },
  bullets: [
    "**Practical Aviation Exposure:** Opportunities to experience flying school facilities and aircraft maintenance activities at Thoothukudi.",
    "**International Learning:** Student exchange opportunities that broaden academic and cultural perspectives.",
  ],
};

export const whyChoose: Card[] = [
  { title: "Industry-Relevant Education", text: "Academic programmes designed to connect subject knowledge with professional requirements across different industries. " },
  { title: "Industry Interaction", text: "Monthly industrial visits, expert-led seminars and technical workshops that introduce students to workplace practices. " },
  { title: " Practical Learning Facilities", text: "Department-specific laboratories and facilities for hands-on learning. " },
  { title: " Internship Opportunities", text: "Internship facilitation and industry exposure to help students gain practical experience during their studies." },
  { title: "Dedicated Placement Assistance", text: "Career guidance, placement preparation and final-year placement drives." },
  { title: "Academic Achievements", text: "Over 100 university rank holders and gold medallists, reflecting students' academic achievements across programmes. " },
  { title: "International Exposure", text: "Academic collaborations and student exchange opportunities across countries. " },
  { title: "Student Development", text: "Bridge courses, language training, outbound activities and student programmes." },
  { title: "Established Alumni Network", text: "A network of over 5,000 alumni working across different industries in India and abroad. " },
];

export const partnerships: Card[] = [
  {
    title: "International MoUs",
    text: "INTI International University (Malaysia), Management and Science University (Malaysia), Shinawatra University (Thailand), Hasanuddin University (Indonesia), Health Sciences University (London).",
  },
  {
    title: "Industry & Skill Partners",
    text: "Airport Authority of India, Aerospace & Aviation Sector Skill Council, Logistics Sector Skill Council, SAS Institute, KPMG and more.",
  },
  {
    title: "Our Recruiters",
    text: "Employers across aviation, logistics, e-commerce and manufacturing, including IndiGo, SpiceJet, Akasa Air, Qatar Airways, Maersk, DHL, Flipkart, Amazon, Larsen & Toubro, Tata and Hyundai Glovis.",
  },
  {
    title: "Awards & Collaborations",
    text: "Winner of the Times of India Trailblazers Tamil Nadu Award 2026 for excellence and innovation in education, and a QS I-GAUGE collaborator in the National Summit on AI in Indian Education.",
  },
];

/** MoU and partner logos already on the site (home-mou-*), shown as a captioned grid. */
export const mouLogos: { slot: string; name: string }[] = [
  { slot: "home-mou-01", name: "INTI International University" },
  { slot: "home-mou-02", name: "Management & Science University" },
  { slot: "home-mou-03", name: "Shinawatra University" },
  { slot: "home-mou-04", name: "Hasanuddin University" },
  { slot: "home-mou-06", name: "Health Sciences University" },
  { slot: "home-mou-05", name: "Modern College of Business & Science" },
  { slot: "home-mou-10", name: "Airports Authority of India" },
  { slot: "home-mou-08", name: "Aerospace & Aviation Sector Skill Council" },
  { slot: "home-mou-09", name: "Logistics Skill Council" },
  { slot: "home-mou-17", name: "SAS" },
  { slot: "home-mou-18", name: "KPMG" },
  { slot: "home-mou-14", name: "Thar Aviation" },
  { slot: "home-mou-15", name: "Campus World" },
  { slot: "home-mou-16", name: "Arrivo" },
  { slot: "home-mou-19", name: "InttrVu" },
  { slot: "home-mou-13", name: "Naturals" },
  { slot: "home-mou-20", name: "Confederation of Indian Industry" },
  { slot: "home-mou-21", name: "Partner organisation" },
];

export const careers: { name: string; icon: string; text: string }[] = [
  {
    name: "Aviation & Pilot Training",
    icon: "plane",
    text: "Airlines, airport operations, cabin crew, ground handling, cargo, customer service and airport management. Pilot pathway students move towards commercial pilot careers; defence coaching supports AFCAT, NDA and Coast Guard aspirants.",
  },
  {
    name: "Industrial Safety",
    icon: "helmet",
    text: "Safety and fire officer roles in construction, oil & gas, manufacturing, shipping, aviation and power plants, in India and in Gulf countries. **Fire and safety jobs in Chennai for freshers** are available across these sectors, and the **fire and safety salary** depends on role, industry, certification and location.",
  },
  {
    name: "Shipping & Logistics",
    icon: "ship",
    text: "Logistics executive, shipping coordinator, supply chain executive, warehouse supervisor and freight forwarding roles with port, cargo and e-commerce companies.",
  },
  {
    name: "Management & Analytics",
    icon: "chart",
    text: "HR, marketing and finance executives, business analyst, data analyst and business intelligence roles in IT, banking, finance and consulting.",
  },
  {
    name: "Commerce",
    icon: "ledger",
    text: "Chartered accountancy, cost and management accountancy, company secretaryship and ACCA careers in audit, tax, finance and corporate compliance.",
  },
  {
    // ⚑ in the wireframe.
    name: "Hotel Management",
    icon: "cloche",
    text: "Front office, food and beverage, housekeeping, events and guest relations roles in hotels, resorts, airlines and tourism.",
  },
];

export const iqac = {
  title: "Internal Quality Assurance Cell (IQAC)",
  intro:
    "The **Internal Quality Assurance Cell (IQAC)** at ASET College drives a culture of continuous improvement in teaching, learning and student support. It works with management, faculty, students, alumni and industry partners to plan, monitor and review academic and administrative quality, so that every programme stays aligned with university standards and industry needs.",
  cards: [
    { title: "Academic Quality", steps: ["Review curriculum", "Monitor teaching", "Assess outcomes"] },
    { title: "Feedback & Improvement", steps: ["Collect feedback", "Analyse findings", "Improve services"] },
    { title: "Faculty Development", steps: ["Identify needs", "Organise training", "Share learning"] },
    { title: "Industry & Academic Linkages", steps: ["Build partnerships", "Enable exposure", "Review engagement"] },
    { title: "Student Support & Outcomes", steps: ["Support students", "Track progress", "Review outcomes"] },
    { title: "Documentation & Compliance", steps: ["Maintain records", "Prepare reports", "Review compliance"] },
  ],
};

/** The line under "Our Campuses" (⚑ on the flying school and on the email in the wireframe). */
export const campusLine = {
  flying: "ASET Flying School: Thoothukudi, Tamil Nadu",
  whatsapp: "WhatsApp: +91 91594 99973 / 74 / 75 / 77",
  email: "contact@asetsafety.ac.in",
  web: "www.asetcollege.ac.in",
};

export const faqs: Faq[] = [
  [
    "What courses does ASET College offer?",
    "ASET offers programmes in Aviation and Pilot Training, Industrial Safety, Shipping & Logistics, Management Studies, ASET School of Commerce (CA / CMA / CS / ACCA + B.Com), Hotel Management and Information Technology, from certificate and diploma to undergraduate and postgraduate levels, at our Chennai and Coimbatore campuses.",
  ],
  [
    "Why choose ASET as a fire and safety institute in Chennai and Coimbatore?",
    "ASET offers fire and safety education in Chennai and Coimbatore with practical training, industrial visits, workshops, experienced mentors and placement support.",
  ],
  [
    "What fire and safety courses does ASET offer in Chennai and Coimbatore?",
    "Our fire and safety courses include a Certificate, Diploma in Fire & Industrial Safety, B.Sc Fire & Industrial Safety Management (also with lateral entry), PG Diploma, M.Sc Industrial Safety & Hygiene and MBA in Environment & Industrial Safety. This also makes ASET a strong option for anyone looking for a safety engineering course in Chennai and Coimbatore. The Diploma and B.Sc programmes are common starting points for students seeking a fire and safety engineering pathway. Short courses such as NEBOSH, IOSH and Lead Auditor are also offered.",
  ],
  [
    "What is the fire and safety course fee in Chennai and Coimbatore?",
    "The fire and safety course in Chennai and Coimbatore fee depends on the programme and its duration. Please call our admissions team or send an enquiry for the current fee structure. Education loans and hostel facilities are available.",
  ],
  [
    "How do I apply for fire and safety admission in Chennai and Coimbatore?",
    "Eligibility depends on the programme, from SSLC for some diplomas to HSC or a degree for others. Call our admissions team or scan the “To Apply” QR code on our brochure, and a counsellor will guide you through fire and safety admission in Chennai and Coimbatore, eligibility and documents.",
  ],
  [
    "Does ASET offer fire and safety courses in Chennai and Coimbatore with placement?",
    "Yes. Our fire and safety course in Chennai and Coimbatore with placement support includes continuous career guidance, industry interaction and recruitment opportunities. ASET maintains 99% placement records across its programmes.",
  ],
  [
    "What jobs and salary can fire and safety graduates expect?",
    "Graduates find roles in construction, oil & gas, manufacturing, shipping, aviation and power plants, in India and in Gulf countries. Fire and safety jobs in Chennai for freshers are available across these sectors. The fire and safety salary varies with the role, industry, certifications and location.",
  ],
  [
    "Can I study an MBA in industrial safety management at ASET?",
    "Yes. ASET offers an MBA in Environment & Industrial Safety, a programme that blends management skills with workplace safety. Students interested in an MBA in industrial management can also explore our MBA specialisations in Operations and Systems.",
  ],
  [
    // ⚑ in the wireframe.
    "Can students from Pondicherry or other parts of Tamil Nadu join?",
    "Yes. We welcome students from Pondicherry and across Tamil Nadu who are looking for a fire and safety course in Pondicherry or the wider region. Hostel and transport facilities are available.",
  ],
  [
    "Which aviation courses are available at ASET?",
    "ASET offers B.Sc Aviation, BBA in Airline & Airport Management, MBA in Airline & Airport Management and Pilot Training. If you are searching for BSc aviation colleges in Chennai and Coimbatore, a BSc aviation course in Chennai and Coimbatore, BBA aviation colleges in Chennai and Coimbatore or an aviation course in Chennai and Coimbatore, ASET combines airport internships, in-flight training and industrial visits with placement support.",
  ],
  [
    "What can I do with an MBA in airline and airport management?",
    "An MBA in airline management, MBA in airport management or MBA in aviation business management prepares you for leadership roles in airline operations, airport management, cargo and ground services, and customer experience. ASET’s MBA in airline airport management covers all of these areas and includes internships through our MoU with the Airport Authority of India.",
  ],
  [
    "Does ASET have its own flying school for pilot training?",
    "Yes. ASET has its own flying school at Thoothukudi. Pilot training students study the theory papers at our Chennai campus and take flight training at Thoothukudi. B.Sc Aviation students are also taken to Thoothukudi for industrial visits and hands-on maintenance training.",
  ],
  [
    "Which are the best colleges for BBA or MBA in logistics in Chennai and Coimbatore?",
    "ASET is a popular choice among BBA logistics colleges in Chennai and Coimbatore and MBA logistics colleges in Chennai and Coimbatore. Our MBA in logistics and supply chain management (also searched as MBA supply chain management and logistics, MBA in SCM and logistics or MBA in logistics & supply chain management) is among the MBA shipping and logistics courses in Chennai and Coimbatore, and one of the MBA shipping and logistics colleges in Chennai and Coimbatore to combine tie-ups with the Logistics Sector Skill Council and recruiters such as DHL, Flipkart and Maersk.",
  ],
  [
    "What does the MBA in Business Analytics cover?",
    // The wireframe repeats "covers covers"; one is kept.
    "Our MBA business analytics programme brings business analytics in MBA studies to life and covers data science, business intelligence and predictive analytics, with collaborations with SAS and KPMG. Our MBA also offers a Data Analytics specialisation, so if you are comparing MBA data analytics options, an MBA and analytics career, an MBA and data analytics career or a data scientist MBA pathway, ASET fits, and it is one of the business analytics masters programs designed to bridge academics and industry.",
  ],
  [
    // ⚑ in the wireframe.
    "Does ASET offer Hotel Management and CA, CMA, CS or ACCA with B.Com?",
    "Yes. ASET School of Commerce offers CA / CMA / CS / ACCA + B.Com, so students can pursue a degree and a professional qualification together. ASET also offers a Hotel Management programme for careers in hospitality.",
  ],
  [
    "Is ASET College recognised?",
    "ASET College of Science & Technology is approved by Alagappa University (AU/DCP/799/897), which holds a NAAC A++ grade, and has 13 years of experience in professional education.",
  ],
];

export const cta = {
  title: "Start Your Career Journey at ASET",
  heading: "Your career starts here.",
  text: "Talk to our admissions counsellors about aviation, pilot training, fire and safety, logistics, commerce and MBA programmes in Chennai and Coimbatore. Hostel and transport facilities available.",
};
