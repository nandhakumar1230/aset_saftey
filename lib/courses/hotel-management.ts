import { img } from "../assets";
import { site } from "../site";
import type { School } from "./types";

/**
 * ASET Department of Hotel Management & Culinary Arts (/hotel-management). Text follows the client's
 * wireframe (fixes/oct19, landing pages, page 2); items the wireframe flags ⚑ for confirmation are built as
 * written. ASET's own site has no hotel management programme pages yet, so the table rows don't link out.
 */
export const hotelManagement: School = {
  path: "/hotel-management",
  department: "Hotel Management",
  meta: {
    title: `Hotel Management Courses in Chennai & Coimbatore | B.Sc Catering & Hotel Administration | ${site.name}`,
    description:
      "B.Sc Catering & Hotel Administration, MBA Hospitality Management and a Professional Diploma in Aviation & Hospitality at ASET, Chennai and Coimbatore. Hands-on labs, internships and 100% placement support.",
  },
  hero: {
    board: ["Chennai & Coimbatore", "Department of Hotel Management & Culinary Arts", "Admissions open 2027-28"],
    titleLines: ["HOTEL MANAGEMENT COURSES", "IN CHENNAI & COIMBATORE"],
    icon: "cloche",
    programmes: ["B.Sc Catering & Hotel Administration", "MBA Hospitality Management", "Short Courses"],
    ledes: [
      "Programmes designed to prepare Day One professionals for careers in hotels, resorts, restaurants, airlines, cruise lines and events, with hands-on training, internships and 100% placement support.",
    ],
    brochure: "/brochures/aset-2026.pdf",
    counsellorSubtitle: "ASET College · Hotel Management",
  },
  logos: {
    label: "Hotel and hospitality brands in ASET's network",
    items: [
      { name: "Marriott International", src: img("hm-logo-marriott") },
      { name: "Hilton", src: img("hm-logo-hilton") },
      { name: "Hyatt", src: img("hm-logo-hyatt") },
      { name: "Taj", src: img("hm-logo-taj") },
      { name: "ITC Hotels", src: img("hm-logo-itc") },
      { name: "Oberoi Hotels & Resorts", src: img("hm-logo-oberoi") },
      { name: "MSC Cruises", src: img("hm-logo-msc") },
      { name: "Sodexo", src: img("hm-logo-sodexo") },
    ],
  },
  stats: [
    { value: "100", suffix: "%", label: "Placement support" },
    { value: "20", prefix: "₹2.64–", suffix: " LPA", label: "Career packages" },
    { value: "7", label: "Practical training labs" },
    { value: "4", label: "Hospitality programmes" },
  ],
  programmes: {
    title: "Hotel Management Programmes We Offer",
    department: "Department of Hotel Management & Culinary\u00a0Arts", // no lone "Arts" when the table head wraps
    // The client's table (corrections, Oct 28), row for row; the Baking course is no longer offered.
    items: [
      { id: "bsc-cha", href: "/hotel-management/bsc-catering-hotel-administration", name: "B.Sc. Catering & Hotel Administration", full: "B.Sc. Catering & Hotel Administration", duration: "3 Years", eligibility: ["12th STD"] },
      {
        id: "bsc-cha-le", href: "/hotel-management/bsc-catering-hotel-administration-lateral-entry",
        name: "B.Sc. Catering & Hotel Administration (Lateral Entry)",
        full: "B.Sc. Catering & Hotel Administration (Lateral Entry)",
        duration: "2 Years",
        eligibility: ["DOTE 3-Year Diploma"],
      },
      { id: "mba-hm", href: "/hotel-management/mba-hospitality-management", name: "MBA Hospitality Management", full: "MBA Hospitality Management", duration: "2 Years", eligibility: ["Any UG Degree"] },
      {
        id: "pd-aviation-hospitality", href: "/hotel-management/professional-diploma-aviation-hospitality",
        name: "Professional Dip. in Aviation & Hospitality Mgt (Autonomous course)",
        full: "Professional Diploma in Aviation & Hospitality Management",
        duration: "6 Months",
        eligibility: ["10th Std. Pass"],
      },
    ],
  },
  sections: [
    {
      kind: "intro",
      eyebrow: "Hotel management",
      title: "Learn\u00a0It. Live\u00a0It. Love\u00a0It.",
      text: "The Indian hotel industry offers a wide range of careers, from front-of-house operations to food and beverage, events and hotel management. The Department of Hotel Management & Culinary Arts prepares Day One professionals through experiential learning and industry-integrated education, with practical classes, workshops, industry visits, internships, guest lectures, live projects and training programmes.",
    },
    {
      kind: "numbered",
      eyebrow: "Why ASET",
      title: "Why Hotel Management from ASET?",
      columns: 2,
      items: [
        { title: "100% placement support and high salary packages" },
        { title: "World-class infrastructure and training labs" },
        { title: "Internships and career opportunities" },
        { title: "Industry-aligned, future-ready education" },
        { title: "Strong industry collaborations" },
        { title: "Dual Course Option*" },
        { title: "Industry-preferred value-added professional certifications" },
        { title: "Language proficiency training" },
        { title: "Outbound training programmes" },
        { title: "Soft skills training" },
        { title: "Expert-led lectures" },
        { title: "Industrial visits" },
        { title: "Seminars, workshops and conferences" },
        { title: "Grooming and professional development kits" },
      ],
      note: "*Subject to university norms; ask our admissions team for details.",
    },
    { kind: "programmes" },
    {
      kind: "cards",
      eyebrow: "Practical learning",
      title: "Choose to Be Practical",
      items: [
        { icon: "chef", title: "Modern Food Production Kitchen", text: "Learn cooking, food production and culinary skills. Chef Mode: ON." },
        { icon: "cake", title: "Bakery & Confectionery Lab", text: "Bake, create and impress with hands-on bakery and pastry training." },
        { icon: "glass", title: "Training Restaurant & Bar", text: "Practise food and beverage service, dining and bar operations." },
        { icon: "bell", title: "Front Office Lab", text: "Learn reservations, guest check-in and check-out." },
        { icon: "bed", title: "Housekeeping Lab & Training Guest Room", text: "Practise room management, cleanliness and hygiene standards." },
        { icon: "laptop", title: "Hospitality Technology & Food Safety", text: "Computer training for hotel operations, plus food safety and hygiene training." },
        { icon: "briefcase", title: "Internships & Industry Exposure", text: "Internships, industry visits, live projects, guest lectures and expert sessions." },
        { icon: "mic", title: "Seminars, Workshops & Conferences", text: "Learn from industry experts and meet people from the hospitality world." },
        { icon: "sparkle", title: "Grooming, Language & Soft Skills", text: "Professional grooming and development kits, language proficiency and outbound training." },
      ],
    },
    {
      kind: "checklist",
      eyebrow: "Is it for you?",
      title: "Who Is This Course For?",
      items: [
        "Love food, cooking and creativity",
        "Love to travel the world",
        "Want to work in hotels and luxury resorts",
        "Enjoy meeting new people every day",
        "Love events, travel and experiences",
        "Want to become a chef or hospitality professional",
        "Want to work in India or abroad",
        "Want to turn a passion into a career",
      ],
    },
    {
      kind: "ladder",
      eyebrow: "Careers",
      title: "Where Hospitality Can Take You",
      start: {
        title: "Start your career as",
        roles: [
          "Commis Chef",
          "Culinary Assistant",
          "Bakery & Pastry Assistant",
          "Food & Beverage Executive",
          "Front Office Executive",
          "Guest Relations Executive",
          "Housekeeping Executive",
          "Restaurant Supervisor",
          "Banquet Executive",
          "Event Executive",
          "Hotel Operations Executive",
          "Customer Service Executive",
        ],
      },
      grow: {
        title: "Grow into",
        roles: [
          "Executive Chef",
          "Food & Beverage Manager",
          "Front Office Manager",
          "Housekeeping Manager",
          "Restaurant Manager",
          "Hotel Operations Manager",
          "Resort Manager",
          "General Manager",
        ],
        note: "With experience and further training. Other paths: master’s degree and entrepreneurship in restaurants, cafés, bakeries, catering and events.",
      },
      banner: {
        title: "Choose to be placed before you graduate",
        text: "Career packages range from **₹2.64 LPA to ₹20 LPA**, depending on role, employer and skills, with dedicated placement support from ASET.",
      },
    },
  ],
  careers: { title: "Where Hospitality Can Take You", roles: [] },
  admission: {
    steps: [],
    ctaWord: "HOSPITALITY",
    ctaText: "Turn your passion into a profession. Call us for more details, or request a call back.",
    ctaLines: ["Chennai: 91594 99973 / 74 · Coimbatore: 91594 99975 / 77"],
  },
  faqs: [
    [
      "What hotel management courses does ASET offer?",
      "ASET offers B.Sc Catering & Hotel Administration (3 years), the same programme with lateral entry (2 years), MBA Hospitality Management (2 years), and a short autonomous course: the Professional Diploma in Aviation & Hospitality Management (6 months). All are available at the Chennai and Coimbatore campuses.",
    ],
    [
      "What is the eligibility for B.Sc Catering & Hotel Administration?",
      "Students who have passed Higher Secondary (10+2) or an equivalent examination can apply. Admission is based on marks obtained in the qualifying examination.",
    ],
    [
      "Can diploma holders join directly in the second year?",
      "Yes. Eligible diploma holders (DOTE 3-year diploma) can join the B.Sc programme directly in the 2nd year through lateral entry, as per university norms.",
    ],
    [
      "What is the duration of the programmes?",
      "The B.Sc is a 3-year, 6-semester programme. Lateral entry takes 2 years, the MBA takes 2 years and the Professional Diploma takes 6 months.",
    ],
    [
      "What practical facilities are available?",
      "Students train in a modern food production kitchen, bakery and confectionery lab, food and beverage service lab with a training restaurant and bar, front office lab, housekeeping lab and a training guest room.",
    ],
    [
      "Does ASET provide placement support?",
      "Yes. ASET offers 100% placement support, including career guidance, interview preparation and placement assistance. Career packages range from ₹2.64 LPA to ₹20 LPA, depending on role, employer and skills.",
    ],
    [
      "What careers can I start after the course?",
      "You can start as a commis chef, culinary assistant, bakery and pastry assistant, food and beverage executive, front office executive, guest relations executive, housekeeping executive, restaurant supervisor, banquet executive, event executive or hotel operations executive, and grow into manager and general manager roles with experience.",
    ],
    [
      "Will I get internships and industry exposure?",
      "Yes. The B.Sc programme includes industry visits, live projects, guest lectures and expert sessions, and Semester VI is a full internship.",
    ],
    [
      "Can I work abroad after this course?",
      "The programme prepares you for careers in India and abroad, including hotels, resorts, airlines, cruise lines and restaurants, with language training, grooming and soft skills development.",
    ],
    [
      "Who can join the short courses?",
      "The Professional Diploma in Aviation & Hospitality Management is open to students who have passed 10th Std.",
    ],
    [
      "How do I contact the admissions team?",
      "For Chennai, call 91594 99973 / 74. For Coimbatore, call 91594 99975 / 77. You can also message us on WhatsApp.",
    ],
  ],
};

