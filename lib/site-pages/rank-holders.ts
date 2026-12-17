/**
 * Student / University Rank Holders (`/student/university-rank-holders`):
 * Alagappa University Gold Medalists and Rank Holders across 2023-2026 passed-out batches.
 */

export type RankPoster = {
  id: string;
  name: string;
  programme: string;
  batch: string;
  year: number;
  honour: string;
  img: string;
  w: number;
  h: number;
  alt: string;
};

export type RankHolderRow = {
  sno: number;
  name: string;
  status: string;
  course: string;
};

export type RankBatch = {
  year: number;
  heading: string;
  students: RankHolderRow[];
};

export const meta = {
  title: "ASET University Rank Holders & Gold Medalists | ASET College",
  description:
    "Celebrating ASET College's proud University Rank Holders and Gold Medalists (Alagappa University) across the 2023, 2024, 2025 and 2026 graduating batches.",
};

export const hero = {
  eyebrow: ["Student", "ASET Roll of Honour"],
  title: ["ASET University", "Rank Holders"],
  lede: "Celebrating our proud ASET College achievers honoured as University Rank Holders and Gold Medalists (Alagappa University) across 2023 – 2026.",
  primary: { label: "2026 Gold Medalists", href: "#gold-medalists" },
  secondary: { label: "Full Roll of Honour", href: "#roll-of-honour" },
};

export const highlights: { value: string; label: string; detail: string }[] = [
  { value: "15", label: "ASET Rank Holders", detail: "Gold Medalists across 4 batches" },
  { value: "4", label: "Graduating Batches", detail: "2023, 2024, 2025 & 2026 passed out" },
  { value: "100%", label: "ASET Pride", detail: "Alagappa University honours" },
];

export const posters: RankPoster[] = [
  {
    id: "gopinath-2026",
    name: "Gopinath S",
    programme: "B.Sc. in Fire & Industrial Safety Management",
    batch: "2023 - 26",
    year: 2026,
    honour: "ASET Gold Medalist",
    img: "rank-2026-gopinath",
    w: 1024,
    h: 1024,
    alt: "Congratulatory poster for Gopinath S, B.Sc. in Fire & Industrial Safety Management (2023 - 26), ASET College Gold Medalist (Alagappa University).",
  },
  {
    id: "naveen-2026",
    name: "Naveen A",
    programme: "M.Sc. Industrial Safety & Hygiene",
    batch: "2024 - 26",
    year: 2026,
    honour: "ASET Gold Medalist",
    img: "rank-2026-naveen",
    w: 1024,
    h: 1024,
    alt: "Congratulatory poster for Naveen A, M.Sc. Industrial Safety & Hygiene (2024 - 26), ASET College Gold Medalist (Alagappa University).",
  },
  {
    id: "vignesh-2026",
    name: "Vignesh S",
    programme: "MBA in Environment and Industrial Safety Management",
    batch: "2024 - 26",
    year: 2026,
    honour: "ASET Gold Medalist",
    img: "rank-2026-vignesh",
    w: 1024,
    h: 1024,
    alt: "Congratulatory poster for Vignesh S, MBA in Environment and Industrial Safety Management (2024 - 26), ASET College Gold Medalist (Alagappa University).",
  },
  {
    id: "rufina-2026",
    name: "G. Rufina",
    programme: "MBA Business Analytics",
    batch: "2024 - 26",
    year: 2026,
    honour: "ASET Gold Medalist",
    img: "rank-2026-rufina",
    w: 1024,
    h: 1024,
    alt: "Congratulatory poster for G. Rufina, MBA Business Analytics (2024 - 26), ASET College Gold Medalist (Alagappa University).",
  },
];

export const batches: RankBatch[] = [
  {
    year: 2026,
    heading: "2026 Passed Out - Gold Medal Student List",
    students: [
      { sno: 1, name: "GOPINATH S", status: "University Rank holder", course: "B.SC. F&ISM" },
      { sno: 2, name: "NAVEEN A", status: "University Rank holder", course: "M.SC. IS&H" },
      { sno: 3, name: "VIGNESH S", status: "University Rank holder", course: "MBA E&IS" },
      { sno: 4, name: "G RUFINA", status: "University Rank holder", course: "MBA I&I" },
      { sno: 5, name: "SANTHOSH KUMAR K", status: "University Rank holder", course: "MBA I&I" },
    ],
  },
  {
    year: 2025,
    heading: "2025 Passed Out - Gold Medal Student List",
    students: [
      { sno: 1, name: "RAMANI V", status: "University Rank holder", course: "BBA L&S" },
      { sno: 2, name: "SUJITHA M", status: "University Rank holder", course: "MBA AAM" },
      { sno: 3, name: "PRADEEP M", status: "University Rank holder", course: "B.SC. F&ISM" },
    ],
  },
  {
    year: 2024,
    heading: "2024 Passed Out - Gold Medal Student List",
    students: [
      { sno: 1, name: "LUTHRA J", status: "University Rank holder", course: "BBA L&S" },
      { sno: 2, name: "REVATHI S", status: "University Rank holder", course: "MBA L&S" },
      { sno: 3, name: "KARAN K", status: "University Rank holder", course: "B.SC. F&ISM" },
      { sno: 4, name: "DEEPAMOZHI K", status: "University Rank holder", course: "M.SC. IS&H" },
    ],
  },
  {
    year: 2023,
    heading: "2023 Passed Out - Gold Medal Student List",
    students: [
      { sno: 1, name: "SWETHA R", status: "University Rank holder", course: "BBA L&S" },
      { sno: 2, name: "SHARON VARSHA S", status: "University Rank holder", course: "MBA L&S" },
      { sno: 3, name: "RAVICHANDRAN M", status: "University Rank holder", course: "B.SC. F&ISM" },
    ],
  },
];
