import { SITE_URL, site } from "@/lib/site";

/**
 * Data shared by the About pages. Text is the client's wireframe ("ASET - OTHER PAGES - CONTENT", fixes/oct19)
 * verbatim; `**bold**` marks the phrases the wireframe sets in bold. ⚑ items (facts the wireframe marks as
 * unconfirmed) are built as written and listed in the hand-off report.
 */
export type Card = { title: string; text: string };
export type Faq = [string, string];
export type Stat = { value: string; suffix?: string; label: string; note?: string };

export type Campus = {
  key: "chennai" | "coimbatore" | "flying";
  name: string;
  short: string;
  address: string;
  /** Mobile numbers as shown, plus the first one's tel: link. */
  mobile: string;
  tel: string;
  landline?: string;
  whatsapp: string;
  /** Google Maps search for Get Directions and the click-to-load embed. */
  maps: string;
  embed: string;
  /** Map pin position on the Tamil Nadu outline (lon, lat). */
  lonLat: [number, number];
};

const mapsSearch = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

export const CAMPUSES: Record<Campus["key"], Campus> = {
  chennai: {
    key: "chennai",
    name: "ASET College, Chennai",
    short: "Chennai",
    address: "ASET College, No. 28, Irulapalayam, Bangalore Highway, Kuthambakkam, Chennai – 600124, Tamil Nadu",
    mobile: "+91 91594 99973 / 74",
    tel: "+919159499973",
    landline: "044 26810078",
    whatsapp: "+91 91594 99973 / 74",
    maps: mapsSearch("ASET College of Science and Technology, Kuthambakkam, Chennai 600124"),
    embed: mapsEmbed("ASET College of Science and Technology, Kuthambakkam, Chennai 600124"),
    lonLat: [80.27, 13.08],
  },
  coimbatore: {
    key: "coimbatore",
    name: "ASET College, Coimbatore",
    short: "Coimbatore",
    address: "ASET College, Varathaiyangar Palayam, Saravanampatti, Coimbatore – 641110, Tamil Nadu",
    mobile: "+91 91594 99975 / 77",
    tel: "+919159499975",
    landline: "0422 714 0772",
    whatsapp: "+91 91594 99975 / 77",
    maps: "https://www.google.com/maps/place/ASET+INSTITUTE+OF+TECHNOLOGY/@11.1179217,76.9283525,12z/data=!4m7!3m6!1s0x3ba8f92f8c633a7b:0x96d4cb8439573363!8m2!3d11.1181688!4d77.0166823!15sCg9BU0VUIENPSU1CQVRPUkVaESIPYXNldCBjb2ltYmF0b3JlkgEHY29sbGVnZZoBI0NoWkRTVWhOTUc5blMwVkpRMEZuU1VSS2RWcGlUVXRuRUFF4AEA-gEECAAQRg!16s%2Fg%2F11t_wl3zlp?entry=tts&g_ep=EgoyMDI2MTEwMi4wIOC7DCoASAFQAw%3D%3D&skid=99299688-8985-4e47-8123-dd4d653618bd",
    embed: "https://www.google.com/maps?q=11.1181688%2C77.0166823&z=17&output=embed",
    lonLat: [76.96, 11.08],
  },
  flying: {
    key: "flying",
    name: "ASET Flying School, Thoothukudi",
    short: "Thoothukudi",
    // ⚑ The wireframe: "(full address to be added)".
    address: "ASET Flying School, Thoothukudi, Tamil Nadu",
    mobile: "+91 95970 80844 / 22",
    tel: "+919597080844",
    whatsapp: "+91 91594 99973 / 74",
    maps: mapsSearch("Thoothukudi, Tamil Nadu"),
    embed: mapsEmbed("Thoothukudi, Tamil Nadu"),
    lonLat: [78.13, 8.79],
  },
};

export const WHATSAPP = site.whatsapp;

/** A FAQPage JSON-LD object for a page's questions. */
export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

/** ASET as a CollegeOrUniversity with both campuses and the flying school (Overview and Campuses). */
export function collegeJsonLd() {
  const place = (c: Campus, locality: string, postalCode?: string) => ({
    "@type": "Place",
    name: c.name,
    telephone: c.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address.replace(/^ASET (College|Flying School), /, "").replace(/, Tamil Nadu$/, ""),
      addressLocality: locality,
      ...(postalCode ? { postalCode } : {}),
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
  });
  return {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: "ASET College of Science & Technology",
    alternateName: site.name,
    url: SITE_URL,
    email: site.email,
    telephone: site.phoneHref,
    sameAs: ["https://www.asetsafety.ac.in/", site.social.instagram, site.social.facebook, site.social.youtube],
    location: [
      place(CAMPUSES.chennai, "Chennai", "600124"),
      place(CAMPUSES.coimbatore, "Coimbatore", "641110"),
      place(CAMPUSES.flying, "Thoothukudi"),
    ],
  };
}
