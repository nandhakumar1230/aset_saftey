import { eq } from "drizzle-orm";
import { db, liveClasses, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";

/**
 * POST /api/live-class/[id]/end
 * Marks the specified live class as ENDED.
 */
export async function POST(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) {
    return Response.json({ ok: false, error: "Database is not configured." }, { status: 503 });
  }

  const { id } = await ctx.params;
  if (!id) {
    return Response.json({ ok: false, error: "Missing class id." }, { status: 400 });
  }

  const endedAt = toMySqlDateTime();

  try {
    const [existing] = await db
      .select({ id: liveClasses.id, status: liveClasses.status })
      .from(liveClasses)
      .where(eq(liveClasses.id, id))
      .limit(1);

    if (!existing) {
      return Response.json({ ok: false, error: "Live class not found." }, { status: 404 });
    }

    await db
      .update(liveClasses)
      .set({ status: "ENDED", endedAt })
      .where(eq(liveClasses.id, id));

    return Response.json({ ok: true, id, status: "ENDED" as const, ended_at: endedAt });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to end live class.";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
