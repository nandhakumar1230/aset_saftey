import type { Story } from "@/components/HomeStories";

/**
 * Data shape for one department course page (aviation, logistics, fire & safety, management). Every page
 * is rendered by <CoursePage course={...} /> from this; only the data differs. All facts, figures, course
 * details, FAQ answers and quotes must come from ASET's own site (asetsafety.ac.in) or the client's
 * wireframe; images go in public/assets/img with the course's prefix and are referenced via img("slot").
 */

/** Icons available to badges and cards (drawn in components/CourseIcons.tsx). */
export type IconName =
  | "plane"
  | "anchor"
  | "ship"
  | "truck"
  | "box"
  | "globe"
  | "fire"
  | "shield"
  | "helmet"
  | "cross"
  | "chart"
  | "briefcase"
  | "book"
  | "alumni"
  | "network"
  | "award"
  | "certificate"
  | "users"
  | "rupee"
  | "cloche"
  | "chef"
  | "cake"
  | "glass"
  | "bell"
  | "bed"
  | "laptop"
  | "mic"
  | "sparkle";

export type Programme = {
  id: string;
  /** Short name shown in the table row. */
  name: string;
  /** Full name used in the enquiry form and for Google. */
  full: string;
  duration: string;
  /** One or two short lines; "12th" renders with a superscript. */
  eligibility: string[];
  /** The programme's page on asetsafety.ac.in (the table's arrow column is left out when no row has one). */
  href?: string;
  /** Four-column tables (Commerce): the degree and professional path, and a one-line description. */
  path?: string;
  what?: string;
  /** Marked "★ Flagship" in the table. */
  flagship?: boolean;
};

export type Course = {
  /** URL path of the page ("/aviation", "/logistics", "/fire-safety", "/management"). */
  path: string;
  /** Short department name for the header's department menu, e.g. "Logistics & Shipping". */
  department: string;
  meta: { title: string; description: string };
  hero: {
    /** Flight-board strip entries, e.g. ["Chennai & Coimbatore", "Department of …", "Admissions open 2027-2028"]. */
    board: string[];
    /** Two title lines; the second is red, e.g. ["LOGISTICS COLLEGE", "IN CHENNAI"]. */
    titleLines: [string, string];
    /** Badge icon beside the first title line. */
    icon: IconName;
    /** Programme names under the title, separated by red dots. */
    programmes: string[];
    /** One or two short paragraphs. */
    ledes: string[];
    /** Optional "Popular searches" tags (search phrases from the wireframe). */
    searches?: string[];
    /** Brochure PDF URL; until supplied the button opens the enquiry form. */
    brochure?: string;
    /** Under "Admissions Counsellor", e.g. "ASET College · Logistics & Shipping". */
    counsellorSubtitle: string;
    /** Optional photo shown softly behind the hero (pages without a 3D scene). */
    backdrop?: string;
    /** Optional campus choices for the counselling form (defaults to site.campuses). */
    campuses?: readonly string[];
  };
  /** Moving logo strip under the hero. */
  logos: { label: string; items: { name: string; src: string }[] };
  /** Four key figures that count up. */
  stats: { value: string; prefix?: string; suffix?: string; label: string }[];
  /** "Why choose ASET" / highlights: title, intro and four cards around an artwork. */
  why: {
    eyebrow: string;
    title: [string, string];
    intro: string;
    cards: { icon: IconName; title: string; text: string }[];
    /** Transparent cut-out (plane, ship, …) flying out of a sky disc; omit for a disc-only layout. */
    /** Artwork over the disc, and the sky photo the disc shows (default: the aviation sky). */
    art?: { src: string; width: number; height: number; sky?: string };
  };
  programmes: { title: string; department: string; items: Programme[] };
  beyond: { eyebrow: string; title: string; text: string; items: { title: string; text: string; img: string }[] };
  careers: { title: string; text?: string; roles: string[]; companiesText?: string; companies?: string[] };
  /** Alumni stories; the section is left out when empty. */
  stories: Story[];
  /** Video testimonials: a self-hosted clip (`src`, lib/testimonials.ts) or a YouTube ID; left out when empty. */
  videos?: { title: string; src?: string; youtubeId?: string; poster?: string }[];
  partners: { title: string; items: { name: string; src: string }[] };
  admission: {
    lede?: string;
    /** ASET's admission steps; without any, the section is just the call to action and the campuses. */
    steps: { title: string; text: string }[];
    /** The highlighted word in "START YOUR ___ JOURNEY WITH ASET". */
    ctaWord: string;
    /** The line under the call to action (default: the admissions number and "request a call back"). */
    ctaText?: string;
    /** Extra lines under it, e.g. helpline numbers and hours. */
    ctaLines?: string[];
    /** Optional campus filter for the campus address cards (defaults to all campuses). */
    campuses?: readonly string[];
  };
  faqs: [string, string][];
};

/** A card with an icon, a title and a line of text (Commerce pillars, Hotel Management labs). */
export type IconCard = { icon: IconName; title: string; text: string };

/**
 * The extra section types the School of Commerce and Hotel Management pages are built from, in page order
 * (see SchoolPage). "programmes" and "careers" place the shared programmes table and careers grid.
 */
export type SchoolSection =
  | ({ kind: "intro"; title: string; heading?: string; text: string; cards?: IconCard[] } & SectionHead)
  | { kind: "programmes" }
  | { kind: "careers" }
  | { kind: "flagship"; eyebrow: string; name: string; path: string; text: string; whoTitle: string; who: string[] }
  | ({ kind: "numbered"; title: string; items: { title: string; text?: string }[]; columns?: 1 | 2; note?: string } & SectionHead)
  | ({ kind: "cards"; title: string; items: IconCard[] } & SectionHead)
  | ({ kind: "checklist"; title: string; items: string[] } & SectionHead)
  | ({
      kind: "ladder";
      /** Section heading; defaults to the page's careers title. */
      title?: string;
      start: { title: string; roles: string[] };
      grow: { title: string; roles: string[]; note: string };
      banner: { title: string; text: string };
    } & SectionHead);

/** Optional label above a School section's title, and a line of copy under it (as on the course pages). */
export type SectionHead = { eyebrow?: string; lead?: string };

/** A department page laid out from sections (School of Commerce, Hotel Management). */
export type School = Pick<Course, "path" | "department" | "meta" | "hero" | "stats" | "programmes" | "careers" | "admission" | "faqs"> & {
  logos?: Course["logos"];
  sections: SchoolSection[];
};
