/** Ad spend channels: the paid channels the tracker reports (sessions.channel), so spend and enquiries line up. */
export const SPEND_CHANNELS = ["Paid Search", "Paid Social", "Other"] as const;
export type SpendChannel = (typeof SPEND_CHANNELS)[number];

export type SpendEntry = {
  id: string;
  period_start: string;
  period_end: string;
  channel: string;
  campaign: string | null;
  amount: number;
  notes: string | null;
  created_by: string | null;
  created_at: string;
};

const DAY = 86_400_000;
const day = (s: string) => Date.parse(`${s}T00:00:00Z`);

/**
 * Spend per calendar month, with an entry that spans months shared out by days (₹31,000 for 15 Oct – 14 Nov is
 * ₹17,000 in October and ₹14,000 in November). Keys are YYYY-MM.
 */
export function monthlyTotals(entries: SpendEntry[]) {
  const months = new Map<string, { total: number; byChannel: Record<string, number> }>();
  for (const e of entries) {
    const start = day(e.period_start);
    const end = day(e.period_end);
    const days = Math.round((end - start) / DAY) + 1;
    if (!(days > 0)) continue;
    const perDay = Number(e.amount) / days;
    for (let t = start; t <= end;) {
      const d = new Date(t);
      const key = d.toISOString().slice(0, 7);
      const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
      const share = perDay * Math.round((Math.min(next, end + DAY) - t) / DAY);
      const m = months.get(key) ?? { total: 0, byChannel: {} };
      m.total += share;
      m.byChannel[e.channel] = (m.byChannel[e.channel] ?? 0) + share;
      months.set(key, m);
      t = next;
    }
  }
  return months;
}
