import data from "./posts.json";

/*
 * The ASET blog: the 43 articles published on asetsafety.ac.in, migrated verbatim. posts.json is generated from
 * the crawl (fixes/oct25/crawl; the extractor keeps every heading, paragraph, list, table, link and image,
 * fixes obvious typos only, and maps links to our routes where we have one). Newest first.
 */

export const CATEGORIES = ["Aviation", "Logistics & Shipping", "Fire & Safety", "Management & Commerce", "Careers & Skills", "Campus Life"] as const;
export type Category = (typeof CATEGORIES)[number];

/** A block of article body. Inline HTML is limited to strong, em, a and br (sanitised by the extractor). */
export type Block =
  | { t: "h2" | "h3"; html: string; id: string }
  | { t: "p" | "quote"; html: string }
  | { t: "ul" | "ol"; items: string[]; start?: number }
  | { t: "table"; rows: string[][] }
  | { t: "img"; src: string; w: number | null; h: number | null; alt: string };

export type Post = {
  slug: string;
  title: string;
  /** How the title was found when the source page has none: from the blog index, or the opening line. */
  titleDerived: "" | "index" | "opening line";
  cardTitle: string;
  /** ISO date as shown on the source's blog index. */
  date: string;
  published: string | null;
  modified: string | null;
  category: Category;
  excerpt: string;
  words: number;
  minutes: number;
  /** Base name of the lead image (blog-…; 640 and 1600 px WebP). */
  hero: string | null;
  blocks: Block[];
  source: string;
};

export const posts = data as unknown as Post[];

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

/**
 * Card data only, for the client-side index (search and filters). `hero` is a migrated article's image base name
 * (640 and 1600 px versions); `cover` is the image address of an article written in the admin.
 */
export type PostCard = { slug: string; title: string; date: string; category: string; excerpt: string; minutes: number; hero: string | null; cover?: string | null; coverAlt?: string };
export const cards: PostCard[] = posts.map(({ slug, title, date, category, excerpt, minutes, hero }) => ({ slug, title, date, category, excerpt, minutes, hero }));

export const categorySlug = (c: string) => c.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-");

export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** Three related posts: same category first (nearest in date), then the most recent others. */
export function related<T extends PostCard>(post: PostCard, all: T[], n = 3) {
  const others = all.filter((p) => p.slug !== post.slug);
  const t = Date.parse(post.date);
  const near = (a: T, b: T) => Math.abs(Date.parse(a.date) - t) - Math.abs(Date.parse(b.date) - t);
  const same = others.filter((p) => p.category === post.category).sort(near);
  const rest = others.filter((p) => p.category !== post.category);
  return [...same, ...rest].slice(0, n);
}

/**
 * The article's opening: its lead image (shown in the hero) and, when the body starts with a heading before
 * any paragraph that restates the title as a question or longer line, that heading as the standfirst.
 */
export function splitLead(post: { blocks: Block[] }) {
  let i = 0;
  let image: Extract<Block, { t: "img" }> | null = null;
  let dek: string | null = null;
  while (i < post.blocks.length && i < 3) {
    const b = post.blocks[i];
    if (b.t === "img" && !image) image = b;
    else if (b.t === "h2" && !dek) dek = b.html;
    else break;
    i++;
  }
  let body: Block[] = post.blocks.slice(i);
  // Some articles open with h3 sections before (or without) any h2: promote those so the outline has no gaps.
  const firstH2 = body.findIndex((b) => b.t === "h2");
  const end = firstH2 < 0 ? body.length : firstH2;
  body = body.map((b, k) => (b.t === "h3" && k < end ? { ...b, t: "h2" as const } : b));
  return { image, dek, body };
}

type HeadingBlock = Extract<Block, { t: "h2" | "h3" }>;

export type FaqItem = { id: string; q: string; blocks: Block[] };

export type BodySegment =
  | { kind: "block"; block: Block }
  | { kind: "faq"; id: string; titleHtml: string; items: FaqItem[] };

/** Table of contents: the body's h2 and non-FAQ h3 headings. */
export const toc = (blocks: Block[]): HeadingBlock[] => {
  const out: HeadingBlock[] = [];
  for (const seg of segmentBody(blocks)) {
    if (seg.kind === "faq") {
      out.push({ t: "h2", id: seg.id, html: seg.titleHtml });
    } else if (seg.block.t === "h2" || seg.block.t === "h3") {
      out.push(seg.block);
    }
  }
  return out;
};

const isFaqTitle = (html: string) => /^frequently asked questions\b/i.test(stripTags(html).trim());

/** Groups an FAQ `h2` ("Frequently Asked Questions...") and its `h3` Q&A items into an accordion segment. */
export function segmentBody(blocks: Block[]): BodySegment[] {
  const segments: BodySegment[] = [];
  for (let i = 0; i < blocks.length; ) {
    const b = blocks[i];
    if (b.t !== "h2" || !isFaqTitle(b.html)) {
      segments.push({ kind: "block", block: b });
      i++;
      continue;
    }

    // Collect blocks up to the next top-level section heading.
    let end = i + 1;
    while (end < blocks.length && blocks[end].t !== "h2") end++;

    const section = blocks.slice(i + 1, end);
    const items: FaqItem[] = [];
    const lead: Block[] = [];
    let current: FaqItem | null = null;

    for (const child of section) {
      if (child.t === "h3") {
        current = {
          id: child.id,
          q: stripTags(child.html).trim().replace(/^\d+\.\s*/, ""),
          blocks: [],
        };
        items.push(current);
      } else if (current) {
        current.blocks.push(child);
      } else {
        lead.push(child);
      }
    }

    if (items.length === 0) {
      segments.push({ kind: "block", block: b });
      for (const child of section) segments.push({ kind: "block", block: child });
    } else {
      for (const child of lead) segments.push({ kind: "block", block: child });
      segments.push({ kind: "faq", id: b.id, titleHtml: b.html, items });
    }
    i = end;
  }
  return segments;
}

export const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
