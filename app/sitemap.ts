import type { MetadataRoute } from "next";
import { SITE_URL as BASE } from "@/lib/site";
import { getCards } from "@/lib/blog/source";
import { ABOUT, ADMISSION, DEPARTMENTS, OTHER, PLACEMENT, STUDENT } from "@/lib/courses";
import { aviationProgrammes } from "@/lib/courses/aviation-programmes";
import { logisticsProgrammes } from "@/lib/courses/logistics-programmes";
import { departments } from "@/lib/courses/department-programmes";
import { allDepartmentSeoPages } from "@/lib/department-seo/catalog";

/** Every page in the menus (external links and in-page anchors are left out), the home page and every blog article. */
// Refreshed with the blog (the admin expires the "blog" data on every change); hourly as a fallback.
export const dynamic = "force-static";
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = new Set(["/", "/about/coimbatore", "/about/examination", "/about/placement"]);
  for (const l of [...DEPARTMENTS, ...ABOUT, ...ADMISSION, ...STUDENT, ...PLACEMENT, ...OTHER]) {
    if (!("external" in l && l.external) && !l.href.includes("#")) paths.add(l.href);
    if ("items" in l && Array.isArray(l.items)) {
      for (const sub of l.items) if (!sub.href.includes("#")) paths.add(sub.href);
    }
  }
  for (const p of ["/aviation/bsc-aviation", "/placement/testimonials", "/student/news", "/faculty-name-list", "/credits"]) paths.add(p);
  for (const course of aviationProgrammes) paths.add(`/aviation/${course.slug}`);
  for (const course of logisticsProgrammes) paths.add(`/logistics/${course.slug}`);
  for (const [department, group] of Object.entries(departments)) for (const course of group.entries) paths.add(`/${department}/${course.slug}`);
  for (const page of allDepartmentSeoPages) for (const href of page.aliases) if (!href.slice(1).includes("/")) paths.add(href);
  const pages = [...paths].map((p) => ({
    url: `${BASE}${p}`,
  }));
  const articles = (await getCards()).map((a) => ({ url: `${BASE}/blog/${a.slug}`, lastModified: a.modified ?? a.date }));
  return [...pages, ...articles];
}

