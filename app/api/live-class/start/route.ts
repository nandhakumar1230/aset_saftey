import { db, liveClasses, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import { createMeetSpace } from "@/lib/live-class/meet";

/**
 * POST /api/live-class/start
 * Creates an open Google Meet space via Meet API v2, persists the LIVE class
 * in `live_classes`, and returns the newly created record.
 */
export async function POST(request: Request) {
  if (!isDbConfigured()) {
    return Response.json(
      { ok: false, error: "Database is not configured." },
      { status: 503 },
    );
  }

  let title = "Live Session";
  try {
    const body = (await request.json()) as Record<string, unknown>;
    if (typeof body?.title === "string" && body.title.trim()) {
      title = body.title.trim().slice(0, 255);
    }
  } catch {
    // Empty or non-JSON body uses default title "Live Session".
  }

  let meetingUri: string;
  let spaceName: string;
  try {
    const space = await createMeetSpace();
    meetingUri = space.meetingUri;
    spaceName = space.spaceName;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create Google Meet space.";
    return Response.json({ ok: false, error: message }, { status: 503 });
  }

  const id = crypto.randomUUID();
  const createdAt = toMySqlDateTime();

  try {
    await db.insert(liveClasses).values({
      id,
      title,
      meetingUri,
      spaceName,
      status: "LIVE",
      createdAt,
      endedAt: null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save live class.";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }

  return Response.json(
    {
      ok: true,
      class: {
        id,
        title,
        meeting_uri: meetingUri,
        space_name: spaceName,
        status: "LIVE" as const,
        created_at: createdAt,
        ended_at: null,
      },
    },
    { status: 201 },
  );
}
