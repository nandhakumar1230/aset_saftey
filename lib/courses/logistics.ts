import { img } from "../assets";
import { STORIES, VIDEOS } from "../testimonials";
import type { Course } from "./types";

/**
 * ASET Department of Logistics & Shipping course page (/logistics). Text follows the client's wireframe;
 * gaps are filled from ASET's own site (asetsafety.ac.in: the Logistics & Shipping department page, the BBA
 * and MBA Logistics & Shipping pages, the Testimonial page and ASET's college site stories).
 */

export const logistics: Course = {
  path: "/logistics",
  department: "Logistics & Shipping",
  meta: {
    title: "Logistics & Shipping Courses in Chennai | Import & Export Management Courses in Chennai",
    description:
      "Study Logistics & Shipping courses in chennai at ASET College, with practical learning in supply chains, port operations, warehousing and global trade.",
  },
  hero: {
    board: ["Chennai & Coimbatore", "Department of Logistics & Shipping", "Admissions open 2027-28"],
    titleLines: ["LOGISTICS COLLEGE", "IN CHENNAI AND COIMBATORE"],
    icon: "anchor",
    programmes: [
      "BBA Shipping & Logistics",
      "MBA Shipping & Logistics",
      "Diploma in Shipping & Logistics",
      "Professional Diploma in Logistics",
    ],
    ledes: [
      "Searching for a logistics college in Chennai and Coimbatore? ASET offers BBA programs and MBA shipping and logistics courses in Chennai and Coimbatore, including an MBA in logistics & supply chain management and MBA supply chain management and logistics studies, with port and warehouse exposure, practical training and placement assistance.",
      "Pursue an MBA in logistics and supply chain management with real exposure to ports, warehouses and global supply chains.",
    ],
    searches: [
      "BBA logistics colleges in Chennai and Coimbatore",
      "MBA logistics colleges in Chennai and Coimbatore",
      "MBA shipping and logistics colleges in Chennai and Coimbatore",
      "Logistics and supply chain MBA",
      "MBA in SCM and logistics",
    ],
    brochure: "/brochures/aset-2026.pdf",
    counsellorSubtitle: "ASET College · Logistics & Shipping",
  },
  logos: {
    label: "Logistics and shipping companies in ASET's network",
    items: [
      { name: "DHL", src: img("lp-logistics-dhl") },
      { name: "MSC", src: img("lp-logistics-msc") },
      { name: "DB Schenker", src: img("lp-logistics-dbschenker") },
      { name: "Samsung", src: img("lp-logistics-samsung") },
      { name: "TVS", src: img("lp-logistics-tvs") },
      { name: "Maersk", src: img("lp-logistics-maersk") },
      { name: "NTC Logistics", src: img("lg-logo-ntc") },
      { name: "Delhivery", src: img("lg-logo-delhivery") },
    ],
  },
  stats: [
    { value: "5000", suffix: "+", label: "Alumni in India & abroad" },
    { value: "1000", suffix: "+", label: "Ports & logistics companies tie-ups" },
    { value: "100", suffix: "%", label: "Placement assistance" },
    { value: "3", label: "Programs" },
  ],
  why: {
    eyebrow: "Why choose ASET",
    title: ["South India’s Best", "Logistics College"],
    intro:
      "At ASET College of Science and Technology, we help students build successful careers through our logistics college in Chennai and Coimbatore, offering BBA logistics and MBA shipping and logistics courses in Chennai and Coimbatore, including an MBA in logistics and supply chain management. Practical training and industry-focused learning prepare you for the logistics industry.",
    cards: [
      {
        icon: "truck",
        title: "Practical Exposure & Industrial Visits",
        text: "Students gain real-world industry insights through monthly hands-on visits to leading supply chain and logistics facilities. These field experiences include tours and projects at major organizations such as NAPS, Air Cargo, DHL, and Maersk.",
      },
      {
        icon: "briefcase",
        title: "Logistics College in Chennai and Coimbatore with 100% Internship",
        text: "At ASET College of Science and Technology, our logistics college in Chennai and Coimbatore offers 100% internship opportunities through BBA logistics and MBA shipping and logistics courses in Chennai and Coimbatore, including an MBA in logistics and supply chain management. Our students are placed at DHL, Blue Dart, Flipkart and Air Cargo AAI.",
      },
      {
        icon: "users",
        title: "Learn from Industry Faculty at a Logistics College in Chennai and Coimbatore",
        text: "At ASET College of Science and Technology, learn from industry faculty who have worked at Ramco Systems, NTC Logistics and Om Vishkar Exports. Our MBA logistics programmes in Chennai and Coimbatore bring real supply chain experience into the classroom for BBA logistics and MBA supply chain management and logistics students.",
      },
      {
        icon: "certificate",
        title: "Industry-Recognised Certifications at a Logistics College in Chennai and Coimbatore",
        text: "At ASET College of Science and Technology, students at our logistics college in Chennai and Coimbatore earn certifications in logistics management using simulation software and a diploma in air cargo. They also complete Swayam NPTEL, LinkedIn and Coursera courses alongside their BBA logistics or MBA shipping and logistics degree.",
      },
    ],
    art: { src: "/assets/img/lg-why-ship.webp", width: 1437, height: 524, sky: "/assets/3d/port-sky.webp" },
  },
  programmes: {
    title: "LOGISTICS COURSES WE OFFER",
    department: "Department of Shipping & Logistics",
    items: [
      {
        id: "bba",
        name: "BBA – Shipping & Logistics",
        full: "BBA Logistics & Shipping",
        duration: "3 Years",
        eligibility: ["12th Std", "(Science, Commerce, Arts or Vocational)"],
        href: "/logistics/bba-shipping-logistics",
      },
      {
        id: "mba",
        name: "MBA – Shipping & Logistics",
        full: "MBA Logistics & Shipping",
        duration: "2 Years",
        eligibility: ["Any Degree"],
        href: "/logistics/mba-shipping-logistics",
      },
      {
        id: "diploma",
        name: "Diploma in Shipping & Logistics",
        full: "Diploma in Shipping & Logistics",
        duration: "1 Year",
        eligibility: ["10th Std"],
        href: "/logistics/diploma-shipping-logistics",
      },
    ],
  },
  beyond: {
    eyebrow: "Practical learning",
    title: "BEYOND THE CLASSROOM",
    text: "ASET focuses on practical logistics learning rather than only classroom teaching.",
    items: [
      {
        title: "Warehouse and Air Cargo Labs at a Logistics College in Chennai and Coimbatore",
        text: "Practise on warehouse models, air cargo models and simulation labs built for BBA logistics and MBA shipping and logistics students.",
        img: img("lg-warehouse-visit"),
      },
      {
        title: "AC and Smart Classrooms for Logistics Students",
        text: "Learn in air-conditioned smart classrooms equipped for modern, technology-led logistics and supply chain teaching.",
        img: img("lg-classroom"),
      },
      {
        title: "Industrial Visits to Major Ports and Logistics Hubs",
        text: "Visit the ports of Chennai, Cochin, Krishnapatnam and Chidambaram, plus Antartical and L&T EduTech, and see real logistics operations first-hand.",
        img: img("lg-port-visit"),
      },
      {
        title: "International Student Exchange with INTI University, Malaysia",
        text: "Gain global exposure through our international student exchange program with INTI University in Malaysia.",
        img: img("lg-inti-mou"),
      },
      {
        title: "Industry and Academic Partnerships for Logistics Students",
        text: "ASET partners with NITTTR, Narayana Business School, L&T EduTech, the Logistics Sector Skill Council, Management and Science University (Malaysia) and Modern College of Business and Science.",
        img: img("lg-partnerships"),
      },
    ],
  },
  careers: {
    title: "WHERE LOGISTICS CAN TAKE YOU",
    text: "After completing an MBA in logistics and supply chain management or a BBA logistics program at ASET, a logistics college in Chennai and Coimbatore, students can explore careers across ports, warehouses, airlines and supply chains, and continue to higher studies and specialised logistics certifications.",
    roles: [
      "Supply Chain Management",
      "Warehouse Operations",
      "Shipping & Port Operations",
      "Air Cargo & Freight Forwarding",
      "Inventory & Materials Management",
      "Transportation & Fleet Management",
      "Customs & Export-Import Documentation",
      "Procurement & Vendor Management",
      "Logistics Analytics",
      "E-commerce & Last-Mile Delivery",
    ],
    companiesText: "Students may get opportunities to work with leading logistics companies such as",
    companies: ["DHL", "Blue Dart", "Flipkart", "Air Cargo AAI"],
  },
  // Course pages show only stories with a clear photo; the portrait-on-panel ones stay on /placement/testimonials.
  stories: STORIES.logistics.filter((s) => !s.portrait),
  videos: VIDEOS.logistics,
  partners: {
    title: "LOGISTICS",
    items: [
      { name: "NITTTR Chennai", src: img("lg-mou-nitttr") },
      { name: "Narayana Business School", src: img("lg-mou-narayana") },
      { name: "L&T EduTech", src: img("lg-mou-lnt-edutech") },
      { name: "Logistics Skill Council", src: img("home-mou-09") },
      { name: "Management & Science University", src: img("home-mou-02") },
      { name: "Modern College of Business & Science", src: img("home-mou-05") },
    ],
  },
  admission: {
    lede: "Admission to a logistics college in Chennai and Coimbatore in four simple steps.",
    steps: [
      {
        title: "Eligibility check",
        text: "Submit your 10th or 12th marksheets for BBA logistics and diploma programs, or your degree certificate for MBA shipping and logistics courses in Chennai and Coimbatore.",
      },
      {
        title: "Course guidance",
        text: "Get guided on BBA, MBA in logistics and supply chain management and diploma options that fit your goals.",
      },
      { title: "Personal counselling", text: "A one-on-one session with our Logistics & Shipping Head." },
      { title: "Enrollment", text: "Secure your seat for 2027-2028. Limited seats per batch for practical training." },
    ],
    ctaWord: "LOGISTICS",
  },
  faqs: [
    [
      "What Logistics and Shipping courses does ASET offer?",
      "ASET offers BBA – Shipping & Logistics, MBA – Shipping & Logistics and a Diploma in Shipping & Logistics.",
    ],
    [
      "Does ASET offer BBA Logistics colleges in Chennai and Coimbatore?",
      "ASET offers BBA – Shipping & Logistics at its institution in Tamil Nadu, making it relevant for students searching for BBA logistics colleges in Chennai and Coimbatore.",
    ],
    [
      "Does ASET offer MBA Shipping and Logistics courses in Chennai and Coimbatore?",
      "Yes. ASET offers MBA – Shipping & Logistics under its Shipping & Logistics department for graduates seeking industry-oriented management education.",
    ],
    [
      // The wireframe's answer opens with an internal note about the SEO keywords; its page copy is kept.
      "What is MBA in Logistics and Supply Chain Management?",
      "ASET specifically lists it as MBA – Shipping & Logistics.",
    ],
    [
      "Is MBA Shipping and Logistics available at ASET?",
      "Yes. MBA – Shipping & Logistics is listed among ASET’s programmes, with industry-driven training and career-oriented learning.",
    ],
    [
      "Does ASET offer a Diploma in Shipping & Logistics?",
      "Yes. ASET offers a Diploma in Shipping & Logistics with a listed duration of one year and eligibility from 10th standard.",
    ],
    [
      "What are the career benefits of studying Shipping and Logistics?",
      "ASET identifies logistics specialists as a career group, noting that global supply expansion fuels growth and that its programmes are designed for career readiness.",
    ],
    [
      "Why choose ASET for Shipping and Logistics courses?",
      "ASET provides industry exposure through visits, workshops, seminars, internships and conferences, supported by professional projects and continuous career support.",
    ],
  ],
};

