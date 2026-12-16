import { site } from "@/lib/site";

/** Contact (`/contact`). Source: asetsafety.ac.in /contact-us/, every office as listed. */

export const meta = {
  title: "Contact Us | ASET College, Chennai & Coimbatore",
  description:
    "Contact ASET College: admission enquiry numbers, the Chennai and Coimbatore campuses, the Chennai city office (Hindi) and our offices in Singapore, Saudi Arabia and Malaysia.",
};

export const hero = {
  eyebrow: ["Contact Us", "Admission Enquiry"],
  title: ["We’d Love to", "Hear From You"],
  lede: "Call, WhatsApp or write to our admissions office, visit our Chennai and Coimbatore campuses, or reach our offices in Singapore, Saudi Arabia and Malaysia.",
  primary: { label: "Call +91 91594 99973", href: "tel:+919159499973" },
  secondary: { label: "Send an enquiry", href: "#enquiry" },
};

export type Line = { label: string; value: string; href?: string };

export const enquiry = {
  title: "Admission Enquiry",
  blocks: [
    {
      title: "Administrative Office",
      lines: [
        { label: "Mobile", value: "+91 91594 99973 / 74", href: "tel:+919159499973" },
        { label: "Email ID", value: site.email, href: `mailto:${site.email}` },
      ] as Line[],
    },
    {
      title: "City Office - Chennai",
      lines: [
        { label: "Hindi", value: "Mr. Santhosh Kumar" },
        { label: "Mobile", value: "+91 86862 51568", href: "tel:+918686251568" },
      ] as Line[],
    },
  ],
};

const embed = {
  // The source page's own Google Maps embeds (its third, a wider view of the Chennai campus, is not repeated).
  chennai:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d971.74355696797!2d80.04364614072331!3d13.037312421680253!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTPCsDAyJzE1LjAiTiA4MMKwMDInMzguMSJF!5e0!3m2!1sen!2sin!4v1630856649134!5m2!1sen!2sin",
  coimbatore:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3914.9356741543565!2d77.0166823!3d11.1181688!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba8f92f8c633a7b%3A0x96d4cb8439573363!2sASET%20COLLEGE%20OF%20SCIENCE%20AND%20TECHNOLOGY!5e0!3m2!1sen!2sin!4v1711691834679!5m2!1sen!2sin",
};

const directions = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export const campuses = [
  {
    key: "chennai",
    title: "Aset Group of Institutions (Chennai)",
    address: ["No: 28, Irulapalayam, Kuthambakkam,", "Chennai – 600124"],
    lines: [
      { label: "Mobile", value: "+91 91594 99973 / 74", href: "tel:+919159499973" },
      { label: "Landline", value: "044 2681 0078", href: "tel:+914426810078" },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
    ] as Line[],
    embed: embed.chennai,
    directions: directions("ASET College of Science and Technology, Kuthambakkam, Chennai 600124"),
    whatsapp: "https://wa.me/919159499973",
  },
  {
    key: "coimbatore",
    title: "Aset Group of Institutions (Coimbatore)",
    address: ["Varathaiyangar palayam, Saravanampatti,", "Coimbatore – 641110"],
    lines: [
      { label: "Mobile", value: "+91 91594 99975 / 77", href: "tel:+919159499975" },
      { label: "Landline", value: "0422 714 0772", href: "tel:+914227140772" },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
    ] as Line[],
    embed: embed.coimbatore,
    directions: directions("ASET College of Science and Technology, Saravanampatti, Coimbatore 641110"),
    whatsapp: "https://wa.me/919159499975",
  },
];

export const overseas = [
  {
    key: "singapore",
    title: "Singapore Office Address",
    country: "Singapore",
    lines: [
      { label: "Contact Person", value: "R. Prasana Vengatesh" },
      { label: "Address", value: "Blk 186 #11-76 Pasir Ris, Street 11, Singapore." },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
    ] as Line[],
  },
  {
    key: "saudi",
    title: "Saudi Arabia Office Address",
    country: "Saudi Arabia",
    lines: [
      { label: "Contact Person", value: "Mr. Nizam" },
      { label: "Address", value: "Malaz St, Malaz, Riyadh, Saudi Arabia." },
      { label: "Contact No", value: "+966 53 085 6626", href: "tel:+966530856626" },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
    ] as Line[],
  },
  {
    key: "malaysia",
    title: "Malaysia Office Address",
    country: "Malaysia",
    lines: [
      { label: "Contact Person", value: "Mr. Muzamil" },
      { label: "Address", value: "No. 48 Jalan Teratai, Taman Johor Jaya, 81100 Johor Bahru, Johor, Malaysia." },
      { label: "Email", value: site.email, href: `mailto:${site.email}` },
    ] as Line[],
  },
];

export const quick = [
  { label: "Call", value: "+91 91594 99973 / 74", href: "tel:+919159499973", icon: "phone" },
  { label: "WhatsApp", value: "+91 91594 99973", href: site.whatsapp, icon: "whatsapp", external: true },
  { label: "Email", value: site.email, href: `mailto:${site.email}`, icon: "mail" },
] as const;
