import type { Metadata } from "next";
import Link from "next/link";
import { desc, isNotNull } from "drizzle-orm";
import { ConfirmForm } from "@/components/admin/crm/ConfirmForm";
import { Badge, Card, Empty, Notice, PageHeader, fmtDate, fmtMoney } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { istDay } from "@/lib/admin/range";
import { team } from "@/lib/leads/staff";
import { db, adSpend, leads } from "@/lib/db";
import { deleteSpend, saveSpend } from "./actions";
import { SpendForm } from "./SpendForm";
import { monthlyTotals, type SpendEntry } from "./spend";
import "../../crm.css";

export const metadata: Metadata = { title: "Ad spend" };

const DONE: Record<string, { tone: "success" | "error"; text: string }> = {
  added: { tone: "success", text: "Spend added. Cost per lead on the dashboard now includes it." },
  updated: { tone: "success", text: "Changes saved." },
  deleted: { tone: "success", text: "Entry deleted." },
  error: { tone: "error", text: "That couldn’t be done. Please try again." },
};

const monthLabel = (key: string) => new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "UTC" });

export default async function AdSpendPage({ searchParams }: PageProps<"/admin/ad-spend">) {
  await requireStaff("ad-spend");
  const sp = await searchParams;
  const done = typeof sp.done === "string" ? sp.done : "";
  const today = istDay(new Date());

  const [spendRows, people, leadCamps] = await Promise.all([
    db
      .select({
        id: adSpend.id,
        period_start: adSpend.periodStart,
        period_end: adSpend.periodEnd,
        channel: adSpend.channel,
        campaign: adSpend.campaign,
        amount: adSpend.amount,
        notes: adSpend.notes,
        created_by: adSpend.createdBy,
        created_at: adSpend.createdAt,
      })
      .from(adSpend)
      .orderBy(desc(adSpend.periodStart))
      .limit(500),
    team(),
    db
      .select({ campaign: leads.campaign })
      .from(leads)
      .where(isNotNull(leads.campaign))
      .orderBy(desc(leads.createdAt))
      .limit(2000),
  ]);

  const entries = spendRows.map((e) => ({ ...e, amount: Number(e.amount) })) as SpendEntry[];
  const campaigns = [...new Set(leadCamps.map((c) => c.campaign as string))].sort();
  const editing = typeof sp.edit === "string" ? entries.find((e) => e.id === sp.edit) : undefined;

  // The last six months (this month included), with each entry shared out across the months it covers.
  const totals = monthlyTotals(entries);
  const [y, m] = today.split("-").map(Number);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (5 - i), 1));
    const key = d.toISOString().slice(0, 7);
    return { key, ...(totals.get(key) ?? { total: 0, byChannel: {} as Record<string, number> }) };
  });
  const peak = Math.max(1, ...months.map((x) => x.total));
  const blank = { id: "", period_start: "", period_end: "", channel: "", campaign: "", amount: "", notes: "" };
  const initial = editing
    ? {
        id: editing.id,
        period_start: editing.period_start,
        period_end: editing.period_end,
        channel: editing.channel,
        campaign: editing.campaign ?? "",
        amount: String(editing.amount),
        notes: editing.notes ?? "",
      }
    : blank;

  return (
    <>
      <PageHeader
        title="Ad spend"
        description="What ASET spends on online ads, month by month. The dashboard divides it by the leads (enquiries) from the same channel or campaign to show the cost per lead."
      />
      {DONE[done] && <Notice tone={DONE[done].tone}>{DONE[done].text}</Notice>}

      <div className="a-grid" style={{ gap: 16 }}>
        <Card title="Monthly totals" description="Spend in each of the last six months. An entry covering several months is shared out by days.">
          <div className="a-months">
            {months.map((mo) => (
              <div key={mo.key} className="a-month">
                <div className="a-month__label">{monthLabel(mo.key)}</div>
                <div className="a-month__value">{fmtMoney(mo.total)}</div>
                <div className="a-month__bar" aria-hidden="true">
                  <span style={{ width: `${(mo.total / peak) * 100}%` }} />
                </div>
                <div className="a-month__split">
                  {Object.entries(mo.byChannel)
                    .filter(([, v]) => v > 0)
                    .map(([k, v]) => `${k}: ${fmtMoney(v)}`)
                    .join(" · ") || "No spend entered"}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="a-grid a-grid--2" style={{ alignItems: "start" }}>
          <Card title={editing ? "Edit spend" : "Add spend"} description="One entry per campaign (or per channel) and period: a month, a week or a single day.">
            <SpendForm action={saveSpend} initial={initial} campaigns={campaigns} today={today} />
          </Card>
          <Card title="How this is used">
            <div className="a-explain">
              <p>
                <strong>Cost per lead</strong> on the dashboard = spend in the period ÷ leads (enquiries) received in the period from the same channel (or
                campaign).
              </p>
              <ul>
                <li>Enter what was actually spent: the totals from your Google Ads or Meta Ads billing.</li>
                <li>
                  To see a cost per lead for one campaign, type its name exactly as in the ad link&rsquo;s <code>utm_campaign</code>. Names already seen on
                  enquiries are suggested as you type.
                </li>
                <li>Without a campaign, the spend counts towards the whole channel (all Paid Search or all Paid Social enquiries).</li>
                <li>An entry spanning several days is spread evenly over them, so any date range on the dashboard gets its fair share.</li>
              </ul>
            </div>
          </Card>
        </div>

        <Card flush title="Entries" description={entries.length ? `${entries.length} ${entries.length === 1 ? "entry" : "entries"}, latest first` : undefined}>
          {entries.length === 0 ? (
            <Empty title="No ad spend entered yet">
              <p>Add your first entry with the form above, for example last month&rsquo;s Google Ads total.</p>
            </Empty>
          ) : (
            <div className="a-table-wrap">
              <table className="a-table a-spend">
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Channel</th>
                    <th>Campaign</th>
                    <th className="num">Amount</th>
                    <th>Notes</th>
                    <th>Added by</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e) => (
                    <tr key={e.id}>
                      <td data-label="Period" className="a-nowrap">
                        {e.period_start === e.period_end
                          ? fmtDate(`${e.period_start}T12:00:00Z`)
                          : `${fmtDate(`${e.period_start}T12:00:00Z`)} – ${fmtDate(`${e.period_end}T12:00:00Z`)}`}
                      </td>
                      <td data-label="Channel">
                        <Badge tone={e.channel === "Paid Search" ? "blue" : e.channel === "Paid Social" ? "violet" : "gray"} plain>
                          {e.channel}
                        </Badge>
                      </td>
                      <td data-label="Campaign">{e.campaign ?? <span className="a-muted">Whole channel</span>}</td>
                      <td data-label="Amount" className="num">
                        <strong>{fmtMoney(e.amount)}</strong>
                      </td>
                      <td data-label="Notes">{e.notes ?? <span className="a-muted">–</span>}</td>
                      <td data-label="Added by">{e.created_by ? (people.names.get(e.created_by) ?? "Former staff") : "–"}</td>
                      <td data-label="Change">
                        <div className="a-team-actions">
                          <Link className="a-btn a-btn--ghost a-btn--sm" href={`/ad-spend?edit=${e.id}`}>
                            Edit
                          </Link>
                          <ConfirmForm
                            action={deleteSpend}
                            fields={{ id: e.id }}
                            label="Delete"
                            confirm={`Delete this ${fmtMoney(e.amount)} ${e.channel} entry? Cost per lead will no longer include it.`}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
