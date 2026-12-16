import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, users, profiles } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import {
  AUTH_COOKIE,
  createSessionToken,
  verifyPassword,
} from "@/lib/auth/jwt";

export async function POST(request: Request) {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { data: null, error: { message: "Database is not configured yet." } },
      { status: 503 },
    );
  }

  try {
    const { email, password } = await request.json();
    const cleanEmail = String(email ?? "").trim().toLowerCase();
    const cleanPassword = String(password ?? "");

    if (!cleanEmail || !cleanPassword) {
      return NextResponse.json(
        { data: null, error: { message: "Invalid login credentials" } },
        { status: 400 },
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, cleanEmail))
      .limit(1);

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { data: null, error: { message: "Invalid login credentials" } },
        { status: 400 },
      );
    }

    // Check if account is banned/deactivated
    if (user.bannedUntil && new Date(user.bannedUntil) > new Date()) {
      return NextResponse.json(
        {
          data: null,
          error: {
            message: "Your account is temporarily suspended or deactivated.",
          },
        },
        { status: 403 },
      );
    }

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, user.id))
      .limit(1);

    if (!profile || !profile.active) {
      return NextResponse.json(
        {
          data: null,
          error: {
            message:
              "This account is deactivated. Contact an administrator to reactivate it.",
          },
        },
        { status: 403 },
      );
    }

    const valid = await verifyPassword(cleanPassword, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { data: null, error: { message: "Invalid login credentials" } },
        { status: 400 },
      );
    }

    const token = await createSessionToken({
      sub: user.id,
      email: user.email,
      role: profile.role,
    });

    const response = NextResponse.json({
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: profile.role,
        },
      },
      error: null,
    });

    response.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (err) {
    console.error("[auth] login error:", err);
    return NextResponse.json(
      {
        data: null,
        error: {
          message: err instanceof Error ? err.message : "Failed to sign in",
        },
      },
      { status: 500 },
    );
  }
}
