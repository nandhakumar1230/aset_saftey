import "server-only";

export const DEFAULT_CRM_CAPTURE_URL =
  "https://api.asetsafety.ac.in/api/capture/leads/b982b19723c02d73c493921eb37afddbd4110794";

export const CRM_COURSES = [
  "B.SC - Fire & Industrial Safety Management",
  "BBA - Shipping & Logistics",
  "BBA - Airline & Airport Management",
  "B.SC - Aviation",
  "B.Com + CA / CMA / CS / ACCA",
  "M.SC - Industrial Safety & Hygiene",
  "MBA - Environment & Industrial Safety",
  "MBA - Shipping & Logistics",
  "MBA - Airline & Airport Management",
  "MBA - Business Analytics",
  "Diploma in Fire & Industrial Safety",
  "Post Graduate Diploma in Fire & Industrial Safety Diploma Course in Fire & Industrial Safety",
  "Pilot Training",
  "Hotel management",
  "Others",
] as const;

export type CrmLeadPayload = {
  name: string;
  phone?: string | null;
  email?: string | null;
  course?: string | null;
  city?: string | null;
  message?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  [key: string]: unknown;
};

/** Maps any site course label to the CRM's exact allowed course list. */
export function mapCourseForCrm(rawCourse?: string | null): (typeof CRM_COURSES)[number] {
  const c = (rawCourse ?? "").trim().toLowerCase();
  if (!c) return "Others";

  if ((c.includes("post graduate") || c.includes("pg diploma") || c.includes("pgd")) && c.includes("safety")) {
    return "Post Graduate Diploma in Fire & Industrial Safety Diploma Course in Fire & Industrial Safety";
  }
  if (c.includes("diploma") && c.includes("safety")) return "Diploma in Fire & Industrial Safety";
  if ((c.includes("b.sc") || c.includes("bsc")) && c.includes("safety")) return "B.SC - Fire & Industrial Safety Management";
  if ((c.includes("m.sc") || c.includes("msc")) && c.includes("safety")) return "M.SC - Industrial Safety & Hygiene";
  if (c.includes("mba") && c.includes("safety")) return "MBA - Environment & Industrial Safety";

  if (c.includes("bba") && (c.includes("shipping") || c.includes("logistics"))) return "BBA - Shipping & Logistics";
  if (c.includes("mba") && (c.includes("shipping") || c.includes("logistics"))) return "MBA - Shipping & Logistics";

  if (c.includes("bba") && (c.includes("airline") || c.includes("airport"))) return "BBA - Airline & Airport Management";
  if (c.includes("mba") && (c.includes("airline") || c.includes("airport"))) return "MBA - Airline & Airport Management";

  if ((c.includes("b.sc") || c.includes("bsc")) && c.includes("aviation")) return "B.SC - Aviation";
  if (c.includes("pilot") || c.includes("cpl") || c.includes("dgca")) return "Pilot Training";

  if (c.includes("b.com") || c.includes("bcom") || c.includes("acca") || c.includes("cma") || c.includes("trinity") || c.includes("vertex") || c.includes("catalyst") || c.includes("commerce")) {
    return "B.Com + CA / CMA / CS / ACCA";
  }
  if (c.includes("business analytics")) return "MBA - Business Analytics";
  if (c.includes("hotel") || c.includes("catering") || c.includes("hospitality")) return "Hotel management";

  return "Others";
}

function cleanPhone(raw?: string | null): string | undefined {
  const digits = (raw ?? "").replace(/\D+/g, "");
  if (digits.length >= 10) return digits.slice(-10);
  return undefined;
}

/**
 * Best-effort forwarder to the ASET CRM capture endpoint.
 * Never throws so it cannot disturb existing lead saving or user-facing flows.
 */
export async function forwardLeadToCrm(input: CrmLeadPayload): Promise<{ ok: boolean; status?: number }> {
  const endpoint = process.env.CRM_CAPTURE_URL?.trim() || DEFAULT_CRM_CAPTURE_URL;
  const name = String(input.name ?? "").trim();
  const phone = cleanPhone(input.phone);
  const email = String(input.email ?? "").trim() || undefined;

  if (!name || (!phone && !email)) {
    return { ok: false };
  }

  const mappedCourse = mapCourseForCrm(input.course);
  const body: Record<string, unknown> = {
    name,
    ...(phone ? { phone } : {}),
    ...(email ? { email } : {}),
    course: mappedCourse,
    ...(input.city ? { city: String(input.city).trim() } : {}),
    ...(input.message ? { message: String(input.message).trim() } : {}),
    ...(input.utm_source ? { utm_source: String(input.utm_source).trim() } : {}),
    ...(input.utm_medium ? { utm_medium: String(input.utm_medium).trim() } : {}),
    ...(input.utm_campaign ? { utm_campaign: String(input.utm_campaign).trim() } : {}),
  };

  if (input.course && mappedCourse === "Others" && String(input.course).trim() !== "Others") {
    body.original_course = String(input.course).trim();
  }
  for (const [k, v] of Object.entries(input)) {
    if (k in body || v == null || v === "") continue;
    body[k] = v;
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    return { ok: res.ok || res.status === 200 || res.status === 201, status: res.status };
  } catch {
    return { ok: false };
  }
}
