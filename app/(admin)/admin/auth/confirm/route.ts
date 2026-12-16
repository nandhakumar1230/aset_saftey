import { NextResponse, type NextRequest } from "next/server";
import { and, eq, isNull, gt } from "drizzle-orm";
import { db, authTokens, users, profiles, toMySqlDateTime } from "@/lib/db";
import { AUTH_COOKIE, createSessionToken } from "@/lib/auth/jwt";

/**
 * Landing point for links in staff emails (invites, password resets).
 * On success the person has a session and continues to `next` (choosing a password); otherwise back to sign-in.
 */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const next = q.get("next")?.startsWith("/") && !q.get("next")!.startsWith("//") ? q.get("next")! : "/";
  // Redirect on the host the person used (request.url carries the internal host after proxy.ts's rewrite).
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const proto = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  const home = new URL(`${proto}://${host}/`);

  const tokenHash = q.get("token_hash") || q.get("code");
  let ok = false;
  let sessionToken: string | null = null;

  if (tokenHash) {
    const nowIso = toMySqlDateTime();
    const [tokenRecord] = await db
      .select()
      .from(authTokens)
      .where(and(eq(authTokens.tokenHash, tokenHash), isNull(authTokens.usedAt), gt(authTokens.expiresAt, nowIso)))
      .limit(1);

    if (tokenRecord) {
      await db
        .update(authTokens)
        .set({ usedAt: nowIso })
        .where(eq(authTokens.id, tokenRecord.id));

      const [user] = await db.select().from(users).where(eq(users.id, tokenRecord.userId)).limit(1);
      const [profile] = await db.select().from(profiles).where(eq(profiles.id, tokenRecord.userId)).limit(1);

      if (user && profile && profile.active) {
        ok = true;
        sessionToken = await createSessionToken({
          sub: user.id,
          email: user.email,
          role: profile.role,
        });
      }
    }
  }

  home.pathname = ok ? next : "/login";
  if (!ok) home.searchParams.set("link", "expired");

  const response = NextResponse.redirect(home);
  if (ok && sessionToken) {
    response.cookies.set(AUTH_COOKIE, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
  }
  return response;
}
