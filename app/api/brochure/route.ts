import { after } from "next/server";
import { forwardLeadToCrm } from "@/lib/leads/crm";
import { HONEYPOT } from "@/lib/leads/honeypot";
import { verifyRecaptchaToken } from "@/lib/leads/recaptcha";
import { saveLead } from "@/lib/leads/save";

/**
 * Brochure download leads from the homepage "Get Brochure" modal.
 * Saves the visitor's name, contact number, and city into the `leads` table
 * (`form: "brochure"`) and forwards to `LEAD_WEBHOOK_URL` when configured.
 */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) {
    return Response.json({ ok: false }, { status: 413 });
  }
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

  const name = field("name");
  const contact = field("contact").replace(/[\s-]/g, "").replace(/^(\+?91)/, "");
  const city = field("city");
  const page = field("page");

  if (!name || !/^[6-9]\d{9}$/.test(contact) || !city) {
    return Response.json({ ok: false }, { status: 422 });
  }
  if (field(HONEYPOT) === "") {
    const captcha = await verifyRecaptchaToken(body.recaptchaToken);
    if (!captcha.ok) return Response.json({ ok: false, error: captcha.error }, { status: captcha.status });
  }

  const lead = {
    name,
    contact,
    city,
    page,
    at: new Date().toISOString(),
  };

  const saved = await saveLead(request, {
    form: "brochure",
    name,
    phone: contact,
    course: "Brochure Download",
    campus: city,
    page: page || null,
    data: { name, contact, city },
    honeypot: field(HONEYPOT) !== "",
  });

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (!(saved.saved && saved.spam)) {
    after(async () => {
      await forwardLeadToCrm({
        name,
        phone: contact,
        course: "Brochure Download",
        city,
        utm_source: field("utm_source"),
        utm_medium: field("utm_medium"),
        utm_campaign: field("utm_campaign"),
        source_form: "brochure",
        page,
      });
      if (hook) {
        try {
          await fetch(hook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lead),
            signal: AbortSignal.timeout(8000),
          });
        } catch {
          // Best-effort webhook copy only.
        }
      }
    });
  }

  const ok = saved.saved || !saved.configured;
  return Response.json({ ok, saved: saved.saved, forwarded: Boolean(hook) }, { status: ok ? 200 : 503 });
}
