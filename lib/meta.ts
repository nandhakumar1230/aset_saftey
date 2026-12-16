import type { Metadata } from "next";
import { defaultTitle, site, SITE_URL } from "./site";

/** Keep long descriptions readable in search snippets without cutting a word in half. */
function searchDescription(description: string): string {
  const clean = description.replace(/\s+/g, " ").trim();
  const chars = Array.from(clean);
  if (chars.length <= 160) return clean;
  const shortened = chars.slice(0, 157).join("").replace(/\s+\S*$/, "");
  return `${shortened || chars.slice(0, 157).join("")}…`;
}

/** Title, description, Open Graph and Twitter tags for a page; omitted values fall back to the site defaults. */
export function pageMeta(title: string = defaultTitle, description: string = site.description, canonicalPath?: string): Metadata {
  const summary = searchDescription(description);
  return {
    metadataBase: new URL(SITE_URL),
    ...(canonicalPath ? { alternates: { canonical: canonicalPath } } : {}),
    title,
    description: summary,
    openGraph: { type: "website", title, description: summary },
    twitter: { card: "summary_large_image" },
  };
}

