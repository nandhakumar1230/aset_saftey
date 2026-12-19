import type { Card, Faq, Stat } from "./shared";

/** About / Overview (`/about`): the wireframe's "About -> overview" page, verbatim. */

export const meta = {
  title: "About ASET College | Aviation, Fire & Safety, Logistics and Business in Chennai & Coimbatore",
  description:
    "ASET College of Science & Technology: 13 years of skill-based education in Chennai and Coimbatore, approved by Alagappa University, with our own flying school at Thoothukudi.",
};

export const hero = {
  eyebrow: ["13+ YEARS OF ACADEMIC EXPERIENCE", "COIMBATORE CAMPUS"],
  title: ["Build Your Career with Industry-Focused Education at ASET Coimbatore"],
  lede: "At ASET College of Science & Technology’s Coimbatore campus, students can pursue career-focused programmes in Aviation, Pilot Training, Fire & Industrial Safety, Shipping & Logistics, Commerce, Management and Hotel Management. The institution also provides access to practical aviation training through its own Flying Training Organisation (FTO) at Thoothukudi, recognised as Tamil Nadu’s only college-owned FTO and equipped with three ASET-owned aircraft.",
  primary: { label: "Apply Now", href: "#counselling" },
  secondary: { label: "Explore Courses", href: "#careers" },
};

export const stats: Stat[] = [
  { value: "13", label: "Years of excellence" },
  { value: "5000", suffix: "+", label: "Alumni in India and abroad" },
  { value: "99", suffix: "%", label: "Placement records" },
  { value: "200", suffix: "+", label: "MoUs and tie-ups" },
  { value: "54", suffix: "Lacs", label: "Highest Package " },
 
];

export const why = {
  title: "Why Choose ASET College of Science & Technology – Coimbatore?",
  paras: [
    "With over 13 years of academic experience, ASET College of Science & Technology offers career-focused education at its Coimbatore campus. Its academic programmes include Aviation, Fire & Industrial Safety, Shipping & Logistics, Commerce, Management Studies and Hotel Management, combining classroom learning with practical training and professional development.",
    "ASET's aviation training facilities include Tamil Nadu’s only college-owned Flying Training Organisation (FTO) at Thoothukudi, equipped with three ASET-owned aircraft. ASET also serves as a Board Member of the Directorate General of Civil Aviation (DGCA). In Shipping & Logistics, ASET students have secured university-level gold medals at Alagappa University for six consecutive years.",
    "With experienced faculty and academic support from Alagappa University, ASET focuses on developing students' knowledge, practical skills and confidence for their chosen careers."
  ],
  recognition: [
    "13+ Years of academic experience",
    "5,000+ Alumni across India and abroad",
    "100+ University Rank Holders and Gold Medallists",
    "200+ Institutional MoUs and Industry Collaborations",
    "Academic association with Alagappa University",
    "QS I-GAUGE Accreditation for ASET College",
    
  ],
  opportunities: [
    { title: "Aviation & Airlines", names: "Emirates | Qatar Airways | Singapore Airlines | Air India | IndiGo | Lufthansa | SpiceJet | Gulf Air" },
    { title: "Logistics & Supply Chain", names: "DHL | Blue Dart | Flipkart | Maersk | CMA CGM | DP World | Hyundai Glovis | Air Cargo AAI | NTC" },
    { title: "Corporate & Other Industries", names: "Zoho | Tata | Amazon | Voltech | SPR City | Casa Grande | Coca-Cola" },
  ],
  differences: [
    "**Free In-Flight Training** – Practical flight-training opportunities for eligible aviation students.",
    "**CPL Training Pathway** – Commercial Pilot Licence training through M.R. ASET Aviation Pvt. Ltd.",
    "**Industry-Oriented Practical Learning** – Department-specific laboratories, specialised equipment and hands-on learning activities.",
   
    "**Professional Language Training** – Corporate English, spoken Hindi and German classes to strengthen communication skills.",
     "**International Student Exposure** – Annual international student exchange programmes that broaden academic and cultural perspectives.",
    "**Modern Learning Resources ** – Air-conditioned smart classrooms, CADD-enabled computer laboratories and a library with over 5,000 books.",
    "**Beyond-Classroom Development ** – AERO EXPO, ASET Rhythm Fest, annual sports events, cultural programmes and student council activities.",
  ],
  closing: [
    "At ASET College of Science & Technology, we believe education should build knowledge, confidence and the skills needed to move forward in a chosen career. Our commitment goes beyond academic learning to supporting students through practical experiences, personal development and opportunities for professional growth.",
    "With a focus on continuous learning and individual potential, ASET strives to create an environment where students can develop their abilities, explore opportunities and prepare for the future.",
    "ASET College of Science & Technology – Learn. Lead. Succeed.",
   
  ],
  vision:
    "To build a Centre of Excellence that upholds global standards in education and innovation, empowering students through quality education to realise their full potential.",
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
    text: "ASET College of Science & Technology offers aviation and pilot training programmes at Coimbatore campuses, combining academic learning with industry exposure. Its aviation training pathway includes an MoU with the Airports Authority of India (AAI), internship opportunities and industry visits. ASET is Tamil Nadu’s only college with its own approved Flying Training Organisation (FTO) at Thoothukudi, equipped with three ASET-owned aircraft for practical flight training. Its association with the Directorate General of Civil Aviation (DGCA), where ASET serves as a Board Member, further strengthens its engagement with the aviation sector. Students can explore pathways in aviation management and Commercial Pilot Licence (CPL) training through M.R. ASET Aviation Pvt. Ltd.",
    programmes: ["B.Sc Aviation", "BBA Airline & Airport Management", "MBA Airline & Airport Management", "Commercial Pilot License (CPL)", "DGCA Ground Classes"],
  },
  {
    n: "02",
    name: "Industrial Safety",
    dept: "Fire & Industrial Safety",
    text: "ASET College of Science & Technology offers Fire & Industrial Safety programmes at its Coimbatore campus, from certificate and diploma courses to undergraduate, postgraduate and MBA programmes. Students gain practical exposure through industrial visits, workshops and seminars, with learning focused on workplace safety, fire prevention and occupational health. Professional certification options include NEBOSH, HABC, AOSH, IOSH and Lead Auditor courses, supporting career development in safety-related industries.",
    programmes: ["Certificate", "Diploma in Fire & Industrial Safety", "B.Sc Fire & Industrial Safety Management (and Lateral Entry)", "PG Diploma", "M.Sc Industrial Safety & Hygiene", "MBA Environment & Industrial Safety"],
  },
  {
    n: "03",
    name: "Shipping & Logistics",
    dept: "Logistics & Shipping",
    text: "Global supply chains require skilled logistics professionals. ASET College of Science & Technology offers BBA, MBA and Diploma programmes in Shipping & Logistics at its Coimbatore campus, supported by industry-oriented learning and collaboration with the Logistics Sector Skill Council. Reflecting its academic achievements, ASET students have secured university-level gold medals at Alagappa University for six consecutive years. The programmes help students develop knowledge and skills relevant to careers in shipping, freight forwarding, supply chain management and logistics operations.",
    programmes: ["BBA Shipping & Logistics", "MBA Shipping & Logistics", "Diploma in Shipping & Logistics", "Professional Diploma in Logistics / Aviation Management"],
  },
  {
    n: "04",
    name: "Management Studies",
    dept: "Management Studies",
    text: "ASET College of Science & Technology offers MBA programmes at its Coimbatore campus, with specialisations in Human Resource Management, Marketing, Systems, Operations, Finance, Logistics & Shipping and Data Analytics, along with MBA Business Analytics and B.Com in Banking, Financial Services and Insurance (BFSI). The programmes combine business-focused learning with practical projects and corporate exposure. The MBA in Business Analytics is supported by collaborations with SAS and KPMG, helping students develop analytical, managerial and decision-making skills relevant to today's business environment.",
    programmes: ["MBA (HR, Marketing, Systems, Operations, Finance, L&S, DA)", "MBA Business Analytics", "B.Com in BFSI"],
  },
  {
    n: "05",
    name: "ASET School of Commerce",
    dept: "School of Commerce",
    text: "ASET School of Commerce offers integrated CA, CMA, CS and ACCA programmes alongside B.Com, allowing students to pursue an undergraduate degree while preparing for a recognised professional qualification. The programmes focus on accounting, finance, taxation, auditing and corporate practices, helping students build a strong academic foundation and develop skills relevant to careers in commerce, financial services and business.",
    programmes: ["CA + B.Com", "CMA + B.Com", "CS + B.Com", "ACCA + B.Com"],
  },
   {
    n: "06",
    name: "Hotel Management",
    dept: "School of Commerce",
    text: "ASET College of Science & Technology offers a range of Hotel Management and Hospitality programmes at its Coimbatore campus, designed to introduce students to the operational and service aspects of the hospitality industry. The programmes include B.Sc. Catering & Hotel Administration, MBA Hospitality Management, Craft Course in Baking & Cake Art and Professional Diploma in Aviation & Hospitality Management. Practical learning is supported by dedicated facilities such as training kitchens, front office and housekeeping labs, a training restaurant, bakery and confectionery facilities, and a model guest room. This learning environment helps students develop relevant skills for opportunities in hotels, resorts, restaurants, catering and tourism.",
    programmes: ["CA + B.Com", "CMA + B.Com", "CS + B.Com", "ACCA + B.Com"],
  },

];

export const pilot = {
  title: "Pilot Training with ASET Flying School, Thoothukudi ",
  eyebrow: "Your pathway from student to pilot",
  heading: "From Aviation Studies to Flight Training – ASET's Pilot Training Pathway",
  text: "ASET College of Science & Technology offers aspiring pilots a structured learning pathway, with aviation theory classes at its Chennai and Coimbatore campuses and practical flight training at its own approved Flying Training Organisation (FTO) in Thoothukudi. Equipped with three ASET-owned aircraft, the flying school provides practical training towards a Commercial Pilot Licence (CPL). This integrated pathway brings classroom learning and flight training together within the ASET institution, helping students build the knowledge and flying experience required for their aviation careers.",
  steps: [
    { n: "01", title: "Theory in Chennai", text: "DGCA ground classes, RTR exam and DGCA exam preparation at the Chennai campus. 6 months. Eligibility: PCM in HSC." },
    { n: "02", title: "Fly in Thoothukudi", text: "Hands-on flight training at ASET Flying School, with pilot pathway modules for CPL, PPL, ATPL and Radio Telephony. CPL programme: 18 months. Eligibility: PCM in HSC." },
    // ⚑ in the wireframe.
    { n: "03", title: "Take off", text: "Zero to Cockpit guidance from your first class until you become a licensed pilot, with instruction by CPL licence holders." },
  ],
  degree: {
    eyebrow: "Prefer a degree first? B.Sc Aviation at ASET",
    text: "Students pursuing B.Sc. Aviation at ASET gain practical exposure through visits to its own Flying Training Organisation (FTO) at Thoothukudi, equipped with three ASET-owned aircraft. They can also benefit from international student exchange programmes in Malaysia, Singapore, Dubai and Thailand, broadening their aviation knowledge and global exposure.",
  },
  bullets: [
    "**Practical aviation exposure:** Learn about aircraft and flight-training activities through visits to ASET’s FTO at Thoothukudi.",
    "**A connected learning pathway:**Combine aviation theory with practical exposure and career-oriented learning at ASET.",
  ],
};

export const whyChoose: Card[] = [
  { title: "Career-Focused Programmes", text: "Industry-oriented courses across professional disciplines." },
  { title: "Industry Mentorship", text: "Guidance from experienced faculty and industry professionals." },
  { title: "Practical Learning", text: "Workshops, seminars and hands-on learning opportunities." },
  { title: "Career Support", text: "Professional development and placement assistance." },
  { title: "International Exposure", text: "Student exchange programmes and global academic collaborations." },
  { title: "Academic Achievements", text: "A record of university rank holders and gold medallists." },
  { title: "Campus Facilities", text: "Smart classrooms, specialised labs, library and student amenities. " },
  { title: "Student Development", text: "Language training, bridge courses and extracurricular activities." },
  { title: "Alumni Network", text: "5,000+ graduates across India and international destinations." },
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
    text: "Career pathways include commercial pilot training, airline operations, airport management, cabin crew services, ground handling, air cargo and aviation customer service.",
  },
  {
    name: " Fire & Industrial Safety",
    icon: "helmet",
    text: "Graduates can pursue roles such as safety officer, fire and safety officer, HSE executive and industrial safety supervisor across construction, manufacturing, oil and gas, aviation and infrastructure.",
  },
  {
    name: "Shipping & Logistics",
    icon: "ship",
    text: "Career opportunities include logistics executive, shipping coordinator, supply chain analyst, freight forwarding executive, warehouse supervisor and cargo operations professional.",
  },
  {
    name: "Management Studies",
    icon: "chart",
    text: "Management graduates can explore careers in human resources, marketing, business analytics, finance, operations, administration and logistics management.",
  },
  {
    name: " ASET School of Commerce",
    icon: "ledger",
    text: "Commerce graduates can pursue opportunities in accounting, taxation, auditing, financial services, banking and corporate compliance, supported by CA, CMA, CS and ACCA qualification pathways.",
  },
  {
    name: "Hotel Management",
    icon: "ledger",
    text: "Graduates can explore careers in hotel operations, food and beverage services, front office management, housekeeping, hospitality administration, catering and event management.",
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
export const COIMBATORE_WHATSAPP = "https://wa.me/919159499975";

export const faqs: Faq[] = [
  [
    "What makes ASET College of Science & Technology a distinctive choice in Coimbatore?",
    "ASET offers programmes in Aviation and Pilot Training, Industrial Safety, Shipping & Logistics, Management Studies, ASET School of Commerce (CA / CMA / CS / ACCA + B.Com), Hotel Management and Information Technology, from certificate and diploma to undergraduate and postgraduate levels, at our Chennai and Coimbatore campuses.",
  ],
  [
    "Does ASET Coimbatore provide international student exchange opportunities?",
    "Yes. ASET facilitates international student exchange programmes involving Malaysia, Singapore, Dubai and Thailand, giving students opportunities to experience different academic and cultural environments.",
  ],
  [
    "What practical facilities support learning at ASET Coimbatore?",
    "ASET provides smart classrooms, specialised laboratories, computer facilities and a library with more than 5,000 books. These resources support classroom learning, practical activities and independent study.",
  ],
  [
    "What academic achievements have ASET students recorded?",
    "ASET has recorded more than 100 university rank holders and gold medallists. Its Shipping & Logistics students have also secured university-level gold medals at Alagappa University for six consecutive years.",
  ],
  [
    "How does ASET help students develop communication and professional skills?",
    "ASET supports student development through Corporate English, spoken Hindi and German language classes, bridge courses, seminars and other activities that help improve communication and professional confidence.",
  ],
  [
    "What career preparation support is available at ASET Coimbatore?",
    "ASET provides placement assistance, career guidance and professional development activities to help students understand industry expectations and prepare for employment opportunities.",
  ],
  [
    "Does ASET organise bridge courses and outbound training for students?",
    "Yes. ASET conducts bridge courses for first-year undergraduate and postgraduate students, along with outbound training activities to support learning, confidence and personal development.",
  ],
  [
    "What extracurricular activities can students participate in at ASET Coimbatore?",
    "Students can participate in ASET Rhythm Fest, AERO EXPO, annual sports events, cultural celebrations, student council activities, conferences and other campus programmes.",
  ],
  [
    // ⚑ in the wireframe.
    "How does ASET maintain connections with its alumni?",
    "ASET has an alumni network of more than 5,000 graduates across India and abroad. Annual alumni meets and institutional activities help former students maintain their connection with the college.",
  ],
  [
    "What accommodation and transport facilities are available at ASET Coimbatore?",
    "ASET provides hostel facilities for boys and girls, along with college bus transport. These facilities help students from different locations access education at the Coimbatore campus.",
  ],
 

];

export const cta = {
  title: "Start Your Career Journey at ASET",
  heading: "Your career starts here.",
  text: "Talk to our admissions counsellors about aviation, pilot training, fire and safety, logistics, commerce and MBA programmes in Chennai and Coimbatore. Hostel and transport facilities available.",
};
