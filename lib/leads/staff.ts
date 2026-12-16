import "server-only";
import { asc } from "drizzle-orm";
import { db, profiles } from "@/lib/db";

export type Person = { id: string; name: string; role: string; active: boolean };

/** Everyone on the team (for names on enquiries and their timelines), and who enquiries can be assigned to. */
export async function team(_client?: unknown) {
  const rows = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      fullName: profiles.fullName,
      role: profiles.role,
      active: profiles.active,
    })
    .from(profiles)
    .orderBy(asc(profiles.fullName));

  const people: Person[] = rows.map((p) => ({
    id: p.id,
    name: p.fullName || p.email,
    role: p.role,
    active: Boolean(p.active),
  }));

  const names = new Map(people.map((p) => [p.id, p.name]));
  const assignable = people.filter((p) => p.active && (p.role === "admin" || p.role === "counsellor"));
  return { people, names, assignable };
}
