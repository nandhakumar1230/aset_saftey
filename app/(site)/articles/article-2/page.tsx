import type { Metadata } from "next";
import { pageMeta } from "@/lib/meta";
import Article1Page, { generateMetadata as article1GenerateMetadata } from "../article-1/page";
import { ArticleReveal } from "./ArticleReveal";
import { article2Html } from "./content";

export function generateMetadata(): Metadata {
  const base = article1GenerateMetadata();
  return {
    ...base,
    ...pageMeta(
      "Beyond the Cockpit: 10 Exciting Career Opportunities in Aviation Other Than Becoming a Pilot | ASET College",
      "Explore ten aviation career opportunities beyond becoming a pilot.",
      "/articles/article-2",
    ),
  };
}

const ICONS = {
  radar: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>`,
  wrench: `<svg viewBox="0 0 24 24"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/></svg>`,
  building: `<svg viewBox="0 0 24 24"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1m4 0h1m-6 4h1m4 0h1m-5 8v-4h4v4"/></svg>`,
  compass: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z"/></svg>`,
  luggage: `<svg viewBox="0 0 24 24"><rect x="4" y="7" width="16" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M9 7v13m6-13v13"/></svg>`,
  shieldCheck: `<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-5"/></svg>`,
  lock: `<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1"/></svg>`,
  package: `<svg viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m12 12 8-4.5M12 12v9M12 12 4 7.5M8 5.25l8 4.5"/></svg>`,
  trending: `<svg viewBox="0 0 24 24"><path d="M3 17l6-6 4 4 7-7"/><path d="M14 8h6v6"/></svg>`,
  users: `<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-1.5A5.5 5.5 0 0 1 14 18.5V20M16 20v-1a4 4 0 0 1 5-3.87"/></svg>`,
  check: `<svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-9"/></svg>`,
  graduation: `<svg viewBox="0 0 24 24"><path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5M22 10v6"/></svg>`,
  planeTakeoff: `<svg viewBox="0 0 24 24"><path d="M2 22h20"/><path d="M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.41 2.41 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z"/></svg>`,
  planeLanding: `<svg viewBox="0 0 24 24"><path d="M2 22h20"/><path d="M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38Z"/></svg>`,
  clipboard: `<svg viewBox="0 0 24 24"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 14h6M9 18h4"/></svg>`,
  message: `<svg viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/></svg>`,
  cpu: `<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4M18 9h4m-4 6h4"/></svg>`,
  lightbulb: `<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 2a7 7 0 0 0-4 12.74V16h8v-1.26A7 7 0 0 0 12 2Z"/></svg>`,
  briefcase: `<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/></svg>`,
  barChart: `<svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16M8 15v-4m4 4V8m4 7v-3"/></svg>`,
  globe: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14.5 14.5 0 0 1 0 18 14.5 14.5 0 0 1 0-18Z"/></svg>`,
  alert: `<svg viewBox="0 0 24 24"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4m0 4h.01"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><path d="m12 3 2.78 5.63L21 9.54l-4.5 4.38 1.06 6.19L12 17.18l-5.56 2.93L7.5 13.92 3 9.54l6.22-.91L12 3Z"/></svg>`,
  arrowUpRight: `<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>`,
  helpCircle: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 2.5-3 4m0 3h.01"/></svg>`,
  landmark: `<svg viewBox="0 0 24 24"><path d="M3 21h18M4 10h16M12 3l8 4H4l8-4ZM6 10v7m4-7v7m4-7v7m4-7v7"/></svg>`,
  clock: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
} as const;

function stripTags(value: string) {
  return value.replace(/<[^>]+>/g, "").trim();
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function extractParagraphs(html: string): string[] {
  return [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
}

function groupParagraphs(paras: string[], maxChars = 360, maxSentences = 3): string {
  const cleaned = paras.map((p) => p.trim()).filter(Boolean);
  if (cleaned.length <= 1) return cleaned.map((p) => `<p>${p}</p>`).join("");
  const groups: string[] = [];
  let bucket: string[] = [];
  let bucketLen = 0;

  for (const text of cleaned) {
    const projected = bucketLen + (bucket.length ? 1 : 0) + text.length;
    if (bucket.length > 0 && (bucket.length >= maxSentences || projected > maxChars)) {
      groups.push(`<p>${bucket.join(" ")}</p>`);
      bucket = [text];
      bucketLen = text.length;
    } else {
      bucket.push(text);
      bucketLen = projected;
    }
  }
  if (bucket.length) groups.push(`<p>${bucket.join(" ")}</p>`);
  return groups.join("");
}

function groupPlainProseRuns(html: string, maxChars = 360, maxSentences = 3): string {
  return html.replace(/(?:<p>[\s\S]*?<\/p>\s*){2,}/g, (run) => {
    const paras = extractParagraphs(run);
    return groupParagraphs(paras, maxChars, maxSentences);
  });
}

function renderPointCards(items: string[], variant: "numbered" | "skill" = "numbered") {
  if (variant === "skill") {
    return `<div class="a2-skill-grid">${items
      .map(
        (text) =>
          `<article class="a2-skill-card"><span class="a2-skill-icon" aria-hidden="true">${ICONS.check}</span><p>${text}</p></article>`,
      )
      .join("")}</div>`;
  }
  return `<div class="a2-point-grid">${items
    .map(
      (text, idx) =>
        `<article class="a2-point-card"><span class="a2-point-num" aria-hidden="true">${pad2(idx + 1)}</span><p>${text}</p></article>`,
    )
    .join("")}</div>`;
}

function renderRoleGrid(items: string[]) {
  return `<div class="a2-role-grid">${items
    .map(
      (text, idx) =>
        `<article class="a2-role-card"><span class="a2-role-step" aria-hidden="true">${pad2(idx + 1)}</span><p>${text}</p></article>`,
    )
    .join("")}</div>`;
}

function formatIntroSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>)([\s\S]*?)(<\/h2>)([\s\S]*)$/);
  if (!h2Match) return { heroIntroHtml: "", bodyHtml: groupPlainProseRuns(chunk, 360, 3) };
  const [, , h2Inner, , rest] = h2Match;
  const qaPattern =
    /<p>Can you build a career in aviation without becoming a pilot\?<\/p>\s*<p>Absolutely\.<\/p>/;
  const qaMatch = rest.match(qaPattern);
  if (!qaMatch || qaMatch.index === undefined) {
    return { heroIntroHtml: "", bodyHtml: groupPlainProseRuns(chunk, 360, 3) };
  }
  const beforeQa = groupPlainProseRuns(rest.slice(0, qaMatch.index), 360, 3);
  const afterQa = rest.slice(qaMatch.index + qaMatch[0].length);
  const afterParas = extractParagraphs(afterQa);
  const groupedAfter = afterParas.length
    ? groupParagraphs([`<strong>Absolutely.</strong> ${afterParas[0]}`, ...afterParas.slice(1)], 360, 3)
    : `<p><strong>Absolutely.</strong></p>`;

  const heroIntroHtml = `<div class="a2-hero-intro"><h2 class="a2-hero-intro-h2">${h2Inner}</h2>${beforeQa}</div>`;
  const bodyHtml = `<h3 class="a2-intro-subhead">Can you build a career in aviation without becoming a pilot?</h3>${groupedAfter}`;
  return { heroIntroHtml, bodyHtml };
}

function formatCareerSection(chunk: string) {
  const h2Match = chunk.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Attrs, h2Inner, body] = h2Match;
  const header = `<h2${h2Attrs} class="a2-career-h2">${h2Inner}</h2>`;

  const subChunks = body.split(/(?=<h3\b)/).filter((s) => s.trim());
  const formattedSubs = subChunks
    .map((sub) => {
      const h3Match = sub.match(/^(<h3[^>]*>([\s\S]*?)<\/h3>)([\s\S]*)$/);
      if (!h3Match) return sub;
      const [, h3Html, h3Inner, subBody] = h3Match;
      const title = stripTags(h3Inner);
      const paras = extractParagraphs(subBody);

      if (/^What Does/i.test(title)) {
        return `<div class="a2-career-block a2-career-overview">${h3Html}${groupParagraphs(paras, 360, 3)}</div>`;
      }

      if (/^Key Responsibilities/i.test(title)) {
        return `<div class="a2-career-block">${h3Html}${renderPointCards(paras, "numbered")}</div>`;
      }

      if (/^Educational Qualifications/i.test(title)) {
        return `<div class="a2-edu-card"><div class="a2-edu-head"><span class="a2-edu-icon" aria-hidden="true">${ICONS.graduation}</span>${h3Html}</div><div class="a2-edu-body">${groupParagraphs(paras, 380, 3)}</div></div>`;
      }

      if (/^Essential Skills/i.test(title)) {
        return `<div class="a2-career-block">${h3Html}${renderPointCards(paras, "skill")}</div>`;
      }

      if (/^Career Opportunities and Progression/i.test(title)) {
        const colonIdx = paras.findIndex((p) => p.includes(":"));
        if (colonIdx === 0) {
          const splitAt = paras[0].indexOf(":");
          const lead = paras[0].slice(0, splitAt + 1);
          const firstItem = paras[0].slice(splitAt + 1);
          const allAfter = [firstItem, ...paras.slice(1)];
          const closingPattern =
            /^(Career progression|Opportunities may|With the appropriate|Employment opportunities|Specific eligibility)/i;
          const closingIdx = allAfter.findIndex((p) => closingPattern.test(p.trim()));
          const roleItems = closingIdx >= 0 ? allAfter.slice(0, closingIdx) : allAfter;
          const closingItems = closingIdx >= 0 ? allAfter.slice(closingIdx) : [];
          return `<div class="a2-career-block a2-career-progression">${h3Html}<p class="a2-role-lead">${lead}</p>${renderRoleGrid(roleItems)}${closingItems.length ? `<div class="a2-role-note-wrap">${groupParagraphs(closingItems, 380, 3)}</div>` : ""}</div>`;
        }
        return `<div class="a2-career-block">${h3Html}${groupParagraphs(paras, 380, 3)}</div>`;
      }

      return `<div class="a2-career-block">${h3Html}${groupParagraphs(paras, 380, 3)}</div>`;
    })
    .join("");

  return `${header}${formattedSubs}`;
}

function formatWorkTogetherSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const parts = body.split(/(?=<h3\b)/);
  const intro = groupPlainProseRuns(parts[0] ?? "", 360, 3);
  const stages = parts.slice(1);
  const stageIcons = [ICONS.clipboard, ICONS.planeTakeoff, ICONS.clock, ICONS.planeLanding];

  const trailing: string[] = [];
  const cards = stages.map((stage, idx) => {
    const h3Match = stage.match(/^(<h3[^>]*>[\s\S]*?<\/h3>)([\s\S]*)$/);
    if (!h3Match) return "";
    const [, h3Html, stageBody] = h3Match;
    const paras = extractParagraphs(stageBody);
    const trailingIdx = paras.findIndex((p) => /^This example shows/i.test(p.trim()));
    const cardParas = trailingIdx >= 0 ? paras.slice(0, trailingIdx) : paras;
    if (trailingIdx >= 0) {
      trailing.push(...paras.slice(trailingIdx));
    }
    const pointsHtml = `<div class="a2-stage-points">${cardParas
      .map((p) => `<div class="a2-stage-point"><span class="a2-stage-dot" aria-hidden="true"></span><p>${p}</p></div>`)
      .join("")}</div>`;
    return `<article class="a2-icon-card a2-stage-card"><span class="a2-icon-badge" aria-hidden="true">${stageIcons[idx] ?? ICONS.compass}</span>${h3Html}${pointsHtml}</article>`;
  });

  return `${h2Html}${intro}<div class="a2-icon-grid">${cards.join("")}</div>${groupParagraphs(trailing, 360, 3)}`;
}

function parseByAnchors(raw: string, anchors: readonly string[]): string[] | null {
  const cells: string[] = [];
  let cursor = 0;
  for (let i = 0; i < anchors.length; i++) {
    const anchor = anchors[i];
    const start = raw.indexOf(anchor, cursor);
    if (start < 0) return null;
    if (i < anchors.length - 1) {
      const nextStart = raw.indexOf(anchors[i + 1], start + anchor.length);
      if (nextStart < 0) return null;
      cells.push(raw.slice(start, nextStart));
      cursor = nextStart;
    } else {
      cells.push(raw.slice(start));
    }
  }
  return cells;
}

function formatComparisonTableSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const paras = extractParagraphs(body);
  if (paras.length < 3) return chunk;
  const raw = paras[2];

  const anchors = [
    "Career category",
    "Example roles",
    "Typical professional focus",
    "Technical",
    "Aircraft Maintenance Engineer",
    "Aircraft systems, engineering and maintenance",
    "Air traffic services",
    "Air Traffic Controller",
    "Aircraft movement coordination",
    "Flight operations",
    "Flight Dispatcher",
    "Flight planning and operational control",
    "Airport operations",
    "Airport Operations Manager",
    "Airport facilities and operational coordination",
    "Ground services",
    "Passenger Services Manager",
    "Passenger and aircraft ground services",
    "Safety and compliance",
    "Aviation Safety Manager",
    "Risk, audits and safety procedures",
    "Security",
    "Aviation Security Manager",
    "Security procedures and supervision",
    "Logistics",
    "Air Cargo Manager",
    "Cargo movement and supply chains",
    "Commercial",
    "Revenue Management Analyst",
    "Pricing, demand and financial performance",
    "Customer-facing",
    "Cabin Crew",
    "Passenger safety and in-flight service",
  ] as const;

  const cells = parseByAnchors(raw, anchors);
  if (!cells || cells.join("") !== raw) return chunk;

  const head = cells
    .slice(0, 3)
    .map((c) => `<th>${c}</th>`)
    .join("");
  const rows: string[] = [];
  for (let i = 3; i < cells.length; i += 3) {
    rows.push(
      `<tr><td><span class="a2-cat-pill">${cells[i]}</span></td><td>${cells[i + 1]}</td><td>${cells[i + 2]}</td></tr>`,
    );
  }
  return `${h2Html}${groupParagraphs([paras[0], paras[1]], 360, 3)}<div class="a2-table-wrap"><table class="hr-table a2-compare-table"><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

function formatInterestsSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const paras = extractParagraphs(body);
  const icons = [
    ICONS.wrench,
    ICONS.radar,
    ICONS.building,
    ICONS.barChart,
    ICONS.users,
    ICONS.shieldCheck,
  ];
  const cards: string[] = [];
  const trailing: string[] = [];
  let i = 0;
  while (i < paras.length) {
    if (paras[i].trim().endsWith("?") && i + 1 < paras.length) {
      const icon = icons[cards.length] ?? ICONS.compass;
      cards.push(
        `<article class="a2-big-card"><span class="a2-big-icon" aria-hidden="true">${icon}</span><h3>${paras[i]}</h3><p>${paras[i + 1]}</p></article>`,
      );
      i += 2;
    } else {
      trailing.push(paras[i]);
      i += 1;
    }
  }
  return `${h2Html}<div class="a2-big-grid">${cards.join("")}</div>${groupParagraphs(trailing, 360, 3)}`;
}

function formatCourseTableSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const paras = extractParagraphs(body);
  if (paras.length < 6) return chunk;

  const headerCells = parseByAnchors(paras[3], [
    "Programme",
    "Academic focus",
    "Related career areas",
    "B.",
  ]);
  const thirdRowCells = parseByAnchors(paras[5], [
    "Aviation",
    "Aviation concepts, industry operations and relevant technical or operational subjects, depending on the syllabus",
    "Airline operations support, ground operations, aviation administration and related entry-level roles",
    "BBA Airline and Airport Management",
    "Business administration, airline and airport operations, service management and organisational functions",
    "Airport operations support, passenger services, airline administration and ground operations",
    "MBA Airline and Airport Management",
    "Advanced management, business strategy, operational planning and organisational leadership",
    "Airline and airport management, commercial operations, business planning and management roles",
  ]);
  if (
    !headerCells ||
    headerCells.join("") !== paras[3] ||
    !thirdRowCells ||
    thirdRowCells.join("") !== paras[5]
  ) {
    return chunk;
  }

  const head = headerCells
    .slice(0, 3)
    .map((c) => `<th>${c}</th>`)
    .join("");
  const row1 = `<tr><td><strong>${headerCells[3]} ${paras[4]} ${thirdRowCells[0]}</strong></td><td>${thirdRowCells[1]}</td><td>${thirdRowCells[2]}</td></tr>`;
  const row2 = `<tr><td><strong>${thirdRowCells[3]}</strong></td><td>${thirdRowCells[4]}</td><td>${thirdRowCells[5]}</td></tr>`;
  const row3 = `<tr><td><strong>${thirdRowCells[6]}</strong></td><td>${thirdRowCells[7]}</td><td>${thirdRowCells[8]}</td></tr>`;

  return `${h2Html}${groupParagraphs([paras[0], paras[1], paras[2]], 380, 3)}<div class="a2-table-wrap"><table class="hr-table a2-course-table"><thead><tr>${head}</tr></thead><tbody>${row1}${row2}${row3}</tbody></table></div>`;
}

function formatDegreeVsLicenceSection(chunk: string) {
  const h2Match = chunk.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Attrs, h2Inner, body] = h2Match;
  const paras = extractParagraphs(body);
  if (paras.length < 7 || !paras[1].includes(":")) return chunk;
  const colonAt = paras[1].indexOf(":");
  const lead = paras[1].slice(0, colonAt + 1);
  const firstItem = paras[1].slice(colonAt + 1);
  const items = [firstItem, ...paras.slice(2, 6)];
  const closing = paras.slice(6);

  return `<h2${h2Attrs} class="a2-career-h2 a2-licence-h2">${h2Inner}</h2><p>${paras[0]}</p><p class="a2-role-lead">${lead}</p>${renderPointCards(items, "numbered")}${closing.map((p) => `<p>${p}</p>`).join("")}`;
}

function formatEssentialSkillsOverviewSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const paras = extractParagraphs(body);
  const skillSpecs = [
    { title: "Communication Skills", icon: ICONS.message },
    { title: "Technical and Operational Knowledge", icon: ICONS.wrench },
    { title: "Problem-Solving and Decision-Making", icon: ICONS.lightbulb },
    { title: "Teamwork and Coordination", icon: ICONS.users },
    { title: "Leadership and Management", icon: ICONS.briefcase },
    { title: "Digital and Analytical Skills", icon: ICONS.cpu },
    { title: "Safety Awareness and Professional Discipline", icon: ICONS.shieldCheck },
    { title: "Adaptability and Cultural Awareness", icon: ICONS.globe },
  ];

  // Reconstruct the exact paragraphs while stripping trailing "1.".."8." markers from the titles.
  const introEnd = paras[0].match(/^(.*?)(\d+\.)$/);
  if (!introEnd) return chunk;
  const introText = introEnd[1];

  const cards: string[] = [];
  let pIdx = 1;
  for (let s = 0; s < skillSpecs.length && pIdx < paras.length; s++) {
    const spec = skillSpecs[s];
    const first = paras[pIdx];
    if (!first.startsWith(spec.title)) return chunk;
    const cardParas: string[] = [];
    const bodyStart = first.slice(spec.title.length);
    const trailingNumMatch =
      s < skillSpecs.length - 1 ? bodyStart.match(/^(.*?)(\d+\.)$/) : null;
    if (trailingNumMatch) {
      cardParas.push(trailingNumMatch[1]);
      cards.push(
        `<article class="a2-icon-card a2-overview-skill-card"><span class="a2-icon-badge" aria-hidden="true">${spec.icon}</span><h3>${spec.title}</h3>${groupParagraphs(cardParas, 420, 4)}</article>`,
      );
      pIdx += 1;
      continue;
    }

    cardParas.push(bodyStart);
    pIdx += 1;
    while (pIdx < paras.length) {
      const nextSpec = skillSpecs[s + 1];
      if (nextSpec && paras[pIdx].startsWith(nextSpec.title)) break;
      const m =
        s < skillSpecs.length - 1 ? paras[pIdx].match(/^(.*?)(\d+\.)$/) : null;
      if (m) {
        cardParas.push(m[1]);
        pIdx += 1;
        break;
      }
      cardParas.push(paras[pIdx]);
      pIdx += 1;
    }

    cards.push(
      `<article class="a2-icon-card a2-overview-skill-card"><span class="a2-icon-badge" aria-hidden="true">${spec.icon}</span><h3>${spec.title}</h3>${groupParagraphs(cardParas, 420, 4)}</article>`,
    );
  }

  return `${h2Html}<p>${introText}</p><div class="a2-icon-grid">${cards.join("")}</div>`;
}

function formatPreparationStepsSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const parts = body.split(/(?=<h3\b)/);
  const intro = groupPlainProseRuns(parts[0] ?? "", 360, 3);
  const steps = parts.slice(1);

  const stepTitles = [
    "Identify Your Preferred Career Area",
    "Research the Actual Job Requirements",
    "Choose a Relevant Academic Programme",
    "Develop Practical Knowledge",
    "Improve Professional Communication",
    "Build Digital and Analytical Competence",
    "Follow Aviation Regulations and Industry Developments",
    "Prepare a Career-Focused CV",
  ];

  const cards = steps.map((step, idx) => {
    const h3Match = step.match(/^(<h3[^>]*>([\s\S]*?)<\/h3>)([\s\S]*)$/);
    if (!h3Match) return "";
    const [, h3Html, , stepBody] = h3Match;
    const paras = extractParagraphs(stepBody);
    const titlePrefix = stepTitles[idx] ?? "";
    let heading = h3Html;
    let bodyHtml = stepBody;

    if (paras.length > 0 && titlePrefix && paras[0].startsWith(titlePrefix)) {
      const restFirst = paras[0].slice(titlePrefix.length);
      heading = `<div class="a2-step-head"><div class="a2-step-titles">${h3Html}<p class="a2-step-title">${titlePrefix}</p></div></div>`;

      // Render Step 7 regulatory bodies as simple dot points (exact text preserved)
      if (idx === 6 && restFirst.includes(":")) {
        const colonAt = restFirst.indexOf(":");
        const lead = restFirst.slice(0, colonAt + 1);
        const firstBody = restFirst.slice(colonAt + 1);
        const bodies = [firstBody, ...paras.slice(1, 4)];
        const closing = paras.slice(4);
        bodyHtml = `<p>${lead}</p><div class="a2-org-list">${bodies
          .map(
            (b) =>
              `<div class="a2-org-item"><span class="a2-stage-dot" aria-hidden="true"></span><p>${b}</p></div>`,
          )
          .join("")}</div>${closing.map((p) => `<p>${p}</p>`).join("")}`;
      } else {
        bodyHtml = groupParagraphs([restFirst, ...paras.slice(1)], 420, 4);
      }
    }

    return `<article class="a2-step-card">${heading}<div class="a2-step-body">${bodyHtml}</div></article>`;
  });

  return `${h2Html}${intro}<div class="a2-step-grid">${cards.join("")}</div>`;
}

function formatMistakesSection(chunk: string) {
  const h2Match = chunk.match(/^(<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Html, body] = h2Match;
  const paras = extractParagraphs(body);
  const intro = paras.slice(0, 2);
  const items = paras.slice(2);

  const cards = items.map((item, idx) => {
    const numBadge = `<span class="a2-big-icon a2-big-num" aria-hidden="true">${pad2(idx + 1)}</span>`;
    const colonAt = item.indexOf(":");
    if (colonAt < 0) {
      return `<article class="a2-big-card a2-mistake-card">${numBadge}<p>${item}</p></article>`;
    }
    const label = item.slice(0, colonAt + 1);
    const desc = item.slice(colonAt + 1);
    return `<article class="a2-big-card a2-mistake-card">${numBadge}<h3>${label}</h3><p>${desc}</p></article>`;
  });

  return `${h2Html}${groupParagraphs(intro, 360, 3)}<div class="a2-big-grid a2-mistake-grid">${cards.join("")}</div>`;
}

function formatConclusionSection(chunk: string) {
  const h2Match = chunk.match(/^<h2([^>]*)>([\s\S]*?)<\/h2>([\s\S]*)$/);
  if (!h2Match) return chunk;
  const [, h2Attrs, h2Inner, body] = h2Match;
  return `<h2${h2Attrs} class="a2-conclusion-h2">${h2Inner}</h2><div class="a2-conclusion-body">${groupPlainProseRuns(body, 380, 3)}</div>`;
}

function formatArticle2Html(html: string): string {
  const layoutHtml = html.replace(
    'class="bsc-layout__main"',
    'class="bsc-layout__main article-2-layout"',
  );
  const marker = '<section class="bsc-section bsc-learning">';
  const markerIndex = layoutHtml.indexOf(marker);
  if (markerIndex < 0) return layoutHtml;
  const sectionEnd = layoutHtml.lastIndexOf("</section>");
  if (sectionEnd < markerIndex) return layoutHtml;
  const inner = layoutHtml.slice(markerIndex + marker.length, sectionEnd);
  const hrStart = inner.indexOf('<div class="hr-prose">');
  const bscWrapEnd = inner.lastIndexOf("</div>");
  const hrEnd = bscWrapEnd >= 0 ? inner.lastIndexOf("</div>", bscWrapEnd - 1) : -1;
  if (hrStart < 0 || hrEnd < hrStart) return layoutHtml;
  const prose = inner.slice(hrStart + '<div class="hr-prose">'.length, hrEnd);

  const chunks = prose.split(/(?=<h2\b)/).filter((c) => c.trim());
  let heroIntroHtml = "";
  const transformed = chunks
    .map((chunk) => {
      const h2Text = stripTags(chunk.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? "");

      if (/^Introduction:/i.test(h2Text)) {
        const { heroIntroHtml: introTop, bodyHtml } = formatIntroSection(chunk);
        heroIntroHtml = introTop;
        return bodyHtml;
      }
      if (/^Quick Overview:/i.test(h2Text)) {
        return groupPlainProseRuns(
          chunk.replace(
            /<table class="hr-table">[\s\S]*?<\/table>/,
            (tbl) => `<div class="a2-table-wrap">${tbl}</div>`,
          ),
          360,
          3,
        );
      }
      const careerNumMatch = h2Text.match(/^(\d+)\.\s/);
      if (careerNumMatch) {
        const idx = Number(careerNumMatch[1]) - 1;
        if (idx >= 0 && idx < 10) return formatCareerSection(chunk);
      }
      if (/^How Do These Aviation Professionals Work Together/i.test(h2Text)) {
        return formatWorkTogetherSection(chunk);
      }
      if (/^Aviation Career Comparison:/i.test(h2Text)) {
        return formatComparisonTableSection(chunk);
      }
      if (/^Which Career Path May Suit Your Interests\?/i.test(h2Text)) {
        return formatInterestsSection(chunk);
      }
      if (/^Which Aviation Course Can Support Your Career Goals\?/i.test(h2Text)) {
        return formatCourseTableSection(chunk);
      }
      if (/^Important: A Degree Is Not the Same/i.test(h2Text)) {
        return formatDegreeVsLicenceSection(chunk);
      }
      if (/^Essential Skills for Building a Career/i.test(h2Text)) {
        return formatEssentialSkillsOverviewSection(chunk);
      }
      if (/^How to Prepare for an Aviation Career/i.test(h2Text)) {
        return formatPreparationStepsSection(chunk);
      }
      if (/^Common Mistakes Students Should Avoid/i.test(h2Text)) {
        return formatMistakesSection(chunk);
      }
      if (/^Conclusion:/i.test(h2Text)) {
        return formatConclusionSection(chunk);
      }
      return chunk;
    })
    .join("");

  const withHeroIntro = heroIntroHtml
    ? layoutHtml.replace(/(<h1 id="programme-title">[\s\S]*?<\/h1>)/, `$1${heroIntroHtml}`)
    : layoutHtml;

  const nextMarkerIndex = withHeroIntro.indexOf(marker);
  const nextSectionEnd = withHeroIntro.lastIndexOf("</section>");
  if (nextMarkerIndex < 0 || nextSectionEnd < nextMarkerIndex) return withHeroIntro;
  const nextInner = withHeroIntro.slice(nextMarkerIndex + marker.length, nextSectionEnd);
  const nextHrStart = nextInner.indexOf('<div class="hr-prose">');
  const nextBscWrapEnd = nextInner.lastIndexOf("</div>");
  const nextHrEnd = nextBscWrapEnd >= 0 ? nextInner.lastIndexOf("</div>", nextBscWrapEnd - 1) : -1;
  if (nextHrStart < 0 || nextHrEnd < nextHrStart) return withHeroIntro;

  return (
    withHeroIntro.slice(0, nextMarkerIndex + marker.length) +
    nextInner.slice(0, nextHrStart + '<div class="hr-prose">'.length) +
    transformed +
    nextInner.slice(nextHrEnd) +
    withHeroIntro.slice(nextSectionEnd)
  );
}

const article2Css = `
  /* Hero balance for Article 2 (image box centered vertically between heading and intro, matching Article 1 size) */
  .article-2-page .article-2-layout .bsc-hero {
    min-height: 0;
    padding: 28px 32px 36px;
  }
  .article-2-page .article-2-layout .bsc-hero__grid {
    display: grid !important;
    grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.18fr) !important;
    column-gap: 32px;
    align-items: center !important;
    width: 100% !important;
    max-width: none !important;
    box-sizing: border-box;
  }
  .article-2-page .article-2-layout .bsc-hero__copy {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    text-align: left;
  }
  .article-2-page .article-2-layout .article-1-image-space {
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
  .article-2-page .article-2-layout .article-1-image-space img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    object-position: center;
  }
  .article-2-page .a2-hero-intro {
    margin-top: 18px;
    max-width: 100%;
  }
  .article-2-page .a2-hero-intro-h2 {
    margin: 0 0 12px !important;
    color: #181818;
    font-family: var(--f-display);
    font-size: clamp(20px, 1.9vw, 24px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.015em;
    text-align: left;
  }
  .article-2-page .a2-hero-intro > p {
    margin: 0 0 12px;
    color: #3b3838;
    font-size: 16.5px;
    line-height: 1.7;
    text-align: justify;
    text-justify: inter-word;
  }
  .article-2-page .a2-hero-intro > p:last-child {
    margin-bottom: 0;
  }
  .article-2-page .hr-prose h3.a2-intro-subhead {
    margin: 0 0 14px !important;
    color: #181818;
    font-family: var(--f-display);
    font-size: clamp(20px, 1.9vw, 24px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: -0.015em;
    text-align: left;
  }
  .article-2-page .hr-prose > p strong {
    color: #181818;
    font-weight: 700;
  }
  .article-2-page #programme-title {
    margin: 0;
    width: 100%;
    max-width: 100%;
    font: 700 clamp(28px, 2.8vw, 40px)/1.08 var(--f-cond);
    letter-spacing: -0.02em;
    text-transform: uppercase;
    text-align: left;
    color: #181818;
  }
  .article-2-page #programme-title .article-1-title-dark,
  .article-2-page #programme-title .article-1-title-red {
    display: block;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    text-align: left;
    white-space: normal;
    overflow-wrap: break-word;
    margin-top: 0;
  }
  .article-2-page #programme-title .article-1-title-dark {
    color: #181818;
  }
  .article-2-page #programme-title .article-1-title-red {
    color: #bd2d20;
  }
  @media (max-width: 700px) {
    .article-2-page #programme-title {
      font-size: clamp(26px, 6.8vw, 36px);
      line-height: 1.1;
    }
  }

  /* Flat bordered crimson table style */
  .article-2-page .a2-table-wrap {
    width: 100%;
    overflow-x: auto;
    margin: 8px 0 28px;
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }
  .article-2-page .a2-table-wrap .hr-table {
    width: 100%;
    margin: 0;
    border-collapse: collapse;
    table-layout: auto;
    font-size: 16px;
  }
  .article-2-page .a2-table-wrap .hr-table th,
  .article-2-page .a2-table-wrap .hr-table td {
    border: 1px solid #eadfdf;
    padding: 12px 14px;
    font-size: 16px;
    line-height: 1.5;
    text-align: left;
    vertical-align: top;
  }
  .article-2-page .a2-table-wrap .hr-table th {
    background: #b51e20;
    color: #fff;
    font-weight: 600;
  }
  .article-2-page .a2-table-wrap .hr-table td {
    background: #fff;
    color: #3b3838;
  }
  .article-2-page .a2-table-wrap .hr-table tr:nth-child(even) td {
    background: #faf6f3;
  }
  .article-2-page .a2-cat-pill {
    display: inline;
    padding: 0;
    border-radius: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  /* Career section heading divider */
  .article-2-page .hr-prose h2.a2-career-h2 {
    margin: 0 0 18px !important;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0e6e5;
  }
  .article-2-page .article-1-section-card:has(.a2-licence-h2) {
    border-left: 5px solid #b51e20;
  }
  .article-2-page .a2-career-block {
    margin-top: 22px;
  }
  .article-2-page .a2-career-block > h3 {
    margin: 0 0 12px;
    color: #181818;
    font-family: var(--f-display);
    font-size: 20px;
    font-weight: 700;
    line-height: 1.3;
  }

  /* Small numbered point cards (matching Article 1 delay/airport/list cards) */
  .article-2-page .a2-point-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 12px 0 18px;
  }
  .article-2-page .a2-point-card {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 76px;
    padding: 14px 16px;
    border: 1px solid rgba(28, 28, 28, 0.08);
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
    cursor: default;
  }
  .article-2-page .a2-point-card:hover {
    transform: translateY(-3px);
    border-color: rgba(215, 25, 32, 0.45);
    box-shadow: 0 14px 28px -20px rgba(181, 30, 32, 0.35);
  }
  .article-2-page .a2-point-num {
    flex: none;
    color: #d71920;
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    min-width: 24px;
  }
  .article-2-page .hr-prose .a2-point-card p {
    margin: 0;
    color: #3b3838;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 500;
    line-height: 1.4;
    text-align: left;
  }

  /* Compact check-icon skill cards (small card variety) */
  .article-2-page .a2-skill-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 12px 0 18px;
  }
  .article-2-page .a2-skill-card {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 76px;
    padding: 14px 16px;
    border: 1px solid rgba(28, 28, 28, 0.08);
    border-radius: 16px;
    background: #fffafa;
    box-shadow: 0 14px 30px -24px rgba(0, 0, 0, 0.4);
    transition: transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
  }
  .article-2-page .a2-skill-card:hover {
    transform: translateY(-2px);
    border-color: #e9c5c7;
    background: #fff;
  }
  .article-2-page .a2-skill-icon {
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: #fcebec;
    color: #a51e25;
    display: grid;
    place-items: center;
  }
  .article-2-page .a2-skill-icon svg {
    width: 17px;
    height: 17px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-2-page .hr-prose .a2-skill-card p {
    margin: 0;
    color: #202020;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
  }

  /* Education & Licensing soft accent box */
  .article-2-page .a2-edu-card {
    margin: 22px 0;
    padding: 22px 24px;
    border: 1px solid #f0e2e1;
    border-left: 4px solid #b51e20;
    border-radius: 16px;
    background: #faf6f3;
  }
  .article-2-page .a2-edu-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }
  .article-2-page .a2-edu-icon {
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
  .article-2-page .a2-edu-icon svg {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-2-page .a2-edu-head h3 {
    margin: 0 !important;
    color: #181818;
    font-size: 19px;
    font-weight: 700;
  }
  .article-2-page .a2-edu-body p:last-child {
    margin-bottom: 0;
  }

  /* Career role / employer progression small cards */
  .article-2-page .hr-prose p.a2-role-lead {
    margin: 0 0 12px;
    font-weight: 600;
    color: #202020;
  }
  .article-2-page .a2-role-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin: 10px 0 14px;
  }
  .article-2-page .a2-role-card {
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
  }
  .article-2-page .a2-role-card:hover {
    transform: translateY(-2px);
    border-color: rgba(215, 25, 32, 0.45);
  }
  .article-2-page .a2-role-step {
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: #fcebec;
    color: #b51e20;
    font-family: var(--f-cond);
    font-size: 16px;
    font-weight: 700;
    display: grid;
    place-items: center;
    line-height: 1;
  }
  .article-2-page .hr-prose .a2-role-card p {
    margin: 0;
    color: #202020;
    font-family: var(--f-display);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    text-align: left;
  }
  .article-2-page .a2-role-note-wrap p {
    margin-top: 10px;
    color: #555;
    font-size: 15.5px;
    line-height: 1.7;
  }
  .article-2-page .hr-prose > p,
  .article-2-page .a2-career-overview p,
  .article-2-page .a2-edu-body p,
  .article-2-page .a2-conclusion-body p {
    font-size: 16.5px;
    line-height: 1.72;
    margin: 0 0 14px;
    text-align: justify;
    text-justify: inter-word;
  }
  .article-2-page .a2-career-overview p:last-child,
  .article-2-page .a2-edu-body p:last-child,
  .article-2-page .a2-conclusion-body p:last-child {
    margin-bottom: 0;
  }

  /* White Icon Cards (matching Article 1 .article-1-operations-grid / .article-1-operations-card) */
  .article-2-page .a2-icon-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 22px;
    margin: 20px 0 18px;
  }
  .article-2-page .a2-icon-card {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    padding: 26px;
    border: 1px solid #eeeeee;
    border-radius: 16px;
    background: #fff;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.035);
    transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  }
  .article-2-page .a2-icon-card:hover {
    transform: translateY(-5px);
    border-color: #e9c5c7;
    box-shadow: 0 12px 28px rgba(90, 20, 25, 0.09);
  }
  .article-2-page .a2-icon-badge {
    width: 52px;
    height: 52px;
    display: grid;
    place-items: center;
    flex: none;
    margin-bottom: 18px;
    border-radius: 50%;
    background: #fcebec;
    color: #a51e25;
    transition: background-color 0.3s ease;
  }
  .article-2-page .a2-icon-card:hover .a2-icon-badge {
    background: #f8d8da;
  }
  .article-2-page .a2-icon-badge svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-2-page .a2-icon-card h3 {
    margin: 0 0 12px !important;
    color: #202020;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-2-page .hr-prose .a2-icon-card p {
    margin: 0;
    color: #666666;
    font-size: 15px;
    line-height: 1.7;
    text-align: left;
  }
  .article-2-page .hr-prose .a2-icon-card p + p {
    margin-top: 8px;
  }
  .article-2-page .a2-stage-points {
    display: grid;
    gap: 10px;
  }
  .article-2-page .a2-stage-point {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .article-2-page .a2-stage-dot {
    flex: none;
    width: 7px;
    height: 7px;
    margin-top: 8px;
    border-radius: 50%;
    background: #d71920;
  }
  .article-2-page .a2-skill-card-head {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 10px;
  }
  .article-2-page .a2-skill-card-head h3 {
    margin: 0 !important;
  }
  .article-2-page .a2-skill-card-num {
    flex: none;
    color: #d71920;
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
  }

  /* Red Gradient Cards (sized identically to reference .av-section-red .av-card) */
  .article-2-page .a2-big-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    align-items: stretch;
    gap: 22px;
    margin: 20px 0 18px;
  }
  .article-2-page .a2-big-card {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    padding: 26px;
    border: 0;
    border-radius: 16px;
    background: linear-gradient(165deg, #a11f24 0%, #6d1216 100%);
    box-shadow: 0 14px 30px rgba(90, 12, 16, 0.24);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
  .article-2-page .a2-big-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 18px 36px rgba(90, 12, 16, 0.34);
  }
  .article-2-page .a2-big-icon {
    flex: none;
    width: 52px;
    height: 52px;
    margin-bottom: 18px;
    border-radius: 50%;
    background: #fff;
    color: #a51e25;
    display: grid;
    place-items: center;
  }
  .article-2-page .a2-big-icon svg {
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .article-2-page .a2-big-num {
    font-family: var(--f-cond);
    font-size: 20px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.01em;
  }
  .article-2-page .a2-big-card h3 {
    margin: 0 0 12px !important;
    color: #fff !important;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-2-page .hr-prose .a2-big-card p {
    margin: 0;
    color: rgba(255, 255, 255, 0.92) !important;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.7;
    text-align: left;
  }
  .article-2-page .a2-mistake-grid .a2-big-card:last-child:nth-child(odd) {
    grid-column: auto;
  }

  /* Preparation Step Cards (matching clean white hover style of Article 2 icon cards) */
  .article-2-page .a2-step-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: stretch;
    width: 100%;
    gap: 22px;
    margin: 20px 0 18px;
  }
  .article-2-page .a2-step-card {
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
  .article-2-page .a2-step-card:hover {
    transform: translateY(-5px);
    border-color: #e9c5c7;
    box-shadow: 0 12px 28px rgba(90, 20, 25, 0.09);
  }
  .article-2-page .a2-step-head {
    margin-bottom: 12px;
  }
  .article-2-page .a2-step-titles {
    min-width: 0;
  }
  .article-2-page .a2-step-titles h3 {
    display: inline-block;
    margin: 0 0 10px !important;
    padding: 6px 13px;
    border-radius: 999px;
    background: linear-gradient(145deg, #b51e20 0%, #7e1719 100%);
    color: #fff;
    font-family: var(--f-cond);
    font-size: 13.5px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    line-height: 1;
  }
  .article-2-page .hr-prose .a2-step-titles p.a2-step-title {
    margin: 0;
    color: #202020;
    font-family: var(--f-display);
    font-size: 19px;
    font-weight: 700;
    line-height: 1.35;
    text-align: left;
  }
  .article-2-page .hr-prose .a2-step-body p {
    margin: 0;
    color: #666666;
    font-size: 15px;
    line-height: 1.7;
    text-align: left;
  }
  .article-2-page .hr-prose .a2-step-body p + p {
    margin-top: 8px;
  }
  .article-2-page .a2-org-list {
    display: grid;
    gap: 8px;
    margin: 10px 0 12px;
    padding-left: 4px;
  }
  .article-2-page .a2-org-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }
  .article-2-page .hr-prose .a2-org-item p {
    margin: 0;
    color: #3b3838;
    font-size: 15px;
    font-weight: 500;
    line-height: 1.5;
    text-align: left;
  }

  /* Conclusion card polish */
  .article-2-page .article-1-section-card:has(.a2-conclusion-h2) {
    background: linear-gradient(145deg, #fff6f5 0%, #faf6f3 100%);
    border-color: #eee2e1;
    border-bottom: 4px solid #b51e20;
  }
  .article-2-page .a2-conclusion-body > p:last-child {
    margin-bottom: 0;
  }

  @media (max-width: 1180px) {
    .article-2-page .article-2-layout .bsc-hero__grid {
      grid-template-columns: minmax(0, 1fr) !important;
      row-gap: 22px;
    }
    .article-2-page .article-2-layout .article-1-image-space {
      height: auto !important;
      min-height: 0 !important;
      transform: none !important;
    }
    .article-2-page .article-2-layout .article-1-image-space img {
      height: auto !important;
      object-fit: contain !important;
    }
  }

  @media (max-width: 720px) {
    .article-2-page #programme-title {
      font-size: clamp(24px, 6.8vw, 34px);
      line-height: 1.1;
    }
    .article-2-page .a2-point-grid,
    .article-2-page .a2-skill-grid,
    .article-2-page .a2-role-grid,
    .article-2-page .a2-icon-grid,
    .article-2-page .a2-big-grid,
    .article-2-page .a2-step-grid {
      grid-template-columns: 1fr;
      grid-auto-rows: auto;
      gap: 14px;
    }
    .article-2-page .a2-point-card,
    .article-2-page .a2-skill-card,
    .article-2-page .a2-role-card {
      min-height: 0;
      padding: 12px 14px;
    }
    .article-2-page .a2-icon-card,
    .article-2-page .a2-big-card,
    .article-2-page .a2-step-card {
      min-height: 0;
      padding: 18px;
    }
  }
`;

export default function Article2Page() {
  const formattedHtml = formatArticle2Html(article2Html);
  return (
    <>
      <Article1Page articleNumber={2} articleHtml={formattedHtml} />
      <ArticleReveal scope=".article-2-layout" />
      <style dangerouslySetInnerHTML={{ __html: article2Css }} />
    </>
  );
}
