import { img } from "../assets";
import { site } from "../site";
import type { Course } from "./types";

/**
 * ASET Department of Management Studies course page (/management). Text follows the client's wireframe;
 * facts beyond it are from ASET's own site: the MBA (HR | Marketing | Finance | Systems | Operations), MBA
 * Business Analytics, B.Com and Management Studies pages, and "Why choose ASET" (alumni figure).
 */

export const management: Course = {
  path: "/management",
  department: "Management Studies",
  meta: {
    title: `MBA Business Analytics in Chennai and Coimbatore | MBA HR, Marketing, Finance & CA, CMA, CS with B.Com | ${site.name}`,
    description:
      "MBA Business Analytics with KPMG and SAS, MBA in HR, Marketing, Finance, Systems and Operations, and CA, CMA and CS with B.Com at ASET's Department of Management Studies, Chennai and Coimbatore. Get free counselling.",
  },
  hero: {
    board: ["Chennai & Coimbatore", "Department of Management Studies", "Admissions open 2027-28"],
    titleLines: ["MBA BUSINESS ANALYTICS", "IN CHENNAI AND COIMBATORE"],
    icon: "chart",
    programmes: ["MBA Business Analytics", "MBA HR · Marketing · Finance", "MBA Operations · Systems", "CA | CMA | CS + B.Com"],
    ledes: [
      "Choose an MBA business analytics program at ASET's Department of Management Studies, designed for graduates who want business analytics in MBA with live projects, for roles such as business analyst and data analyst.",
      "Prefer general management? Choose MBA HR, marketing, finance, operations or systems, with placement assistance and industry exposure.",
    ],
    searches: ["MBA analytics", "MBA data analytics", "Data scientist MBA", "Business analytics masters programs", "MBA and analytics"],
    brochure: "/brochures/aset-2026.pdf",
    counsellorSubtitle: "ASET College · Management Studies",
  },
  logos: {
    label: "Companies our students work with",
    items: [
      { name: "Coca-Cola", src: img("mg-logo-cocacola") },
      { name: "Zing Group", src: img("mg-logo-zing") },
      { name: "Continent", src: img("mg-logo-continent") },
      { name: "Worktual", src: img("mg-logo-worktual") },
    ],
  },
  stats: [
    { value: "5000", suffix: "+", label: "Alumni in India & abroad" },
    { value: "100", suffix: "%", label: "Placement assistance" },
    { value: "5", label: "MBA specialisations" },
    { value: "4", label: "Programmes" },
  ],
  why: {
    eyebrow: "Why choose ASET",
    title: ["Best College for", "Management Studies"],
    intro:
      "At ASET College of Science and Technology, we help students build successful careers through CA + CMA + CS + B.Com and MBA programs in HR, Marketing, Systems, Operations and Finance. Our MBA business analytics program covers MBA and data analytics, business analytics in MBA and data scientist MBA pathways. Practical projects and industry-focused learning prepare you for the business world.",
    cards: [
      {
        icon: "chart",
        title: "MBA Business Analytics with KPMG and SAS Collaboration",
        text: "ASET’s MBA business analytics program is built in collaboration with KPMG and SAS, giving students industry-led learning in business analytics for MBA aspirants. Study MBA and data analytics with practical tools and real projects. It is one of the business analytics masters programs designed for a data scientist MBA pathway.",
      },
      {
        icon: "briefcase",
        title: "Integrated MBA Program with Your Choice of Specialisation",
        text: "Our integrated MBA program lets you choose your specialisation in HR, Marketing, Systems, Operations or Finance. Add MBA analytics or MBA business analytics to your learning and build skills across management and data. Pick the career path that fits you and learn with practical industry exposure.",
      },
      {
        icon: "book",
        title: "Expert Faculty for CA, CMA, CS and ACCA with B.Com",
        text: "Learn CA, CMA, CS and ACCA with B.Com from experienced faculty who guide you through every stage of professional certification. Our classes combine strong academic teaching with exam-focused preparation. Start your finance and accounting career with mentors who know the path.",
      },
      {
        icon: "globe",
        title: "International Student Exchange for MBA Students",
        text: "ASET students can take part in international student exchange programs with Shinawatra University, INTI University and other partner universities. Gain global exposure, cross-cultural experience and an international perspective alongside your MBA and analytics studies. Prepare for careers in a worldwide business environment.",
      },
    ],
    art: { src: "/assets/img/mg-why-chart.webp", width: 1600, height: 885, sky: "/assets/3d/data-sky.webp" },
  },
  programmes: {
    title: "MANAGEMENT COURSES WE OFFER",
    department: "Department of Management Studies",
    items: [
      {
        id: "mba", href: "/management/mba-management-specialisations",
        name: "MBA – HR / Marketing / Systems / Operations / Finance",
        full: "MBA – HR, Marketing, Systems, Operations, Finance",
        duration: "2 Years",
        eligibility: ["Any Degree"],
      },
      {
        id: "mba-ba", href: "/management/mba-business-analytics",
        name: "MBA – Business Analytics",
        full: "MBA in Business Analytics",
        duration: "2 Years",
        eligibility: ["Any Degree"],
      },
      {
        id: "pd", href: "/management/professional-diploma-management",
        name: "Professional Diploma in Occupational Health & Safety / Logistics / Aviation Management",
        full: "Professional Diploma in Occupational Health & Safety / Logistics / Aviation Management",
        duration: "6 Months",
        eligibility: ["Any Degree"],
      },
    ],
  },
  beyond: {
    eyebrow: "Practical learning",
    title: "BEYOND THE CLASSROOM",
    text: "ASET focuses on practical learning rather than only classroom teaching.",
    items: [
      {
        title: "MBA Business Analytics with KPMG and SAS MoUs",
        text: "Study MBA business analytics through MoUs with KPMG and SAS, with practical analytics tools and real projects for a data scientist MBA pathway.",
        img: img("mg-laptop"),
      },
      {
        title: "CA, CMA, CS and ACCA with B.Com at One Place",
        text: "Prepare for CA, CMA, CS and ACCA with B.Com under one roof, guided by expert faculty.",
        img: img("mg-ca-class"),
      },
      {
        title: "Internships & Live Projects",
        text: "Internship / on-job training from the 2nd semester and live projects from the 3rd, sometimes with stipend and pre-placement offers.",
        img: img("mg-analytics"),
      },
      {
        title: "Learn from Industry Experts",
        text: "Classes handled by industry experts and corporate trainers, with guest lectures, industry visits and interaction with managers.",
        img: img("mg-corporate"),
      },
      {
        title: "International Exposure for MBA Students",
        text: "Gain global exposure through student exchange programs with Shinawatra University, INTI University and other international partners.",
        img: img("mg-international"),
      },
    ],
  },
  careers: {
    title: "WHERE MBA AND BUSINESS ANALYTICS CAN TAKE YOU",
    text: "After completing MBA business analytics, an MBA specialisation in HR, Marketing, Systems, Operations or Finance, or CA, CMA and CS with B.Com at ASET, students can explore careers in analytics, management and finance, and continue to higher studies and professional certifications.",
    roles: [
      "Business Analyst",
      "Data Analyst",
      "Junior Data Scientist",
      "Reporting Analyst",
      "Market Research Analyst",
      "HR Management",
      "Marketing & Brand Management",
      "Finance & Banking",
      "Operations & Systems Management",
      "CA · CMA · CS Professional",
    ],
    companiesText: "Students may get opportunities to work with leading companies such as",
    companies: ["DHL", "Blue Dart", "Flipkart", "Zoho", "Coca-Cola"],
  },
  // ASET's site has no Management Studies alumni testimonials yet; the section appears once some are added.
  stories: [],
  partners: {
    title: "MANAGEMENT",
    items: [
      { name: "KPMG", src: img("mg-logo-kpmg") },
      { name: "SAS", src: img("mg-logo-sas") },
    ],
  },
  admission: {
    lede: "Admission for MBA business analytics, MBA specialisations and CA, CMA and CS with B.Com in four simple steps.",
    steps: [
      {
        title: "Eligibility check",
        text: "Submit your 12th marksheets for CA, CMA and CS with B.Com, or your degree certificate for MBA business analytics and other MBA programs.",
      },
      {
        title: "Specialisation guidance",
        text: "Get guided on MBA and business analytics, MBA data analytics, or an MBA in HR, Marketing, Systems, Operations or Finance.",
      },
      { title: "Personal counselling", text: "A one-on-one session with our Management Studies Head." },
      { title: "Enrollment", text: "Secure your seat for 2027-28 and start your business analytics in MBA journey." },
    ],
    ctaWord: "MANAGEMENT & COMMERCE",
  },
  faqs: [
    [
      "What Management Studies courses does ASET offer?",
      "ASET offers Management Studies programmes including MBA – Business Analytics and MBA specialisations in HR, Marketing, Systems, Operations and Finance.",
    ],
    [
      "Is MBA Business Analytics available at ASET?",
      "Yes. ASET offers an MBA – Business Analytics programme designed around industry-relevant training and professional career development.",
    ],
    [
      "What is the best MBA Business Analytics programme in Chennai and Coimbatore?",
      "ASET offers MBA – Business Analytics as part of its Management Studies department, supported by experienced faculty, industry training and placement support.",
    ],
    [
      "Does ASET offer MBA and Business Analytics programmes?",
      "Yes. ASET’s Management Studies portfolio includes MBA – Business Analytics, with practical learning through projects, workshops and industry exposure.",
    ],
    [
      // The wireframe's answer ends "; the supplied keyword list also targets MBA Industrial Management", an
      // internal note rather than page copy, so that clause is left out.
      "What are the MBA Industrial Management options available?",
      "ASET’s brochure lists Management Studies programmes and industry-oriented professional education.",
    ],
    [
      "Does ASET offer MBA in Industrial Safety Management?",
      "ASET offers MBA – Environment & Industrial Safety, combining management education with industrial safety and environmental focus.",
    ],
    [
      "Which MBA specialisations are available at ASET?",
      "ASET lists MBA specialisations in HR, Marketing, Systems, Operations and Finance, along with MBA – Business Analytics and MBA – Environment & Industrial Safety.",
    ],
    [
      "Why choose ASET for Management Studies in Chennai and Coimbatore?",
      "ASET highlights expert faculty, industry-driven training, projects, workshops, internships, career support and placement assistance for professional education.",
    ],
  ],
};

