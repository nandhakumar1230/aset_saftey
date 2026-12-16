import "server-only";
import { departmentLabel } from "./department";
import { displayPhone } from "./phone";
import { formLabel } from "./status";
import { sendMail } from "@/lib/mail/mailer";

/**
 * The "new enquiry" email to the admissions team, sent via SMTP (see lib/mail/mailer.ts)
 * to LEAD_ALERT_TO (comma-separated). Runs after the visitor's response has gone,
 * and failures are only logged so they never fail a visitor submission.
 */
type Lead = {
  id: string;
  form: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  course: string | null;
  department: string | null;
  campus: string | null;
  message: string | null;
  page: string | null;
  channel: string | null;
  source: string | null;
  campaign: string | null;
  city: string | null;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendLeadAlert(lead: Lead) {
  const to = (process.env.LEAD_ALERT_TO ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (!to.length) return;

  const link = `${(process.env.ADMIN_URL ?? "https://admin.asetcollege.ac.in").replace(/\/$/, "")}/leads/${lead.id}`;
  const rows: [string, string | null][] = [
    ["Form", formLabel(lead.form)],
    ["Name", lead.name],
    ["Phone", displayPhone(lead.phone)],
    ["Email", lead.email],
    ["Course", lead.course],
    ["Department", lead.department ? departmentLabel(lead.department) : null],
    ["Campus", lead.campus],
    ["Message", lead.message && lead.message.length > 300 ? `${lead.message.slice(0, 300)}…` : lead.message],
    ["Page", lead.page],
    ["Came from", [lead.channel, lead.source, lead.campaign].filter(Boolean).join(" · ") || null],
    ["City", lead.city],
  ];
  const shown = rows.filter((r): r is [string, string] => Boolean(r[1]));
  const text = `============================================================\nASET COLLEGE - NEW ENQUIRY ALERT\n============================================================\n${shown.map(([k, v]) => `${k.padEnd(16)}: ${v}`).join("\n")}\n\nOpen in Admin: ${link}\n`;
  
  const formName = formLabel(lead.form);
  const applicantName = lead.name ?? "Website Visitor";
  const courseBadge = lead.course ? `<span style="display:inline-block;background:#dbeafe;color:#1e40af;font-weight:700;font-size:12px;padding:3px 10px;border-radius:4px;margin-right:6px;">${esc(lead.course)}</span>` : "";
  const campusBadge = lead.campus ? `<span style="display:inline-block;background:#fef3c7;color:#92400e;font-weight:700;font-size:12px;padding:3px 10px;border-radius:4px;">Campus: ${esc(lead.campus)}</span>` : "";

  const rowsHtml = shown
    .map(
      ([k, v]) =>
        `<tr><td style="padding:9px 12px;color:#475569;font-size:13px;font-weight:600;width:35%;vertical-align:top;border-bottom:1px solid #f1f5f9;">${esc(
          k
        )}</td><td style="padding:9px 12px;color:#0f172a;font-size:14px;vertical-align:top;border-bottom:1px solid #f1f5f9;">${esc(
          v
        ).replace(/\n/g, "<br>")}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>New Enquiry</title></head>
<body style="margin:0;padding:24px 12px;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;line-height:1.5;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #e2e8f0;">
    <tr>
      <td style="padding:28px 32px;background:linear-gradient(135deg, #0b1e3d 0%, #1e3a8a 100%);color:#ffffff;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#93c5fd;margin-bottom:4px;">ASET COLLEGE OF FIRE AND SAFETY</div>
        <h1 style="margin:0;font-size:22px;font-weight:700;color:#ffffff;line-height:1.25;">New ${esc(formName)}</h1>
        <div style="margin-top:8px;font-size:13px;color:#cbd5e1;">Lead ID: <span style="color:#93c5fd;">${esc(lead.id)}</span></div>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 32px 8px 32px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-left:5px solid #2563eb;border-radius:8px;padding:18px 20px;">
          <tr>
            <td>
              <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.8px;color:#64748b;font-weight:700;">Enquiry Overview</div>
              <div style="font-size:20px;font-weight:700;color:#0f172a;margin-top:4px;">${esc(applicantName)}</div>
              <div style="margin-top:6px;">${courseBadge}${campusBadge}</div>
              <div style="margin-top:12px;font-size:13px;color:#334155;padding-top:10px;border-top:1px solid #e2e8f0;">
                ${lead.phone ? `📞 <strong>Phone:</strong> <a href="tel:${esc(lead.phone)}" style="color:#2563eb;text-decoration:none;font-weight:600;margin-right:16px;">${esc(displayPhone(lead.phone))}</a>` : ""}
                ${lead.email ? `✉️ <strong>Email:</strong> <a href="mailto:${esc(lead.email)}" style="color:#2563eb;text-decoration:none;font-weight:600;">${esc(lead.email)}</a>` : ""}
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:12px 32px 28px 32px;">
        <div style="margin-top:16px;">
          <div style="font-size:13px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.6px;margin-bottom:8px;">📋 Enquiry Details</div>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#ffffff;border:1px solid #e2e8f0;border-radius:6px;overflow:hidden;">
            ${rowsHtml}
          </table>
        </div>
        <div style="text-align:center;margin:32px 0 16px 0;">
          <a href="${esc(link)}" target="_blank" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:6px;font-weight:700;font-size:14px;box-shadow:0 2px 6px rgba(37,99,235,0.3);">
            Open Enquiry in Admin Panel &rarr;
          </a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;font-size:12px;color:#64748b;">
        <div style="font-weight:600;color:#334155;">ASET College of Fire and Safety &bull; Aviation &bull; Logistics &bull; Management</div>
        <div style="margin-top:4px;">Website: <a href="https://asetsafety.ac.in" style="color:#2563eb;text-decoration:none;">asetsafety.ac.in</a> &bull; Admissions: +91 91594 99973</div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await sendMail({
    to,
    subject: `New enquiry: ${lead.name ?? "website visitor"}${lead.course ? ` (${lead.course})` : ""}`.slice(0, 150),
    text,
    html,
    replyTo: lead.email ?? undefined,
  });
}
