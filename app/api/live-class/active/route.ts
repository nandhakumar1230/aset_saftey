import { desc, eq } from "drizzle-orm";
import { db, liveClasses } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";

export const dynamic = "force-dynamic";

/**
 * GET /api/live-class/active
 * Returns all currently LIVE classes ordered by newest first.
 */
export async function GET() {
  if (!isDbConfigured()) {
    return Response.json(
      { ok: false, classes: [], error: "Database is not configured." },
      { status: 503 },
    );
  }

  try {
    const rows = await db
      .select()
      .from(liveClasses)
      .where(eq(liveClasses.status, "LIVE"))
      .orderBy(desc(liveClasses.createdAt));

    return Response.json({
      ok: true,
      classes: rows.map((r) => ({
        id: r.id,
        title: r.title,
        meeting_uri: r.meetingUri,
        space_name: r.spaceName,
        status: r.status,
        created_at: r.createdAt,
        ended_at: r.endedAt,
      })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load active classes.";
    return Response.json({ ok: false, classes: [], error: message }, { status: 500 });
  }
}
