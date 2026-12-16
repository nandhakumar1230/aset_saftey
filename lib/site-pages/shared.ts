/**
 * Data shared by the pages brought over from asetsafety.ac.in (Admission, Student, Contact, Privacy and the
 * forms). Their text is the source's, word for word, with only obvious typos and spacing fixed.
 */

import { SITE_URL } from "@/lib/site";

export { SITE_URL };

export const PHONES = {
  chennai: { label: "+91 91594 99973 / 74", href: "tel:+919159499973" },
  coimbatore: { label: "+91 91594 99975 / 77", href: "tel:+919159499975" },
};

/** A BreadcrumbList JSON-LD object: Home, then each [name, path] in order. */
export function breadcrumbJsonLd(trail: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}

/** The counselling band's shared buttons (call and WhatsApp). */
export const CALL = { label: "Call +91 91594 99973", href: "tel:+919159499973" };
