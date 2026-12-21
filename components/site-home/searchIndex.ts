import * as campusLife from "@/lib/about/campus-life";
import * as campuses from "@/lib/about/campuses";
import * as examination from "@/lib/about/examination";
import * as overview from "@/lib/about/overview";
import * as placementCell from "@/lib/about/placement";
import { news } from "@/lib/blog/news";
import type { ArticleCard } from "@/lib/blog/source";
import { aviation } from "@/lib/courses/aviation";
import { commerce } from "@/lib/courses/commerce";
import { fireSafety } from "@/lib/courses/fire-safety";
import { hotelManagement } from "@/lib/courses/hotel-management";
import { logistics } from "@/lib/courses/logistics";
import { management } from "@/lib/courses/management";
import { internships, training, visits } from "@/lib/placement/content";
import { ALUMNI } from "@/lib/placement/testimonials";
import * as admission from "@/lib/site-pages/admission";
import * as contact from "@/lib/site-pages/contact";
import * as achievements from "@/lib/site-pages/achievements";
import * as privacy from "@/lib/site-pages/privacy";
import * as rankHolders from "@/lib/site-pages/rank-holders";
import * as student from "@/lib/site-pages/student";
import { FAQS } from "@/lib/site-home";

/**
 * The home page search index, built on the server at build time (the page is static) and handed to the
 * client search box. One entry per page, blog article and news post, plus one per FAQ question. Each entry
 * keeps a title, a short snippet and `words`: the page's distinct words (from every string in its data
 * module), so a query matches anything written on the page without shipping whole pages to the browser.
 */
export type SearchEntry = { title: string; url: string; kind: string; snippet: string; words: string };

const WORD = /[a-z0-9₹+]+/g;
// Asset paths, URLs and colour values in the data modules aren't page text.
const NOT_TEXT = /^(\/|https?:|#|rgb|tel:|mailto:)|\.(webp|png|jpe?g|svg|mp4|pdf)$/i;

/** Every string inside a data module (recursively), as one block of text. */
function textOf(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    if (!NOT_TEXT.test(value)) out.push(value.replace(/\*\*/g, ""));
  } else if (Array.isArray(value)) value.forEach((v) => textOf(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => textOf(v, out));
  return out;
}

const wordsOf = (...parts: unknown[]) => [...new Set(textOf(parts).join(" ").toLowerCase().match(WORD) ?? [])].join(" ");
const clip = (s: string, n = 150) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, "")}…` : s);

type PageSource = { title: string; url: string; kind?: string; snippet: string; data: unknown };
type Faq = [string, string];

/** `posts`: the published blog articles (lib/blog/source getCards: the database, or posts.json without it). */
export function buildSearchIndex(posts: ArticleCard[]): SearchEntry[] {
  const courses = [aviation, logistics, fireSafety, management, commerce, hotelManagement];
  const pages: PageSource[] = [
    { title: "ASET College home", url: "/", snippet: "Career-focused courses in Aviation, Fire & Industrial Safety, Logistics & Shipping, Business Analytics and Management.", data: FAQS },
    ...courses.map((c) => ({ title: `${c.department}`, url: c.path, kind: "Department", snippet: c.meta.description, data: c })),
    { title: "About ASET: Overview", url: "/about", snippet: overview.meta.description, data: overview },
    { title: "Campuses", url: "/about/campuses", snippet: campuses.meta.description, data: campuses },
    { title: "Campus Life", url: "/about/campus-life", snippet: campusLife.meta.description, data: campusLife },
    { title: "Examination Cell", url: "/about/examination", snippet: examination.meta.description, data: examination },
    { title: "Our Placement Cell", url: "/about/placement", snippet: placementCell.meta.description, data: placementCell },
    { title: "Placement Training", url: "/placement/training", snippet: training.meta.description, data: training },
    { title: "Internship Program", url: "/placement/internships", snippet: internships.meta.description, data: internships },
    { title: "Industrial Visits (IV)", url: "/placement/industrial-visits", snippet: visits.meta.description, data: visits },
    { title: "Alumni Testimonials", url: "/placement/testimonials", snippet: "What our placed alumni say about ASET.", data: ALUMNI },
    { title: "Student Registration (Placement)", url: "/placement/registration", snippet: "Register with the ASET Placement Cell for upcoming drives.", data: [] },
    { title: "Admission", url: "/admission", snippet: admission.hub.meta.description, data: [admission.hub, admission.office] },
    { title: "Requirements for Admission", url: "/admission/requirements", snippet: admission.requirements.meta.description, data: admission.requirements },
    { title: "Mode of Fee Payment", url: "/admission/fee-payment", snippet: admission.fee.meta.description, data: admission.fee },
    { title: "Apply Online", url: "/admission/apply", snippet: admission.apply.meta.description, data: admission.apply },
    { title: "Student Events", url: "/student/events", snippet: student.events.meta.description, data: student.events },
    { title: "University Rank Holders", url: "/student/university-rank-holders", snippet: rankHolders.meta.description, data: rankHolders },
    { title: "Achievements", url: "/student/achievements", snippet: achievements.meta.description, data: achievements },
    { title: "Alumni", url: "/student/alumni", snippet: student.alumni.meta.description, data: student.alumni },
    { title: "News & Events", url: "/student/news", snippet: "International partnerships, summits and milestones from ASET College.", data: news },
    { title: "Blog", url: "/blog", snippet: "Career guides, industry trends and campus stories from ASET College.", data: [] },
    { title: "Contact Us", url: "/contact", snippet: contact.meta.description, data: contact },
    { title: "Privacy Policy", url: "/privacy-policy", snippet: privacy.meta.description, data: privacy },
  ];

  const entries: SearchEntry[] = pages.map((p) => ({ title: p.title, url: p.url, kind: p.kind ?? "Page", snippet: clip(p.snippet), words: wordsOf(p.title, p.snippet, p.data) }));

  for (const post of posts)
    entries.push({
      title: post.title,
      url: `/blog/${post.slug}`,
      kind: `Blog · ${post.category}`,
      snippet: clip(post.excerpt),
      words: wordsOf(post.title, post.category, post.excerpt, post.headings),
    });

  for (const n of news) entries.push({ title: n.title, url: `/student/news#${n.id}`, kind: "News", snippet: clip(n.text), words: wordsOf(n.title, n.text) });

  // FAQs: each question links to its page's FAQ list.
  const faqSets: [string, string, Faq[]][] = [
    ["ASET College", "/#faq", FAQS],
    ...courses.map((c): [string, string, Faq[]] => [c.department, `${c.path}#faq`, c.faqs as Faq[]]),
    ["About ASET", "/about#faq", overview.faqs],
    ["Campuses", "/about/campuses#faq", campuses.faqs],
    ["Admission", "/admission/requirements#faq", (admission.requirements as { faqs?: Faq[] }).faqs ?? []],
  ];
  for (const [where, url, faqs] of faqSets)
    for (const [q, a] of faqs) entries.push({ title: q, url, kind: `FAQ · ${where}`, snippet: clip(a), words: wordsOf(q, a) });

  return entries;
}
