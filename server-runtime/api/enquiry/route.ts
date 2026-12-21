import { after } from "next/server";
import { HONEYPOT } from "@/lib/leads/honeypot";
import { saveLead } from "@/lib/leads/save";

/**
 * Counselling enquiries are verified with reCAPTCHA and saved as admin leads before an optional webhook forward.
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
  const recaptchaToken = typeof body.recaptchaToken === "string" ? body.recaptchaToken.trim().slice(0, 4096) : "";
  const lead = {
    name: field("name"),
    mobile: field("mobile"),
    course: field("course"),
    campus: field("campus"),
    page: field("page"),
    at: new Date().toISOString(),
  };
  if (!lead.name || !/^\d{10}$/.test(lead.mobile)) return Response.json({ ok: false }, { status: 422 });
  if (!recaptchaToken) return Response.json({ ok: false, message: "Please complete the reCAPTCHA check." }, { status: 422 });

  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
  if (!recaptchaSecret) {
    console.error("[enquiry] RECAPTCHA_SECRET_KEY is not configured");
    return Response.json({ ok: false, message: "Verification is temporarily unavailable. Please try again later." }, { status: 503 });
  }

  let captchaVerified = false;
  try {
    const verificationResponse = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: recaptchaSecret, response: recaptchaToken }),
      signal: AbortSignal.timeout(8000),
    });
    if (!verificationResponse.ok) {
      console.error("[enquiry] reCAPTCHA verification returned HTTP", verificationResponse.status);
      return Response.json({ ok: false, message: "Verification is temporarily unavailable. Please try again later." }, { status: 503 });
    }
    const verification = (await verificationResponse.json()) as { success?: unknown };
    captchaVerified = verification.success === true;
  } catch (error) {
    console.error("[enquiry] reCAPTCHA verification failed", error instanceof Error ? error.message : error);
    return Response.json({ ok: false, message: "Verification is temporarily unavailable. Please try again later." }, { status: 503 });
  }
  if (!captchaVerified) return Response.json({ ok: false, message: "The reCAPTCHA check failed. Please try again." }, { status: 422 });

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
  if (!saved.saved) {
    console.error("[enquiry] submission could not be saved", saved.configured ? saved.error : "database is not configured");
    return Response.json({ ok: false, message: "We couldn't save your request. Please try again later." }, { status: 503 });
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook && !saved.spam) {
    after(async () => {
      try {
        await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), signal: AbortSignal.timeout(8000) });
      } catch {
        // A copy only: the enquiry is already saved (and the visitor can send it on WhatsApp).
      }
    });
  }
  return Response.json({ ok: true, saved: true, forwarded: Boolean(hook) });
}
