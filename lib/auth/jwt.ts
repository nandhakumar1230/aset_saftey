import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { JWT_SECRET, AUTH_COOKIE } from "@/lib/db/env";
import type { Role } from "@/lib/admin/roles";

const secretKey = new TextEncoder().encode(JWT_SECRET);

export type SessionPayload = {
  sub: string;
  email: string;
  role: Role;
};

/** Creates a signed JWT session token valid for 7 days. */
export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

/** Verifies a JWT session token and returns the payload, or null if invalid/expired. */
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    if (!payload.sub || typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: String(payload.email || ""),
      role: (payload.role as Role) || "counsellor",
    };
  } catch {
    return null;
  }
}

/** Hashes a plain-text password using bcrypt. */
export async function hashPassword(password: string): Promise<string> {
  return await bcrypt.hash(password, 10);
}

/** Verifies a plain-text password against a bcrypt hash. */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || !hash) return false;
  return await bcrypt.compare(password, hash);
}

export { AUTH_COOKIE };
