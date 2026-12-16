/** Brand and contact data used across the site. */
export const site = {
  name: "ASET College",
  short: "ASET",
  tagline: "Aviation, Logistics, Safety & Business Analytics",
  description:
    "ASET College offers career-focused courses in Aviation, Logistics & Shipping, Fire & Industrial Safety, Business Analytics and Management.",
  admissionsYear: "2026-2027",
  phone: "+91 91594 99973",
  phoneHref: "+919159499973",
  phoneAlt: "+91 91594 99974",
  whatsapp: "https://wa.me/919159499973",
  email: "contact@asetsafety.ac.in",
  campuses: ["Chennai", "Coimbatore"],
  university: "Alagappa University",
  // Instagram, X and Facebook as linked from ASET's main website (asetsafety.ac.in).
  social: {
    instagram: "https://www.instagram.com/aset_college/",
    x: "https://twitter.com/asetsafety",
    facebook: "https://www.facebook.com/asetgroups",
    youtube: "https://www.youtube.com/channel/UCwVsrTjKZ-mGWCMGe32OW2A",
  },
  /** Collect.chat widget ID and launcher script. */
  collectChatId: "5ea420f782d74543a6557e46",
  collectChatScript: "https://collectcdn.com/launcher.js",
  /** Noupe AI chat agent shown bottom-right on every page. */
  noupeScript: "https://www.noupe.com/embed/01a2176742c8700080d0971be96e80d23387.js",
  chatbotScript: "https://www.noupe.com/embed/01a2176742c8700080d0971be96e80d23387.js",
  credit: "Made by QuantumX",
  year: "2026",
} as const;

/**
 * Where this site is served, for share links, the sitemap and structured data. Vercel sets the production
 * domain at build time; the fallback is the current production address. When the site moves to its own
 * domain (e.g. asetcollege.ac.in), only the Vercel project's domain needs to change.
 */
export const SITE_URL = `https://${process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "asetsafety.ac.in"}`;

export const defaultTitle = `${site.name} | ${site.tagline}`;
