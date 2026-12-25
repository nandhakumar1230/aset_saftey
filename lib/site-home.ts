import type { SiteCourse } from "@/components/site-home/SiteCourses";
import type { MouLogo } from "@/components/site-home/SiteMouRows";
import type { Reel } from "@/components/site-home/SiteReels";
import type { Story } from "@/components/site-home/SiteStories";
import { img } from "./assets";
import { site } from "./site";

/*
 * Content of the main landing page (app/page.tsx), copied from the live asetcollege.ac.in home page.
 * Server-only (img() checks the disk); client components receive what they need as props.
 */

export const SOCIALS = [
  {
    label: "Instagram",
    href: site.social.instagram,
    blank: false,
    d: "M176,24H80A56.06,56.06,0,0,0,24,80v96a56.06,56.06,0,0,0,56,56h96a56.06,56.06,0,0,0,56-56V80A56.06,56.06,0,0,0,176,24ZM128,176a48,48,0,1,1,48-48A48.05,48.05,0,0,1,128,176Zm60-96a12,12,0,1,1,12-12A12,12,0,0,1,188,80Zm-28,48a32,32,0,1,1-32-32A32,32,0,0,1,160,128Z",
  },
  {
    label: "X",
    href: site.social.x,
    blank: false,
    d: "M215,219.85a8,8,0,0,1-7,4.15H160a8,8,0,0,1-6.75-3.71l-40.49-63.63L53.92,221.38a8,8,0,0,1-11.84-10.76l61.77-68L41.25,44.3A8,8,0,0,1,48,32H96a8,8,0,0,1,6.75,3.71l40.49,63.63,58.84-64.72a8,8,0,0,1,11.84,10.76l-61.77,67.95,62.6,98.38A8,8,0,0,1,215,219.85Z",
  },
  {
    label: "Facebook",
    href: site.social.facebook,
    blank: true,
    d: "M232,128a104.16,104.16,0,0,1-91.55,103.26,4,4,0,0,1-4.45-4V152h24a8,8,0,0,0,8-8.53,8.17,8.17,0,0,0-8.25-7.47H136V112a16,16,0,0,1,16-16h16a8,8,0,0,0,8-8.53A8.17,8.17,0,0,0,167.73,80H152a32,32,0,0,0-32,32v24H96a8,8,0,0,0-8,8.53A8.17,8.17,0,0,0,96.27,152H120v75.28a4,4,0,0,1-4.44,4A104.15,104.15,0,0,1,24.07,124.09c2-54,45.74-97.9,99.78-100A104.12,104.12,0,0,1,232,128Z",
  },
  {
    label: "YouTube",
    href: site.social.youtube,
    blank: true,
    d: "M234.33,69.52a24,24,0,0,0-14.49-16.4C185.56,39.88,131,40,128,40s-57.56-.12-91.84,13.12a24,24,0,0,0-14.49,16.4C19.08,79.5,16,97.74,16,128s3.08,48.5,5.67,58.48a24,24,0,0,0,14.49,16.41C69,215.56,120.4,216,127.34,216h1.32c6.94,0,58.37-.44,91.18-13.11a24,24,0,0,0,14.49-16.41c2.59-10,5.67-28.22,5.67-58.48S236.92,79.5,234.33,69.52Zm-73.74,65-40,28A8,8,0,0,1,108,156V100a8,8,0,0,1,12.59-6.55l40,28a8,8,0,0,1,0,13.1Z",
  },
];

export const COIMBATORE_SECTION = {
  eyebrow: "Coimbatore Campus • Saravanampatti",
  title: "OUR COIMBATORE CAMPUS",
  claimPrefix: "CAREER-FOCUSED EDUCATION IN ",
  claimHighlight: "COIMBATORE",
  paragraphs: [
    "Study Aviation, Logistics, Fire & Safety, Management, Commerce and Hotel Management at our Saravanampatti campus, with practical training, industry visits and placement support.",
  ],
  highlights: [
    "6 career-focused departments",
    "Pilot training at ASET’s own FTO",
    "Internships & placement support",
  ],
  image: "/assets/img/about-campus-coimbatore.webp",
  imageAlt: "ASET College of Science & Technology campus in Saravanampatti, Coimbatore",
  locationCaption: "Varathaiyangar Palayam, Saravanampatti, Coimbatore – 641 110",
  cta: {
    label: "Explore Coimbatore",
    href: "/about-coimbatore",
  },
};

export const COURSES: SiteCourse[] = [
  {
    title: "1. AVIATION, AIRLINE & AIRPORT MANAGEMENT AND PILOT TRAINING",
    paragraphs: [
      {
        bold: true,
        text: "Looking for an aviation course in Chennai and Coimbatore or an aviation institute in Chennai and Coimbatore that combines academic learning with practical exposure?",
      },
      {
        bold: true,
        text: "ASET College offers career-focused programs designed for students interested in Pilot training, aviation, airline operations, airport management and aviation business.",
      },
    ],
    bullets: [
      "Aviation Management Courses: Gain practical skills in airport operations, airline management, aviation safety, logistics, and customer service.",
      "Aviation Courses in Chennai & Coimbatore: Explore MBA in Aviation Management and Airline & Airport Management programs at ASET.",
    ],
    preview: img("home-course-aviation"),
    href: "/aviation",
    coimbatoreHref: "/bsc-aviation-training-coimbatore",
  },
  {
    title: "2. LOGISTICS & SHIPPING",
    paragraphs: [
      {
        text: "The logistics and supply chain industry connects businesses, manufacturers, ports, warehouses and customers across the world. ASET College offers career-focused programs in logistics, shipping and supply chain management, combining classroom education with practical industry exposure.",
      },
      {
        bold: true,
        text: "Students can develop knowledge in supply chain management, transportation, warehouse operations, shipping, inventory management, international trade and logistics operations",
      },
    ],
    bullets: [
      "Logistics & Supply Chain Courses: Learn supply chain management, transportation, warehousing, inventory, shipping, and international trade at ASET.",
      "MBA & Logistics Courses in Chennai and Coimbatore: Build industry-ready skills through career-focused programs in Logistics, Shipping & Supply Chain Management.",
    ],
    preview: img("lg-port-visit"),
    href: "/logistics",
    coimbatoreHref: "/bba-shipping-logistics-coimbatore",
  },
  {
    title: "3.FIRE & INDUSTRIAL SAFETY",
    paragraphs: [
      {
        bold: true,
        text: "ASET College offers career-focused fire and safety courses designed for students who want to build careers in industrial safety, fire prevention, emergency response and workplace safety.",
      },
      {
        bold: true,
        text: "Our programs combine academic knowledge with practical exposure to help students understand real-world safety procedures, hazard identification, emergency preparedness and industrial safety practices.",
      },
    ],
    bullets: [
      "Fire & Safety Courses in Chennai and Coimbatore: Explore career-focused programs in Fire & Industrial Safety, Safety Engineering, and Industrial Safety Management.",
      "Fire & Safety Institute in Tamil Nadu: Gain industry-relevant skills and practical knowledge to build a career in fire safety and industrial safety management at ASET College.",
    ],
    preview: img("home-course-fire"),
    href: "/fire-safety",
    coimbatoreHref: "/bsc-fire-industrial-safety-management-coimbatore",
  },
  {
    title: "4. BUSINESS ANALYTICS",
    paragraphs: [
      {
        bold: true,
        text: "Businesses today need professionals who can turn data into meaningful business decisions. ASET's MBA in Business Analytics combines management education with analytics, business intelligence, data interpretation and practical projects.",
      },
      {
        bold: true,
        text: "Students develop skills that can prepare them for roles such as Business Analyst, Data Analyst, Reporting Analyst, Analytics Associate and Market Research Analyst.",
      },
    ],
    bullets: [
      "MBA in Business Analytics: Develop skills in business analytics, data analytics, reporting, and data-driven decision-making for today’s digital business environment.",
      "Career-Focused Analytics Programs at ASET: Prepare for roles such as Business Analyst, Data Analyst, Junior Data Scientist, Reporting Analyst, and Analytics Associate.",
    ],
    preview: img("home-course-analytics"),
    href: "/management",
    coimbatoreHref: "/mba-business-analytics-coimbatore",
  },
  {
    title: "5. CA / CMA / CS / ACCA + B.COM",
    paragraphs: [
      {
        text: "The world of commerce and finance needs professionals with strong academic knowledge, professional qualifications and practical business skills.",
      },
      {
        text: "ASET's CA/CMA/CS/ACCA + B.Com pathway combines a comprehensive commerce education with professional accounting and finance qualifications, helping students build a strong foundation for careers in accounting, taxation, finance, auditing, corporate law and business.",
      },
    ],
    bullets: [
      "B.Com Professional Courses: Build industry-ready skills through CA, CMA, CS and ACCA with B.Com programs focused on commerce and finance careers.",
      "Career Opportunities in Finance: Prepare for roles such as Financial Analyst, Tax Consultant, Audit Associate, Accountant, and Finance Associate with ASET.",
    ],
    preview: img("mg-ca-class"),
    href: "/commerce",
    coimbatoreHref: "/bcom-ca-cma-coimbatore",
  },
  {
    title: "6. HOTEL MANAGEMENT",
    paragraphs: [
      {
        text: "The hospitality industry offers exciting career opportunities for individuals with strong communication, customer service, leadership and professional management skills.",
      },
      {
        text: "ASET’s Hotel Management programme combines industry-focused hospitality education with practical training in hotel operations, food and beverage service, front office management, housekeeping and guest relations, preparing students for rewarding careers in hotels, resorts, airlines, cruise lines and the tourism industry.",
      },
    ],
    bullets: [
      "Hotel Management Courses: Develop practical skills in hospitality operations, food and beverage management, front office operations, housekeeping and customer service through professional hotel management education.",
      "Career Opportunities in Hospitality: Prepare for careers such as Hotel Operations Executive, Front Office Executive, Food & Beverage Supervisor, Guest Relations Executive, Housekeeping Executive and Hospitality Management Professional with ASET.",
    ],
    preview: img("hm-scene-still"),
    href: "/hotel-management",
    coimbatoreHref: "/bsc-catering-hotel-administration-coimbatore",
  },
];

// Each paragraph keeps the hard line breaks of the live text (they match the desktop wrap points and
// force the same early breaks on smaller screens).
export const ABOUT_PARAGRAPHS = [
  [
    "ASET College of Science & Technology is an established, career-focused institution offering undergraduate, postgraduate and professional programmes in Aviation, Fire & Industrial Safety, Shipping & Logistics, Commerce, Management Studies and other professional fields. Its academic approach combines structured education with practical learning and professional skill development.",
   
  ],
  [
    "ASET is Tamil Nadu’s only college with its own Flying Training Organisation (FTO), located at Thoothukudi, with three ASET-owned aircraft for practical flight training. ASET also serves as a Board Member of the Directorate General of Civil Aviation (DGCA), reflecting its engagement with the aviation sector.",
    
  ],
  [
    "With over 13 years of academic experience, ASET supports student development through experienced faculty, industry collaborations, practical exposure and professional skill-building activities across its campuses.",
    
  ],
  [
    "ASET College is academically supported by Alagappa University, providing students with a foundation for higher education and career-oriented learning.",
   
  ],
];

/** About section statistics for desktop and compact layouts. */
export const STATS = {
  desktop: [
    { value: "13", suffix: "+", label: "Years of Excellence" },
    { value: "6", suffix: "+", label: "Career Focused Disciplines" },
    { value: "5000", suffix: "+", label: "Students Trained" },
  ],
  compact: [
    { value: "13", suffix: "+", label: "Years of Excellence" },
    { value: "6", suffix: "+", label: "Career Focused Disciplines" },
    { value: "5000", suffix: "+", label: "Students Trained" },
  ],
};

/** Placement partner logos: the live site's five, then the ones the client added (oct28 corrections, p1). */
export const PARTNERS = [
  ...[1, 2, 3, 4, 5].map((n) => ({ src: img(`home-partner-${n}`), name: "" })),
  ...(
    [
      ["home-co-akasa", "Akasa Air"],
      ["home-co-spicejet", "SpiceJet"],
      ["home-co-ai-sats", "Air India SATS"],
      ["lp-logistics-dhl", "DHL"],
      ["lp-logistics-msc", "MSC"],
      ["lp-logistics-dbschenker", "DB Schenker"],
      ["lp-logistics-tvs", "TVS"],
      ["lp-logistics-maersk", "Maersk"],
      ["lg-logo-ntc", "NTC Logistics"],
      ["lg-logo-delhivery", "Delhivery"],
      ["fs-logo-zoho", "Zoho"],
      ["fs-logo-dlf", "DLF"],
      ["fs-logo-casagrand", "Casagrand"],
      ["fs-logo-ttf", "TTF Technologies"],
      ["fs-logo-spr", "SPR India"],
      ["fs-logo-swastik", "Swastik Corporation"],
      ["fs-logo-tenneco", "Tenneco"],
    ] as const
  ).map(([slot, name]) => ({ src: img(slot), name })),
];

// Slot widths and logo sizes measured from the live site (logos sit left-aligned in their slots).
/** [slot width, logo width, logo height, image number (home-mou-NN)] per logo, in live order. */
const MOU_SIZES: [number, number, number, number][][] = [
  [
    [154, 154, 116, 1],
    [162, 154, 87, 2],
    [75, 64, 87, 3],
    [77, 73, 87, 4],
    [100, 100, 87, 5],
    [286, 286, 67, 6],
  ],
  [
    [87, 87, 87, 7],
    [88, 88, 87, 8],
    [155, 155, 87, 9],
    [122, 122, 87, 10],
    // Garuda Aerospace (11) and My Sky Fly (12) removed at the client's request (oct28).
  ],
  [
    [226, 226, 87, 14],
    [216, 216, 87, 15],
    [245, 245, 59, 16],
    [175, 175, 87, 17],
    [181, 181, 73, 18],
    [87, 87, 87, 19],
    [284, 284, 87, 13],
    [170, 150, 72, 20],
    [100, 80, 80, 21],
  ],
];

export type WhyPoint = { title: string; lines: string[]; muted?: boolean };

export const WHY_LEFT: WhyPoint[] = [
  {
    title: "PRACTICAL & INDUSTRY-FOCUSED LEARNING",
    lines: ["Learn through practical activities, projects, simulations, demonstrations and industry-oriented", "training."],
  },
  {
    title: "INDUSTRIAL VISITS & REAL-WORLD EXPOSURE",
    lines: [
      "Experience real working environments through industry visits to airports, ports, logistics",
      "facilities, warehouses and other industry locations.",
    ],
  },
  {
    title: "INTERNSHIPS & CAREER EXPERIENCE",
    lines: [
      "Gain practical experience through internships and industry exposure that help bridge the gap",
      "between classroom education and professional work.",
    ],
    muted: true,
  },
];

export const WHY_RIGHT: WhyPoint[] = [
  {
    title: "INTERNATIONAL EXPOSURE",
    lines: [
      "Explore opportunities for international academic exposure, student exchange and global",
      "learning experiences where applicable.",
    ],
  },
  {
    title: "PROFESSIONAL SKILL DEVELOPMENT",
    lines: [
      "Develop communication, presentation, interview, teamwork and workplace skills alongside your",
      "academic education.",
    ],
  },
  {
    title: "PLACEMENT & CAREER SUPPORT",
    lines: [
      "Get career guidance, interview preparation and placement assistance designed to help you",
      "move confidently from education to employment.",
    ],
  },
];

const studio: [string, string] = ["rgb(226, 228, 233)", "rgb(196, 200, 210)"];

/**
 * "Real success stories": the live site's four, then the placed students the client added (oct28 corrections,
 * p1, quotes as in the wireframe). Every card carries its company's logo.
 */
export const STORIES: Story[] = [
  {
    quote: "“ASET gave me the right guidance and practical exposure to build my confidence and take the next step in my career.”",
    name: "FIRDHOUSE AHAMED",
    org: "Haesok shipping private limited",
    photo: img("home-story-1"),
    logo: img("home-co-haesok"),
    tint: ["rgb(220, 227, 246)", "rgb(183, 195, 230)"],
  },
  {
    quote: "“The hands-on learning and career opportunities at ASET gave me the confidence to prepare for my future.”",
    name: "Nirmal kumar P",
    org: "DHL supply chain pvt Ltd",
    photo: img("home-story-2"),
    logo: img("lp-logistics-dhl"),
    tint: ["rgb(243, 228, 218)", "rgb(222, 195, 180)"],
  },
  {
    quote: "“ASET provided me with practical knowledge and valuable guidance that prepared me well for the professional world.”",
    name: "SUSHMITHA",
    org: "SpiceJet Limited",
    photo: img("home-story-3"),
    logo: img("home-co-spicejet"),
    tint: ["rgb(221, 237, 230)", "rgb(179, 207, 198)"],
  },
  {
    quote: "“My journey at ASET has been truly rewarding. The faculty and learning environment helped me grow with confidence.”",
    name: "B. PRASATH",
    org: "Akasa Air",
    photo: img("home-story-4"),
    logo: img("home-co-akasa"),
    tint: ["rgb(230, 221, 243)", "rgb(195, 180, 228)"],
  },
  {
    quote: "“My journey in aviation began with the strong foundation I received from my professional degree.”",
    name: "KASUKURTHI ARAVIND",
    org: "Air India SATS",
    photo: img("av-alumni-aravind"),
    logo: img("home-co-ai-sats"),
    tint: studio,
  },
  {
    quote: "“ASET gave me the foundation, and Air India Express gave me the opportunity to grow in aviation.”",
    name: "BRINDHA",
    org: "Air India Express",
    photo: img("av-alumni-brindha"),
    logo: img("home-co-ai-express"),
    tint: studio,
  },
  {
    quote:
      "“My educational journey gave me the foundation, and my experience with Air India SATS is helping me grow with confidence in the aviation industry.”",
    name: "DEVA. P",
    org: "Air India SATS",
    photo: img("av-alumni-deva"),
    logo: img("home-co-ai-sats"),
    tint: studio,
  },
  {
    quote:
      "“My time at academic learning for the aviation industry, and working in cargo security is giving me the opportunity to apply what I learned in a real-world environment.”",
    name: "SYED ALI MUSTAFA",
    org: "Air India SATS",
    photo: img("av-alumni-syed"),
    logo: img("home-co-ai-sats"),
    tint: studio,
  },
  {
    quote:
      "“My MBA in Logistics & Shipping helped me understand the shipping industry from both operational and business perspectives. It strengthened my communication and industry knowledge, which are essential when working with clients.”",
    name: "ARUNACHALESAWARAN",
    org: "Vinayak Shipping Agencies",
    photo: img("lg-alumni-arunachalesawaran"),
    logo: img("lg-co-vsa"),
    tint: studio,
  },
  {
    // The wireframe shows no company logo for Galleon Shipping Agencies.
    quote:
      "“My MBA in Logistics & Shipping gave me a strong understanding of export processes and documentation. It helped me build confidence in handling shipping documents with greater accuracy and responsibility. Today, I apply those skills every day in my role as an Export Documentation Executive.”",
    name: "MEHARAJ S.",
    org: "Galleon Shipping Agencies Sdn Bhd",
    photo: img("lg-alumni-meharaj"),
    logo: img("co-galleon"),
    tint: studio,
  },
  {
    quote:
      "“My MBA in Logistics & Shipping gave me a clear understanding of how procurement and logistics work together. The course helped me develop a practical approach to sourcing, coordination, and movement of materials. These skills have been valuable in my current role as a Procurement & Logistics Executive.”",
    name: "VARSHA M.",
    org: "Planys Technology",
    photo: img("lg-alumni-varsha"),
    logo: img("lg-co-planys"),
    tint: studio,
  },
  {
    quote:
      "“I believe this is a very good institution, for students to update their knowledge and settle well in their future career. I would personally like to thank all the faculty members and the placement team for the wonderful support, guidance, and drive provided throughout my studies. Once again, thank you very much”",
    name: "HAKKIM MAHMOOD B",
    org: "SPR City",
    photo: img("fs-alumni-hakkim"),
    logo: img("fs-co-sprcity"),
    tint: studio,
  },
  {
    quote:
      "“ASET College has created a wonderful opportunity for me. I have grown academically through industrial visits and various training programs. I sincerely thank the college management for providing this great opportunity. I am proud to study at this college.”",
    name: "GOPINATH S",
    org: "Tenneco Clean Air India Limited",
    photo: img("fs-alumni-gopinath"),
    logo: img("fs-logo-tenneco"),
    tint: studio,
  },
  {
    quote: "“The placement opportunities at our college are quite impressive and improve every year”",
    name: "S. PRATHEESH",
    org: "NTC Logistics Pvt Limited",
    photo: img("fs-alumni-pratheesh"),
    logo: img("lg-logo-ntc"),
    tint: studio,
  },
  {
    quote:
      "“I have been placed as a Safety Officer at SPR Construction through the campus placement drive. The college fulfilled its commitment by arranging on-campus placement in a reputed company with a good salary for freshers. I sincerely thank all the faculty members and the placement team for their continuous support and guidance.”",
    name: "J. JEEVA",
    org: "SPR Construction",
    photo: img("fs-alumni-jeeva"),
    logo: img("fs-logo-spr"),
    tint: studio,
  },
];

export const VOICES = [
  {
    photo: img("home-voice-rajmohan"),
    quote:
      "“Don't just fear AI taking jobs; instead, learn how to use AI to build solutions, create career opportunities, and become a creator rather than just a consumer”",
    author: "Shri Rajmohan Arumugam, Minister for School Education, Tamil Development, Information, and Publicity, Government of Tamil Nadu",
  },
  {
    photo: img("home-voice-1"),
    quote:
      "“Seeing students of ASET excel academically while succeeding with confidence brings immense hope. I am pleased to note that ASET students have received 100% placement support from the Institution.”",
    author: "Ms. KANIMOZHI, Member of Parliament - Lok Sabha",
  },
  {
    photo: img("home-voice-2"),
    quote:
      "“This institution consistently recognizes student achievements while promoting essential educational values. Students are indeed fortunate to be part of the ASET Group of Institutions.”",
    author: "Mr. GK VASAN, President of Tamil Maanila Congress, Former Union Minister of Shipping",
  },
];

export const VISION_CARDS = [
  {
    title: "Our Vision",
    icon: img("home-vision-1"),
    text: "To establish a Centre of Excellence that meets global standards in education and innovation, and to empower students through quality education, helping them realise their fullest potential.",
  },
  {
    title: "Our Mission",
    icon: img("home-vision-2"),
    text: "To create an environment where students can develop their abilities, strengthen their skills and pursue meaningful opportunities through quality professional education.",
  },
  {
    title: "Our Direction",
    icon: img("home-vision-3"),
    text: "To build a strong presence across India while maintaining a commitment to educational quality and creating an institution recognised by students for its academic value.",
  },
];

export const JOURNEY_CARDS = [
  {
    title: "What students can experience:",
    points: [
      "Practical Training - Pilot training, aviation & airport exposure, and fire & safety training.",
      "Industry Exposure - Port & shipping visits, logistics & warehouse exposure, and business analytics projects.",
      "Industry & Global Exposure - Internships, industry interactions, global academic exposure, and career & placement support.",
    ],
  },
  {
    title: "Learn by Doing",
    points: [
      "Practice communication, presentations, soft skills, leadership and teamwork through real-world classroom activities.",
      "Train in aviation, logistics and specialised labs using real engines, 3D warehouses and practical assignments.",
      "Develop teamwork and leadership through student councils, clubs, sports, fashion and collaborative campus activities.",
    ],
  },
  {
    title: "Step Into Industry",
    points: [
      "Experience regular industrial visits to airports, seaports, container terminals, ATCs, expos and leading industry facilities.",
      "Gain global exposure through international student exchange programmes across Singapore, Malaysia, Thailand and other countries.",
      "Experience the workplace through internships, industry projects and frequent exposure to real business environments.",
    ],
  },
  {
    title: "Be Career Ready",
    points: [
      "Launch your career through placement opportunities across aviation, logistics, safety, finance, business and other industries.",
      "Join leading airlines, global companies and international organisations, with alumni building careers across India and Dubai.",
      "Build global career opportunities across aviation, oil and gas, logistics, safety, finance and business sectors.",
    ],
  },
];

export const FAQS: [string, string][] = [
  [
    "What courses does ASET College offer?",
    "ASET College offers Pilot training, undergraduate, postgraduate and professional programs in Aviation, Airline & Airport Management, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and CA, CMA, CS, ACCA with B.Com.",
  ],
  [
    "Which aviation courses are available at ASET College?",
    "ASET offers programs related to Pilot training, Aviation, Airline & Airport Management at undergraduate and postgraduate levels.",
  ],
  [
    "Is ASET College a good aviation institute in Chennai and Coimbatore?",
    "ASET focuses on industry-oriented aviation education, practical exposure and career development for students interested in aviation and airport-related careers.",
  ],
  [
    "Does ASET offer fire and safety courses in Chennai and Coimbatore?",
    "Yes. ASET offers programs focused on Fire & Industrial Safety, including undergraduate, postgraduate and professional-level options.",
  ],
  ["Does ASET offer logistics courses in Chennai and Coimbatore?", "Yes. ASET offers programs in Logistics & Shipping, including BBA and MBA-level programs."],
  [
    "Does ASET offer an MBA in Logistics and Supply Chain Management?",
    "ASET offers an MBA in Logistics & Shipping, with learning focused on logistics, shipping and supply chain-related areas.",
  ],
  [
    "Does ASET offer an MBA in Business Analytics?",
    "Yes. ASET offers a two-year MBA in Business Analytics focused on analytics, business intelligence, practical projects and industry exposure.",
  ],
  ["Does ASET College have campuses in Chennai and Coimbatore?", "Yes. ASET has campuses in Chennai and Coimbatore."],
  [
    "Is ASET College associated with Alagappa University?",
    "Yes, ASET is is academically approved in association with Alagappa University.",
  ],
  [
    "How can I apply to ASET College?",
    "Students can contact the admissions team or submit an online admission enquiry to learn about eligibility, course availability, fees and admission procedures.",
  ],
];

// The course pages show some of these logos cropped and with their backgrounds removed; this page uses the
// live site's originals for those (home-mou-NN-live).
const MOU_ORIGINALS = new Set([1, 3, 6, 8, 9, 10, 11, 12, 13, 16, 19]);
/** MoU logo rows. */
export const MOU_ROWS: MouLogo[][] = MOU_SIZES.map((row) =>
  row.map(([slot, w, h, n]) => {
    const name = `home-mou-${String(n).padStart(2, "0")}`;
    return { src: img(MOU_ORIGINALS.has(n) ? `${name}-live` : name), slot, w, h };
  }),
);

/** Campus life reels (live "Aset life"): YouTube videos; titles and lightbox lines exactly as on live. */
export const REELS: Reel[] = [
  {
    title: "International Student mobility program",
    desc: "Exploring contemporary architectural design principles and innovative building concepts",
    thumb: img("home-reel-1"),
    youtubeId: "ailEmdOEo3g",
  },
  {
    title: " Freshers Quest 2k25",
    desc: "Green building design and eco-friendly architectural solutions for the future",
    thumb: img("home-reel-2"),
    youtubeId: "ecPgrsH6pwQ",
  },
  { title: "Onam Celebration", desc: "Aset onam Celebration", thumb: img("home-reel-3"), youtubeId: "JMO7sU6kymc" },
  { title: "8th Graduation day", desc: "8th Graduation day", thumb: img("home-reel-4"), youtubeId: "qpYn-6CS_AI" },
  { title: "Rhythm Art Fest 2K26", desc: "Rhythm Art Fest 2K26", thumb: img("home-reel-5"), youtubeId: "kZdrK8VbUvI" },
  {
    title: "MBA STUDENTS OUTBOUND TRAINING",
    desc: "MBA STUDENTS OUTBOUND TRAINING",
    thumb: img("home-reel-6"),
    youtubeId: "gDOfMRHTRhw",
  },
  // The client's additions (oct28 corrections, p1), from ASET's YouTube channel (@asetcollege). "Thailand Day 01"
  // (ailEmdOEo3g) is already the first reel above.
  ...(
    [
      ["HEXf1vjOC1k", "9th Annual Graduation Day", "9th Annual Graduation Day event, here a Glimpse of grand success"],
      ["dSuTnYtnBr0", "AEDEX & Airport Expo", "Our ASET College students experiencing and exploring AEDEX & Airport Expo at our Capital city"],
      ["9ydjgvyXEws", "It's Election Time", "The votes are IN!"],
      ["NKzerSfRNrg", "Aerospace Workshop", "5 Hours. 1 Epic Workshop. Endless Flight Ideas!"],
      ["RH-YGEfxoLo", "Rhythm Art Fest 2k26", "Rhythm Art Fest 2k26"],
      ["VkJqNyPtcXY", "Chennai ATC Visit", "From classroom theory to radar screens!"],
      ["IeZxzaR-Se0", "Zero to Cockpit Program", "Cleared for takeoff! Glimpses from our exclusive \"Zero to Cockpit\""],
      ["UrJfEN3kIu4", "A Week of Beginnings", "A Week of Beginnings, Learning, and Endless Opportunities!"],
      ["v4jg1m-Tw3s", "Stephen Zechariah at Rhythm Art Fest", "Stephen Zechariah on rhythm at Rhythm art Fest 2k26"],
      ["ZE8PtE1sVbo", "Thailand Day 04", "Thailand - Day 4 Funs & Highlights"],
      ["8ZHUddmU9DI", "Life Style Life Quality", "Life Style Life Quality மாறணுமா ?"],
      ["4HPmAxF-syc", "Pondicherry Airport Visit", "Pondicherry airport visit, 19 March 2026"],
      ["tJrSftPu9Zs", "Thailand Episode 02", "2nd International Student mobility program @thailand series"],
      ["SYPo0b1KrGU", "Thrive 2k26 Sports Day", "Thrive 2k26 | Sports Day 1"],
      ["yX-zmO5Itu0", "Margazhi Utsavam", "Celebrating the spirit of tradition and devotion at Marghali Utsavam"],
      ["5xwe0ElH8mY", "Asia's Largest Civil Aviation Event", "Students of ASET at Asia's Largest Civil Aviation Event"],
    ] as const
  ).map(([youtubeId, title, desc]) => ({ title, desc, thumb: img(`home-reel-${youtubeId}`), youtubeId })),
];
