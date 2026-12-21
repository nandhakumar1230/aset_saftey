import { classifyTraffic, departmentOf, isBot, parseUserAgent } from "@/lib/analytics/classify";
import { trackHit, type TrackHitInput } from "@/lib/analytics/track";
import { isDbConfigured } from "@/lib/db/env";

/**
 * First-party analytics ingest (components/Analytics.tsx sends here with sendBeacon). One hit per page view,
 * click, download or engagement flush. Bots are dropped; device, browser and OS come from the user agent and
 * location from Vercel's geo headers (no IP address is stored). The first hit of a session carries its
 * attribution, classified here into a channel.
 */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KINDS = new Set(["pageview", "click", "download", "engagement"]);
const CLICKS = new Set(["enquire", "phone", "whatsapp", "email"]);
const MAX_BODY = 4096;

const str = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
const path = (v: unknown) => {
  const p = str(v, 300);
  return p && p.startsWith("/") && !p.startsWith("//") ? p : null;
};
const geo = (h: Headers, k: string) => {
  const v = h.get(k);
  if (!v) return null;
  try {
    return decodeURIComponent(v).trim().slice(0, 80) || null;
  } catch {
    return v.trim().slice(0, 80) || null;
  }
};
const noContent = () => new Response(null, { status: 204 });

export async function POST(request: Request) {
  if (!isDbConfigured()) return noContent();
  const ua = request.headers.get("user-agent") ?? "";
  if (isBot(ua)) return noContent();

  const text = await request.text();
  if (text.length > MAX_BODY) return new Response(null, { status: 413 });
  let b: Record<string, unknown>;
  try {
    b = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!b || typeof b !== "object") return new Response(null, { status: 400 });

  const kind = String(b.t ?? "");
  const vid = String(b.v ?? "");
  const sid = String(b.s ?? "");
  const p = path(b.p);
  if (!KINDS.has(kind) || !UUID.test(vid) || !UUID.test(sid) || !p) return new Response(null, { status: 400 });

  let name: string | null = null;
  if (kind === "click") {
    name = str(b.n, 20);
    if (!name || !CLICKS.has(name)) return new Response(null, { status: 400 });
  } else if (kind === "download") name = "brochure";

  const hit: TrackHitInput = {
    kind,
    visitor_id: vid,
    session_id: sid,
    path: p,
    name,
    label: str(b.l, 120),
    department: departmentOf(p),
    engaged_ms: kind === "engagement" ? Math.max(0, Math.min(Number(b.ms) || 0, 1_800_000)) : 0,
  };

  // Session attribution (sent with the first hit of a session; harmless on later hits: the session row exists).
  const start = b.start && typeof b.start === "object" ? (b.start as Record<string, unknown>) : null;
  const h = request.headers;
  const { device, browser, os } = parseUserAgent(ua);
  const host = (h.get("host") ?? "").split(":")[0];
  const utm = (k: string) => str(start?.[k], 120);
  const t = classifyTraffic({
    referrer: str(start?.r, 500),
    utm_source: utm("utm_source"),
    utm_medium: utm("utm_medium"),
    utm_campaign: utm("utm_campaign"),
    gclid: utm("gclid"),
    fbclid: utm("fbclid"),
    siteHost: host,
  });
  Object.assign(hit, {
    referrer: t.referrerHost ? str(start?.r, 500) : null,
    referrer_host: t.referrerHost,
    channel: t.channel,
    source: t.source,
    medium: t.medium,
    campaign: utm("utm_campaign")?.toLowerCase() ?? null,
    term: utm("utm_term"),
    content: utm("utm_content"),
    landing_page: path(start?.land) ?? p,
    device,
    browser,
    os,
    country: geo(h, "x-vercel-ip-country"),
    region: geo(h, "x-vercel-ip-country-region"),
    city: geo(h, "x-vercel-ip-city"),
  });
  const width = Number(start?.w);
  if (start && Number.isFinite(width) && width > 0 && width < 10000) hit.meta = { screen_width: Math.round(width), new_visitor_cookie: start.nv === true };

  const ok = await trackHit(hit);
  if (!ok) {
    return new Response(null, { status: 500 });
  }
  return noContent();
}
