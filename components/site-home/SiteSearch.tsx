import { SiteSearchBox } from "./SiteSearchBox";
import { buildSearchIndex } from "./searchIndex";
import { img } from "@/lib/assets";
import { bundledCards } from "@/lib/blog/source";

/**
 * Search band (live "Search"): searches the whole site (pages, departments, blog, news and FAQs). The index is
 * built at build time from the bundled articles, so the home page stays fully static; on first use the box
 * swaps in the current index from /api/search-index (which includes articles published since, from the
 * database).
 */
export function SiteSearch() {
  return (
    <section className="search-band">
      <SiteSearchBox index={buildSearchIndex(bundledCards())} orb={img("home-search-icon")} refreshUrl="/api/search-index" />
    </section>
  );
}
