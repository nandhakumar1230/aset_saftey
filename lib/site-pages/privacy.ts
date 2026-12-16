import { site } from "@/lib/site";

/** Privacy Policy (`/privacy-policy`). Source: asetsafety.ac.in /privacy-policy/ ("ASET Privacy Statement"). */

export const meta = {
  title: "Privacy Policy | ASET College",
  description: "The ASET Privacy Statement: anonymous and personal information, links, data security, cookies, changes to this policy and how to contact us.",
};

export const hero = {
  eyebrow: ["Privacy Policy"],
  title: ["Privacy", "Policy"],
  lede: "We respect and value the privacy of all visitors to our website. Your privacy will be protected at all times as the ASET Group of Institutions is committed to safeguard the same.",
  primary: { label: "Read the policy", href: "#policy" },
  secondary: { label: "Questions? Email us", href: `mailto:${site.email}` },
};

export const sections = [
  {
    id: "anonymous",
    title: "Anonymous Information",
    paras: [
      "Anonymous information and particulars concerning the browsing practices habits of our visitors is collected to inform future design decisions that truly enhance the user experience. This anonymous user information is gathered through various means i.e. third-party vendors, including Google, that specialize in website analytics.",
    ],
  },
  {
    id: "personal",
    title: "Personal Information",
    paras: [
      "All relevant information you voluntarily provide to us through the ASET website, such as an email address, name, or phone number, will never be given, distributed, outsourced or traded to other institutions, universities, non-profit organizations, or businesses for any reasons.",
    ],
  },
  {
    id: "links",
    title: "Links",
    paras: [
      "ASET may contain few links to external websites not owned by, or officially affiliated with, ASET Institutions in any way. ASET is not responsible for the privacy practices or the content of such websites.",
    ],
  },
  {
    id: "security",
    title: "Data Security",
    paras: [
      "The Company will take adequate and appropriate measures to safeguard the information you share with us from unauthorized access or disclosure. The Institutions always insist on implementing security measures that duly protect the loss, misuse, and alteration of the information which under our control. All transmissions to and from official Institutions' websites are secure: the website may not encrypt or decrypt data sent to or from the website apart from this, email you send to an institution's address may be subject to interception. If your communication includes personal data you do not wish to provide electronically, contact the Institutions by postal mail or telephones.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies",
    paras: [
      "We always monitor and track our website traffic through the Google Analytics platform. We, and third-party vendors including Google, use cookies stored on your computer to report how interactions with advertising and advertising services are connected and related to our website traffic. You can opt-out of Google Analytics for Display Advertising and customize Google Display Network ads by modifying your advt settings.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    paras: [
      "Whenever we make changes to this policy, the changes will be highlighted on the top of this page for one month before going into effect. The highlights will then remain on top of the page for three months to keep you informed of the change occurred.",
    ],
  },
  {
    id: "questions",
    title: "Questions and concerns",
    paras: ["If you have any queries relevant questions about this privacy policy, or the content or practices of our website, you may contact the ASET."],
    email: site.email,
  },
];
