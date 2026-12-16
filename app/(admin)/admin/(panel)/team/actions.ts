"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, ne, sql } from "drizzle-orm";
import { db, users, profiles, authTokens, toMySqlDateTime } from "@/lib/db";
import { audit } from "@/lib/admin/audit";
import { requireStaff } from "@/lib/admin/auth";
import { ROLES, type Role } from "@/lib/admin/roles";
import { sendMail } from "@/lib/mail/mailer";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const isRole = (r: unknown): r is Role => ROLES.some((x) => x.value === r);
const adminUrl = () => (process.env.ADMIN_URL ?? "").replace(/\/$/, "");

export type InviteState = { ok?: string; error?: string; values?: { email: string; name: string; role: string } };

export async function inviteStaff(_prev: InviteState, form: FormData): Promise<InviteState> {
  const staff = await requireStaff("team");
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 200);
  const name = String(form.get("name") ?? "")
    .trim()
    .slice(0, 80);
  const role = String(form.get("role") ?? "") as Role;
  const values = { email, name, role };
  if (!EMAIL.test(email)) return { error: "Enter a valid email address.", values };
  if (!name) return { error: "Enter their name.", values };
  if (!isRole(role)) return { error: "Choose a role.", values };

  const [existing] = await db
    .select({ id: profiles.id, active: profiles.active })
    .from(profiles)
    .where(eq(profiles.email, email))
    .limit(1);

  if (existing) {
    return {
      error: existing.active
        ? "This person is already on the team."
        : "This person is on the team but deactivated. Use Reactivate in the list below.",
      values,
    };
  }

  const id = crypto.randomUUID();
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const nowIso = toMySqlDateTime();
  const expiresAt = toMySqlDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));

  try {
    await db.insert(users).values({
      id,
      email,
      rawUserMetaData: { full_name: name },
      rawAppMetaData: { role },
      invitedAt: nowIso,
    });

    await db.insert(profiles).values({
      id,
      email,
      fullName: name,
      role,
      active: 1,
    });

    await db.insert(authTokens).values({
      userId: id,
      tokenHash: token,
      type: "invite",
      expiresAt,
    });

    const link = `${adminUrl()}/auth/confirm?token_hash=${token}&type=invite&next=/set-password`;
    const mailResult = await sendMail({
      to: email,
      subject: "You've been invited to ASET Admin",
      text: `Hello ${name},\n\nYou have been invited to the ASET Admin panel as an ${role}.\nSet your password using this link (valid for 24 hours):\n\n${link}`,
      html: `<p>Hello <strong>${name}</strong>,</p><p>You have been invited to the ASET Admin panel as an <strong>${role}</strong>.</p><p><a href="${link}">Click here to set your password</a> (valid for 24 hours).</p>`,
    });
    if (!mailResult.success) {
      console.log(`[team] Staff invite link for ${email}: ${link}`);
    }

    await audit(null, staff, "team.invite", "profile", id, { email, role });
    revalidatePath("/admin/team");
    return { ok: `Invite sent to ${email}. They'll get an email with a link to choose a password (it works for 24 hours).` };
  } catch (err) {
    console.error("[team] invite failed", err);
    return { error: "The invite couldn't be sent. Please try again.", values };
  }
}

/** Reads the person a row action is about; never yourself. */
async function target(form: FormData, selfMessage: string) {
  const staff = await requireStaff("team");
  const id = String(form.get("id"));
  if (!UUID.test(id)) redirect("/team");
  if (id === staff.id) redirect(`/team?done=${selfMessage}`);

  const [person] = await db
    .select({
      id: profiles.id,
      email: profiles.email,
      role: profiles.role,
      active: profiles.active,
    })
    .from(profiles)
    .where(eq(profiles.id, id))
    .limit(1);

  if (!person) redirect("/team?done=missing");
  return { staff, person };
}

export async function changeRole(form: FormData) {
  const { staff, person } = await target(form, "self-role");
  const role = String(form.get("role")) as Role;
  if (!isRole(role) || role === person.role) redirect("/team");

  // Safeguard: Ensure there is at least one other active admin
  if (person.role === "admin" && role !== "admin") {
    const [adminCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(profiles)
      .where(and(eq(profiles.role, "admin"), eq(profiles.active, 1), ne(profiles.id, person.id)));
    if (!adminCount || adminCount.count < 1) {
      redirect("/team?done=last-admin");
    }
  }

  await db.update(profiles).set({ role }).where(eq(profiles.id, person.id));
  await db.update(users).set({ rawAppMetaData: { role } }).where(eq(users.id, person.id));

  await audit(null, staff, "team.role", "profile", person.id, { email: person.email, from: person.role, to: role });
  revalidatePath("/admin/team");
  redirect("/team?done=role");
}

export async function setActive(form: FormData) {
  const { staff, person } = await target(form, "self-deactivate");
  const active = form.get("active") === "true";
  if (active === Boolean(person.active)) redirect("/team");

  // Safeguard: Cannot deactivate the last active admin
  if (!active && person.role === "admin") {
    const [adminCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(profiles)
      .where(and(eq(profiles.role, "admin"), eq(profiles.active, 1), ne(profiles.id, person.id)));
    if (!adminCount || adminCount.count < 1) {
      redirect("/team?done=last-admin");
    }
  }

  await db
    .update(profiles)
    .set({ active: active ? 1 : 0 })
    .where(eq(profiles.id, person.id));

  await db
    .update(users)
    .set({ bannedUntil: active ? null : "2099-12-31T00:00:00.000Z" })
    .where(eq(users.id, person.id));

  await audit(null, staff, active ? "team.reactivate" : "team.deactivate", "profile", person.id, { email: person.email });
  revalidatePath("/admin/team");
  redirect(`/team?done=${active ? "reactivated" : "deactivated"}`);
}

export async function resendInvite(form: FormData) {
  const { staff, person } = await target(form, "self");
  const [u] = await db.select().from(users).where(eq(users.id, person.id)).limit(1);
  if (u?.emailConfirmedAt) redirect("/team?done=accepted");

  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const expiresAt = toMySqlDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));
  await db.insert(authTokens).values({
    userId: person.id,
    tokenHash: token,
    type: "invite",
    expiresAt,
  });

  const link = `${adminUrl()}/auth/confirm?token_hash=${token}&type=invite&next=/set-password`;
  const mailResult = await sendMail({
    to: person.email,
    subject: "Your invitation to ASET Admin",
    text: `Set your password using this link (valid for 24 hours):\n\n${link}`,
    html: `<p>Hello,</p><p>Here is your invitation to the ASET Admin panel.</p><p><a href="${link}">Click here to set your password</a> (valid for 24 hours).</p>`,
  });
  if (!mailResult.success) {
    console.log(`[team] Resent invite link for ${person.email}: ${link}`);
  }

  await audit(null, staff, "team.resend_invite", "profile", person.id, { email: person.email });
  redirect("/team?done=resent");
}

export async function cancelInvite(form: FormData) {
  const { staff, person } = await target(form, "self");
  const [u] = await db.select().from(users).where(eq(users.id, person.id)).limit(1);
  if (u?.emailConfirmedAt) redirect("/team?done=accepted");

  await db.delete(users).where(eq(users.id, person.id));
  await db.delete(profiles).where(eq(profiles.id, person.id));

  await audit(null, staff, "team.cancel_invite", "profile", person.id, { email: person.email });
  revalidatePath("/admin/team");
  redirect("/team?done=cancelled");
}
