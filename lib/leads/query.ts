import "server-only";
import { and, desc, asc, eq, gte, inArray, isNull, like, lt, ne, or, sql, type SQL } from "drizzle-orm";
import { db, leads, type LeadStatus, toMySqlDateTime } from "@/lib/db";
import { parseRange, type Range } from "@/lib/admin/range";
import { DEPARTMENTS } from "./department";
import { FORM_LABELS, isStatus } from "./status";

/**
 * The enquiry list's filters, read from the URL (shared by /leads and its CSV export so both show the same rows):
 * period, status, form, department, channel, source, assigned to, and a search over name, phone and email.
 */
export type LeadFilters = {
  range: Range;
  /** Empty: every status except spam. */
  status: LeadStatus[];
  form: string;
  dept: string;
  channel: string;
  source: string;
  /** "", "me", "none" or a staff member's id. */
  assigned: string;
  q: string;
  page: number;
};

type Params = Record<string, string | string[] | undefined>;
const one = (p: Params, k: string) => (typeof p[k] === "string" ? (p[k] as string).trim() : "");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const PAGE_SIZE = 25;

export function parseFilters(p: Params): LeadFilters {
  const assigned = one(p, "assigned");
  const form = one(p, "form");
  const dept = one(p, "dept");
  return {
    range: parseRange(p),
    status: one(p, "status").split(",").filter(isStatus),
    form: form in FORM_LABELS ? form : "",
    dept: dept === "none" || DEPARTMENTS.some((d) => d.key === dept) ? dept : "",
    channel: one(p, "channel").slice(0, 60),
    source: one(p, "source").slice(0, 80),
    assigned: assigned === "me" || assigned === "none" || UUID.test(assigned) ? assigned : "",
    q: one(p, "q").slice(0, 80),
    page: Math.max(1, Math.min(10_000, Number.parseInt(one(p, "page"), 10) || 1)),
  };
}

/** The filters as a query string (without the page unless asked), for links that keep them. */
export function filterQuery(
  f: LeadFilters,
  over: Partial<Record<"status" | "page" | "q" | "assigned" | "form" | "dept" | "channel" | "source", string>> = {},
) {
  const q = new URLSearchParams();
  q.set("range", f.range.key);
  if (f.range.key === "custom") {
    q.set("from", f.range.fromDay);
    q.set("to", f.range.toDay);
  }
  const vals: Record<string, string> = {
    status: f.status.join(","),
    form: f.form,
    dept: f.dept,
    channel: f.channel,
    source: f.source,
    assigned: f.assigned,
    q: f.q,
    ...over,
  };
  for (const [k, v] of Object.entries(vals)) if (v) q.set(k, v);
  return q.toString();
}

// Characters that mean something in a LIKE pattern.
const clean = (s: string) => s.replace(/[,()*%\\"':.]/g, " ").trim();

export function formatLeadRow(r: any) {
  if (!r) return null;
  return {
    id: r.id,
    created_at: r.createdAt ?? r.created_at,
    updated_at: r.updatedAt ?? r.updated_at,
    form: r.form,
    name: r.name,
    email: r.email,
    phone: r.phone,
    course: r.course,
    department: r.department,
    campus: r.campus,
    message: r.message,
    data: r.data ?? {},
    files: r.files ?? [],
    status: r.status,
    status_changed_at: r.statusChangedAt ?? r.status_changed_at,
    assigned_to: r.assignedTo ?? r.assigned_to,
    visitor_id: r.visitorId ?? r.visitor_id,
    session_id: r.sessionId ?? r.session_id,
    channel: r.channel,
    source: r.source,
    medium: r.medium,
    campaign: r.campaign,
    term: r.term,
    content: r.content,
    referrer: r.referrer,
    landing_page: r.landingPage ?? r.landing_page,
    page: r.page,
    device: r.device,
    country: r.country,
    region: r.region,
    city: r.city,
  };
}

export function buildLeadConditions(f: LeadFilters, staffId: string, omitStatus = false): SQL[] {
  const conds: SQL[] = [
    gte(leads.createdAt, toMySqlDateTime(f.range.from)),
    lt(leads.createdAt, toMySqlDateTime(f.range.to)),
  ];

  if (!omitStatus) {
    if (f.status.length) {
      conds.push(inArray(leads.status, f.status));
    } else {
      conds.push(ne(leads.status, "spam"));
    }
  }

  if (f.form) conds.push(eq(leads.form, f.form));
  if (f.dept === "none") conds.push(isNull(leads.department));
  else if (f.dept) conds.push(eq(leads.department, f.dept));

  if (f.channel === "none") conds.push(isNull(leads.channel));
  else if (f.channel) conds.push(eq(leads.channel, f.channel));

  if (f.source) conds.push(eq(leads.source, f.source));

  if (f.assigned === "me") conds.push(eq(leads.assignedTo, staffId));
  else if (f.assigned === "none") conds.push(isNull(leads.assignedTo));
  else if (f.assigned) conds.push(eq(leads.assignedTo, f.assigned));

  const term = clean(f.q);
  if (term) {
    const searchConds = [
      like(leads.name, `%${term}%`),
      like(leads.email, `%${term}%`),
      like(leads.course, `%${term}%`),
    ];
    const digits = term.replace(/\D/g, "");
    if (digits.length >= 3) {
      searchConds.push(like(leads.phone, `%${digits.length > 10 ? digits.slice(-10) : digits}%`));
    }
    conds.push(or(...searchConds)!);
  }

  return conds;
}

type QueryOptions = { omitStatus?: boolean; head?: boolean; count?: boolean };

class MySqlLeadsQueryBuilder implements PromiseLike<{ data: any[] | null; count: number | null; error: null }> {
  private conditions: SQL[];
  private limitVal?: number;
  private offsetVal?: number;
  private isHead: boolean;
  private needCount: boolean;

  constructor(conditions: SQL[], opts: QueryOptions = {}) {
    this.conditions = [...conditions];
    this.isHead = Boolean(opts.head);
    this.needCount = Boolean(opts.count || opts.head);
  }

  in(column: string, values: readonly string[]): this {
    if (column === "status" && values.length) {
      this.conditions.push(inArray(leads.status, values as LeadStatus[]));
    }
    return this;
  }

  neq(column: string, value: string): this {
    if (column === "status") {
      this.conditions.push(ne(leads.status, value as LeadStatus));
    }
    return this;
  }

  order(_column: string, _opts: { ascending?: boolean } = {}): this {
    return this;
  }

  range(from: number, to: number): this {
    this.offsetVal = from;
    this.limitVal = Math.max(0, to - from + 1);
    return this;
  }

  async execute(): Promise<{ data: any[] | null; count: number | null; error: null }> {
    const whereClause = and(...this.conditions);

    let count: number | null = null;
    if (this.needCount) {
      const [c] = await db
        .select({ count: sql<number>`count(*)` })
        .from(leads)
        .where(whereClause);
      count = Number(c?.count ?? 0);
    }

    if (this.isHead) {
      return { data: null, count, error: null };
    }

    let query = db
      .select()
      .from(leads)
      .where(whereClause)
      .orderBy(desc(leads.createdAt), desc(leads.id))
      .$dynamic();

    if (this.limitVal !== undefined) {
      query = query.limit(this.limitVal);
    }
    if (this.offsetVal !== undefined) {
      query = query.offset(this.offsetVal);
    }

    const rows = await query;
    return {
      data: rows.map(formatLeadRow),
      count,
      error: null,
    };
  }

  then<TResult1 = { data: any[] | null; count: number | null; error: null }, TResult2 = never>(
    onfulfilled?: ((value: { data: any[] | null; count: number | null; error: null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }
}

/** A leads query with the filters applied (compatible with existing page and CSV export calls). */
export function leadsQuery(
  _clientOrSb: unknown,
  f: LeadFilters,
  staffId: string,
  _columns?: string,
  opts: QueryOptions = {},
) {
  const conds = buildLeadConditions(f, staffId, opts.omitStatus);
  return new MySqlLeadsQueryBuilder(conds, opts);
}
