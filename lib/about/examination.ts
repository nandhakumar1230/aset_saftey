import type { Card } from "./shared";

/** About / Examination (`/about/examination`): the wireframe's "About -> Examination" page, verbatim. */

export const meta = {
  title: "Examination Cell | ASET College, Chennai & Coimbatore",
  description:
    "ASET College's Examination Cell: internal assessments, progress reports, university marks and attendance, results, mark sheets and degree certificates, handled fairly and transparently.",
};

export const hero = {
  eyebrow: ["About", "Examination Cell & Academic Support System"],
  title: ["Examination Cell: Fair, Transparent and", "Student-Focused"],
  lede: "A strong and transparent examination system is at the heart of every well-functioning institution. At ASET College, our Examination Cell handles every examination-related process efficiently, fairly and with complete clarity.",
  primary: { label: "Contact Exam Cell", href: "#counselling" },
};

export const intro = {
  title: "Examination Cell & Academic Support System",
  paras: [
    "Operating under the guidance of the Principal, the Examination Cell is supported by experienced faculty members who are committed to giving students accurate information and timely assistance. The cell is the central point of coordination between students, faculty and Alagappa University, keeping every process smooth and structured.",
    "Whether you study at our Chennai or Coimbatore campus, or choose ASET as a leading fire and safety institute in Chennai and Coimbatore, an aviation institute in Chennai, a logistics college in Chennai or for our MBA and commerce programmes, the Examination Cell ensures that you can focus on learning without worrying about procedural complexities.",
  ],
};

/** asetsafety.ac.in's "Examination Cell & Staff" poster, added beside the intro. */
export const photo = {
  src: "sp-exam-transparent",
  w: 1376,
  h: 768,
  alt: "Transparent Exam System: a student writing an examination, with the ASET Group of Institutions emblem.",
};

export const does = {
  title: "What the Examination Cell Does",
  text: "The cell’s primary goal is to simplify the examination process while maintaining academic integrity. It gives clear guidance on university theory and practical examinations, so students are always well informed and prepared.",
};

/**
 * "A semester with the Exam Cell": the wireframe's three "What it does" cards and two of its core-function
 * cards, in the order a semester runs. All of the cards' text is kept.
 */
export const semester: (Card & { step: string })[] = [
  {
    step: "Assess",
    title: "3 Internal Assessments",
    text: "Three internal assessments are conducted every semester, helping students track their progress. They are designed not only for grading but to show strengths and areas to improve.",
  },
  {
    step: "Report",
    title: "Progress Reports for Parents",
    text: "After the assessments, detailed progress reports are prepared and shared with parents, keeping families informed and the process transparent.",
  },
  {
    step: "Submit",
    title: "Marks & Attendance to the University",
    text: "The cell submits internal marks and attendance records to Alagappa University, so every academic requirement and deadline is met without delay.",
  },
  {
    step: "Examine",
    title: "Smooth Conduct of Examinations",
    text: "Oversees internal assessments and end-semester theory and practical examinations, ensuring discipline and fairness throughout.",
  },
  {
    step: "Certify",
    title: "Mark Sheets & Degree Certificates",
    text: "After results are declared, facilitates the distribution of mark sheets and degree certificates received from the university.",
  },
];

export const core = {
  title: "Core Functions of the Examination Division",
  intro: "Beyond routine exam coordination, the Examination Division manages several important academic responsibilities.",
  cards: [
    {
      title: "University Communication",
      text: "Handles official communication with Alagappa University, including replies to letters on examinations, results and other academic matters.",
    },
    {
      title: "Student Queries & Grievances",
      text: "Addresses queries and grievances about results, including corrections or discrepancies, with timely and fair resolutions.",
    },
    {
      title: "Smooth Conduct of Examinations",
      text: "Oversees internal assessments and end-semester theory and practical examinations, ensuring discipline and fairness throughout.",
    },
    {
      title: "Placement & Career Support",
      text: "Verifies student marks as required by companies and training partners, supporting students in their professional journey.",
    },
    {
      title: "Mark Sheets & Degree Certificates",
      text: "After results are declared, facilitates the distribution of mark sheets and degree certificates received from the university.",
    },
    { title: "Continued Assistance", text: "Remains available to help students with any further concerns about examinations or academic records." },
  ] as Card[],
};

export const commitment = {
  title: "A System Built on Trust and Transparency",
  eyebrow: "Our commitment",
  heading: "The Examination Cell is more than an administrative unit. It is a support system that lets students focus on learning.",
  text: "With a structured approach and student-centric practices, the cell reflects ASET’s commitment to quality education and academic excellence.",
};

// ⚑ The wireframe flags all three phone numbers. asetsafety.ac.in's "Staff Details" table lists the same three
// people and one phone number (9159499973), so the page shows them as a table with that number.
export const staff = [
  { role: "Chief Examination Superintendent", name: "Prof. Dr. N.V. Suresh", phone: "+91 91594 99973" },
  { role: "Assistant Staff", name: "Er. Raj Kumar", phone: "+91 91594 99973" },
  { role: "Examination Cell Section Officer", name: "Mr. Dinesh Kumar", phone: "+91 91594 99973" },
];

export const cta = {
  title: "Need Help With an Exam Query?",
  heading: "Questions about results, marks or certificates?",
  text: "Our Examination Cell is here to help students with timely, accurate guidance.",
};

/**
 * asetsafety.ac.in's "Examination Cell & Staff" page in full, word for word, for the page's "Read more" section:
 * the wireframe text above words the same facts its own way, and nothing of the source is to be missed.
 */
export const source = {
  title: "Read more about the Examination Cell",
  sections: [
    {
      title: "Examination Cell & Academic Support System",
      paras: [
        "At the heart of every well-functioning academic institution lies a strong and transparent examination system. Our Examination Cell plays a crucial role in maintaining this standard by ensuring that all examination-related processes are handled efficiently, fairly, and with complete clarity.",
        "Operating under the guidance of the Principal, the Examination Cell is supported by experienced faculty members who are committed to delivering accurate information and timely assistance to students. The cell serves as a central point of coordination, connecting students, faculty, and the university in a smooth and structured manner.",
      ],
    },
    {
      title: "What the Examination Cell Does",
      paras: [
        "The primary goal of the Examination Cell is to simplify the examination process while maintaining academic integrity. It provides clear guidance on university theory and practical examinations, ensuring that students are always well-informed and prepared.",
        "Each semester, three internal assessments are conducted to help students continuously evaluate their academic progress. These tests are designed not just for grading, but to give students a clear understanding of their strengths and areas for improvement.",
        "Following these assessments, detailed progress reports are prepared and shared with parents. This helps maintain transparency and keeps families informed about student performance.",
        "The cell also takes responsibility for submitting internal marks and attendance records to the university, ensuring all academic requirements and deadlines are met without delay.",
      ],
    },
    {
      title: "Core Functions of the Examination Division",
      paras: [
        "Beyond routine exam coordination, the Examination Division manages several important academic responsibilities. It handles official communication with the university, including responses to letters related to examinations, results, and other academic matters.",
        "Student support is a key focus area. The cell actively addresses queries and grievances related to results, including corrections or discrepancies, ensuring timely and fair resolutions.",
        "It also oversees the smooth conduct of both internal assessments and end-semester theory and practical examinations, ensuring discipline and fairness throughout the process.",
        "For placement and career-related activities, the division verifies student marks as required by companies and training partners, supporting students in their professional journey.",
        "After the declaration of results, the Examination Cell facilitates the distribution of mark sheets and degree certificates received from the university. It also remains available to assist students with any further concerns related to examinations or academic records.",
      ],
    },
    {
      title: "A System Built on Trust and Transparency",
      paras: [
        "The Examination Cell is more than just an administrative unit—it is a support system that ensures students can focus on learning without worrying about procedural complexities. With a structured approach and student-centric practices, the cell reflects the institution’s commitment to quality education and academic excellence.",
      ],
    },
  ],
};
