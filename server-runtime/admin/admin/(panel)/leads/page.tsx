import type { Metadata } from "next";
import Link from "next/link";
import { Download, Search } from "lucide-react";
import { desc, isNotNull } from "drizzle-orm";
import { RangePicker } from "@/components/admin/RangePicker";
import { Badge, Button, Card, Empty, LinkButton, Notice, PageHeader, Select, Stat, fmtDate, fmtNum } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { istDay } from "@/lib/admin/range";
import { DEPARTMENTS, departmentLabel } from "@/lib/leads/department";
import { displayPhone, telLink } from "@/lib/leads/phone";
import { PAGE_SIZE, filterQuery, leadsQuery, parseFilters, type LeadFilters } from "@/lib/leads/query";
import { team } from "@/lib/leads/staff";
import { FORM_LABELS, STATUSES, formLabel, statusInfo } from "@/lib/leads/status";
import { db, leads } from "@/lib/db";
import { bulkUpdate } from "./actions";
import { BulkForm } from "./BulkForm";
import "../../crm.css";

export const metadata: Metadata = { title: "Enquiries" };

const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Traffic channels, as the tracker names them (lib/analytics/classify.ts). */
const CHANNELS = ["Organic Search", "Paid Search", "Social", "Paid Social", "Direct", "Referral", "Email", "Other"];

const DONE: Record<string, { tone: "success" | "warn" | "error"; text: string }> = {
  none: { tone: "warn", text: "Tick at least one enquiry first." },
  "pick-status": { tone: "warn", text: "Choose the new status, then press Change status." },
  "pick-person": { tone: "warn", text: "Choose who to assign them to, then press Assign." },
  error: { tone: "error", text: "That change couldn’t be saved. Please try again." },
  deleted: { tone: "success", text: "The enquiry was deleted." },
};

export default async function LeadsPage({ searchParams }: PageProps<"/admin/leads">) {
  const staff = await requireStaff("leads");
  const params = await searchParams;
  const f = parseFilters(params);

  const count = (status?: string[]) => {
    const q = leadsQuery(null, f, staff.id, "id", { head: true, omitStatus: true });
    return (status ? q.in("status", status) : q.neq("status", "spam")).then((r) => r.count ?? 0);
  };
  const from = (f.page - 1) * PAGE_SIZE;

  const [list, total, fresh, qualified, admitted, people, leadSources] = await Promise.all([
    leadsQuery(null, f, staff.id, "*", { count: true })
      .order("created_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
    count(),
    count(["new"]),
    count(["qualified", "admitted"]),
    count(["admitted"]),
    team(),
    db
      .select({ source: leads.source })
      .from(leads)
      .where(isNotNull(leads.source))
      .orderBy(desc(leads.createdAt))
      .limit(1000),
  ]);

  const rows = list.data ?? [];
  const found = list.count ?? 0;
  const pages = Math.max(1, Math.ceil(found / PAGE_SIZE));
  const sourceList = [...new Set(leadSources.map((r) => r.source as string))].sort();
  const here = `/leads?${filterQuery(f, { page: f.page > 1 ? String(f.page) : "" })}`;
  const done = typeof params.done === "string" ? params.done : "";
  const filtered = Boolean(f.status.length || f.form || f.dept || f.channel || f.source || f.assigned || f.q);
  const statusLink = (s: string) => `/leads?${filterQuery(f, { status: s })}`;
  const active = (s: string) => f.status.join(",") === s;

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Everyone who filled in a form on the website: counselling requests, applications, contact messages and registrations. Update their status as you follow up."
        actions={
          <LinkButton href={`/api/admin/leads/export?${filterQuery(f)}`} prefetch={false} icon={<Download aria-hidden="true" />}>
            Export to Excel (CSV)
          </LinkButton>
        }
      />

      {done === "bulk" && <Notice tone="success">{`Updated ${fmtNum(Number(params.n) || 0)} ${Number(params.n) === 1 ? "enquiry" : "enquiries"}.`}</Notice>}
      {DONE[done] && <Notice tone={DONE[done].tone}>{DONE[done].text}</Notice>}

      <div className="a-crm-bar">
        <RangePicker value={f.range.key} fromDay={f.range.fromDay} toDay={f.range.toDay} today={istDay(new Date())} />
        <span className="a-muted">Enquiries received {f.range.key === "custom" ? f.range.label : f.range.label.toLowerCase()}</span>
      </div>

      <div className="a-grid a-grid--stats a-crm-stats">
        <SummaryLink href={statusLink("")} current={!f.status.length}>
          <Stat label="Total enquiries" value={fmtNum(total)} help="Every enquiry received in the period that matches the filters, except spam." />
        </SummaryLink>
        <SummaryLink href={statusLink("new")} current={active("new")}>
          <Stat label="New (not contacted yet)" value={fmtNum(fresh)} help="Enquiries still marked New: nobody has called, messaged or emailed them yet." />
        </SummaryLink>
        <SummaryLink href={statusLink("qualified,admitted")} current={active("qualified,admitted")}>
          <Stat
            label="Qualified"
            value={fmtNum(qualified)}
            help="Enquiries marked Qualified or Admitted: genuine prospects, including those who have joined."
          />
        </SummaryLink>
        <SummaryLink href={statusLink("admitted")} current={active("admitted")}>
          <Stat
            label="Admitted"
            value={fmtNum(admitted)}
            help="Enquiries marked Admitted: they joined ASET."
            foot={total ? `${((admitted / total) * 100).toFixed(1)}% of enquiries` : undefined}
          />
        </SummaryLink>
      </div>

      <Card className="a-crm-filters">
        <form className="a-filters" method="get" action="/leads" role="search" aria-label="Filter enquiries">
          <input type="hidden" name="range" value={f.range.key} />
          {f.range.key === "custom" && (
            <>
              <input type="hidden" name="from" value={f.range.fromDay} />
              <input type="hidden" name="to" value={f.range.toDay} />
            </>
          )}
          <label className="a-filter a-filter--search">
            <span className="a-label">Search</span>
            <span className="a-search">
              <Search aria-hidden="true" />
              <input className="a-input" type="search" name="q" defaultValue={f.q} placeholder="Name, phone, email or course" maxLength={80} />
            </span>
          </label>
          <FilterSelect label="Status" name="status" value={f.status.join(",")}>
            <option value="">All except spam</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
            <option value="qualified,admitted">Qualified or admitted</option>
          </FilterSelect>
          <FilterSelect label="Form" name="form" value={f.form}>
            <option value="">All forms</option>
            {Object.entries(FORM_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </FilterSelect>
          <FilterSelect label="Course" name="dept" value={f.dept}>
            <option value="">All courses</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.key} value={d.key}>
                {d.label}
              </option>
            ))}
            <option value="none">Course not known</option>
          </FilterSelect>
          <FilterSelect label="Channel" name="channel" value={f.channel}>
            <option value="">All channels</option>
            {CHANNELS.map((c) => (
              <option key={c}>{c}</option>
            ))}
            <option value="none">Not known</option>
          </FilterSelect>
          <FilterSelect label="Source" name="source" value={f.source}>
            <option value="">All sources</option>
            {[...new Set([...sourceList, ...(f.source ? [f.source] : [])])].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </FilterSelect>
          <FilterSelect label="Assigned to" name="assigned" value={f.assigned}>
            <option value="">Anyone</option>
            <option value="me">Me</option>
            <option value="none">Nobody yet</option>
            {people.assignable
              .filter((p) => p.id !== staff.id)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
          </FilterSelect>
          <div className="a-filters__go">
            <Button variant="primary" type="submit">
              Apply filters
            </Button>
            {filtered && (
              <LinkButton
                variant="ghost"
                href={`/leads?${filterQuery({ ...f, status: [], form: "", dept: "", channel: "", source: "", assigned: "", q: "" })}`}
              >
                Clear
              </LinkButton>
            )}
          </div>
        </form>
      </Card>

      <Card
        flush
        title={`${fmtNum(found)} ${found === 1 ? "enquiry" : "enquiries"}`}
        description={found > PAGE_SIZE ? `Showing ${fmtNum(from + 1)}–${fmtNum(Math.min(from + PAGE_SIZE, found))}, newest first` : "Newest first"}
      >
        {rows.length === 0 ? (
          <Empty title={filtered ? "No enquiries match these filters" : "No enquiries in this period"}>
            <p>
              {filtered
                ? "Try another period, or clear the filters."
                : "Choose a longer period above. New enquiries from the website appear here as soon as they arrive."}
            </p>
          </Empty>
        ) : (
          <BulkForm
            action={bulkUpdate}
            bar={
              <>
                <input type="hidden" name="back" value={here} />
                <span className="a-bulk__set">
                  <Select name="status" aria-label="New status" defaultValue="">
                    <option value="">New status…</option>
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </Select>
                  <Button size="sm" type="submit" name="op" value="status">
                    Change status
                  </Button>
                </span>
                <span className="a-bulk__set">
                  <Select name="assign" aria-label="Assign to" defaultValue="">
                    <option value="">Assign to…</option>
                    {people.assignable.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id === staff.id ? `${p.name} (me)` : p.name}
                      </option>
                    ))}
                    <option value="none">Nobody (unassign)</option>
                  </Select>
                  <Button size="sm" type="submit" name="op" value="assign">
                    Assign
                  </Button>
                </span>
              </>
            }
          >
            <div className="a-table-wrap">
              <table className="a-table a-leads">
                <thead>
                  <tr>
                    <th className="a-leads__tick">
                      <input type="checkbox" data-select-all aria-label="Select every enquiry on this page" />
                    </th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Course</th>
                    <th>Campus</th>
                    <th>Form</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Assigned</th>
                    <th>Received</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((l) => {
                    const st = statusInfo(l.status);
                    const tel = telLink(l.phone);
                    return (
                      <tr key={l.id}>
                        <td className="a-leads__tick">
                          <input type="checkbox" name="id" value={l.id} aria-label={`Select ${l.name || "this enquiry"}`} />
                        </td>
                        <td data-label="Name" className="a-leads__name">
                          <Link className="a-row-link" href={`/leads/${l.id}`}>
                            {l.name || "No name given"}
                          </Link>
                          {l.email && <span className="a-sub">{l.email}</span>}
                        </td>
                        <td data-label="Phone" className="a-nowrap">
                          {tel ? <a href={tel}>{displayPhone(l.phone)}</a> : <span className="a-muted">–</span>}
                        </td>
                        <td data-label="Course" className="a-leads__course">
                          {l.course || <span className="a-muted">–</span>}
                          {l.department && <span className="a-sub">{departmentLabel(l.department)}</span>}
                        </td>
                        <td data-label="Campus">{l.campus || <span className="a-muted">–</span>}</td>
                        <td data-label="Form">{formLabel(l.form)}</td>
                        <td data-label="Source">
                          {l.channel || l.source ? (
                            <>
                              {l.channel ?? "–"}
                              {(l.source || l.campaign) && <span className="a-sub">{[l.source, l.campaign].filter(Boolean).join(" · ")}</span>}
                            </>
                          ) : (
                            <span className="a-muted">Not known</span>
                          )}
                        </td>
                        <td data-label="Status">
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </td>
                        <td data-label="Assigned">
                          {l.assigned_to ? (people.names.get(l.assigned_to) ?? "Former staff") : <span className="a-muted">Nobody</span>}
                        </td>
                        <td data-label="Received" className="a-nowrap">
                          {fmtDate(l.created_at)}
                          <span className="a-sub">{fmtTime(l.created_at)}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </BulkForm>
        )}
        {pages > 1 && <Pager f={f} pages={pages} />}
      </Card>
    </>
  );
}

function SummaryLink({ href, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className="a-stat-link" aria-current={current ? "true" : undefined}>
      {children}
    </Link>
  );
}

function FilterSelect({ label, name, value, children }: { label: string; name: string; value: string; children: React.ReactNode }) {
  return (
    <label className="a-filter">
      <span className="a-label">{label}</span>
      <Select name={name} defaultValue={value}>
        {children}
      </Select>
    </label>
  );
}

function Pager({ f, pages }: { f: LeadFilters; pages: number }) {
  const link = (p: number) => `/leads?${filterQuery(f, { page: p > 1 ? String(p) : "" })}`;
  return (
    <nav className="a-pager" aria-label="Pages">
      {f.page > 1 ? (
        <LinkButton size="sm" href={link(f.page - 1)}>
          ← Newer
        </LinkButton>
      ) : (
        <span />
      )}
      <span className="a-muted">
        Page {fmtNum(f.page)} of {fmtNum(pages)}
      </span>
      {f.page < pages ? (
        <LinkButton size="sm" href={link(f.page + 1)}>
          Older →
        </LinkButton>
      ) : (
        <span />
      )}
    </nav>
  );
}
