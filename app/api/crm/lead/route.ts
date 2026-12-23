import { forwardLeadToCrm } from "@/lib/leads/crm";

/**
 * POST /api/crm/lead
 * Dedicated proxy endpoint to forward leads to the ASET CRM capture API.
 * Validates that `name` and at least one of `phone` or `email` are present.
 */
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) {
    return Response.json({ ok: false, error: "Payload too large" }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const str = (k: string) => (typeof body[k] === "string" ? body[k].trim() : "");
  const name = str("name");
  const phone = str("phone") || str("mobile") || str("contact");
  const email = str("email");

  if (!name || (!phone && !email)) {
    return Response.json({ ok: false, error: "Name and phone or email are required." }, { status: 422 });
  }

  const result = await forwardLeadToCrm({
    ...body,
    name,
    phone,
    email,
  });

  return Response.json(
    { ok: result.ok, crmStatus: result.status ?? null },
    { status: result.ok ? 200 : 502 },
  );
}
