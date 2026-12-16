import sanitizeHtml from "sanitize-html";
import type { Block } from "./index";

/*
 * Articles written in the admin are stored as HTML (from the TipTap editor). On save and again on render the HTML
 * is cleaned against the allow-list below (exactly what the editor can produce), then turned into the same blocks
 * the 43 migrated articles use, so both kinds of article go through one renderer (components/blog/ArticleBody)
 * and look the same. Editing a migrated article goes the other way: its blocks become editor HTML.
 */

const SANITIZE: sanitizeHtml.IOptions = {
  allowedTags: ["h2", "h3", "p", "br", "strong", "em", "a", "ul", "ol", "li", "blockquote", "img", "table", "thead", "tbody", "tr", "th", "td"],
  allowedAttributes: { a: ["href", "target", "rel"], img: ["src", "alt", "width", "height"], ol: ["start"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https", "http"] },
  allowProtocolRelative: false,
  transformTags: { b: "strong", i: "em", h1: "h2", h4: "h3", h5: "h3", h6: "h3" },
  // Content of dropped elements (scripts, styles, iframes…) goes too, not just their tags.
  nonTextTags: ["script", "style", "textarea", "option", "noscript", "iframe", "object", "embed", "svg", "math", "template"],
  exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
};

/** Cleans editor HTML: only the tags and attributes the editor makes, safe link and image addresses. */
export function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, SANITIZE)
    .replace(/<a ([^>]*)>/g, (m, attrs: string) => {
      // External links open in a new tab, without giving the other site a handle on ours.
      const href = /href="([^"]*)"/.exec(attrs)?.[1] ?? "";
      return /^https?:/i.test(href) ? `<a href="${href}" target="_blank" rel="noopener noreferrer">` : `<a href="${href}">`;
    })
    .trim();
}

// ---------------------------------------------------------------- a small parser for sanitised HTML ----
// sanitize-html's output is well formed (every tag closed, attributes double-quoted, text escaped), so a
// tokenizer is enough to rebuild the tree.
type El = { tag: string; attrs: Record<string, string>; kids: (El | string)[] };
const VOID = new Set(["br", "img", "hr"]);

function parse(html: string): El {
  const root: El = { tag: "#root", attrs: {}, kids: [] };
  const stack = [root];
  const re = /<(\/?)([a-z0-9]+)((?:\s+[a-z-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/gi;
  for (let m; (m = re.exec(html)); ) {
    const top = stack[stack.length - 1];
    if (m[4] !== undefined) {
      top.kids.push(m[4]);
      continue;
    }
    const tag = m[2].toLowerCase();
    if (m[1]) {
      const i = stack.map((e) => e.tag).lastIndexOf(tag);
      if (i > 0) stack.length = i;
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of m[3].matchAll(/([a-z-]+)(?:="([^"]*)")?/gi)) attrs[a[1].toLowerCase()] = a[2] ?? "";
    const el: El = { tag, attrs, kids: [] };
    top.kids.push(el);
    if (!VOID.has(tag)) stack.push(el);
  }
  return root;
}

const attrsOf = (e: El) => Object.entries(e.attrs).map(([k, v]) => ` ${k}="${v}"`).join("");
const outer = (n: El | string): string => (typeof n === "string" ? n : VOID.has(n.tag) ? `<${n.tag}${attrsOf(n)}>` : `<${n.tag}${attrsOf(n)}>${inner(n)}</${n.tag}>`);
const inner = (e: El) => e.kids.map(outer).join("");
const els = (e: El) => e.kids.filter((k): k is El => typeof k !== "string");
const decode = (s: string) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const textOf = (n: El | string): string => (typeof n === "string" ? decode(n) : n.kids.map(textOf).join(""));
const blank = (html: string) => !html.replace(/<br>/g, "").replace(/&nbsp;/g, " ").trim();

/** A list item, quote or table cell holds paragraphs in the editor; the blocks hold their inline content. */
const flat = (e: El) =>
  e.kids
    .map((k) => (typeof k !== "string" && k.tag === "p" ? inner(k) : outer(k)))
    .filter((s) => !blank(s))
    .join("<br>");

/** Same style as the migrated articles' anchors: punctuation dropped, spaces to hyphens, at most 60 characters. */
export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[.,/]/g, " ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 60)
    .replace(/-+$/, "") || "section";

/** Images from our own blog folder keep using their 640/1600 px versions (the base name is what blocks store). */
const LOCAL_BLOG_IMG = /^\/assets\/img\/(blog-[a-z0-9-]+)\.webp$/;

function imgBlock(e: El): Block {
  const local = LOCAL_BLOG_IMG.exec(e.attrs.src ?? "");
  const num = (v?: string) => (v && /^\d+$/.test(v) ? Number(v) : null);
  return { t: "img", src: local ? local[1] : e.attrs.src, w: num(e.attrs.width), h: num(e.attrs.height), alt: decode(e.attrs.alt ?? "") };
}

/** Sanitised article HTML as blocks (headings get ids for the table of contents). */
export function htmlToBlocks(html: string): Block[] {
  const out: Block[] = [];
  const ids = new Map<string, number>();
  const uid = (text: string) => {
    const base = headingId(text);
    const n = (ids.get(base) ?? 0) + 1;
    ids.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };
  for (const n of parse(sanitizePostHtml(html)).kids) {
    if (typeof n === "string") {
      if (n.trim()) out.push({ t: "p", html: n.trim() });
      continue;
    }
    switch (n.tag) {
      case "h2":
      case "h3":
        if (!blank(inner(n))) out.push({ t: n.tag, html: inner(n), id: uid(textOf(n)) });
        break;
      case "p": {
        // An image dropped inside a paragraph becomes its own figure.
        let run: (El | string)[] = [];
        const flush = () => {
          const h = run.map(outer).join("").trim();
          if (!blank(h)) out.push({ t: "p", html: h.replace(/^(<br>)+|(<br>)+$/g, "") });
          run = [];
        };
        for (const k of n.kids) {
          if (typeof k !== "string" && k.tag === "img") {
            flush();
            out.push(imgBlock(k));
          } else run.push(k);
        }
        flush();
        break;
      }
      case "blockquote":
        if (!blank(flat(n))) out.push({ t: "quote", html: flat(n) });
        break;
      case "ul":
      case "ol": {
        const items = els(n)
          .filter((li) => li.tag === "li")
          .map(flat)
          .filter((s) => !blank(s));
        const start = n.tag === "ol" && /^\d+$/.test(n.attrs.start ?? "") && Number(n.attrs.start) > 1 ? Number(n.attrs.start) : undefined;
        if (items.length) out.push(start ? { t: n.tag, items, start } : { t: n.tag, items });
        break;
      }
      case "table": {
        const rows: string[][] = [];
        const walk = (e: El) =>
          els(e).forEach((c) => {
            if (c.tag === "tr") rows.push(els(c).filter((td) => td.tag === "td" || td.tag === "th").map(flat));
            else if (c.tag === "thead" || c.tag === "tbody") walk(c);
          });
        walk(n);
        if (rows.length) out.push({ t: "table", rows });
        break;
      }
      case "img":
        out.push(imgBlock(n));
        break;
      default:
        if (!blank(inner(n))) out.push({ t: "p", html: inner(n) });
    }
  }
  return out;
}

/** Blocks as editor HTML (for editing a migrated article). */
export function blocksToHtml(blocks: Block[]): string {
  const p = (h: string) => `<p>${h}</p>`;
  return blocks
    .map((b) => {
      switch (b.t) {
        case "h2":
        case "h3":
          return `<${b.t}>${b.html}</${b.t}>`;
        case "p":
          return p(b.html);
        case "quote":
          return `<blockquote>${p(b.html)}</blockquote>`;
        case "ul":
        case "ol":
          return `<${b.t}${b.start ? ` start="${b.start}"` : ""}>${b.items.map((i) => `<li>${p(i)}</li>`).join("")}</${b.t}>`;
        case "table": {
          const [head, ...rows] = b.rows;
          const tr = (cells: string[], tag: "th" | "td") => `<tr>${cells.map((c) => `<${tag}>${c}</${tag}>`).join("")}</tr>`;
          return `<table><tbody>${tr(head, "th")}${rows.map((r) => tr(r, "td")).join("")}</tbody></table>`;
        }
        case "img": {
          const src = /^(https?:|\/)/.test(b.src) ? b.src : `/assets/img/${b.src}.webp`;
          const esc = b.alt.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
          return `<img src="${src}" alt="${esc}"${b.w ? ` width="${b.w}"` : ""}${b.h ? ` height="${b.h}"` : ""}>`;
        }
      }
    })
    .join("");
}

/** Words of running text (for reading time and structured data). */
export function wordCount(blocks: Block[]) {
  const text = blocks
    .map((b) => {
      if ("items" in b) return b.items.join(" ");
      if ("rows" in b) return b.rows.flat().join(" ");
      return "html" in b ? b.html : "";
    })
    .join(" ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ");
  return text.split(/\s+/).filter(Boolean).length;
}

/** Minutes to read, at about 220 words a minute. */
export const readingMinutes = (words: number) => Math.max(1, Math.round(words / 220));
