import "server-only";
import { createSign } from "node:crypto";
import type { Range } from "@/lib/admin/range";

type Row = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] };
type Report = { rows?: Row[]; rowCount?: number };
export type GAReport = { metrics: number[]; pages: Row[]; channels: Row[]; locations: Row[]; devices: Row[]; events: Row[] };
export type GAResult = { status: "ready"; data: GAReport } | { status: "not-configured" | "unavailable" };

const encode = (input: string) => Buffer.from(input).toString("base64url");
async function token(email: string, privateKey: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = encode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = encode(JSON.stringify({ iss: email, scope: "https://www.googleapis.com/auth/analytics.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const unsigned = `${header}.${claims}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(privateKey.replace(/\\n/g, "\n"), "base64url");
  const body = new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` });
  const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error("Google authentication failed");
  const data = await res.json() as { access_token?: string };
  if (!data.access_token) throw new Error("Google token missing");
  return data.access_token;
}

/** Read-only, server-side GA4 reports. Credentials never reach the browser. */
export async function loadGA4(range: Range): Promise<GAResult> {
  const property = process.env.GA4_PROPERTY_ID?.trim();
  const email = process.env.GA4_CLIENT_EMAIL?.trim();
  const key = process.env.GA4_PRIVATE_KEY;
  if (!property || !email || !key) return { status: "not-configured" };
  if (!/^\d+$/.test(property)) return { status: "unavailable" };
  try {
    const access = await token(email, key);
    const report = async (dimensions: string[], metrics: string[], limit = 10): Promise<Report> => {
      const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runReport`, {
        method: "POST", headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
        body: JSON.stringify({ dateRanges: [{ startDate: range.fromDay, endDate: range.toDay }], dimensions: dimensions.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })), limit: String(limit), ...(dimensions.length ? { orderBys: [{ metric: { metricName: metrics[0] }, desc: true }] } : {}) }),
        cache: "no-store", signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error("Google Analytics report failed");
      return res.json() as Promise<Report>;
    };
    const [summary, pages, channels, locations, devices, events] = await Promise.all([
      report([], ["activeUsers", "sessions", "screenPageViews", "userEngagementDuration", "engagementRate", "newUsers", "averageSessionDuration"]),
      report(["pagePath"], ["screenPageViews"]),
      report(["sessionDefaultChannelGroup"], ["sessions"]),
      report(["country", "region", "city"], ["activeUsers"]),
      report(["deviceCategory"], ["sessions"]),
      report(["eventName"], ["eventCount"]),
    ]);
    return { status: "ready", data: { metrics: (summary.rows?.[0]?.metricValues ?? []).map((x) => Number(x.value)), pages: pages.rows ?? [], channels: channels.rows ?? [], locations: locations.rows ?? [], devices: devices.rows ?? [], events: events.rows ?? [] } };
  } catch {
    return { status: "unavailable" };
  }
}


export type GARealtimeRow = { label: string; count: number };
export type GARealtimeResult =
  | { status: "ready"; activeUsers: number; locations: GARealtimeRow[]; events: GARealtimeRow[]; fetchedAt: string }
  | { status: "not-configured" | "unavailable" };

/** Realtime uses its own API and schema. The default range is the last 30 minutes. */
export async function loadGA4Realtime(): Promise<GARealtimeResult> {
  const property = process.env.GA4_PROPERTY_ID?.trim();
  const email = process.env.GA4_CLIENT_EMAIL?.trim();
  const key = process.env.GA4_PRIVATE_KEY;
  if (!property || !email || !key) return { status: "not-configured" };
  if (!/^\d+$/.test(property)) return { status: "unavailable" };
  try {
    const access = await token(email, key);
    const report = async (dimensions: string[], metric: string): Promise<Report> => {
      const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${property}:runRealtimeReport`, {
        method: "POST",
        headers: { Authorization: `Bearer ${access}`, "Content-Type": "application/json" },
        body: JSON.stringify({ dimensions: dimensions.map((name) => ({ name })), metrics: [{ name: metric }], limit: "10", ...(dimensions.length ? { orderBys: [{ metric: { metricName: metric }, desc: true }] } : {}) }),
        cache: "no-store", signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) throw new Error("Google Analytics realtime report failed");
      return res.json() as Promise<Report>;
    };
    const [total, places, events] = await Promise.all([
      report([], "activeUsers"),
      report(["city", "country"], "activeUsers"),
      report(["eventName"], "eventCount"),
    ]);
    const rows = (result: Report): GARealtimeRow[] => (result.rows ?? []).map((row) => ({
      label: row.dimensionValues?.map((v) => v.value || "(not set)").join(" · ") || "(not set)",
      count: Number(row.metricValues?.[0]?.value ?? 0),
    }));
    return { status: "ready", activeUsers: Number(total.rows?.[0]?.metricValues?.[0]?.value ?? 0), locations: rows(places), events: rows(events), fetchedAt: new Date().toISOString() };
  } catch {
    return { status: "unavailable" };
  }
}
