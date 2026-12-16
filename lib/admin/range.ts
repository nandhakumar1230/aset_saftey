/**
 * Date ranges for the admin (dashboard, enquiries): the client's presets, in India time (IST, UTC+5:30, no DST).
 * A range is [from, to) in UTC instants; `prev` is the same length immediately before, for "vs previous period".
 * Read from and written to the URL as ?range=7d or ?range=custom&from=2026-10-01&to=2026-10-15 (inclusive days).
 */
export const PRESETS = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "month", label: "This month" },
  { key: "prev_month", label: "Previous month" },
  { key: "custom", label: "Custom range" },
] as const;
export type RangeKey = (typeof PRESETS)[number]["key"];

export type Range = {
  key: RangeKey;
  label: string;
  from: Date;
  to: Date;
  prevFrom: Date;
  prevTo: Date;
  /** Inclusive IST dates, YYYY-MM-DD. */
  fromDay: string;
  toDay: string;
  days: number;
  /** Chart buckets: days for ranges up to ~3 months, months beyond. */
  grain: "day" | "month";
};

const IST_MS = 330 * 60 * 1000;
const DAY = 86_400_000;

/** IST calendar day (YYYY-MM-DD) of an instant. */
export const istDay = (d: Date) => new Date(d.getTime() + IST_MS).toISOString().slice(0, 10);
/** The instant an IST calendar day starts. */
export const istStart = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) - IST_MS);
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const validDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

/** Builds a range from URL search params (defaults to the last 30 days). `now` is injectable for tests. */
export function parseRange(params: Record<string, string | string[] | undefined>, now = new Date()): Range {
  const raw = typeof params.range === "string" ? params.range : "30d";
  const key = (PRESETS.some((p) => p.key === raw) ? raw : "30d") as RangeKey;
  const today = istDay(now);
  const [y, m] = today.split("-").map(Number);
  const monthStart = `${y}-${String(m).padStart(2, "0")}-01`;
  const prevMonthStart = m === 1 ? `${y - 1}-12-01` : `${y}-${String(m - 1).padStart(2, "0")}-01`;

  let fromDay: string;
  let toDay: string; // inclusive
  switch (key) {
    case "today": fromDay = toDay = today; break;
    case "yesterday": fromDay = toDay = addDays(today, -1); break;
    case "7d": fromDay = addDays(today, -6); toDay = today; break;
    case "month": fromDay = monthStart; toDay = today; break;
    case "prev_month": fromDay = prevMonthStart; toDay = addDays(monthStart, -1); break;
    case "custom": {
      const f = validDay(params.from) ? params.from : addDays(today, -29);
      const t = validDay(params.to) ? params.to : today;
      [fromDay, toDay] = f <= t ? [f, t] : [t, f];
      if (toDay > today) toDay = today;
      if (fromDay > toDay) fromDay = toDay;
      break;
    }
    default: fromDay = addDays(today, -29); toDay = today;
  }
  const from = istStart(fromDay);
  const to = istStart(addDays(toDay, 1));
  const days = Math.round((to.getTime() - from.getTime()) / DAY);
  const prevTo = from;
  // Compared with the same number of days immediately before (so "This month" so far is compared fairly).
  const prevFrom = new Date(from.getTime() - days * DAY);
  const label = key === "custom" ? `${fmt(fromDay)} – ${fmt(toDay)}` : PRESETS.find((p) => p.key === key)!.label;
  return { key, label, from, to, prevFrom, prevTo, fromDay, toDay, days, grain: days > 92 ? "month" : "day" };
}

const fmt = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** URL query for a range (keeps custom dates). */
export function rangeQuery(r: Pick<Range, "key" | "fromDay" | "toDay">) {
  return r.key === "custom" ? `range=custom&from=${r.fromDay}&to=${r.toDay}` : `range=${r.key}`;
}

/** Percent change from `prev` to `cur` (null when there's nothing to compare against). */
export const change = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : cur > 0 ? null : 0);
