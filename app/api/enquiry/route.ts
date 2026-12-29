import { after } from "next/server";
import { forwardLeadToCrm } from "@/lib/leads/crm";
import { HONEYPOT } from "@/lib/leads/honeypot";
import { verifyRecaptchaToken } from "@/lib/leads/recaptcha";
import { saveLead } from "@/lib/leads/save";

/**
 * Counselling enquiries from the hero form on the home and course pages. Each one is saved as an enquiry in the
 * admin (lib/leads/save.ts, form "counselling") and also forwarded as JSON to LEAD_WEBHOOK_URL when that is set
 * (a Google Apps Script, Zapier, CRM or email webhook). The visitor's WhatsApp hand-off (CounsellingForm) carries
 * the enquiry too, so the answer here never changes what they see.
 */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) return Response.json({ ok: false }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const field = (k: string) =>
    String(body[k] ?? "")
      .trim()
      .slice(0, 200);
  const lead = {
    name: field("name"),
    mobile: field("mobile"),
    course: field("course"),
    campus: field("campus"),
    page: field("page"),
    at: new Date().toISOString(),
  };
  if (!lead.name || !/^\d{10}$/.test(lead.mobile)) return Response.json({ ok: false }, { status: 422 });
  if (field(HONEYPOT) === "") {
    const captcha = await verifyRecaptchaToken(body.recaptchaToken);
    if (!captcha.ok) return Response.json({ ok: false, error: captcha.error }, { status: captcha.status });
  }

  const saved = await saveLead(request, {
    form: "counselling",
    name: lead.name,
    phone: lead.mobile,
    course: lead.course,
    campus: lead.campus,
    page: lead.page || null,
    data: { name: lead.name, mobile: lead.mobile, course: lead.course, campus: lead.campus },
    honeypot: field(HONEYPOT) !== "",
  });

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!(saved.saved && saved.spam)) {
    after(async () => {
      await forwardLeadToCrm({
        name: lead.name,
        phone: lead.mobile,
        course: lead.course,
        city: lead.campus,
        utm_source: field("utm_source"),
        utm_medium: field("utm_medium"),
        utm_campaign: field("utm_campaign"),
        source_form: "counselling",
        page: lead.page,
      });
      if (hook) {
        try {
          await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), signal: AbortSignal.timeout(8000) });
        } catch {
          // A copy only: the enquiry is already saved (and the visitor can send it on WhatsApp).
        }
      }
    });
  }
  const ok = saved.saved || !saved.configured;
  return Response.json({ ok, saved: saved.saved, forwarded: Boolean(hook) }, { status: ok ? 200 : 503 });
}
