import { site } from "@/lib/site";

/**
 * Admission (`/admission`, `/admission/requirements`, `/admission/fee-payment`, `/admission/apply`).
 * Sources: asetsafety.ac.in /aset-requirement-for-admission/, /mode-fee-payment/ (whose content is the PDF
 * "Admission Fee Payment", transcribed here) and /fire-safety-aset-application-form/.
 */

export const office = {
  title: "Admissions office",
  role: "Admissions Director",
  direct: { label: "(91) 44 2681 0078 (direct)", href: "tel:+914426810078" },
  mobile: { label: "+91 91594 99973 / 74", href: "tel:+919159499973" },
  email: site.email,
};

export const hub = {
  meta: {
    title: "Admission 2027 - 28 | ASET College, Chennai & Coimbatore",
    description:
      "Admission is open at ASET College of Science & Technology for 2027 - 28, from UG to PG. Requirements and documents, modes of fee payment and the online application form.",
  },
  hero: {
    eyebrow: ["Admission", "Chennai & Coimbatore"],
    title: ["Admissions", "2027 - 28"],
    lede: "Admission is open to qualified students at all grade levels from UG to PG at our Chennai and Coimbatore campuses, and we accept students for boarding.",
    primary: { label: "Apply Online", href: "/admission/apply" },
    secondary: { label: "Requirements", href: "/admission/requirements" },
  },
  paths: [
    {
      n: "01",
      title: "Requirement For Admission",
      text: "The application procedure, direct admission, the documents to enclose for UG and PG courses, and the rules and regulations.",
      href: "/admission/requirements",
      cta: "See the requirements",
    },
    {
      n: "02",
      title: "Mode of Fee Payment",
      text: "Pay by cash at the campus accounts section, by NEFT, RTGS or IMPS, or by UPI, for the Chennai and Coimbatore campuses. With the last dates.",
      href: "/admission/fee-payment",
      cta: "See how to pay",
    },
    {
      n: "03",
      title: "Application Form",
      text: "Apply online in a few minutes: your details, your SSLC, HSC, UG and PG marks, a passport-size photo and the course you choose.",
      href: "/admission/apply",
      cta: "Start your application",
    },
  ],
};

export const requirements = {
  meta: {
    title: "Requirement For Admission | ASET College",
    description:
      "How to apply to ASET College of Science & Technology: the admissions office, application procedure, direct admission, the documents for UG and PG courses, and the rules and regulations.",
  },
  hero: {
    eyebrow: ["Admission", "Requirement For Admission"],
    title: ["Admission Open", "for 2027 - 28"],
    lede: "Thank you for your interest in applying to Aset College Of Science & Technology! Admission is open to qualified students at all grade levels from UG to PG, and we accept students for boarding.",
    primary: { label: "Apply Online", href: "/admission/apply" },
    secondary: { label: "Documents needed", href: "#documents" },
  },
  intro: [
    "If you would like to learn more about our institute, please follow the steps as outlined below.",
    "When you are ready, submit filled application in admission office. On the off chance that you have a question or you'd like to talk about our admission process, contact the admissions office.",
  ],
  procedure: {
    title: "Application Procedure",
    text: "Parents who desire to enroll one or more children at ASET should apply early in the preceding academic year and should submit our application platform.",
  },
  direct: {
    title: "Direct Admission",
    steps: [
      {
        title: "Collect the prospectus",
        text: "Prospectus and application for various programs can collect from Aset College Of Science & Technology - Chennai | Coimbatore Campus.",
      },
      {
        title: "Submit with the booking fee",
        text: "Applications can also be submitted to the admission office together with the admission booking fee. The following courses have a minimum advance reservation amount while submitting filled application.",
      },
      {
        title: "Enclose your documents",
        text: "Along with the filled application, photocopies of the following testimonials should be enclosed.",
      },
    ],
  },
  documents: {
    ug: {
      title: "UG Courses",
      items: [
        "11th & 12th Mark Sheet of qualifying examination or equivalent",
        "Other NIOS Equivalent Board Recognized Certificate (if Applicable)",
        "10th Mark Sheet",
        "Transfer & conduct certificate from the institution last studied",
        "Certificate for the community (if applicable)",
        "Other than Tamilnadu state board candidates would need a migration certificate.",
        "Ten Passport sizes & Two stamp size photographs of the applicant",
        "Aadhaar Card Copy",
      ],
    },
    pg: {
      title: "PG Courses",
      items: [
        "UG Marksheet (Consolidated)",
        "UG Provisional",
        "UG Degree Certificate",
        "+2 or qualifying examination or equivalent mark sheet",
        "10th Mark Statement",
        "Transfer & conduct certificate from the institution last studied",
        "Certificate for the community (if applicable)",
        "Other than Tamilnadu state board candidates would need a migration certificate.",
        "Ten Passport sizes & Two stamp size photographs of the applicant",
        "Aadhaar Card Copy",
      ],
    },
  },
  rules: [
    {
      title: "Original certificates",
      text: "All original certificates listed above must be presented at the time of admission confirmation, which will be done in accordance with the criteria set forth by the Tamil Nadu government.",
    },
    {
      title: "Rules of the management",
      text: "Admission to this college is based on the premise that individuals who are accepted will completely accept and follow by the management's current rules and regulations, as well as those that may be enforced or updated as needed from time to time.",
    },
  ],
  faqs: [
    ["Who can apply to ASET?", "Admission is open to qualified students at all grade levels from UG to PG, and we accept students for boarding."],
    [
      "Where do I collect the prospectus and application?",
      "Prospectus and application for various programs can collect from Aset College Of Science & Technology - Chennai | Coimbatore Campus. You can also apply online.",
    ],
    [
      "Which documents do I submit with the application?",
      "Photocopies of the documents listed for your UG or PG course. All original certificates must be presented at the time of admission confirmation.",
    ],
  ] as [string, string][],
};

/** One bank account as labelled rows, in the order the client gave them; `copy` adds a Copy button. */
export type Account = { bank: string; fields: { label: string; value: string; copy?: boolean }[] };

/**
 * Bank details and UPI QR codes as the client sent them in "Website corrections.pdf" (28 Oct 2026, p9), copied
 * exactly. The QR images are that PDF's own images, unchanged (lossless); each decodes to the UPI ID printed on it
 * (fixes/oct28/a3/fee-verification.md). They replace the 2022 fee-payment PDF's Union Bank and HDFC accounts.
 */
export const fee = {
  meta: {
    title: "Mode of Fee Payment | ASET College",
    description:
      "How to pay ASET College fees at the Chennai and Coimbatore campuses: cash at the accounts section, NEFT / RTGS / IMPS bank transfer or UPI, and the last dates for fee payment.",
  },
  hero: {
    eyebrow: ["Admission", "Mode of Fee Payment"],
    title: ["Mode of", "Fee Payment"],
    lede: "Dear Students and Parents, fee payments can be done through the following options.",
    primary: { label: "Chennai Campus", href: "#fee-chennai" },
    secondary: { label: "Coimbatore Campus", href: "#fee-coimbatore" },
  },
  campuses: [
    {
      key: "chennai",
      title: "Chennai Campus Fee Payment Procedure",
      intro: "Academic Fees can be deposited through the two available modes:",
      offline: "Cash Deposit at the college Campus in A/C Section.",
      accounts: [
        {
          bank: "ICICI Bank",
          fields: [
            { label: "Account name", value: "ASET INSTITUTE OF SCIENCE AND TECHNOLOGY" },
            { label: "Account no", value: "154601003739", copy: true },
            { label: "Account type", value: "Savings" },
            { label: "IFSC", value: "ICIC0001546", copy: true },
            { label: "Branch", value: "Poonamallee" },
            { label: "Bank name", value: "ICICI Bank" },
          ],
        },
      ] as Account[],
      upiId: "AIOSAT@icici",
      qr: {
        src: "/assets/img/sp-qr-icici-chennai.webp",
        w: 270,
        h: 480,
        alt: "ICICI Bank UPI QR code: Scan and pay with any UPI app. ASET Institute of Science and Technology, UPI ID AIOSAT@icici.",
      },
      apps: ["BHIM", "UPI", "ICICI Bank iMobile Pay", "Paytm", "Google Pay", "PhonePe"],
    },
    {
      key: "coimbatore",
      title: "Coimbatore Campus Fee Payment Procedure",
      offline: "Cash Deposit at the college Campus in A/C Section.",
      accounts: [
        {
          bank: "RBL Bank",
          fields: [
            { label: "A/c No", value: "300120011001", copy: true },
            { label: "A/c Name", value: "ASET INSTITUTE OF SCIENCE AND TECHNOLOGY - COIMBATORE" },
            { label: "IFSC Code", value: "RATN0000387", copy: true },
            { label: "Bank", value: "RBL Bank" },
            {
              label: "Branch Address",
              value:
                "Saveetha Deemed University, Saveetha Institute of Medical and Technical Sciences, Saveetha Nagar, Thandalam Post, Mevalurkuppam, Tamil Nadu, Chennai - 602105.",
            },
          ],
        },
      ] as Account[],
      upiId: "ASETINSTITUTECOIMBATORE@rbl",
      qr: {
        src: "/assets/img/sp-qr-rbl-coimbatore.webp",
        w: 331,
        h: 640,
        alt: "RBL Bank UPI QR code: Scan & Pay, ASET Insti of Sci Tech Co, UPI ID ASETINSTITUTECOIMBATORE@rbl.",
      },
      apps: ["BHIM", "UPI", "Google Pay", "PhonePe", "Paytm", "CRED", "MobiKwik", "slice"],
    },
  ],
  upi: "Scan & Pay Using Any UPI App",
  lastDates: {
    title: "Last dates for Fee Payment",
    items: [
      {
        title: "First Semester",
        text: "At the time of admission, you will be informed of the college tuition fee. The First Semester fees must be paid by the deadline specified in the Admission Letter.",
      },
      {
        title: "Subsequent semesters",
        text: "For subsequent semesters, the last date for the Fee payment for Even Semester will be December 1. For the Odd Semester shall be July 15 of every year for all the Programmes of the ASET College. If the last date falls on a weekend or holiday, the next working day shall be used.",
      },
      {
        title: "Every semester",
        text: "The per-semester college fee, which must be paid at the start of each semester (as per the payment schedule given by the Institution). The management maintains the right to change the fee structure with prior notification.",
      },
    ],
  },
};

export const apply = {
  meta: {
    title: "Application Form | ASET College",
    description:
      "Apply online to ASET College of Science & Technology, Chennai & Coimbatore: your details, SSLC, HSC, UG and PG marks, passport-size photo and your choice from 17 programmes.",
  },
  hero: {
    eyebrow: ["Admission", "Application Form"],
    title: ["ASET College", "Application Form"],
    lede: "Apply to Aset College Of Science & Technology for 2026 - 27. Keep your mark sheets and a passport-size photo handy.",
    primary: { label: "Start the form", href: "#apply-form" },
    secondary: { label: "Documents needed", href: "/admission/requirements#documents" },
  },
  aside: [
    { title: "Before you start", text: "Keep your SSLC, HSC and (for PG) UG mark details, your Aadhaar number and a passport-size photo (JPG, PNG or WebP) ready." },
    {
      title: "After you apply",
      text: "Submit the filled application in the admission office together with the admission booking fee, and the photocopies of your documents.",
    },
  ],
};
