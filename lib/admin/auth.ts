import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { db, profiles } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import { AUTH_COOKIE, verifySessionToken } from "@/lib/auth/jwt";
import { canOpen, type Role, type SectionKey } from "./roles";

export type Staff = { id: string; email: string; name: string; role: Role };

/** The signed-in staff member (verified session + an active profile in MySQL), or null. Cached per request. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!isDbConfigured()) return null;
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session?.sub) return null;

  const [p] = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      fullName: profiles.fullName,
      role: profiles.role,
      active: profiles.active,
    })
    .from(profiles)
    .where(and(eq(profiles.id, session.sub), eq(profiles.active, 1)))
    .limit(1);

  if (!p || !p.active) return null;
  return {
    id: p.id,
    email: p.email,
    name: p.fullName || p.email.split("@")[0],
    role: p.role as Role,
  };
});

/** Whether there is a valid signed session at all. */
export const hasSession = cache(async () => {
  if (!isDbConfigured()) return false;
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return false;
  const session = await verifySessionToken(token);
  return Boolean(session?.sub);
});

/**
 * For every admin page and server action: the signed-in staff member, sent to sign-in if there is none, and back
 * to the dashboard if their role can't open this section.
 */
export async function requireStaff(section?: SectionKey): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/login");
  if (section && !canOpen(staff.role, section)) redirect("/?denied=1");
  return staff;
}
