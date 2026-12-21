import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth/jwt";
import { db, liveClasses, liveClassJoins, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";

/**
 * POST /api/live-class/[id]/join
 * Logs a student's join click (including optional authenticated session info)
 * and returns 200 OK.
 */
export async function POST(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!isDbConfigured()) {
    return Response.json({ ok: false, error: "Database is not configured." }, { status: 503 });
  }

  const { id } = await ctx.params;
  if (!id) {
    return Response.json({ ok: false, error: "Missing class id." }, { status: 400 });
  }

  let userId: string | null = null;
  let userEmail: string | null = null;
  try {
    const store = await cookies();
    const token = store.get(AUTH_COOKIE)?.value;
    if (token) {
      const session = await verifySessionToken(token);
      if (session) {
        userId = session.sub;
        userEmail = session.email || null;
      }
    }
  } catch {
    // Optional session lookup only.
  }

  try {
    const [existing] = await db
      .select({ id: liveClasses.id })
      .from(liveClasses)
      .where(eq(liveClasses.id, id))
      .limit(1);

    if (!existing) {
      return Response.json({ ok: false, error: "Live class not found." }, { status: 404 });
    }

    await db.insert(liveClassJoins).values({
      classId: id,
      userId,
      userEmail,
      joinedAt: toMySqlDateTime(),
    });

    return Response.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to log join.";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
