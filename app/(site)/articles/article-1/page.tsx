import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMain } from "@/components/PageMain";
import { DepartmentSeoBody } from "@/components/department-seo/DepartmentSeoBody";
import { departmentSeoByRoute } from "@/lib/department-seo/catalog";
import { departmentSeoTsxModules } from "@/lib/department-seo/tsx";
import { pageMeta } from "@/lib/meta";
import { article1Html } from "./content";

const SOURCE_ROUTE = "/logistics/bba-shipping-logistics";

export function generateMetadata(): Metadata {
  const entry = departmentSeoByRoute.get(SOURCE_ROUTE);
  if (!entry) return {};
  return pageMeta(entry.title, entry.description, "/articles/article-1");
}

function article1Toc(html: string) {
  const used = new Map<string, number>();
  const toc: Array<{ level: "h2" | "h3"; id: string; label: string }> = [];
  const anchored = html.replace(/<(h2|h3)([^>]*)>([\s\S]*?)<\/\1>/g, (match, level: "h2" | "h3", attrs: string, inner: string) => {
    const label = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
    if (level !== "h2") return match;
    const base = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `section`;
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    const id = count ? `${base}-${count + 1}` : base;
    toc.push({ level, id, label });
    return `<${level}${attrs} id="${id}">${inner}</${level}>`;
  });
  return { anchored, toc };
}

function article1SectionCards(html: string) {
  const marker = '<section class="bsc-section bsc-learning">';
  const markerIndex = html.indexOf(marker);
  if (markerIndex < 0) return html;
  const sectionEnd = html.lastIndexOf("</section>");
  if (sectionEnd < markerIndex) return html;
  const inner = html.slice(markerIndex + marker.length, sectionEnd);
  const hrStart = inner.indexOf('<div class="hr-prose">');
  const hrEnd = inner.lastIndexOf("</div>");
  if (hrStart < 0 || hrEnd < hrStart) return html;
  const prose = inner.slice(hrStart + '<div class="hr-prose">'.length, hrEnd);
  const chunks = prose.split(/(?=<h2\b)/);
  const cards = chunks
    .filter((chunk) => chunk.trim())
    .map((chunk) => `<section class="bsc-section bsc-learning article-1-section-card"><div class="bsc-wrap"><div class="hr-prose">${chunk}</div></div></section>`)
    .join("");
  return html.slice(0, markerIndex) + cards + html.slice(sectionEnd + "</section>".length);
}

function article1CalloutBoxes(html: string) {
  const lightbulbIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 2a7 7 0 0 0-4 12.74V16h8v-1.26A7 7 0 0 0 12 2Z"/></svg>`;
  const shieldIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-5"/></svg>`;
  const calendarIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
  const wrenchIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/></svg>`;

  let out = html;

  // 1. All "Practical example:" paragraphs -> warm left-accent callout box
  out = out.replace(
    /<p>Practical example:\s*([\s\S]*?)<\/p>/g,
    (_, body: string) =>
      `<div class="a1-callout-card"><div class="a1-callout-head"><span class="a1-callout-icon" aria-hidden="true">${lightbulbIcon}</span><h3 class="a1-callout-title">Practical example:</h3></div><div class="a1-callout-body"><p>${body}</p></div></div>`,
  );

  // 1b. Bold "For example" inline without a box (leaving "Practical example:" boxes unchanged)
  out = out.replace(/(For example)(?=[,:])/g, "<strong>$1</strong>");

  // 2. Scheduled maintenance & Unscheduled maintenance definition blocks
  out = out.replace(
    /<p><strong>Scheduled maintenance<\/strong><\/p>\s*<p>([\s\S]*?)<\/p>/,
    (_, body: string) =>
      `<div class="a1-callout-card"><div class="a1-callout-head"><span class="a1-callout-icon" aria-hidden="true">${calendarIcon}</span><h3 class="a1-callout-title">Scheduled maintenance</h3></div><div class="a1-callout-body"><p>${body}</p></div></div>`,
  );
  out = out.replace(
    /<p><strong>Unscheduled maintenance<\/strong><\/p>\s*<p>([\s\S]*?)<\/p>/,
    (_, body: string) =>
      `<div class="a1-callout-card"><div class="a1-callout-head"><span class="a1-callout-icon" aria-hidden="true">${wrenchIcon}</span><h3 class="a1-callout-title">Unscheduled maintenance</h3></div><div class="a1-callout-body"><p>${body}</p></div></div>`,
  );

  // 3. Indian regulatory authority notes (AAI C-ATFM, DGCA passenger charter CAR)
  out = out.replace(
    /<p>(In India, the Airports Authority of India \(AAI\)[\s\S]*?)<\/p>/,
    (_, body: string) =>
      `<div class="a1-callout-card a1-callout-card--inline"><span class="a1-callout-icon" aria-hidden="true">${shieldIcon}</span><div class="a1-callout-body"><p>${body}</p></div></div>`,
  );
  out = out.replace(
    /<p>(In India, DGCA's Civil Aviation Requirements[\s\S]*?)<\/p>\s*<p>(Passengers should check[\s\S]*?)<\/p>/,
    (_, first: string, second: string) =>
      `<div class="a1-callout-card a1-callout-card--inline"><span class="a1-callout-icon" aria-hidden="true">${shieldIcon}</span><div class="a1-callout-body"><p>${first}</p><p>${second}</p></div></div>`,
  );

  return out;
}

function article1Polish(html: string) {
  // 1. Add layout marker strictly for Article 1 CSS isolation (never touches Articles 2–6).
  let out = html.replace('class="bsc-layout__main"', 'class="bsc-layout__main a1-layout"');

  // 2. Callout boxes (Practical examples, Scheduled/Unscheduled maintenance, AAI/DGCA notes).
  out = article1CalloutBoxes(out);

  // 3. Wrap both tables in rounded card wrappers with crimson gradient headers and category pills.
  out = out.replace(/<table class="hr-table">([\s\S]*?)<\/table>/g, (_, inner: string) => {
    const withPills = inner.replace(
      /<tr><td>([\s\S]*?)<\/td><td>/g,
      '<tr><td><span class="a1-cat-pill">$1</span></td><td>',
    );
    return `<div class="a1-table-wrap"><table class="hr-table">${withPills}</table></div>`;
  });

  // 4. Turn the 7 "How Can Airlines Reduce Flight Delays?" h3+p blocks into clean white hover cards.
  const reduceMarker = '<h2 id="how-can-airlines-reduce-flight-delays">';
  const reduceStart = out.indexOf(reduceMarker);
  if (reduceStart >= 0) {
    const reduceSectionEnd = out.indexOf("</section>", reduceStart);
    if (reduceSectionEnd > reduceStart) {
      const sectionBody = out.slice(reduceStart, reduceSectionEnd);
      const stepPattern = /<h3>(\d+\.\s[\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g;
      const matches = [...sectionBody.matchAll(stepPattern)];
      if (matches.length >= 2) {
        const firstIdx = matches[0].index ?? 0;
        const lastMatch = matches[matches.length - 1];
        const lastEnd = (lastMatch.index ?? 0) + lastMatch[0].length;
        const cardsHtml = matches
          .map(
            (m) =>
              `<article class="a1-step-card"><div class="a1-step-head"><h3 class="a1-step-title">${m[1]}</h3></div><div class="a1-step-body"><p>${m[2]}</p></div></article>`,
          )
          .join("");
        const updatedSection =
          sectionBody.slice(0, firstIdx) +
          `<div class="a1-step-grid">${cardsHtml}</div>` +
          sectionBody.slice(lastEnd);
        out = out.slice(0, reduceStart) + updatedSection + out.slice(reduceSectionEnd);
      }
    }
  }

  // 5. Fix stray extra closing </div> on the final Conclusion card from article1SectionCards.
  out = out.replace(/<\/div>\s*<\/div>\s*<\/div>\s*<\/section>\s*<\/div>\s*$/, "</div></div></section></div>");

  // 6. Add divider class to non-conclusion section H2 headings & blush-card class to Conclusion H2.
  out = out.replace(/<h2(\s+id="([^"]*)")([^>]*)>/g, (match, idAttr: string, id: string, rest: string) => {
    if (id.startsWith("conclusion")) {
      return `<h2${idAttr}${rest} class="a1-conclusion-h2">`;
    }
    return `<h2${idAttr}${rest} class="a1-section-h2">`;
  });

  // 7. Bold box lead headings ("Heading:") inside Article 1 numbered boxes (.article-1-delay-type and <li> cards).
  out = out.replace(
    /(<div class="article-1-delay-type"><strong>\d+<\/strong><p>)([^<:]+:)(\s*[\s\S]*?<\/p><\/div>)/g,
    '$1<span class="a1-box-lead">$2</span>$3',
  );
  out = out.replace(
    /<li>([^<:]+:)(\s*[\s\S]*?)<\/li>/g,
    '<li><span class="a1-li-body"><span class="a1-box-lead">$1</span>$2</span></li>',
  );

  return out;
}

const ARTICLE_SIDEBAR_ITEMS = [
  { number: 1, title: "Why Do Flights Get Delayed?" },
  { number: 2, title: "Beyond the Cockpit" },
  { number: 3, title: "Airbus vs Boeing 2026" },
  { number: 4, title: "What Is a Black Box?" },
  { number: 5, title: "Aviation Courses After 12th" },
  { number: 6, title: "How Did a Boeing 777-300ER Land" },
  { number: 7, title: "Industrial Safety Site Visit Report" },
];

function articleSidebar(articleNumber = 1) {
  const articleItems = ARTICLE_SIDEBAR_ITEMS
    .map(({ number, title }) => {
      const active = number === articleNumber;
      return `<li class="dept-side__group${active ? " is-open" : ""}"><a class="dept-side__dept${active ? " is-current" : ""}" href="/articles/article-${number}"${active ? ' aria-current="page"' : ""}><span>${title}</span></a></li>`;
    })
    .join("");
  const menu = `
    <p class="dept-side__eyebrow">Articles</p>
    <ul class="dept-side__list">
      ${articleItems}
    </ul>
  `;
  return `
    <aside class="bsc-side article-1-side" aria-label="Articles">
      <nav class="bsc-side__card" aria-label="Articles">
        ${menu}
      </nav>
    </aside>
    <details class="bsc-side-m article-1-side-m">
      <summary>Articles</summary>
      <nav aria-label="Articles">${menu}</nav>
    </details>
  `;
}

export default function Article1Page({
  articleNumber = 1,
  articleHtml = article1Html,
}: {
  articleNumber?: number;
  articleHtml?: string;
}) {
  const entry = departmentSeoByRoute.get(SOURCE_ROUTE);
  if (!entry) notFound();
  const { anchored } = article1Toc(articleHtml);
  const sectionCardsRaw = article1SectionCards(anchored);
  const sectionCards = articleNumber === 1 ? article1Polish(sectionCardsRaw) : sectionCardsRaw;
  const css = departmentSeoTsxModules[entry.file]?.css ?? "";
  const fullLayout = `<div class="bsc-layout">${articleSidebar(articleNumber)}${sectionCards}</div>`;
  const bodyClass = `${entry.bodyClass} article-1-page${articleNumber === 2 ? " article-2-page" : ""}`;
  return (
    <PageMain css="home" bodyClass={bodyClass}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .article-1-page .bsc-hero__form,
            .article-1-page .lp-logos,
            .article-1-page .av-logo-bar,
            .article-1-page [aria-label="Logistics and shipping companies in ASET's network"] {
              display: none !important;
            }
            .article-1-page { scroll-behavior: smooth; }
            .article-1-page .article-1-section-card {
              margin: 0 0 18px;
              border: 1px solid #e9e8e5;
              border-radius: 28px;
              background: #fff;
              box-shadow: 0 18px 48px rgba(30, 30, 30, 0.055);
              transition: box-shadow 0.3s ease, border-color 0.3s ease;
              overflow: hidden;
            }
            .article-1-page .article-2-layout .bsc-hero {
              min-height: 330px;
            }
            .article-1-page .article-2-layout .bsc-hero__grid {
              grid-template-columns: minmax(0, 58%) minmax(360px, 42%) !important;
              column-gap: 24px;
              align-items: start;
            }
            .article-1-page .article-2-layout .article-1-image-space {
              height: 455px;
              min-height: 455px;
              margin-top: 0;
            }
            .article-1-page .article-2-layout .article-1-section-card {
              max-width: none;
            }
            .article-1-page .article-2-layout .hr-prose {
              max-width: none;
            }
            .article-2-page .bsc-layout__main .bsc-hero__grid {
              grid-template-columns: minmax(0, 58%) minmax(360px, 42%) !important;
              column-gap: 24px;
              align-items: start;
            }
            .article-2-page #programme-title {
              max-width: 720px;
            }
            .article-2-page #programme-title .article-1-title-dark,
            .article-2-page #programme-title .article-1-title-red {
              white-space: normal;
            }
            .article-2-page .article-1-section-card .hr-prose {
              max-width: none;
              width: 100%;
            }
            .article-2-page .article-1-section-card {
              width: 100%;
            }
            .article-2-page .hr-table {
              width: 100%;
              table-layout: fixed;
            }
            .article-1-page .article-1-section-card:hover {
              border-color: #eee2e1;
              box-shadow: 0 20px 54px rgba(90, 20, 25, 0.07);
            }
            .article-1-page .article-1-section-card > .bsc-wrap {
              padding: 36px 32px;
            }
            .article-1-page .article-1-side .bsc-side__card {
              max-height: calc(100vh - 112px);
              overflow-y: auto;
              scrollbar-width: none;
              -ms-overflow-style: none;
            }
            .article-1-page .article-1-side .bsc-side__card {
              padding: 20px 18px;
              border: 1px solid #e6e6e6;
              border-radius: 18px;
              background: #fff;
              box-shadow: 0 12px 32px rgba(24,24,24,.05);
            }
            .article-1-page .article-1-menu .dept-side__group {
              margin: 0;
            }
            .article-1-page .article-1-menu .dept-side__dept {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 8px;
              width: 100%;
              padding: 9px 12px;
              border: 0;
              border-radius: 10px;
              background: transparent;
              text-align: left;
              font: 600 15.5px/1.35 var(--f-display);
              color: #1d1d1d;
              text-decoration: none;
            }
            .article-1-page .article-1-menu .dept-side__group.is-open > .dept-side__dept,
            .article-1-page .article-1-menu .dept-side__dept:hover {
              background: #fff6f5;
              color: #b51e20;
            }
            .article-1-page .dept-side__group.is-open > .dept-side__sub {
              display: grid;
            }
            .article-1-page .dept-side__sub li {
              list-style: none;
            }
            .article-1-page .dept-side__sub .article-1-toc__link {
              display: block;
              padding: 6px 10px;
              border-radius: 8px;
              color: #4b4b4b;
              font: 400 14px/1.4 var(--f-display);
              text-decoration: none;
            }
            .article-1-page .dept-side__sub .article-1-toc__link:hover,
            .article-1-page .dept-side__sub .article-1-toc__link.is-active {
              background: #171717;
              color: #fff;
            }
            .article-1-page .dept-side__list > .dept-side__group > .dept-side__dept.is-current {
              background: #171717;
              color: #fff;
            }
            .article-1-page .article-1-side .bsc-side__card::-webkit-scrollbar,
            .article-1-page .article-1-menu__sub::-webkit-scrollbar,
            .article-1-page .article-1-side-m nav::-webkit-scrollbar {
              display: none;
              width: 0;
              height: 0;
            }
            .article-1-page .article-1-menu {
              display: flex;
              flex-direction: column;
              gap: 4px;
            }
            .article-1-page .article-1-menu__item,
            .article-1-page .article-1-toc__link {
              display: block;
              color: #1d1d1d;
              text-decoration: none;
              border-radius: 8px;
            }
            .article-1-page .article-1-menu__item {
              padding: 9px 12px;
              font: 600 15.5px/1.35 var(--f-display);
            }
            .article-1-page .article-1-menu__item--active {
              background: #171717;
              color: #fff;
            }
            .article-1-page .article-1-menu__item:not(.article-1-menu__item--active):hover {
              background: #fff6f5;
              color: #b51e20;
            }
            .article-1-page .article-1-menu__sub {
              display: none !important;
            }
            .article-1-page .article-1-toc__link {
              display: block;
              padding: 6px 10px;
              border-radius: 8px;
              font: 400 14px/1.4 var(--f-display);
              color: #4b4b4b;
            }
            .article-1-page .article-1-toc__link--h3 {
              padding-left: 16px;
              color: #686868;
              font-size: 12.5px;
            }
            .article-1-page .article-1-toc__link:hover {
              background: #fff6f5;
              color: #b51e20;
            }
            .article-1-page .article-1-toc__link.is-active {
              background: #fff6f5;
              color: #b51e20;
              font-weight: 600;
            }
            .article-1-page .article-1-side-m nav {
              max-height: 58vh;
              overflow-y: auto;
            }
            .article-1-page .bsc-layout__main h2,
            .article-1-page .bsc-layout__main h3 {
              scroll-margin-top: 96px;
            }
            .article-1-page .bsc-layout__main .bsc-hero__grid {
              display: grid !important;
              grid-template-columns: minmax(0, 56%) minmax(390px, 44%) !important;
              column-gap: 20px;
              row-gap: 0;
              align-items: stretch;
              width: 100% !important;
              max-width: none !important;
            }
            .article-1-page .bsc-layout__main .bsc-hero__copy {
              max-width: none;
              min-width: 0;
              width: 100%;
              position: relative;
              z-index: 2;
            }
            .article-1-page .article-1-image-space {
              width: 100%;
              height: 455px;
              min-height: 455px;
              align-self: start;
              justify-self: center;
              margin-top: 210px;
              border-radius: 22px;
              border: 1px solid rgba(255, 255, 255, 0.14);
              background: rgba(255, 255, 255, 0.12);
              box-shadow: 0 18px 45px rgba(0, 0, 0, 0.12);
            }
            @media (max-width: 980px) {
              .article-1-page .bsc-layout__main .bsc-hero__grid {
                grid-template-columns: minmax(0, 1fr);
              }
              .article-1-page .article-2-layout .bsc-hero__grid {
                grid-template-columns: minmax(0, 1fr) !important;
              }
              .article-1-page .article-1-image-space {
                min-height: 260px;
                height: 260px;
                margin-top: 20px;
              }
            }
            .article-1-page #programme-title {
              text-transform: uppercase;
              font-family: var(--f-cond);
              font-weight: 700;
              line-height: 0.98;
              letter-spacing: -0.018em;
              max-width: 760px;
            }
            .article-1-page .article-1-title-dark {
              color: #151515;
              display: block;
              font-size: clamp(44px, 4.8vw, 64px);
              line-height: 0.92;
              white-space: nowrap;
            }
            .article-1-page .article-1-title-red {
              color: #d71920;
              display: block;
              margin-top: 8px;
              font-size: clamp(42px, 4.4vw, 60px);
              line-height: 0.92;
              white-space: nowrap;
            }
            .article-1-page #programme-title {
              margin: 18px 0 24px;
            }
            .article-1-page .bsc-layout__main .bsc-hero__intro {
              max-width: 760px;
              margin: 0;
              font-size: 17px;
              line-height: 1.7;
              text-align: justify;
              text-justify: inter-word;
            }
            .article-1-page .article-1-opening-prose {
              max-width: 760px;
              margin-top: 16px;
              text-align: justify;
              text-justify: inter-word;
            }
            .article-1-page .article-1-opening-prose p {
              color: #3b3838;
              font-size: 17px;
              line-height: 1.7;
              margin: 0 0 12px;
              text-align: justify;
              text-justify: inter-word;
            }
            .article-1-page .hr-prose p,
            .article-1-page .hr-prose li,
            .article-1-page .bsc-hero__intro,
            .article-1-page table td,
            .article-1-page table th {
              text-align: justify;
              text-justify: inter-word;
            }
            .article-1-page .article-1-delay-types {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 16px;
              margin: 18px 0 24px;
            }
            .article-1-page .article-1-delay-type {
              display: flex;
              align-items: center;
              gap: 12px;
              min-height: 76px;
              padding: 14px 16px;
              border: 1px solid rgba(28, 28, 28, 0.08);
              border-radius: 16px;
              background: #fff;
              box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
              transition: transform 0.2s ease, border-color 0.2s ease;
              cursor: default;
            }
            .article-1-page .article-1-delay-type:hover {
              transform: translateY(-3px);
              border-color: rgba(215, 25, 32, 0.45);
            }
            .article-1-page .article-1-delay-type strong {
              flex: none;
              color: #d71920;
              font-family: var(--f-cond);
              font-size: 20px;
              font-weight: 700;
              line-height: 1;
            }
            .article-1-page .article-1-delay-type p {
              margin: 0;
              color: #3b3838;
              font-size: 15px;
              line-height: 1.35;
              text-align: left;
              text-justify: inter-word;
            }
            .article-1-page .article-1-passenger-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 14px;
              margin: 18px 0 24px;
            }
            .article-1-page .article-1-passenger-card {
              display: flex;
              flex-direction: column;
              align-items: flex-start;
              justify-content: flex-start;
              min-width: 0;
              min-height: 190px;
              padding: 32px;
              border: 0;
              border-radius: 18px;
              background: linear-gradient(145deg, #b51e20 0%, #7e1719 100%);
              box-shadow: 0 14px 28px rgba(110, 20, 22, 0.12);
              transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
            }
            .article-1-page .article-1-passenger-card:nth-child(3),
            .article-1-page .article-1-passenger-card:nth-child(5) {
              border: 0;
            }
            .article-1-page .article-1-passenger-card:hover {
              transform: translateY(-4px);
              box-shadow: 0 18px 36px rgba(90, 12, 16, 0.22);
            }
            .article-1-page .article-1-passenger-icon {
              flex: none;
              width: 64px;
              height: 64px;
              margin-bottom: 22px;
              padding: 16px;
              border-radius: 50%;
              background: #fff;
              color: #d71920;
            }
            .article-1-page .article-1-passenger-card:hover .article-1-passenger-icon {
              background: #fff;
            }
            .article-1-page .article-1-passenger-card h3 {
              margin: 0 0 10px;
              color: #fff !important;
              font-family: var(--f-display);
              font-size: 22px;
              font-weight: 700;
              line-height: 1.25;
              text-align: left;
            }
            .article-1-page .article-1-passenger-card p,
            .article-1-page .bsc-layout__main .article-1-passenger-card p {
              margin: 0;
              color: #fff !important;
              font-size: 16px;
              font-weight: 400;
              line-height: 1.7;
              text-align: left;
            }
            .article-1-page .article-1-airport-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 12px;
              margin: 12px 0 18px;
            }
            .article-1-page .article-1-airport-card {
              min-width: 0;
              min-height: 76px;
              display: flex;
              align-items: center;
              gap: 12px;
              padding: 14px 16px;
              border: 1px solid rgba(28, 28, 28, 0.08);
              border-radius: 16px;
              background: #fff;
              box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
              transition: transform 0.2s ease, border-color 0.2s ease;
            }
            .article-1-page .article-1-airport-card:hover {
              transform: translateY(-3px);
              border-color: rgba(215, 25, 32, 0.45);
            }
            .article-1-page .article-1-airport-icon {
              flex: none;
              color: #d71920;
              font-family: var(--f-cond);
              font-size: 20px;
              font-weight: 700;
              line-height: 1;
            }
            .article-1-page .article-1-airport-card h3 {
              margin: 0;
              color: #202020;
              font-family: var(--f-display);
              font-size: 15px;
              font-weight: 600;
              line-height: 1.35;
              text-align: left;
            }
            .article-1-page .article-1-operations-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 22px;
              margin: 20px 0 18px;
            }
            .article-1-page .article-1-operations-card {
              min-width: 0;
              min-height: 170px;
              display: flex;
              flex-direction: column;
              padding: 26px;
              border: 1px solid #eeeeee;
              border-radius: 16px;
              background: #fff;
              box-shadow: 0 4px 14px rgba(0, 0, 0, 0.035);
              transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
            }
            .article-1-page .article-1-operations-card:last-child {
              grid-column: auto;
            }
            .article-1-page .article-1-operations-card:hover {
              transform: translateY(-5px);
              border-color: #e9c5c7;
              box-shadow: 0 12px 28px rgba(90, 20, 25, 0.09);
            }
            .article-1-page .article-1-operations-icon {
              width: 52px;
              height: 52px;
              display: grid;
              place-items: center;
              margin-bottom: 18px;
              border-radius: 50%;
              background: #fcebec;
              color: #a51e25;
            }
            .article-1-page .article-1-operations-icon svg {
              width: 24px;
              height: 24px;
              fill: none;
              stroke: currentColor;
              stroke-width: 1.8;
              stroke-linecap: round;
              stroke-linejoin: round;
            }
            .article-1-page .article-1-operations-card h3 {
              margin: 0 0 10px;
              color: #202020;
              font-family: var(--f-display);
              font-size: 19px;
              font-weight: 700;
              line-height: 1.35;
              text-align: left;
            }
            .article-1-page .article-1-operations-card p {
              margin: 0;
              color: #666666;
              font-size: 15px;
              line-height: 1.7;
              text-align: left;
            }
            .article-1-page .hr-prose ul,
            .article-1-page .hr-prose ol {
              list-style: none;
              counter-reset: article-point;
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 12px;
              margin: 12px 0 18px;
              padding: 0;
              border: 0;
              background: transparent;
              box-shadow: none;
            }
            .article-1-page .hr-prose ul > li,
            .article-1-page .hr-prose ol > li {
              counter-increment: article-point;
              display: flex;
              align-items: center;
              gap: 12px;
              min-height: 76px;
              margin: 0;
              padding: 14px 16px;
              border: 1px solid rgba(28, 28, 28, 0.08);
              border-radius: 16px;
              background: #fff;
              box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
              color: #3b3838;
              font-family: var(--f-display);
              font-size: 15px;
              font-weight: 600;
              line-height: 1.35;
              text-align: left;
              transition: transform 0.2s ease, border-color 0.2s ease;
            }
            .article-1-page .hr-prose ul > li::before,
            .article-1-page .hr-prose ol > li::before {
              content: counter(article-point, decimal-leading-zero);
              align-self: center;
              flex: none;
              color: #d71920;
              font-family: var(--f-cond);
              font-size: 20px;
              font-weight: 700;
              line-height: 1;
            }
            .article-1-page .hr-prose ul > li:hover,
            .article-1-page .hr-prose ol > li:hover {
              transform: translateY(-3px);
              border-color: rgba(215, 25, 32, 0.45);
            }
            @media (max-width: 720px) {
              .article-1-page .article-1-section-card {
                border-radius: 20px;
              }
              .article-1-page .article-1-section-card > .bsc-wrap {
                padding: 28px 18px;
              }
              .article-1-page .article-1-delay-types {
                grid-template-columns: 1fr;
              }
              .article-1-page .article-1-airport-grid {
                grid-template-columns: 1fr;
                gap: 16px;
              }
              .article-1-page .article-1-operations-grid {
                grid-template-columns: 1fr;
                gap: 16px;
              }
              .article-1-page .article-1-operations-card:last-child {
                grid-column: auto;
              }
              .article-1-page .article-1-passenger-grid {
                grid-template-columns: 1fr;
              }
              .article-1-page .article-1-passenger-card {
                min-height: 0;
                padding: 22px;
              }
              .article-1-page .hr-prose ul,
              .article-1-page .hr-prose ol {
                grid-template-columns: 1fr;
              }
            }
            .article-1-page .bsc-layout__main .bsc-hero__intro {
              color: #3b3838;
            }
            .article-1-page:not(.article-2-page) .a1-callout-card {
              margin: 20px 0;
              padding: 22px 24px;
              border: 1px solid #f0e2e1;
              border-left: 4px solid #b51e20;
              border-radius: 16px;
              background: #faf6f3;
            }
            .article-1-page:not(.article-2-page) .a1-callout-head {
              display: flex;
              align-items: center;
              gap: 12px;
              margin-bottom: 12px;
            }
            .article-1-page:not(.article-2-page) .a1-callout-card--inline {
              display: flex;
              align-items: flex-start;
              gap: 14px;
            }
            .article-1-page:not(.article-2-page) .a1-callout-icon {
              flex: none;
              width: 40px;
              height: 40px;
              border-radius: 50%;
              background: #fff;
              color: #b51e20;
              display: grid;
              place-items: center;
              box-shadow: 0 4px 12px rgba(90, 20, 25, 0.08);
            }
            .article-1-page:not(.article-2-page) .a1-callout-icon svg {
              width: 20px;
              height: 20px;
              fill: none;
              stroke: currentColor;
              stroke-width: 1.8;
              stroke-linecap: round;
              stroke-linejoin: round;
            }
            .article-1-page:not(.article-2-page) .a1-callout-title {
              margin: 0;
              color: #181818;
              font-family: var(--f-display);
              font-size: 19px;
              font-weight: 700;
              line-height: 1.3;
              text-align: left;
            }
            .article-1-page:not(.article-2-page) .a1-callout-body {
              min-width: 0;
              flex: 1;
            }
            .article-1-page:not(.article-2-page) .a1-callout-body p {
              margin: 0 0 12px;
              color: #3b3838;
              font-size: 16px;
              line-height: 1.7;
              text-align: left;
            }
            .article-1-page:not(.article-2-page) .a1-callout-body p:last-child {
              margin-bottom: 0;
            }
            @media (max-width: 720px) {
              .article-1-page:not(.article-2-page) .a1-callout-card {
                padding: 18px;
              }
              .article-1-page:not(.article-2-page) .a1-callout-card--inline {
                flex-direction: column;
                gap: 10px;
              }
            }

            /* === Article 1 polish aligned with Articles 2–6 (strictly scoped to .a1-layout) === */
            .article-1-page .a1-layout .bsc-hero {
              min-height: 0;
              padding: 28px 32px 36px;
            }
            .article-1-page .a1-layout .bsc-hero__grid {
              display: grid !important;
              grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.18fr) !important;
              column-gap: 32px;
              align-items: center !important;
              width: 100% !important;
              max-width: none !important;
              box-sizing: border-box;
            }
            .article-1-page .a1-layout .bsc-hero__copy {
              display: flex;
              flex-direction: column;
              align-items: flex-start;
              text-align: left;
            }
            .article-1-page .a1-layout .article-1-image-space {
              width: 100%;
              height: clamp(480px, 39vw, 560px);
              min-height: 0;
              align-self: center !important;
              justify-self: stretch !important;
              margin: 0 !important;
              transform: translateY(32px);
              box-sizing: border-box;
              overflow: hidden;
              border-radius: 22px;
              background: #fff;
              border: 1px solid #eadfdf;
              box-shadow: 0 18px 45px rgba(90, 20, 25, 0.07);
            }
            .article-1-page .a1-layout .article-1-image-space img {
              display: block;
              width: 100%;
              height: 100%;
              object-fit: fill;
              object-position: center;
            }
            .article-1-page .a1-layout #programme-title {
              margin: 0 0 18px;
              width: 100%;
              max-width: 100%;
              font: 700 clamp(28px, 2.8vw, 40px)/1.08 var(--f-cond);
              letter-spacing: -0.02em;
              text-transform: uppercase;
              text-align: left;
              color: #181818;
            }
            .article-1-page .a1-layout #programme-title .article-1-title-dark,
            .article-1-page .a1-layout #programme-title .article-1-title-red {
              display: block;
              font: inherit;
              letter-spacing: inherit;
              text-transform: inherit;
              text-align: left;
              white-space: normal;
              overflow-wrap: break-word;
              margin-top: 0;
            }
            .article-1-page .a1-layout #programme-title .article-1-title-dark {
              color: #181818;
            }
            .article-1-page .a1-layout #programme-title .article-1-title-red {
              color: #bd2d20;
            }
            .article-1-page .a1-layout .bsc-hero__intro,
            .article-1-page .a1-layout .article-1-opening-prose {
              max-width: 100%;
            }
            .article-1-page .a1-layout .bsc-hero__intro,
            .article-1-page .a1-layout .article-1-opening-prose p {
              font-size: 16.5px;
              line-height: 1.7;
              text-align: justify;
              text-justify: inter-word;
            }
            .article-1-page .a1-layout .article-1-opening-prose p:last-child {
              margin-bottom: 0;
            }
            .article-1-page .a1-layout .article-1-section-card,
            .article-1-page .a1-layout .article-1-section-card .hr-prose {
              width: 100%;
              max-width: none;
            }
            .article-1-page .a1-layout .hr-prose > p {
              font-size: 16.5px;
              line-height: 1.72;
              margin: 0 0 14px;
              text-align: justify;
              text-justify: inter-word;
            }
            .article-1-page .a1-layout .hr-prose h2.a1-section-h2 {
              margin: 0 0 18px !important;
              padding-bottom: 16px;
              border-bottom: 1px solid #f0e6e5;
            }
            .article-1-page .a1-layout .hr-prose > h3 {
              margin: 26px 0 12px;
              color: #181818;
              font-family: var(--f-display);
              font-size: 20px;
              font-weight: 700;
              line-height: 1.3;
              text-align: left;
            }
            .article-1-page .a1-layout .a1-table-wrap {
              width: 100%;
              overflow-x: auto;
              margin: 8px 0 28px;
              border: 0;
              border-radius: 0;
              background: transparent;
              box-shadow: none;
            }
            .article-1-page .a1-layout .a1-table-wrap .hr-table {
              width: 100%;
              margin: 0;
              border-collapse: collapse;
              table-layout: auto;
              font-size: 16px;
            }
            .article-1-page .a1-layout .a1-table-wrap .hr-table th,
            .article-1-page .a1-layout .a1-table-wrap .hr-table td {
              border: 1px solid #eadfdf;
              padding: 12px 14px;
              font-size: 16px;
              line-height: 1.5;
              text-align: left;
              vertical-align: top;
            }
            .article-1-page .a1-layout .a1-table-wrap .hr-table th {
              background: #b51e20;
              color: #fff;
              font-weight: 600;
            }
            .article-1-page .a1-layout .a1-table-wrap .hr-table td {
              background: #fff;
              color: #3b3838;
            }
            .article-1-page .a1-layout .a1-table-wrap .hr-table tr:nth-child(even) td {
              background: #faf6f3;
            }
            .article-1-page .a1-layout .a1-cat-pill {
              display: inline;
              padding: 0;
              border-radius: 0;
              background: transparent;
              color: inherit;
              font: inherit;
            }
            .article-1-page .a1-layout .article-1-delay-types,
            .article-1-page .a1-layout .article-1-airport-grid,
            .article-1-page .a1-layout .hr-prose ul,
            .article-1-page .a1-layout .hr-prose ol {
              gap: 12px;
              grid-auto-rows: 1fr;
              align-items: stretch;
            }
            .article-1-page .a1-layout .article-1-operations-grid,
            .article-1-page .a1-layout .article-1-passenger-grid {
              gap: 22px;
              grid-auto-rows: 1fr;
              align-items: stretch;
            }
            .article-1-page .a1-layout .article-1-delay-type,
            .article-1-page .a1-layout .article-1-airport-card,
            .article-1-page .a1-layout .hr-prose ul > li,
            .article-1-page .a1-layout .hr-prose ol > li {
              width: 100%;
              height: 100%;
              min-height: 76px;
              padding: 14px 16px;
              gap: 12px;
              border-radius: 16px;
              box-sizing: border-box;
            }
            .article-1-page .a1-layout .article-1-operations-card,
            .article-1-page .a1-layout .article-1-passenger-card {
              width: 100%;
              height: 100%;
              min-height: 0;
              padding: 26px;
              border-radius: 16px;
              box-sizing: border-box;
            }
            .article-1-page .a1-layout .article-1-passenger-card {
              background: linear-gradient(165deg, #a11f24 0%, #6d1216 100%);
              box-shadow: 0 14px 30px rgba(90, 12, 16, 0.24);
            }
            .article-1-page .a1-layout .article-1-passenger-card:hover {
              transform: translateY(-5px);
              box-shadow: 0 18px 36px rgba(90, 12, 16, 0.34);
            }
            .article-1-page .a1-layout .article-1-operations-card h3,
            .article-1-page .a1-layout .article-1-passenger-card h3 {
              margin: 0 0 12px;
              font-size: 19px;
              font-weight: 700;
              line-height: 1.35;
            }
            .article-1-page .a1-layout .article-1-operations-card p,
            .article-1-page .a1-layout .article-1-passenger-card p {
              font-size: 15px;
              line-height: 1.7;
            }
            .article-1-page .a1-layout .article-1-delay-type:hover,
            .article-1-page .a1-layout .article-1-airport-card:hover,
            .article-1-page .a1-layout .hr-prose ul > li:hover,
            .article-1-page .a1-layout .hr-prose ol > li:hover {
              box-shadow: 0 14px 28px -20px rgba(181, 30, 32, 0.35);
            }
            .article-1-page .a1-layout .article-1-delay-type p,
            .article-1-page .a1-layout .article-1-operations-card p,
            .article-1-page .a1-layout .article-1-passenger-card p,
            .article-1-page .a1-layout .hr-prose ul > li,
            .article-1-page .a1-layout .hr-prose ol > li {
              text-align: left;
            }
            .article-1-page .a1-layout .a1-box-lead {
              font-weight: 700;
              color: #181818;
            }
            .article-1-page .a1-layout .hr-prose ul > li:has(.a1-box-lead) {
              font-weight: 400;
            }
            .article-1-page .a1-layout .a1-li-body {
              min-width: 0;
              flex: 1;
            }
            .article-1-page .a1-layout .article-1-operations-icon {
              width: 52px;
              height: 52px;
              margin-bottom: 18px;
              transition: background-color 0.3s ease;
            }
            .article-1-page .a1-layout .article-1-operations-card:hover .article-1-operations-icon {
              background: #f8d8da;
            }
            .article-1-page .a1-layout .article-1-passenger-icon {
              display: block;
              width: 52px;
              height: 52px;
              margin-bottom: 18px;
              padding: 14px;
              box-sizing: border-box;
            }
            .article-1-page .a1-layout .a1-step-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              grid-auto-rows: 1fr;
              align-items: stretch;
              width: 100%;
              gap: 22px;
              margin: 20px 0 18px;
            }
            .article-1-page .a1-layout .a1-step-card {
              display: flex;
              flex-direction: column;
              width: 100%;
              height: 100%;
              box-sizing: border-box;
              min-width: 0;
              padding: 26px;
              border: 1px solid #eeeeee;
              border-radius: 16px;
              background: #fff;
              box-shadow: 0 4px 14px rgba(0, 0, 0, 0.035);
              transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
            }
            .article-1-page .a1-layout .a1-step-card:hover {
              transform: translateY(-5px);
              border-color: #e9c5c7;
              box-shadow: 0 12px 28px rgba(90, 20, 25, 0.09);
            }
            .article-1-page .a1-layout .a1-step-head {
              margin-bottom: 12px;
            }
            .article-1-page .a1-layout .a1-step-title {
              margin: 0 !important;
              color: #202020;
              font-family: var(--f-display);
              font-size: 19px;
              font-weight: 700;
              line-height: 1.35;
              text-align: left;
            }
            .article-1-page .a1-layout .a1-step-body p {
              margin: 0;
              color: #666666;
              font-size: 15px;
              line-height: 1.7;
              text-align: left;
            }
            .article-1-page .a1-layout .article-1-section-card:has(.a1-conclusion-h2) {
              background: linear-gradient(145deg, #fff6f5 0%, #faf6f3 100%);
              border-color: #eee2e1;
              border-bottom: 4px solid #b51e20;
            }
            .article-1-page .a1-layout .article-1-section-card:has(.a1-conclusion-h2) .hr-prose > p:last-child {
              margin-bottom: 0;
            }
            @media (max-width: 1180px) {
              .article-1-page .a1-layout .bsc-hero__grid {
                grid-template-columns: minmax(0, 1fr) !important;
                row-gap: 22px;
              }
              .article-1-page .a1-layout .article-1-image-space {
                height: auto !important;
                min-height: 0 !important;
                transform: none !important;
              }
              .article-1-page .a1-layout .article-1-image-space img {
                height: auto !important;
                object-fit: contain !important;
              }
            }
            @media (max-width: 980px) {
              .article-1-page .bsc-layout {
                width: min(100% - 28px, 920px);
                padding-block: 96px 24px;
              }
              .article-1-page .bsc-layout__main .bsc-hero {
                padding: 20px 22px 26px !important;
              }
              .article-1-page .bsc-layout__main > .article-1-section-card {
                padding: 0 !important;
              }
              .article-1-page .article-1-section-card > .bsc-wrap {
                padding: 26px 24px;
              }
              .article-1-page .article-1-side-m {
                margin: 0 0 16px;
              }
              .article-1-page .article-1-side-m .dept-side__dept {
                font-size: 14.5px;
                padding: 9px 12px;
              }
            }
            @media (max-width: 720px) {
              .article-1-page .bsc-layout {
                width: calc(100% - 20px);
                padding-block: 84px 20px;
              }
              .article-1-page .bsc-layout__main .bsc-hero {
                padding: 14px 12px 20px !important;
              }
              .article-1-page .bsc-layout__main > .article-1-section-card {
                padding: 0 !important;
                border-radius: 18px;
                margin-bottom: 14px;
              }
              .article-1-page .article-1-section-card > .bsc-wrap {
                padding: 20px 16px;
              }
              .article-1-page .bsc-section h2 {
                font-size: clamp(22px, 5.8vw, 28px) !important;
                line-height: 1.22 !important;
              }
              .article-1-page .hr-prose > h3,
              .article-1-page .a2-career-block h3 {
                font-size: 18px !important;
                line-height: 1.3 !important;
              }
              .article-1-page .a2-hero-intro-h2 {
                font-size: 19px !important;
                line-height: 1.3 !important;
              }
              .article-1-page .bsc-hero__intro,
              .article-1-page .article-1-opening-prose,
              .article-1-page .article-1-opening-prose p,
              .article-1-page .a2-hero-intro > p,
              .article-1-page .hr-prose > p,
              .article-1-page .a2-career-block > p,
              .article-1-page .a2-career-overview p,
              .article-1-page .a2-edu-body p,
              .article-1-page .a2-conclusion-body p {
                font-size: 15.5px !important;
                line-height: 1.65 !important;
              }
            }
            /* Justify all body/card/list text content across desktop, tablet, and mobile (Articles 1-7) */
            .article-1-page .bsc-hero__intro,
            .article-1-page .article-1-opening-prose,
            .article-1-page .article-1-opening-prose p,
            .article-1-page .a2-hero-intro > p,
            .article-1-page .hr-prose p:not(.a2-step-title),
            .article-1-page .hr-prose li,
            .article-1-page .a1-callout-body p,
            .article-1-page .a1-step-body p,
            .article-1-page .a2-edu-body p,
            .article-1-page .a2-conclusion-body p,
            .article-1-page .a2-career-overview p,
            .article-1-page .a2-point-card p,
            .article-1-page .a2-skill-card p,
            .article-1-page .a2-role-card p,
            .article-1-page .a2-icon-card p,
            .article-1-page .a2-big-card p,
            .article-1-page .a2-step-body p,
            .article-1-page .a2-org-item p,
            .article-1-page .faq__item .acc-body p {
              text-align: justify !important;
              text-justify: auto !important;
              -webkit-hyphens: auto;
              hyphens: auto;
              word-spacing: normal;
            }
            @media (max-width: 720px) {
              .article-1-page .a1-table-wrap,
              .article-1-page .a2-table-wrap {
                overflow-x: auto;
                -webkit-overflow-scrolling: touch;
                margin: 10px 0 20px;
              }
              .article-1-page .hr-table {
                table-layout: auto !important;
                font-size: 14px !important;
              }
              .article-1-page .hr-table th,
              .article-1-page .hr-table td {
                padding: 9px 10px !important;
                font-size: 14px !important;
                text-align: left !important;
                overflow-wrap: break-word;
              }
              .article-1-page .article-1-image-space {
                border-radius: 16px !important;
              }
              .article-1-page .a2-edu-card,
              .article-1-page .a1-callout-card {
                padding: 16px !important;
              }
              .article-1-page .faq__inner {
                padding-inline: 0 !important;
              }
              .article-1-page .a1-layout #programme-title {
                font-size: clamp(24px, 6.8vw, 34px);
                line-height: 1.1;
              }
              .article-1-page .a1-layout .a1-step-grid,
              .article-1-page .a1-layout .article-1-operations-grid,
              .article-1-page .a1-layout .article-1-passenger-grid {
                grid-template-columns: 1fr;
                grid-auto-rows: auto;
                gap: 14px;
              }
              .article-1-page .a1-layout .article-1-operations-card,
              .article-1-page .a1-layout .article-1-passenger-card,
              .article-1-page .a1-layout .a1-step-card {
                padding: 18px;
              }
              .article-1-page .a1-layout .article-1-delay-type,
              .article-1-page .a1-layout .article-1-airport-card,
              .article-1-page .a1-layout .hr-prose ul > li,
              .article-1-page .a1-layout .hr-prose ol > li {
                min-height: 0;
                padding: 12px 14px;
              }
            }
          `,
        }}
      />
      <DepartmentSeoBody html={fullLayout} />
    </PageMain>
  );
}
