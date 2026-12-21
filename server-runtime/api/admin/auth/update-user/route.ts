import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, users, profiles, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import {
  AUTH_COOKIE,
  hashPassword,
  verifySessionToken,
} from "@/lib/auth/jwt";

export async function POST(request: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { data: null, error: { message: "Database is not configured yet." } },
      { status: 503 },
    );
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE)?.value;
    if (!token) {
      return NextResponse.json(
        { data: null, error: { message: "Not signed in" } },
        { status: 401 },
      );
    }

    const session = await verifySessionToken(token);
    if (!session?.sub) {
      return NextResponse.json(
        { data: null, error: { message: "Invalid session" } },
        { status: 401 },
      );
    }

    const body = await request.json();
    const password = body.password ? String(body.password) : null;
    const fullName = body.data?.full_name ? String(body.data.full_name).trim().slice(0, 80) : null;

    if (password) {
      if (password.length < 10) {
        return NextResponse.json(
          { data: null, error: { message: "Use at least 10 characters." } },
          { status: 400 },
        );
      }
      const hashed = await hashPassword(password);
      await db
        .update(users)
        .set({
          passwordHash: hashed,
          emailConfirmedAt: toMySqlDateTime(),
        })
        .where(eq(users.id, session.sub));
    }

    if (fullName) {
      await db
        .update(profiles)
        .set({ fullName })
        .where(eq(profiles.id, session.sub));
    }

    return NextResponse.json({
      data: {
        user: {
          id: session.sub,
          email: session.email,
        },
      },
      error: null,
    });
  } catch (err) {
    console.error("[auth] update-user error:", err);
    return NextResponse.json(
      {
        data: null,
        error: {
          message: err instanceof Error ? err.message : "Failed to update user",
        },
      },
      { status: 500 },
    );
  }
}
