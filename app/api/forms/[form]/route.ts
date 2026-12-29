import { after } from "next/server";
import { checkUpload, type CheckedFile } from "@/lib/leads/files";
import { forwardLeadToCrm } from "@/lib/leads/crm";
import { verifyRecaptchaToken } from "@/lib/leads/recaptcha";
import { saveLead } from "@/lib/leads/save";
import { FORMS, HONEYPOT, allFields, checkForm, type FormName, type FormValues } from "@/lib/site-pages/forms";

/**
 * Submissions from the site's forms (Application, Student Registration, Alumni, Contact enquiry). Each one is
 * checked against the same schema the browser uses (lib/site-pages/forms.ts), its files are checked for type
 * and size, and it is saved as an enquiry in the admin (lib/leads/save.ts), photo and résumé included.
 *
 * With JavaScript the form sends multipart/form-data with `Accept: application/json` and gets JSON back
 * ({ ok: true }, or { ok: false, errors } per field). Without it the form posts natively (multipart too) and the
 * visitor is sent back to the page's "#<form>-sent", "#<form>-error" or "#<form>-failed" note.
 * A copy is also forwarded to FORMS_WEBHOOK_URL when that variable is set.
 */

/** Which of each form's fields fill the enquiry's main columns (everything is kept in `data` as well). */
const PICK: Record<FormName, { name: string; email?: string; phone: string; course?: string; campus?: string; message?: string }> = {
  apply: { name: "applicantName", email: "email", phone: "mobile", course: "course" },
  registration: { name: "fullName", email: "email", phone: "mobile", course: "preferredCourse" },
  alumni: { name: "name", email: "email", phone: "mobile" },
  contact: { name: "name", email: "email", phone: "mobile", course: "course", campus: "campus", message: "message" },
};

export async function POST(request: Request, ctx: { params: Promise<{ form: string }> }) {
  const { form } = await ctx.params;
  if (!(form in FORMS)) return Response.json({ ok: false, error: "Unknown form" }, { status: 404 });
  const schema = FORMS[form as FormName];

  const type = request.headers.get("content-type") ?? "";
  const json = type.includes("application/json");
  const native = !(request.headers.get("accept") ?? "").includes("application/json");
  // One file of up to 5 MB plus the text fields.
  if (Number(request.headers.get("content-length") ?? 0) > (json ? 100_000 : 6_000_000)) {
    return native ? back(request, `${form}-error`) : Response.json({ ok: false, error: "Too large" }, { status: 413 });
  }

  // Keep only the schema's own fields, as strings (lists for checkbox groups, names for files), and the files.
  const values: FormValues = {};
  const uploads: Record<string, File> = {};
  let honeypot = false;
  let page: string | null = null;
  let recaptchaToken = "";
  const utm: Record<string, string> = {};
  try {
    if (json) {
      const body = (await request.json()) as Record<string, unknown>;
      for (const f of allFields(schema)) {
        const v = body[f.name];
        values[f.name] = f.type === "checkboxes" ? (Array.isArray(v) ? v.map(String) : []) : typeof v === "string" ? v : "";
      }
      honeypot = typeof body[HONEYPOT] === "string" && body[HONEYPOT] !== "";
      recaptchaToken = typeof body.recaptchaToken === "string" ? body.recaptchaToken : "";
      page = typeof body.page === "string" ? body.page : null;
      for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
        if (typeof body[k] === "string" && body[k].trim()) utm[k] = body[k].trim().slice(0, 200);
      }
    } else {
      const data = await request.formData();
      for (const f of allFields(schema)) {
        const all = data.getAll(f.name);
        if (f.type === "file") {
          const file = all.find((x): x is File => typeof x !== "string" && x.size > 0);
          if (file) uploads[f.name] = file;
          values[f.name] = file?.name ?? "";
        } else {
          const strings = all.filter((x): x is string => typeof x === "string");
          values[f.name] = f.type === "checkboxes" ? strings.filter(Boolean) : (strings[0] ?? "");
        }
      }
      honeypot = String(data.get(HONEYPOT) ?? "") !== "";
      recaptchaToken = String(data.get("recaptchaToken") ?? "");
      const p = data.get("page");
      page = typeof p === "string" ? p : null;
      for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
        const v = data.get(k);
        if (typeof v === "string" && v.trim()) utm[k] = v.trim().slice(0, 200);
      }
    }
  } catch {
    return native ? back(request, `${form}-error`) : Response.json({ ok: false, error: "Unreadable submission" }, { status: 400 });
  }
  page ??= refererPath(request);

  const errors = checkForm(schema, values);
  const files: { field: string; checked: CheckedFile }[] = [];
  for (const f of allFields(schema)) {
    const file = uploads[f.name];
    if (f.type !== "file" || !file || errors[f.name]) continue;
    const checked = await checkUpload(file, f.accept, f.maxMB);
    if ("error" in checked) errors[f.name] = checked.error;
    else files.push({ field: f.name, checked });
  }
  if (Object.keys(errors).length) {
    if (native) return back(request, `${form}-error`);
    return Response.json({ ok: false, errors }, { status: 422 });
  }
  if (!honeypot) {
    const captcha = await verifyRecaptchaToken(recaptchaToken);
    if (!captcha.ok) {
      if (native) return back(request, `${form}-error`);
      return Response.json({ ok: false, error: captcha.error }, { status: captcha.status });
    }
  }

  const pick = PICK[form as FormName];
  const str = (k?: string) => (k ? String(values[k] ?? "") : null);
  const saved = await saveLead(request, {
    form,
    name: str(pick.name),
    email: str(pick.email),
    phone: str(pick.phone),
    course: str(pick.course),
    campus: str(pick.campus),
    message: str(pick.message),
    data: values,
    page,
    files,
    honeypot,
  });

  const hook = process.env.FORMS_WEBHOOK_URL;
  if (!(saved.saved && saved.spam)) {
    after(async () => {
      await forwardLeadToCrm({
        name: str(pick.name) ?? "",
        phone: str(pick.phone),
        email: str(pick.email),
        course: str(pick.course),
        city: (typeof values.city === "string" ? values.city : "") || str(pick.campus),
        message: str(pick.message),
        utm_source: utm.utm_source,
        utm_medium: utm.utm_medium,
        utm_campaign: utm.utm_campaign,
        source_form: form,
        page,
      });
      if (hook) {
        try {
          await fetch(hook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ form, at: new Date().toISOString(), id: saved.saved ? saved.id : undefined, data: values }),
            signal: AbortSignal.timeout(8000),
          });
        } catch {
          // A copy only: a failed forward never fails the visitor's submission.
        }
      }
    });
  }

  // Saved, or there's no database to save to (local development): the visitor sees the success note. If the
  // database is set up but the save failed, they are told so (with the phone number) rather than misled.
  const ok = saved.saved || !saved.configured;
  if (native) return back(request, ok ? `${form}-sent` : `${form}-failed`);
  return ok ? Response.json({ ok: true }) : Response.json({ ok: false, error: "Not saved" }, { status: 503 });
}

function refererPath(request: Request) {
  try {
    const ref = new URL(request.headers.get("referer") ?? "");
    return ref.origin === new URL(request.url).origin ? ref.pathname : null;
  } catch {
    return null;
  }
}

/** No-JS submissions return to the page they came from (same origin only), at the given note. */
function back(request: Request, hash: string) {
  const self = new URL(request.url);
  let to = new URL("/", self);
  try {
    const ref = new URL(request.headers.get("referer") ?? "");
    if (ref.origin === self.origin) to = ref;
  } catch {}
  to.hash = hash;
  return Response.redirect(to, 303);
}
