import "server-only";
import { eq, sql } from "drizzle-orm";
import { db, visitors, sessions, events, nowMySql } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";

export type TrackHitInput = {
  kind: string;
  visitor_id: string;
  session_id: string;
  path: string;
  name?: string | null;
  label?: string | null;
  department?: string | null;
  engaged_ms: number;
  channel?: string | null;
  source?: string | null;
  medium?: string | null;
  campaign?: string | null;
  term?: string | null;
  content?: string | null;
  referrer?: string | null;
  referrer_host?: string | null;
  landing_page?: string | null;
  device?: string | null;
  browser?: string | null;
  os?: string | null;
  country?: string | null;
  region?: string | null;
  city?: string | null;
  meta?: Record<string, unknown>;
};

export async function trackHit(p: TrackHitInput): Promise<boolean> {
  if (!isDbConfigured()) return false;
  const vid = p.visitor_id;
  const sid = p.session_id;
  const kind = p.kind;
  const path = p.path;
  const engaged = Math.max(0, Math.min(p.engaged_ms || 0, 1_800_000));

  if (!vid || !sid || !["pageview", "click", "download", "engagement"].includes(kind)) {
    return false;
  }

  try {
    // 1. Visitor upsert:
    const nowSql = nowMySql();
    await db
      .insert(visitors)
      .values({
        id: vid,
        firstSeenAt: nowSql,
        lastSeenAt: nowSql,
        firstChannel: p.channel ?? null,
        firstSource: p.source ?? null,
        sessions: 0,
      })
      .onDuplicateKeyUpdate({
        set: { lastSeenAt: nowSql },
      });

    // 2. Session check / create:
    const [existingSession] = await db
      .select({ id: sessions.id, visitorId: sessions.visitorId })
      .from(sessions)
      .where(eq(sessions.id, sid))
      .limit(1);

    if (!existingSession) {
      await db.insert(sessions).values({
        id: sid,
        visitorId: vid,
        startedAt: nowSql,
        lastSeenAt: nowSql,
        isNewVisitor: 0,
        landingPage: p.landing_page || path,
        exitPage: path,
        referrer: p.referrer ?? null,
        referrerHost: p.referrer_host ?? null,
        channel: p.channel || "Direct",
        source: p.source ?? null,
        medium: p.medium ?? null,
        campaign: p.campaign ?? null,
        term: p.term ?? null,
        content: p.content ?? null,
        device: p.device ?? null,
        browser: p.browser ?? null,
        os: p.os ?? null,
        country: p.country ?? null,
        region: p.region ?? null,
        city: p.city ?? null,
        pageviews: kind === "pageview" ? 1 : 0,
        engagedMs: engaged,
      });

      await db
        .update(visitors)
        .set({ sessions: sql`${visitors.sessions} + 1` })
        .where(eq(visitors.id, vid));
    } else if (existingSession.visitorId === vid) {
      await db
        .update(sessions)
        .set({
          lastSeenAt: nowSql,
          engagedMs: sql`${sessions.engagedMs} + ${engaged}`,
          ...(kind === "pageview"
            ? {
                pageviews: sql`${sessions.pageviews} + 1`,
                exitPage: path,
              }
            : {}),
        })
        .where(eq(sessions.id, sid));
    } else {
      // Session belongs to another visitor
      return false;
    }

    // 3. Events:
    if (kind !== "engagement") {
      await db.insert(events).values({
        visitorId: vid,
        sessionId: sid,
        type: kind,
        name: p.name ?? null,
        path,
        department: p.department ?? null,
        label: p.label ?? null,
        meta: p.meta ?? {},
      });
    }

    return true;
  } catch (err) {
    console.error("[analytics] track error:", err);
    return false;
  }
}
