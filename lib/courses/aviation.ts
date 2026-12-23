import { img } from "../assets";
import { STORIES, VIDEOS } from "../testimonials";
import type { Course } from "./types";

/**
 * ASET Department of Aviation course page (/). Facts, figures, course details, FAQ answers and quotes are
 * from ASET's own site (asetsafety.ac.in: the aviation, pilot training, B.Sc, BBA and MBA course pages,
 * "Why choose ASET", About and Testimonial pages); quotes and FAQ answers are verbatim.
 */

export const aviation: Course = {
  path: "/aviation",
  department: "Aviation",
  meta: {
    title: "Aviation Management Courses in Chennai | Aviation Management Courses in Coimbatore | Aviation Academy in chennai , coimbatore",
    description:
      "ASET College offers BBA, MBA and B.Sc. programmes in aviation and airport management, combining academic learning with practical industry exposure.",
  },
  hero: {
    board: ["Chennai & Coimbatore", "Department of Aviation", "Admissions open 2027-28"],
    titleLines: ["AVIATION COURSES", "IN CHENNAI AND COIMBATORE"],
    icon: "plane",
    programmes: ["B.Sc Aviation", "Pilot Training", "BBA", "MBA"],
    ledes: [
      "Programmes designed to prepare students for careers in airlines, airports, customer service, logistics and airport operations.",
    ],
    brochure: "/brochures/aset-2026.pdf",
    counsellorSubtitle: "ASET College · Aviation",
  },
  logos: {
    label: "Airlines our students work with",
    items: [
      { name: "IndiGo", src: img("lp-airline-indigo") },
      { name: "Akasa Air", src: img("lp-airline-akasa") },
      { name: "SpiceJet", src: img("lp-airline-spicejet") },
      { name: "Air India SATS", src: img("lp-airline-airindia-sats") },
    ],
  },
  stats: [
    { value: "5000", suffix: "+", label: "Alumni in India & abroad" },
    { value: "250", suffix: "+", label: "Airline & airport tie-ups" },
    { value: "100", suffix: "%", label: "Placement support" },
    { value: "4", label: "Aviation programmes" },
  ],
  why: {
    eyebrow: "Why choose ASET",
    title: ["South India’s Best", "Aviation College"],
    intro:
      "At ASET College of Science and Technology, we help students build successful careers in the aviation industry through quality education, practical training, and industry-focused learning.",
    cards: [
      {
        icon: "alumni",
        title: "5000+ Success Stories",
        text: "A strong family of 5000+ alumni working across India and abroad, in airlines and airport operations.",
      },
      {
        icon: "plane",
        title: "In-Flight & Practical Exposure",
        text: "Students travel to cities like Bangalore, Goa, Delhi and Mumbai, learning aviation where it actually happens.",
      },
      {
        icon: "network",
        title: "Strong Industry Support",
        text: "Airport Authority of India collaborations and 250+ airline and airport tie-ups connect students to the real aviation world.",
      },
      {
        icon: "award",
        title: "Recognition That Builds Trust",
        text: "University ranks, gold medals and national awards, including India’s Most Trusted Institution for Aviation Studies.",
      },
    ],
    art: { src: "/assets/img/av-why-plane.webp", width: 1600, height: 900 },
  },
  programmes: {
    title: "AVIATION COURSES WE OFFER",
    department: "Department of Aviation",
    items: [
      {
        id: "bsc",
        name: "B.Sc. Aviation",
        full: "B.Sc. in Aviation",
        duration: "3 Years",
        eligibility: ["PCM in HSC"],
        href: "/aviation/bsc-aviation",
      },
      {
        id: "pilot",
        name: "Pilot Training",
        full: "B.Sc. Aviation with Pilot CPL Training (Zero to Cockpit Program)",
        duration: "3 Years + CPL",
        eligibility: ["PCM in HSC"],
        href: "/aviation/pilot-training",
      },
      {
        id: "dgca",
        name: "DGCA Ground Classes, RTR Exam, DGCA Exam Preparation",
        full: "DGCA Ground Classes, RTR Exam, DGCA Exam Preparation",
        duration: "6 Months",
        eligibility: ["PCM in HSC"],
        href: "/aviation/dgca-ground-classes",
      },
      {
        id: "bba",
        name: "BBA Airline & Airport Management",
        full: "BBA in Airline & Airport Management",
        duration: "3 Years",
        eligibility: ["HSC"],
        href: "/aviation/bba-airline-airport-management",
      },
      {
        id: "mba",
        name: "MBA Airline & Airport Management",
        full: "MBA in Airlines & Airport Management",
        duration: "2 Years",
        eligibility: ["Any Degree"],
        href: "/aviation/mba-airline-airport-management",
      },
    ],
  },
  beyond: {
    eyebrow: "Practical learning",
    title: "BEYOND THE CLASSROOM",
    text: "ASET focuses on practical aviation learning rather than only classroom teaching.",
    items: [
      {
        title: "Aviation Laboratory",
        text: "Working aircraft engine models, RC aircraft and simulation equipment for hands-on training.",
        img: img("av-engine"),
      },
      {
        title: "Airport Operations Models",
        text: "Miniature airport models and aviation operation models that show how airports really run.",
        img: img("av-airport-model"),
      },
      {
        title: "In-Flight & Airport Exposure",
        text: "In-flight training on routes like Chennai, Bangalore, Goa and Delhi, plus regular airport and industrial visits.",
        img: img("av-crew-walk"),
      },
      {
        title: "International Exposure",
        text: "Programmes at INTI International University and Shinawatra University, and exposure trips to Dubai, Malaysia and Thailand.",
        img: img("av-intl-exchange"),
      },
      {
        title: "Grooming & Placement Training",
        text: "Communication, grooming, aptitude training, mock interviews and resume preparation before placements.",
        img: img("av-group"),
      },
    ],
  },
  careers: {
    title: "WHERE AVIATION CAN TAKE YOU",
    text: "After completing the course at ASET, students can explore a range of careers in airlines and airports, and continue to higher studies and specialised aviation certifications.",
    roles: [
      "Airport Operations",
      "Airline Customer Service",
      "Ticketing & Reservation",
      "Ground Handling",
      "Cargo & Logistics",
      "Cabin Crew Services",
      "Airport Hospitality",
      "Baggage Handling",
      "Airline Operations Management",
      "Airport Lounge Services",
    ],
    companiesText: "Students may get opportunities to work with leading airline companies such as",
    companies: ["Emirates", "Qatar Airways", "Singapore Airlines", "Air India", "IndiGo", "Lufthansa"],
  },
  // Course pages show only stories with a clear photo; the portrait-on-panel ones stay on /placement/testimonials.
  stories: STORIES.aviation.filter((s) => !s.portrait),
  videos: VIDEOS.aviation,
  partners: {
    title: "AVIATION",
    items: [
      { name: "Airports Authority of India", src: img("home-mou-10") },
      { name: "INTI International University", src: img("home-mou-01") },
      { name: "Shinawatra University", src: img("home-mou-03") },
      { name: "Aerospace & Aviation Sector Skill Council", src: img("home-mou-08") },
      { name: "Thar Aviation", src: img("home-mou-14") },
      { name: "IndiGo", src: img("av-partner-indigo") },
      { name: "Air India SATS", src: img("av-partner-air-india-sats") },
    ],
  },
  admission: {
    steps: [
      { title: "Eligibility check", text: "Submit your 10+2 marksheets." },
      { title: "Medical guidance", text: "Pilot aspirants are guided to get the DGCA Class 2 Medical done." },
      { title: "Personal counselling", text: "A one-on-one session with our Aviation Head (CPL Holder)." },
      { title: "Enrollment", text: "Secure your seat. Limited seats per batch for personalized mentorship." },
    ],
    ctaWord: "AVIATION",
  },
  faqs: [
    [
      "Why do students choose ASET Aviation College for aviation studies?",
      "Students choose ASET Aviation College because the college focuses more on practical aviation learning rather than only classroom teaching. ASET provides industry exposure, airport visits, in-flight training, aviation labs, placement support, and skill development programs that help students become confident aviation professionals.",
    ],
    [
      "Does ASET Aviation College provide in-flight training for students?",
      "Yes. ASET Aviation College provides in-flight training opportunities for aviation students. Students have experienced training exposure through flights connecting cities like Chennai, Bangalore, Goa, Delhi, and other locations to understand airline operations practically.",
    ],
    [
      "Does ASET Aviation College provide real aviation industry exposure?",
      "Yes. ASET Aviation College gives real aviation industry exposure through airport visits, industrial training, airline exposure programs, in-flight experience, and interaction with aviation professionals. Students learn how the aviation industry actually works.",
    ],
    [
      "Does ASET Aviation College provide placement support for aviation students?",
      "Yes. ASET Aviation College strongly focuses on placement and career development. The placement team continuously works with aviation industries, airlines, airports, logistics companies, and service sectors to create career opportunities for students.",
    ],
    [
      "What practical facilities are available in the aviation department?",
      "ASET Aviation Department has advanced practical learning facilities including working aircraft engine models, miniature airport models, RC aircraft, aviation operation models, simulation equipment, and modern aviation laboratory facilities for hands-on training.",
    ],
    [
      "Does ASET Aviation College provide international exposure opportunities?",
      "Yes. ASET Aviation College provides international exposure opportunities through educational tours, industrial visits, and global learning experiences. Students have visited countries like Dubai, Malaysia, and Thailand for exposure programs.",
    ],
    [
      "Can students join aviation courses after completing 12th standard?",
      "Yes. Students who have completed Higher Secondary Education can apply for aviation courses at ASET Aviation College.",
    ],
    [
      "What kind of jobs can students get after studying aviation at ASET?",
      "Students can build careers in airlines, airport operations, airline ticketing, aviation hospitality and airport management.",
    ],
    [
      "Does ASET Aviation College provide interview and placement training?",
      "Yes. Students receive aptitude training, mock interviews, communication training, resume preparation support, and corporate skill development programs before placements.",
    ],
    [
      "Does ASET Aviation College help students improve communication and personality skills?",
      "Yes. Along with aviation subjects, ASET also provides communication skills training, personality development sessions, interview preparation, grooming training, and soft skill development programs to improve student confidence.",
    ],
  ],
};

/** Flagship pilot programme (ASET's pilot training page): aviation only, shown after the programmes table. */
export const PILOT = {
  eyebrow: "Flagship programme",
  title: "ZERO TO COCKPIT",
  subtitle: "B.Sc. Aviation with Pilot CPL Training",
  intro:
    "A comprehensive program designed and overseen by active Commercial Pilot License (CPL) holders: your direct, structured pathway to becoming a licensed commercial pilot.",
  why: "With Indian carriers like IndiGo, Air India and Akasa placing orders for over 1,000+ new aircraft, India is set to become the 3rd largest aviation market in the world.",
  facts: [
    { k: "Core focus", v: "Integrated B.Sc. Degree + Complete DGCA CPL Ground Classes + Flight Training" },
    { k: "Career outcome", v: "Commercial Pilot License (CPL) Holder, Eligible for Junior First Officer" },
  ],
  modules: [
    "Air Navigation",
    "Aviation Meteorology",
    "Aircraft Systems & Powerplant",
    "Aircraft Technical General & Specific",
    "Air Regulations (DGCA)",
    "Flight Planning & Performance",
    "Human Performance & Limitations",
    "Radio Telephony (RTR - A)",
    "Intensive DGCA CPL Exam Preparation",
  ],
  advantages: [
    { title: "Zero to Cockpit guidance", text: "From choosing the right DGCA-approved flying school to documentation and medicals." },
    { title: "Mentored by active CPL holders", text: "Learn from pilots who are actually flying, not just academicians." },
    { title: "Lifelong mentorship", text: "Free support through type rating selection (A320 / B737), airline interviews and simulator preparation." },
    { title: "Free in-flight training experience", text: "Real cockpit exposure for every enrolled student before the 200 hours begin." },
    { title: "Exclusive RTR & DGCA coaching", text: "Dedicated coaching to clear RTR(A) and all DGCA papers in the first attempt." },
  ],
  ladder: [
    { step: "Trainee Pilot / Co-Pilot", pay: "₹1.5 – 3 LPA", note: "stipend during training" },
    { step: "Junior First Officer", pay: "₹8 – 15 LPA+", note: "after CPL + type rating" },
    { step: "Senior First Officer → Captain", pay: "₹25 – 75 LPA+", note: "International Captain ₹1 Cr+ p.a." },
  ],
  // The client's photos (corrections, Oct 28): a trainee by a training aircraft, a trainee on the apron,
  // and the wings ceremony.
  photos: [
    { src: img("av-ztc-slide-1"), alt: "An ASET pilot trainee in uniform beside a training aircraft" },
    { src: img("av-ztc-slide-2"), alt: "An ASET pilot trainee on the apron in front of a Cessna" },
    { src: img("av-ztc-slide-3"), alt: "A captain and an ASET leader pin wings on a pilot trainee at the ceremony" },
  ],
};


