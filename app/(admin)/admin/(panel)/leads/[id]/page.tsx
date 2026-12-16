import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { FileText, Mail, MessageCircle, Phone, Trash2 } from "lucide-react";
import { Badge, Button, Card, Field, Notice, PageHeader, Select, Textarea, fmtDate, fmtDateTime } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { departmentLabel } from "@/lib/leads/department";
import { displayPhone, telLink, whatsappLink } from "@/lib/leads/phone";
import { formatLeadRow } from "@/lib/leads/query";
import { team } from "@/lib/leads/staff";
import { STATUSES, formLabel, statusInfo } from "@/lib/leads/status";
import { FORMS, type FormName } from "@/lib/site-pages/forms";
import { db, leads, leadActivity } from "@/lib/db";
import { addNote, deleteLead, setStatus, updateLead } from "../actions";
import "../../../crm.css";

export const metadata: Metadata = { title: "Enquiry" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The counselling form isn't a schema form; its four fields. */
const COUNSELLING = [
  { name: "name", label: "Name", type: "text" },
  { name: "mobile", label: "Mobile", type: "tel" },
  { name: "course", label: "Course interested in", type: "text" },
  { name: "campus", label: "Preferred campus", type: "text" },
];

const DONE: Record<string, { tone: "success" | "warn" | "error"; text: string }> = {
  saved: { tone: "success", text: "Saved." },
  same: { tone: "warn", text: "Nothing changed: the status and assignment were already like that." },
  note: { tone: "success", text: "Note added." },
  "empty-note": { tone: "warn", text: "Write something in the note first." },
  confirm: { tone: "warn", text: "Tick the box to confirm, then press Delete." },
  denied: { tone: "error", text: "Only admins can delete enquiries." },
  error: { tone: "error", text: "That couldn’t be saved. Please try again." },
};

type Activity = { id: number; at: string; actor: string | null; kind: string; body: string | null; from_status: string | null; to_status: string | null };
type StoredFile = { field: string; name: string; path: string; size: number; type: string };

export default async function LeadPage({ params, searchParams }: PageProps<"/admin/leads/[id]">) {
  const staff = await requireStaff("leads");
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const sp = await searchParams;

  const [[rawLead], actRows, people] = await Promise.all([
    db.select().from(leads).where(eq(leads.id, id)).limit(1),
    db
      .select({
        id: leadActivity.id,
        at: leadActivity.at,
        actor: leadActivity.actor,
        kind: leadActivity.kind,
        body: leadActivity.body,
        from_status: leadActivity.fromStatus,
        to_status: leadActivity.toStatus,
      })
      .from(leadActivity)
      .where(eq(leadActivity.leadId, id))
      .orderBy(desc(leadActivity.at))
      .limit(200),
    team(),
  ]);

  if (!rawLead) notFound();
  const lead = formatLeadRow(rawLead)!;

  const files = (lead.files ?? []) as StoredFile[];
  const signed = files.map((f) => `/api/admin/leads/files?path=${encodeURIComponent(f.path)}`);

  const st = statusInfo(lead.status);
  const tel = telLink(lead.phone);
  const wa = whatsappLink(lead.phone);
  const data = (lead.data ?? {}) as Record<string, unknown>;
  const groups: { title?: string; fields: { name: string; label: string; type: string }[] }[] =
    lead.form in FORMS ? FORMS[lead.form as FormName].steps.flatMap((st) => st.groups) : lead.form === "counselling" ? [{ fields: COUNSELLING }] : [];
  const known = new Set(groups.flatMap((g) => g.fields.map((f) => f.name)));
  const extra = Object.keys(data).filter((k) => !known.has(k));
  if (extra.length) groups.push({ title: "Other fields", fields: extra.map((k) => ({ name: k, label: k, type: "text" })) });
  const done = typeof sp.done === "string" ? sp.done : "";
  const statusDone = done.startsWith("status-") ? decodeURIComponent(done.slice(7)) : "";
  const activity = (actRows ?? []) as Activity[];
  const who = (a: string | null) => (a ? (people.names.get(a) ?? "Former staff") : "Website");
  const firstName = (lead.name ?? "").split(" ")[0] || "there";
  const waText = encodeURIComponent(`Hello ${firstName}, this is ASET College admissions about your enquiry${lead.course ? ` for ${lead.course}` : ""}.`);

  const show = (name: string, type: string) => {
    const v = data[name];
    if (Array.isArray(v)) return v.length ? v.join(", ") : null;
    const s = v == null ? "" : String(v).trim();
    if (!s) return null;
    if (type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(s)) return fmtDate(`${s}T12:00:00Z`);
    return s;
  };

  const empty = groups.flatMap((g) =>
    g.fields
      .filter((f) => !(f.type === "file" ? files.some((x) => x.field === f.name) || show(f.name, f.type) : show(f.name, f.type)))
      .map((f) =>
        g.title && groups.filter((x) => x.fields.some((y) => y.label === f.label)).length > 1 ? `${f.label} (${g.title.replace(/ Details$/, "")})` : f.label,
      ),
  );

  return (
    <>
      <PageHeader
        back={{ href: "/leads", label: "All enquiries" }}
        title={lead.name || "Enquiry"}
        description={
          <>
            {formLabel(lead.form)} · received {fmtDateTime(lead.created_at)}
          </>
        }
        actions={<Badge tone={st.tone}>{st.label}</Badge>}
      />
      {DONE[done] && <Notice tone={DONE[done].tone}>{DONE[done].text}</Notice>}
      {statusDone && <Notice tone="success">{`Status changed to ${statusDone}.`}</Notice>}

      <div className="a-lead">
        <div className="a-lead__main">
          <Card title="What they sent" description={`Everything from the ${formLabel(lead.form).toLowerCase()}, as submitted.`}>
            {groups.map((g, gi) => {
              const filled = g.fields.filter((f) => (f.type === "file" ? files.some((x) => x.field === f.name) || show(f.name, f.type) : show(f.name, f.type)));
              if (!filled.length) return null;
              return (
                <section key={g.title ?? gi} className="a-sent">
                  {g.title && <h3 className="a-sent__title">{g.title}</h3>}
                  <dl className="a-dl">
                    {filled.map((f) => {
                      if (f.type === "file") {
                        const i = files.findIndex((x) => x.field === f.name);
                        return (
                          <div key={f.name}>
                            <dt>{f.label}</dt>
                            <dd>
                              {i < 0 ? (
                                <span className="a-muted">{show(f.name, f.type)} (the file wasn&rsquo;t stored)</span>
                              ) : signed[i] ? (
                                <a className="a-file" href={signed[i]!} target="_blank" rel="noopener">
                                  <FileText aria-hidden="true" />
                                  {files[i].name}
                                  <span className="a-muted">({Math.max(1, Math.round(files[i].size / 1024))} KB, opens for 10 minutes)</span>
                                </a>
                              ) : (
                                <span>{files[i].name} (couldn&rsquo;t open the file just now; reload the page)</span>
                              )}
                            </dd>
                          </div>
                        );
                      }
                      return (
                        <div key={f.name}>
                          <dt>{f.label}</dt>
                          <dd className={f.type === "textarea" ? "a-pre" : undefined}>{show(f.name, f.type)}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </section>
              );
            })}
            {empty.length > 0 && (
              <p className="a-hint a-sent__empty">
                <strong>Left empty:</strong> {empty.join(", ")}.
              </p>
            )}
          </Card>

          <Card title="Notes and history" description="Notes from the team, and every change of status or assignment.">
            <form action={addNote} className="a-form" id="activity">
              <input type="hidden" name="id" value={lead.id} />
              <Field label="Add a note" htmlFor="note" hint="For example: “Called, asked to call back on Monday after 4 pm.”">
                <Textarea id="note" name="note" rows={3} maxLength={4000} required />
              </Field>
              <div>
                <Button type="submit" variant="primary">
                  Add note
                </Button>
              </div>
            </form>
            {activity.length === 0 ? (
              <p className="a-muted a-timeline__empty">No notes or changes yet.</p>
            ) : (
              <ol className="a-timeline">
                {activity.map((a) => (
                  <li key={a.id} className={`a-timeline__item a-timeline__item--${a.kind}`}>
                    <div className="a-timeline__meta">
                      <strong>{who(a.actor)}</strong> · <time dateTime={a.at}>{fmtDateTime(a.at)}</time>
                    </div>
                    <div className="a-timeline__body">
                      {a.kind === "status" ? (
                        <>
                          Status changed{" "}
                          {a.from_status && (
                            <>
                              from <Badge tone={statusInfo(a.from_status).tone}>{statusInfo(a.from_status).label}</Badge>{" "}
                            </>
                          )}
                          to <Badge tone={statusInfo(a.to_status ?? "new").tone}>{statusInfo(a.to_status ?? "new").label}</Badge>
                        </>
                      ) : a.kind === "assign" ? (
                        <>Assigned to {a.body}</>
                      ) : (
                        <span className="a-pre">{a.body}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          {staff.role === "admin" && (
            <Card title="Delete enquiry" className="a-danger">
              <details id="delete" open={done === "confirm"}>
                <summary className="a-btn a-btn--danger a-btn--sm">
                  <Trash2 aria-hidden="true" />
                  Delete this enquiry…
                </summary>
                <form action={deleteLead} className="a-form a-danger__form">
                  <input type="hidden" name="id" value={lead.id} />
                  <p>
                    This permanently removes the enquiry, its notes and its files. It can&rsquo;t be undone. To keep it out of the counts instead, set its
                    status to Spam or Not interested.
                  </p>
                  <label className="a-check">
                    <input type="checkbox" name="confirm" value="yes" required /> Yes, delete {lead.name || "this enquiry"} permanently
                  </label>
                  <div>
                    <Button type="submit" variant="danger">
                      Delete permanently
                    </Button>
                  </div>
                </form>
              </details>
            </Card>
          )}
        </div>

        <div className="a-lead__side">
          <Card title="Contact">
            <div className="a-quick">
              {tel ? (
                <a className="a-btn a-btn--primary" href={tel}>
                  <Phone aria-hidden="true" />
                  Call {displayPhone(lead.phone)}
                </a>
              ) : (
                <span className="a-muted">No phone number given.</span>
              )}
              {wa && (
                <a className="a-btn a-btn--secondary" href={`${wa}?text=${waText}`} target="_blank" rel="noopener">
                  <MessageCircle aria-hidden="true" />
                  WhatsApp
                </a>
              )}
              {lead.email && (
                <a className="a-btn a-btn--secondary" href={`mailto:${lead.email}?subject=${encodeURIComponent("Your enquiry with ASET College")}`}>
                  <Mail aria-hidden="true" />
                  Email {lead.email}
                </a>
              )}
            </div>
            {lead.status === "new" && (
              <form action={setStatus} className="a-quick__after">
                <input type="hidden" name="id" value={lead.id} />
                <input type="hidden" name="status" value="contacted" />
                <span className="a-muted">Done calling or messaging them?</span>
                <Button size="sm" type="submit">
                  Mark as contacted
                </Button>
              </form>
            )}
          </Card>

          <Card title="Status and follow-up">
            <form action={updateLead} className="a-form">
              <input type="hidden" name="id" value={lead.id} />
              <Field label="Status" htmlFor="status" hint={st.help}>
                <Select id="status" name="status" defaultValue={lead.status}>
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Assigned to" htmlFor="assign" hint="Who is following this enquiry up.">
                <Select id="assign" name="assign" defaultValue={lead.assigned_to ?? "none"}>
                  <option value="none">Nobody yet</option>
                  {people.assignable.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id === staff.id ? `${p.name} (me)` : p.name}
                    </option>
                  ))}
                  {lead.assigned_to && !people.assignable.some((p) => p.id === lead.assigned_to) && (
                    <option value={lead.assigned_to}>{people.names.get(lead.assigned_to) ?? "Former staff"} (no longer active)</option>
                  )}
                </Select>
              </Field>
              <div>
                <Button type="submit" variant="primary">
                  Save
                </Button>
              </div>
              {lead.status_changed_at && <p className="a-hint">Status last changed {fmtDateTime(lead.status_changed_at)}.</p>}
            </form>
          </Card>

          <Card title="Where they came from" description="From the visitor’s browsing session when they sent the form.">
            {lead.session_id || lead.channel ? null : (
              <p className="a-hint a-attr__none">
                No website visit was recorded for this person (for example, their browser blocks tracking), so the source isn&rsquo;t known.
              </p>
            )}
            <dl className="a-dl a-dl--compact">
              <Row label="Channel" value={lead.channel} />
              <Row label="Source / medium" value={[lead.source, lead.medium].filter(Boolean).join(" / ")} />
              <Row label="Campaign" value={lead.campaign} />
              <Row label="Keyword" value={lead.term} />
              <Row label="Ad content" value={lead.content} />
              <Row label="Referrer" value={lead.referrer} />
              <Row label="Landing page" value={lead.landing_page} />
              <Row label="Form page" value={lead.page} />
              <Row label="Course department" value={lead.department ? departmentLabel(lead.department) : null} />
              <Row label="Device" value={lead.device} />
              <Row label="Location" value={[lead.city, lead.region, lead.country].filter(Boolean).join(", ")} />
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || <span className="a-muted">Not known</span>}</dd>
    </div>
  );
}
