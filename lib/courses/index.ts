/** The department course pages, in header menu order (each page's data lives in lib/courses/<name>.ts). */
export const DEPARTMENTS = [
  { label: "Aviation", href: "/aviation" },
  { label: "Logistics & Shipping", href: "/logistics" },
  { label: "Fire & Industrial Safety", href: "/fire-safety" },
  { label: "Management Studies", href: "/management" },
  { label: "School of Commerce", href: "/commerce" },
  { label: "Hotel Management", href: "/hotel-management" },
];

/** ASET's portal for enrolled students (opens in a new tab). */
export const STUDENT_LOGIN = "https://corp58.myclassboard.com/";

/** The ASET Journal of Management Science, a separate website (opens in a new tab). */
export const JOURNAL = "https://www.asetjms.in/";

type MenuLink = { label: string; href: string; external?: boolean; items?: { label: string; href: string }[] };

/** Campus pages in header menu order. */
export const CAMPUS: MenuLink[] = [
  { label: "Chennai", href: "/chennai" },
  { label: "Coimbatore", href: "/coimbatore" },
];

/** The About us pages, in header menu order, then the student portal and the journal. */
export const ABOUT: MenuLink[] = [
  {
    label: "Overview",
    href: "/about",
    items: [
      { label: "Overview – Chennai", href: "/about" },
      { label: "Overview – Coimbatore", href: "/about-coimbatore" },
    ],
  },
  { label: "Campuses", href: "/about/campuses" },
  { label: "Campus Life", href: "/about/campus-life" },
  { label: "Gallery", href: "/about/campus-life#gallery" },
  { label: "Faculty", href: "/faculty-name-list" },
  { label: "Student Login", href: STUDENT_LOGIN, external: true },
  { label: "Journal", href: JOURNAL, external: true },
];

/** Admission (from asetsafety.ac.in's Admission menu). */
export const ADMISSION: MenuLink[] = [
  { label: "Admission Overview", href: "/admission" },
  { label: "Requirements", href: "/admission/requirements" },
  { label: "Mode of Fee Payment", href: "/admission/fee-payment" },
  { label: "Apply Online", href: "/admission/apply" },
];

/** Student (asetsafety.ac.in's Student menu; the examination cell is our About page). */
export const STUDENT: MenuLink[] = [
  { label: "Examination Cell", href: "/about/examination" },
  { label: "Student Events", href: "/student/events" },
  { label: "University Rank Holders", href: "/student/university-rank-holders" },
  { label: "Achievements", href: "/student/achievements" },
  { label: "Alumni", href: "/student/alumni" },
  { label: "News & Events", href: "/student/news" },
];

/** Placement (asetsafety.ac.in's Placement menu; the placement cell is our About page). */
export const PLACEMENT: MenuLink[] = [
  {
    label: "Our Placement Cell",
    href: "/about/placement",
    items: [{ label: "Placement Drive", href: "/placement/drive" }],
  },
  { label: "Placement Training", href: "/placement/training" },
  { label: "Internship Program", href: "/placement/internships" },
  { label: "Industrial Visits", href: "/placement/industrial-visits" },
  { label: "Student Registration", href: "/placement/registration" },
  { label: "Testimonials", href: "/placement/testimonials" },
];

/** Single pages in the footer and menu. */
export const OTHER: MenuLink[] = [
  { label: "Blogs", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy-policy" },
];
