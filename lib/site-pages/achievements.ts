/**
 * Student / Achievements (`/student/achievements`):
 * ASET College students honoured with awards from the Hon'ble Governor of Tamil Nadu.
 */

export type AchievementPhoto = {
  id: string;
  title: string;
  meta: string;
  caption: string;
  img: string;
  w: number;
  h: number;
  alt: string;
};

export const meta = {
  title: "Student Achievements | ASET College",
  description:
    "Celebrating ASET College students receiving university honours and awards from the Hon'ble Governor of Tamil Nadu at the 36th Convocation.",
};

export const hero = {
  eyebrow: ["Student", "Achievements"],
  title: ["ASET Student", "Achievements"],
  lede: "ASET College students proudly received university rank awards from the Hon'ble Governor of Tamil Nadu at the 36th Convocation. This milestone celebrates our students' dedication and academic distinction.",
  primary: { label: "View Convocation Honours", href: "#governor-awards" },
  secondary: { label: "University Rank Holders", href: "/student/university-rank-holders" },
};

export const governorAward = {
  eyebrow: "Convocation Honour · Proud of ASET",
  title: "Awards Presented by the Hon'ble Governor",
  lines: [
    "ASET College achievers proudly received their convocation awards and certificates directly from the Hon'ble Governor of Tamil Nadu at the 36th Convocation ceremony.",
    "These honours reflect the consistent academic excellence, faculty guidance and rank-winning performance of ASET students at Alagappa University.",
  ],
  photos: [
    {
      id: "governor-award-1",
      title: "Convocation Award Presentation",
      meta: "36th Convocation · Alagappa University",
      caption: "ASET student receiving the convocation honour from the Hon'ble Governor of Tamil Nadu.",
      img: "student-achievement-governor-1",
      w: 1024,
      h: 682,
      alt: "ASET College student receiving her convocation award from the Hon'ble Governor of Tamil Nadu on stage at the 36th Convocation of Alagappa University, Karaikudi.",
    },
    {
      id: "governor-award-2",
      title: "Governor's Award Felicitation",
      meta: "36th Convocation · Alagappa University",
      caption: "ASET student being felicitated on stage by the Hon'ble Governor of Tamil Nadu.",
      img: "student-achievement-governor-2",
      w: 1024,
      h: 682,
      alt: "ASET College student receiving his convocation award from the Hon'ble Governor of Tamil Nadu on stage at the 36th Convocation of Alagappa University, Karaikudi.",
    },
  ] satisfies AchievementPhoto[],
};
