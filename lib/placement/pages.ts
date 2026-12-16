import { SITE_URL } from "@/lib/site";

/**
 * The placement section's pages, in menu order: the related-pages rail on each of them links the others.
 * (asetsafety.ac.in's "Placement" menu; /placement/registration is the student registration form.)
 */
export type PlacementPage = { href: string; label: string; blurb: string; icon: string };

export const PLACEMENT_PAGES: PlacementPage[] = [
  { href: "/about/placement", label: "Our Placement Cell", blurb: "The Department of Placement & Training, its objectives and the placement process.", icon: "briefcase" },
  { href: "/placement/training", label: "Placement Training", blurb: "Training methodology, modules and the major training areas.", icon: "target" },
  { href: "/placement/internships", label: "Internship Program", blurb: "Internships with DGCA, AAI, L&T, DHL, Maersk and more.", icon: "badge" },
  { href: "/placement/industrial-visits", label: "Industrial Visits (IV)", blurb: "Monthly visits to ISRO, airports, ports and industrial plants.", icon: "factory" },
  { href: "/placement/testimonials", label: "Testimonials", blurb: "What our placed alumni say about ASET.", icon: "quote" },
  { href: "/placement/registration", label: "Student Registration", blurb: "Register with the placement department for upcoming drives.", icon: "form" },
];

/** BreadcrumbList JSON-LD for a placement page. */
export function breadcrumbJsonLd(label: string, href: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Placement", item: `${SITE_URL}/about/placement` },
      { "@type": "ListItem", position: 3, name: label, item: `${SITE_URL}${href}` },
    ],
  };
}
