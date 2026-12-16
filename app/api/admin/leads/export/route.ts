import { getStaff } from "@/lib/admin/auth";
import { canOpen } from "@/lib/admin/roles";
import { departmentLabel } from "@/lib/leads/department";
import { leadsQuery, parseFilters } from "@/lib/leads/query";
import { team } from "@/lib/leads/staff";
import { formLabel, statusInfo } from "@/lib/leads/status";

/**
 * The enquiry list as a CSV file, with the same filters as the page (?range=…&status=…). Opens cleanly in Excel:
 * UTF-8 with a byte-order mark (so Tamil and other names show correctly), dates in IST as 2026-10-31 14:05, phone
 * numbers written so Excel keeps them as text, and no cell that Excel could run as a formula.
 * Admins and counsellors only (this route isn't behind the admin proxy, so it checks itself).
 */
const MAX_ROWS = 20_000;
const BATCH = 1000;

const COLUMNS =
  "created_at, form, name, phone, email, course, department, campus, message, status, status_changed_at, assigned_to, channel, source, medium, campaign, term, content, referrer, landing_page, page, device, city, region, country, files, id";

const ist = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 16).replace("T", " ") : "");

/** Phone numbers as text: Indian ones as "91594 99973", others with 00 instead of + (a leading + reads as a formula). */
const phoneCell = (p: string | null) => {
  if (!p) return "";
  const m = /^\+91(\d{5})(\d{5})$/.exec(p);
  return m ? `${m[1]} ${m[2]}` : p.replace(/^\+/, "00");
};

function cell(v: unknown) {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: Request) {
  const staff = await getStaff();
  if (!staff) return new Response("Sign in to the admin first.", { status: 401 });
  if (!canOpen(staff.role, "leads")) return new Response("Your role can't open enquiries.", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams);
  const f = parseFilters(params);
  const { names } = await team();

  const rows: Record<string, unknown>[] = [];
  for (let from = 0; from < MAX_ROWS; from += BATCH) {
    const { data, error } = await leadsQuery(null, f, staff.id, COLUMNS)
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + BATCH - 1);
    if (error) return new Response("The export couldn't be made. Please try again.", { status: 500 });
    rows.push(...(data ?? []));
    if (!data || data.length < BATCH) break;
  }

  const head = [
    "Received (IST)",
    "Name",
    "Phone",
    "Email",
    "Course",
    "Department",
    "Campus",
    "Form",
    "Status",
    "Status changed (IST)",
    "Assigned to",
    "Channel",
    "Source",
    "Medium",
    "Campaign",
    "Keyword",
    "Ad content",
    "Referrer",
    "Landing page",
    "Form page",
    "Device",
    "City",
    "Region",
    "Country",
    "Files",
    "Message",
    "Enquiry ID",
  ];
  const lines = rows.map((l) =>
    [
      ist(l.created_at as string),
      l.name,
      phoneCell(l.phone as string | null),
      l.email,
      l.course,
      departmentLabel(l.department as string | null),
      l.campus,
      formLabel(String(l.form)),
      statusInfo(String(l.status)).label,
      ist(l.status_changed_at as string | null),
      l.assigned_to ? (names.get(String(l.assigned_to)) ?? "Former staff") : "",
      l.channel,
      l.source,
      l.medium,
      l.campaign,
      l.term,
      l.content,
      l.referrer,
      l.landing_page,
      l.page,
      l.device,
      l.city,
      l.region,
      l.country,
      ((l.files as { name: string }[] | null) ?? []).map((x) => x.name).join("; "),
      l.message,
      l.id,
    ]
      .map(cell)
      .join(","),
  );
  const csv = `\uFEFF${[head.map(cell).join(","), ...lines].join("\r\n")}\r\n`;
  const name = `aset-enquiries-${f.range.fromDay}-to-${f.range.toDay}.csv`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
