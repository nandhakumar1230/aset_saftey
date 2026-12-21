import { img } from "../assets";
import { STORIES, VIDEOS } from "../testimonials";
import type { Course } from "./types";

/**
 * ASET Department of Industrial Safety course page (/fire-safety). Hero, stats, highlights, programmes
 * table, Beyond the classroom, careers, admission steps and FAQs follow the client's wireframe text;
 * programme links are ASET's regular-course pages (asetsafety.ac.in/fire-safety-regular-course/), and the
 * alumni quotes, courses, batches and placements are verbatim from ASET's Testimonial page.
 */

export const fireSafety: Course = {
  path: "/fire-safety",
  department: "Fire & Industrial Safety",
  meta: {
    title: "Fire & Industrial Safety Courses in Chennai | Fire Safety Course in Chennai | Industrial Safety Course in Chennai",
    description:
      "Pursue Fire & Industrial Safety courses in chennai at ASET College with practical training in fire prevention, hazard management and workplace safety.",
  },
  hero: {
    board: ["Chennai & Coimbatore", "Department of Industrial Safety", "Admissions open 2027-28"],
    titleLines: ["FIRE AND SAFETY COURSE", "IN CHENNAI AND COIMBATORE"],
    icon: "cross",
    programmes: [
      "B.Sc Fire & Industrial Safety",
      "M.Sc Industrial Safety & Hygiene",
      "MBA Environment & Industrial Safety",
      "Diploma in Fire & Industrial Safety",
      "NEBOSH · IOSH · HABC",
    ],
    ledes: [
      "ASET is a fire and safety institute in Chennai and Coimbatore offering a career-focused fire and safety course in Tamil Nadu, from B.Sc and M.Sc programs to an MBA in industrial safety management (MBA industrial management) and diploma courses. Fire and safety admission in Chennai and Coimbatore is open for 2027-2028.",
      "Explore fire and safety courses with practical training: a fire and safety course in Chennai and Coimbatore with placement assistance, a safety engineering course Chennai students can join after 12th or a degree, and preparation for fire and safety jobs in Chennai for fresher candidates.",
    ],
    searches: [
      "Fire and safety engineering courses in Chennai and Coimbatore",
      "Fire and safety courses in Chennai and Coimbatore",
      "Fire and safety course fees in Chennai and Coimbatore",
      "Fire and safety course in Pondicherry",
      "Fire and safety salary",
    ],
    brochure: "/brochures/aset-2026.pdf",
    counsellorSubtitle: "ASET College · Industrial Safety",
  },
  logos: {
    label: "Companies our fire and safety students work with",
    items: [
      { name: "Zoho", src: img("fs-logo-zoho") },
      { name: "DLF", src: img("fs-logo-dlf") },
      { name: "Casagrand", src: img("fs-logo-casagrand") },
      { name: "TTF Technologies", src: img("fs-logo-ttf") },
      { name: "SPR India", src: img("fs-logo-spr") },
      { name: "Swastik Corporation", src: img("fs-logo-swastik") },
      { name: "Tenneco", src: img("fs-logo-tenneco") },
    ],
  },
  stats: [
    { value: "6000", suffix: "+", label: "Safety officers in India & abroad" },
    { value: "20", suffix: "+", label: "Different countries" },
    { value: "80", suffix: "+", label: "Different industries" },
    { value: "100", suffix: "%", label: "Placement achieved" },
  ],
  why: {
    eyebrow: "Why choose ASET",
    title: ["India’s Top College for", "Safety Management"],
    intro:
      "At ASET College of Science and Technology, a fire and safety institute in Chennai and Coimbatore, we help students build successful careers through a fire and safety course in Tamil Nadu and a safety engineering course Chennai students can join. Practical training, placement assistance and industry-focused learning prepare you for fire and safety jobs in Chennai.",
    cards: [
      {
        icon: "alumni",
        title: "Fire and Safety Course in Chennai and Coimbatore with Placement – 6000+ Alumni in India and Abroad",
        text: "ASET College of Science and Technology is a fire and safety institute in Chennai and Coimbatore with 6000+ alumni working across India and abroad. Our fire and safety course in Chennai and Coimbatore with placement support has helped students achieve 100% placement and start fire and safety jobs in Chennai for fresher candidates.",
      },
      {
        icon: "helmet",
        title: "Industrial Visits for Fire and Safety Courses in Chennai and Coimbatore",
        text: "Our fire and safety courses take students beyond the classroom with industrial visits to Global Infocity, SRF and Hatsun Agro. Students see real safety practices, hazard control and emergency preparedness at work, which strengthens every safety engineering course Chennai learners join at ASET.",
      },
      {
        icon: "briefcase",
        title: "Placed Before Course Completion at a Fire and Safety Institute in Chennai and Coimbatore",
        text: "At ASET, many fire and safety students are placed before completing their course, with recruiters such as NTC, Zoho, SPR City, Casa Grande and Coca-Cola. Join our fire and safety course in Tamil Nadu and get career-ready before graduation.",
      },
      {
        icon: "globe",
        title: "Strong Alumni Network for Fire and Safety Careers Worldwide",
        text: "ASET’s fire and safety alumni are building careers in Dubai, Singapore and other countries. Join a fire and safety institute in Chennai and Coimbatore with a global network that supports your career. Fire and safety admission in Chennai and Coimbatore is open for 2027-2028.",
      },
    ],
    art: { src: "/assets/img/fs-why-engine.webp", width: 1600, height: 784, sky: "/assets/3d/fire-sky.webp" },
  },
  programmes: {
    title: "INDUSTRIAL SAFETY COURSES WE OFFER",
    department: "Department of Industrial Safety",
    items: [
      {
        id: "bsc", href: "/fire-safety/bsc-fire-industrial-safety",
        name: "B.Sc. Fire & Industrial Safety Management",
        full: "B.Sc. Fire & Industrial Safety Management",
        duration: "3 Years",
        eligibility: ["12th Std"],
      },
      {
        id: "bsc-le", href: "/fire-safety/bsc-fire-industrial-safety-lateral-entry",
        name: "B.Sc. Fire & Industrial Safety Management (Lateral Entry)",
        full: "B.Sc. Fire & Industrial Safety Management (Lateral Entry)",
        duration: "2 Years",
        eligibility: ["DOTE 3-Year Any Diploma"],
      },
      {
        id: "msc", href: "/fire-safety/msc-industrial-safety-hygiene",
        name: "M.Sc. Industrial Safety & Hygiene",
        full: "M.Sc. Industrial Safety & Hygiene",
        duration: "2 Years",
        eligibility: ["UG in Physics / Chemistry / Safety", "B.E / B.Tech"],
      },
      {
        id: "mba", href: "/fire-safety/mba-environment-industrial-safety",
        name: "MBA Environment & Industrial Safety",
        full: "MBA Environment & Industrial Safety",
        duration: "2 Years",
        eligibility: ["Any Degree"],
      },
      {
        id: "diploma", href: "/fire-safety/diploma-fire-industrial-safety",
        name: "Diploma in Fire & Industrial Safety",
        full: "Diploma in Fire & Industrial Safety Engineering",
        duration: "3 Years",
        eligibility: ["10th Std"],
      },
      {
        id: "pgd", href: "/fire-safety/pg-diploma-fire-industrial-safety",
        name: "Post Graduate Diploma in Fire & Industrial Safety",
        full: "PG Diploma in Fire & Industrial Safety Management",
        duration: "1 Year",
        eligibility: ["B.E / B.Tech / Any Degree"],
      },
      {
        id: "certificate", href: "/fire-safety/diploma-course-fire-industrial-safety",
        name: "Diploma Course in Fire & Industrial Safety",
        full: "Diploma Course in Fire & Industrial Safety",
        duration: "1 Year",
        eligibility: ["10th Std & Above"],
      },
      {
        // ASET has no NEBOSH/HABC/AOSH page; its regular-course page lists the international courses.
        id: "intl", href: "/fire-safety/professional-safety-courses",
        name: "NEBOSH, HABC, AOSH, IOSH, Lead Auditor Courses",
        full: "NEBOSH, HABC, AOSH, IOSH and Lead Auditor Courses",
        duration: "15 Days / One Week",
        // ASET's site gives no eligibility for these short courses.
        eligibility: ["Ask our admissions team"],
      },
    ],
  },
  beyond: {
    eyebrow: "Practical learning",
    title: "BEYOND THE CLASSROOM",
    text: "ASET focuses on practical safety learning rather than only classroom teaching.",
    items: [
      {
        title: "Fire and Safety Lab with Complete Safety Equipment",
        text: "Train in a fully equipped fire and safety lab with firefighting tools, PPE and rescue gear, built for every safety engineering course Chennai student.",
        img: img("fs-lab"),
      },
      {
        title: "Regular Fire Drills and CPR Training",
        text: "Practise fire drills and CPR regularly at our fire and safety institute in Chennai and Coimbatore and be ready for real emergencies.",
        img: img("fs-fire-drill"),
      },
      {
        title: "Dubai Alumni Meet for Fire and Safety Careers",
        text: "Our Dubai alumni meet connects fire and safety students with graduates working in the Gulf.",
        img: img("fs-dubai-alumni"),
      },
      {
        title: "Industrial Visits and Food Safety Events",
        text: "Visit Global Infocity, SRF, Hatsun Agro, Welspun and APPL Industries and take part in college food safety events alongside your fire and safety course in Chennai and Coimbatore.",
        img: img("fs-team"),
      },
    ],
  },
  careers: {
    title: "WHERE FIRE AND SAFETY CAN TAKE YOU",
    text: "After completing a fire and safety course in Chennai and Coimbatore at ASET, a fire and safety institute in Chennai and Coimbatore, students can explore fire and safety jobs in Chennai for fresher candidates and across industries, and continue to higher studies such as an MBA in industrial safety management or specialised safety certifications like NEBOSH and IOSH.",
    roles: [
      "Safety Officer",
      "Fire Safety Officer",
      "Safety Engineer",
      "Industrial Hygienist",
      "Risk Assessment & HAZOP",
      "Emergency Response & Disaster Management",
      "Occupational Health & Safety Manager",
      "Safety Auditor & Lead Auditor",
      "Construction Site Safety",
      "EHS Executive",
    ],
    companiesText: "Students may get opportunities to work with leading companies such as",
    companies: ["NTC", "Zoho", "SPR City", "Casa Grande", "Coca-Cola"],
  },
  // Course pages show only stories with a clear photo; the portrait-on-panel ones stay on /placement/testimonials.
  stories: STORIES.safety.filter((s) => !s.portrait),
  // The alumnus video the client added (corrections, Oct 28): ASET's YouTube Short, poster from the PDF.
  videos: [...VIDEOS.safety, { title: "Industrial safety alumnus on placement in the 3rd year", youtubeId: "l_VqGaWfXxE", poster: "/assets/video/tm-fs-yt.webp" }],
  partners: {
    title: "SAFETY",
    items: [
      { name: "Health Sciences University", src: img("home-mou-06") },
      { name: "Multimedia University", src: img("fs-mou-mmu") },
      { name: "SaveFast Training Academy", src: img("fs-mou-savefast") },
    ],
  },
  admission: {
    lede: "Fire and safety admission in Chennai and Coimbatore in four simple steps.",
    steps: [
      {
        title: "Eligibility check",
        text: "Submit your 12th marksheets for B.Sc, your degree certificate for M.Sc or MBA, or your 10th marksheets for diploma programs.",
      },
      {
        title: "Course guidance",
        text: "Get guidance on fire and safety courses in Chennai and Coimbatore, fee details and the safety engineering course that suits you.",
      },
      { title: "Personal counselling", text: "A one-on-one session with our Industrial Safety Head." },
      {
        title: "Enrollment",
        text: "Secure your seat for 2027-2028 at our fire and safety institute in Chennai and Coimbatore. Limited seats per batch.",
      },
    ],
    ctaWord: "SAFETY",
  },
  faqs: [
    [
      "What Fire and Safety courses does ASET offer?",
      "ASET offers B.Sc. Fire & Industrial Safety Management, Diploma and Post Graduate Diploma programmes, plus M.Sc. Industrial Safety & Hygiene.",
    ],
    [
      "What is the best Fire and Safety course in Chennai and Coimbatore?",
      "ASET offers multiple Fire and Industrial Safety programmes in Tamil Nadu, including B.Sc., M.Sc., Diploma and Post Graduate Diploma options.",
    ],
    [
      "Is there a Fire and Safety institute in Chennai and Coimbatore at ASET?",
      "ASET’s Chennai campus is located at Kuthambakkam, Chennai, and its programme portfolio includes Fire & Industrial Safety education.",
    ],
    [
      "Does ASET offer a Fire and Safety course in Chennai and Coimbatore with placement?",
      "ASET states that it provides placement assistance and describes a dedicated Placement Department with industry partnerships and career-focused training.",
    ],
    [
      "What is the eligibility for Fire and Industrial Safety courses at ASET?",
      "Eligibility varies by programme: the brochure lists options from 10th standard and 12th standard to diploma, B.E./B.Tech and any-degree entry routes.",
    ],
    [
      "Does ASET offer a Safety Engineering course in Chennai and Coimbatore?",
      // The wireframe's answer ends "; the supplied SEO keywords also target Safety Engineering Course Chennai",
      // an internal note rather than page copy, so that clause is left out.
      "ASET’s brochure lists Fire & Industrial Safety and Industrial Safety & Hygiene programmes.",
    ],
    [
      "Does ASET offer MBA in Industrial Safety Management?",
      "ASET offers MBA – Environment & Industrial Safety, which combines management education with an industrial safety and environmental focus.",
    ],
    [
      "Which Industrial Safety certifications are available at ASET?",
      "ASET lists NEBOSH, HABC, AOSH, IOSH and Lead Auditor courses with durations of 15 days or one week, depending on the course.",
    ],
    [
      "What Industrial Safety programmes are available after graduation?",
      "Graduates can consider ASET’s M.Sc. Industrial Safety & Hygiene, MBA – Environment & Industrial Safety, or the listed professional Diploma in Occupational Health & Safety.",
    ],
  ],
};

