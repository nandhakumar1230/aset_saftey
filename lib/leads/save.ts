import "server-only";
import { after } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { and, eq, gte, or, sql } from "drizzle-orm";
import { db, leads, leadActivity, events, sessions, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import { sendLeadAlert } from "./alert";
import { departmentFor } from "./department";
import { safeName, type CheckedFile } from "./files";
import { normalisePhone } from "./phone";

/**
 * Saves a submission from any of the website's forms as an enquiry (`leads`), with the visitor's attribution, its
 * files stored safely, a `form_submit` analytics event and an optional email alert.
 */

export type LeadInput = {
  form: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  course?: string | null;
  campus?: string | null;
  message?: string | null;
  /** Every submitted field, as sent (file fields hold the file name). */
  data: Record<string, unknown>;
  /** The page the form was on (path). */
  page?: string | null;
  files?: { field: string; checked: CheckedFile }[];
  /** The honeypot field had something in it. */
  honeypot?: boolean;
};

export type SaveResult =
  /** Database isn't set up (e.g. local development without it): nothing was saved. */
  { saved: false; configured: false } | { saved: false; configured: true; error: string } | { saved: true; configured: true; id: string; spam: boolean };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RATE = { max: 5, minutes: 10 };

const clip = (s: string | null | undefined, n: number) => {
  const t = (s ?? "").trim();
  return t ? t.slice(0, n) : null;
};

function cookie(request: Request, name: string) {
  const m = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(request.headers.get("cookie") ?? "");
  const v = m ? decodeURIComponent(m[1]) : "";
  return UUID.test(v) ? v.toLowerCase() : null;
}

/** Mobile, Tablet or Desktop from the user agent (the tracker's own value is preferred when there is a session). */
function deviceOf(ua: string) {
  if (!ua) return null;
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "Tablet";
  if (/Mobi|iPhone|iPod|Android|IEMobile|Opera Mini/i.test(ua)) return "Mobile";
  return "Desktop";
}

const header = (request: Request, name: string) => {
  const v = request.headers.get(name);
  try {
    return v ? decodeURIComponent(v).slice(0, 80) : null;
  } catch {
    return v?.slice(0, 80) ?? null;
  }
};

export async function saveLead(request: Request, input: LeadInput): Promise<SaveResult> {
  if (!isDbConfigured()) return { saved: false, configured: false };

  const visitorCookie = cookie(request, "aset_vid");
  const sessionCookie = cookie(request, "aset_sid");

  const [session] = sessionCookie
    ? await db
        .select()
        .from(sessions)
        .where(eq(sessions.id, sessionCookie))
        .limit(1)
    : [null];

  const phone = normalisePhone(input.phone);
  const course = clip(input.course, 200);
  const department = departmentFor(course);
  const page = clip(input.page, 300);

  // Spam checks: the honeypot, then the soft rate limit (by session and by phone number).
  let spamReason: string | null = input.honeypot ? "a hidden anti-spam field was filled in (usually a bot)" : null;
  if (!spamReason && (session || phone)) {
    const since = toMySqlDateTime(new Date(Date.now() - RATE.minutes * 60_000));
    const rateConditions = [];
    if (session) rateConditions.push(eq(leads.sessionId, session.id));
    if (phone) rateConditions.push(eq(leads.phone, phone));

    const [rateCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(leads)
      .where(and(gte(leads.createdAt, since), or(...rateConditions)));

    if ((rateCount?.count ?? 0) >= RATE.max) {
      spamReason = `more than ${RATE.max} enquiries from the same visitor or phone number within ${RATE.minutes} minutes`;
    }
  }

  const ua = request.headers.get("user-agent") ?? "";
  const id = crypto.randomUUID();

  const row = {
    id,
    form: input.form,
    name: clip(input.name, 120),
    email: clip(input.email, 200)?.toLowerCase() ?? null,
    phone,
    course,
    department,
    campus: clip(input.campus, 60),
    message: clip(input.message, 4000),
    data: input.data,
    files: [],
    page,
    status: spamReason ? ("spam" as const) : ("new" as const),
    visitorId: session?.visitorId ?? visitorCookie,
    sessionId: session?.id ?? null,
    channel: session?.channel ?? null,
    source: session?.source ?? null,
    medium: session?.medium ?? null,
    campaign: session?.campaign ?? null,
    term: session?.term ?? null,
    content: session?.content ?? null,
    referrer: session?.referrer ?? null,
    landingPage: session?.landingPage ?? null,
    device: session?.device ?? deviceOf(ua),
    country: session?.country ?? header(request, "x-vercel-ip-country"),
    region: session?.region ?? header(request, "x-vercel-ip-country-region"),
    city: session?.city ?? header(request, "x-vercel-ip-city"),
  };

  try {
    await db.insert(leads).values(row);
  } catch (err) {
    console.error("[leads] could not save a submission", input.form, err instanceof Error ? err.message : err);
    return { saved: false, configured: true, error: err instanceof Error ? err.message : "insert failed" };
  }

  // Files: submissions/<form>/<lead id>/<field>-<safe name>
  if (input.files?.length) {
    const stored: { field: string; name: string; path: string; size: number; type: string }[] = [];
    const failed: string[] = [];

    for (const { field, checked } of input.files) {
      const relPath = `${input.form}/${id}/${field}-${safeName(checked.file.name, checked.ext)}`;
      const fullPath = join(process.cwd(), "storage", "submissions", relPath);
      try {
        await mkdir(dirname(fullPath), { recursive: true });
        const buf = Buffer.from(await checked.file.arrayBuffer());
        await writeFile(fullPath, buf);
        stored.push({
          field,
          name: checked.file.name,
          path: relPath,
          size: checked.file.size,
          type: checked.type,
        });
      } catch (upErr) {
        console.error("[leads] upload failed", relPath, upErr instanceof Error ? upErr.message : upErr);
        failed.push(checked.file.name);
      }
    }

    if (stored.length) {
      await db.update(leads).set({ files: stored }).where(eq(leads.id, id));
    }
    if (failed.length) {
      await db.insert(leadActivity).values({
        leadId: id,
        kind: "note",
        body: `The visitor attached ${failed.join(", ")}, but it couldn't be stored. Ask them to send it again.`,
      });
    }
  }

  if (spamReason) {
    await db.insert(leadActivity).values({
      leadId: id,
      kind: "note",
      body: `Marked as spam automatically: ${spamReason}. If this is a real enquiry, change its status.`,
    });
  } else {
    // Counted on the dashboard as an enquiry submission (separately from clicks on enquiry buttons).
    try {
      await db.insert(events).values({
        type: "form_submit",
        name: input.form,
        path: page,
        department,
        visitorId: row.visitorId,
        sessionId: row.sessionId,
      });
    } catch (evErr) {
      console.error("[leads] form_submit event not recorded", evErr instanceof Error ? evErr.message : evErr);
    }
    try {
      after(() => sendLeadAlert(row));
    } catch {
      void sendLeadAlert(row);
    }
  }

  return { saved: true, configured: true, id, spam: Boolean(spamReason) };
}
