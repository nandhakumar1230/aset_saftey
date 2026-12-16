/*
 * Pure helpers for first-party analytics (no imports, so they run under `node --test` as plain TypeScript):
 * traffic channel, course department, device / browser / OS and bot detection. Used by app/api/t/route.ts and
 * tested in classify.test.mjs.
 */

export type Channel = "Organic Search" | "Paid Search" | "Social" | "Paid Social" | "Email" | "Referral" | "Direct" | "Other";

export type Attribution = {
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  gclid?: string | null;
  fbclid?: string | null;
  /** The site's own host: a referrer from it is not a source. */
  siteHost?: string | null;
};

const SEARCH = ["google", "bing", "yahoo", "duckduckgo", "baidu", "yandex", "ecosia", "startpage", "qwant", "naver", "ask", "aol", "brave", "sogou", "seznam"];
const SOCIAL = [
  "facebook", "fb", "instagram", "ig", "linkedin", "lnkd", "youtube", "youtu", "twitter", "x", "t.co", "whatsapp", "wa",
  "telegram", "pinterest", "reddit", "quora", "snapchat", "threads", "tiktok", "sharechat", "moj", "messenger",
];
const SOCIAL_HOSTS = ["t.co", "lnkd.in", "youtu.be", "wa.me", "fb.me", "m.me", "pin.it", "l.instagram.com", "lm.facebook.com", "l.facebook.com"];
const MAIL_HOSTS = ["mail.google.com", "outlook.live.com", "outlook.office.com", "outlook.office365.com", "mail.yahoo.com", "mail.zoho.com", "mail.zoho.in"];
const PAID_MEDIUM = /^(cpc|ppc|cpm|cpv|cpa|paid|paidsearch|paid[-_ ]?search|paid[-_ ]?social|paidsocial|display|banner|ads?|sponsored|retargeting|remarketing)$/;

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

/** Hostname of a URL without "www." ("" when it isn't a URL). */
export function hostOf(url?: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** The registrable-ish name of a host: "m.facebook.com" → "facebook", "google.co.in" → "google". */
function brandOf(host: string): string {
  const parts = host.split(".").filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "";
  // Strip the public suffix (one or two labels, e.g. com, co.in, ac.in).
  const two = parts.slice(-2).join(".");
  const secondLevel = /^(co|com|ac|org|net|gov|edu|gen|firm|ind|ltd|nic|res)\.[a-z]{2}$/.test(two);
  const rest = parts.slice(0, secondLevel ? -2 : -1);
  return rest[rest.length - 1] ?? "";
}

const isIn = (list: string[], v: string) => list.includes(v);
const isSearchHost = (host: string) => isIn(SEARCH, brandOf(host)) || /(^|\.)search\./.test(host);
const isSocialHost = (host: string) => isIn(SOCIAL_HOSTS, host) || isIn(SOCIAL, brandOf(host));
const isMailHost = (host: string) => isIn(MAIL_HOSTS, host) || /^(webmail|mail)\./.test(host);

/**
 * Channel and source for a session, from its referrer, UTM parameters and ad click ids (Google's gclid, Meta's
 * fbclid). Source is utm_source when given, otherwise the referrer's host ("(direct)" for none).
 */
export function classifyTraffic(a: Attribution): { channel: Channel; source: string; medium: string | null; referrerHost: string | null } {
  const site = norm(a.siteHost).replace(/^www\./, "");
  let refHost = hostOf(a.referrer);
  if (refHost && site && (refHost === site || refHost.endsWith(`.${site}`))) refHost = "";
  const src = norm(a.utm_source);
  const medium = norm(a.utm_medium);
  const source = src || refHost || "(direct)";
  const by = src || refHost;
  const out = (channel: Channel) => ({ channel, source, medium: medium || null, referrerHost: refHost || null });

  const srcIsSearch = Boolean(by) && (isIn(SEARCH, by) || isSearchHost(by));
  const srcIsSocial = Boolean(by) && (isIn(SOCIAL, by) || isSocialHost(by));
  const paid = PAID_MEDIUM.test(medium);

  if (a.gclid) return { ...out("Paid Search"), source: src || "google" };
  if (a.fbclid && (paid || src)) return { ...out("Paid Social"), source: src || "facebook" };
  if (paid) {
    if (/social/.test(medium) || srcIsSocial) return out("Paid Social");
    if (srcIsSearch || /search|cpc|ppc/.test(medium)) return out("Paid Search");
    return out("Other");
  }
  if (medium === "email" || medium === "e-mail" || medium === "newsletter" || src === "newsletter" || (!src && refHost && isMailHost(refHost))) return out("Email");
  if (/social/.test(medium) || srcIsSocial || a.fbclid) return { ...out("Social"), source: source === "(direct)" ? "facebook" : source };
  if (medium === "organic" || srcIsSearch) return out("Organic Search");
  if (medium === "referral" || (refHost && !src)) return out("Referral");
  if (src || medium) return out("Other");
  return out("Direct");
}

export const DEPARTMENTS = ["aviation", "logistics", "fire-safety", "management", "commerce", "hotel-management"] as const;
export type Department = (typeof DEPARTMENTS)[number];

/** The course department a page belongs to (its first path segment), or null. */
export function departmentOf(path: string): Department | null {
  const seg = path.split(/[?#]/)[0].split("/")[1]?.toLowerCase() ?? "";
  return (DEPARTMENTS as readonly string[]).includes(seg) ? (seg as Department) : null;
}

const BOT = /bot|crawl|spider|slurp|scrap|fetch|preview|monitor|uptime|lighthouse|pagespeed|headless|phantom|puppeteer|playwright|selenium|wget|curl|python|httpclient|okhttp|axios|node-fetch|go-http|java\/|libwww|facebookexternalhit|embedly|quora link|bingpreview|vercel|datadog|pingdom|statuscake|semrush|ahrefs|mj12|dotbot|petal|bytespider|gptbot|claude|perplexity|ccbot/i;

/** Whether a user agent is a bot, crawler, link previewer or script (empty user agents count as bots). */
export const isBot = (ua?: string | null) => !ua || ua.length < 20 || BOT.test(ua);

/** Device type, browser and operating system from a user agent (a small parser, enough for the dashboard). */
export function parseUserAgent(ua: string): { device: "Mobile" | "Tablet" | "Desktop"; browser: string; os: string } {
  const tablet = /iPad|Tablet|PlayBook|Silk|Kindle|SM-T\d|Tab\b/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
  const mobile = !tablet && /Mobi|iPhone|iPod|Android|Windows Phone|Opera Mini|IEMobile|BlackBerry/i.test(ua);
  const device = tablet ? "Tablet" : mobile ? "Mobile" : "Desktop";

  const os = /Windows NT|Windows Phone|Win64|Win32/i.test(ua)
    ? "Windows"
    : /iPhone|iPad|iPod/i.test(ua)
      ? "iOS"
      : /Android/i.test(ua)
        ? "Android"
        : /CrOS/i.test(ua)
          ? "ChromeOS"
          : /Mac OS X|Macintosh/i.test(ua)
            ? "macOS"
            : /Linux/i.test(ua)
              ? "Linux"
              : "Other";

  // Order matters: most browsers also claim to be Chrome and Safari.
  const browser = /SamsungBrowser/i.test(ua)
    ? "Samsung Internet"
    : /Edg(e|A|iOS)?\//i.test(ua)
      ? "Edge"
      : /OPR\/|Opera/i.test(ua)
        ? "Opera"
        : /UCBrowser/i.test(ua)
          ? "UC Browser"
          : /FBAN|FBAV|Instagram/i.test(ua)
            ? "In-app (Meta)"
            : /Firefox|FxiOS/i.test(ua)
              ? "Firefox"
              : /Chrome|CriOS/i.test(ua)
                ? "Chrome"
                : /Safari/i.test(ua)
                  ? "Safari"
                  : "Other";
  return { device, browser, os };
}
