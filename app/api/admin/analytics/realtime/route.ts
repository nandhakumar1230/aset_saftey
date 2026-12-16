import { getStaff } from "@/lib/admin/auth";
import { loadGA4Realtime } from "@/lib/admin/ga4";
import { canOpen } from "@/lib/admin/roles";

export const dynamic = "force-dynamic";

/** Keep the reporting endpoint behind the same staff and role checks as the analytics page. */
export async function GET() {
  const staff = await getStaff();
  if (!staff) return Response.json({ status: "unauthenticated" }, { status: 401, headers: { "Cache-Control": "private, no-store" } });
  if (!canOpen(staff.role, "analytics")) return Response.json({ status: "forbidden" }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const result = await loadGA4Realtime();
  return Response.json(result, { headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
