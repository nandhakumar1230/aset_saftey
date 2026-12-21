"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { and, eq, inArray } from "drizzle-orm";
import { db, leads, leadActivity, profiles, type LeadStatus, toMySqlDateTime } from "@/lib/db";
import { audit } from "@/lib/admin/audit";
import { requireStaff } from "@/lib/admin/auth";
import { isStatus, statusInfo } from "@/lib/leads/status";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Where to go back to: a /leads address from the form, or the list. */
const backTo = (form: FormData, fallback = "/leads") => {
  const b = String(form.get("back") ?? "");
  return b.startsWith("/leads") && !b.startsWith("//") ? b : fallback;
};
const withNote = (url: string, note: string) => `${url}${url.includes("?") ? "&" : "?"}${note}`;

/** Assignee from a form value: "" (no change), "none" (unassign) or an active admin or counsellor. */
async function assignee(v: string): Promise<string | null | undefined> {
  if (v === "none") return null;
  if (!UUID.test(v)) return undefined;
  const [data] = await db
    .select({ id: profiles.id })
    .from(profiles)
    .where(and(eq(profiles.id, v), eq(profiles.active, 1), inArray(profiles.role, ["admin", "counsellor"])))
    .limit(1);
  return data ? v : undefined;
}

/** Bulk: change the status of, or assign, the ticked enquiries. */
export async function bulkUpdate(form: FormData) {
  const staff = await requireStaff("leads");
  const back = backTo(form);
  const ids = form
    .getAll("id")
    .map(String)
    .filter((s) => UUID.test(s))
    .slice(0, 200);
  if (!ids.length) redirect(withNote(back, "done=none"));

  const op = String(form.get("op"));
  const nowIso = toMySqlDateTime();

  if (op === "status") {
    const s = String(form.get("status")) as LeadStatus;
    if (!isStatus(s)) redirect(withNote(back, "done=pick-status"));

    await db
      .update(leads)
      .set({ status: s, statusChangedAt: nowIso })
      .where(inArray(leads.id, ids));

    for (const leadId of ids) {
      await db.insert(leadActivity).values({
        leadId,
        actor: staff.id,
        kind: "status",
        toStatus: s,
      });
    }

    await audit(null, staff, "lead.bulk_status", "lead", null, { ids, status: s });
    revalidatePath("/admin/leads");
    redirect(withNote(back, `done=bulk&n=${ids.length}`));
  } else if (op === "assign") {
    const a = await assignee(String(form.get("assign") ?? ""));
    if (a === undefined) redirect(withNote(back, "done=pick-person"));

    await db
      .update(leads)
      .set({ assignedTo: a })
      .where(inArray(leads.id, ids));

    let assigneeName = "Unassigned";
    if (a) {
      const [assignedProfile] = await db.select().from(profiles).where(eq(profiles.id, a)).limit(1);
      assigneeName = assignedProfile?.fullName || assignedProfile?.email || "Unassigned";
    }

    for (const leadId of ids) {
      await db.insert(leadActivity).values({
        leadId,
        actor: staff.id,
        kind: "assign",
        body: assigneeName,
      });
    }

    await audit(null, staff, "lead.bulk_assign", "lead", null, { ids, assigned_to: a });
    revalidatePath("/admin/leads");
    redirect(withNote(back, `done=bulk&n=${ids.length}`));
  } else {
    redirect(back);
  }
}

/** One enquiry: status and assignment. */
export async function updateLead(form: FormData) {
  const staff = await requireStaff("leads");
  const id = String(form.get("id"));
  if (!UUID.test(id)) redirect("/leads");

  const [before] = await db
    .select({ status: leads.status, assignedTo: leads.assignedTo })
    .from(leads)
    .where(eq(leads.id, id))
    .limit(1);

  if (!before) redirect("/leads");

  const nowIso = toMySqlDateTime();
  const s = String(form.get("status")) as LeadStatus;
  const a = await assignee(String(form.get("assign") ?? ""));

  const changeStatus = isStatus(s) && s !== before.status;
  const changeAssign = a !== undefined && a !== before.assignedTo;

  if (changeStatus || changeAssign) {
    await db
      .update(leads)
      .set({
        ...(changeStatus ? { status: s, statusChangedAt: nowIso } : {}),
        ...(changeAssign ? { assignedTo: a } : {}),
      })
      .where(eq(leads.id, id));

    if (changeStatus) {
      await db.insert(leadActivity).values({
        leadId: id,
        actor: staff.id,
        kind: "status",
        fromStatus: before.status,
        toStatus: s,
      });
    }

    if (changeAssign) {
      let assigneeName = "Unassigned";
      if (a) {
        const [p] = await db.select().from(profiles).where(eq(profiles.id, a)).limit(1);
        assigneeName = p?.fullName || p?.email || "Unassigned";
      }
      await db.insert(leadActivity).values({
        leadId: id,
        actor: staff.id,
        kind: "assign",
        body: assigneeName,
      });
    }

    await audit(null, staff, "lead.update", "lead", id, {
      from: before,
      to: { status: s, assigned_to: a },
    });
  }

  revalidatePath(`/admin/leads/${id}`);
  redirect(`/leads/${id}?done=${changeStatus || changeAssign ? "saved" : "same"}`);
}

/** One click on the detail page: "Mark as contacted" and the like. */
export async function setStatus(form: FormData) {
  const staff = await requireStaff("leads");
  const id = String(form.get("id"));
  const s = String(form.get("status")) as LeadStatus;
  if (!UUID.test(id) || !isStatus(s)) redirect("/leads");

  const [before] = await db.select({ status: leads.status }).from(leads).where(eq(leads.id, id)).limit(1);
  const nowIso = toMySqlDateTime();

  await db
    .update(leads)
    .set({ status: s, statusChangedAt: nowIso })
    .where(eq(leads.id, id));

  await db.insert(leadActivity).values({
    leadId: id,
    actor: staff.id,
    kind: "status",
    fromStatus: before?.status,
    toStatus: s,
  });

  await audit(null, staff, "lead.status", "lead", id, { status: s });
  revalidatePath(`/admin/leads/${id}`);
  redirect(`/leads/${id}?done=status-${encodeURIComponent(statusInfo(s).label)}`);
}

export async function addNote(form: FormData) {
  const staff = await requireStaff("leads");
  const id = String(form.get("id"));
  const body = String(form.get("note") ?? "")
    .trim()
    .slice(0, 4000);
  if (!UUID.test(id)) redirect("/leads");
  if (!body) redirect(`/leads/${id}?done=empty-note#activity`);

  try {
    await db.insert(leadActivity).values({
      leadId: id,
      actor: staff.id,
      kind: "note",
      body,
    });
    redirect(`/leads/${id}?done=note#activity`);
  } catch (err) {
    if ((err as any)?.digest?.includes("NEXT_REDIRECT")) throw err;
    redirect(`/leads/${id}?done=error#activity`);
  }
}

/** Admins only: deletes the enquiry, its timeline and its files. */
export async function deleteLead(form: FormData) {
  const staff = await requireStaff("leads");
  const id = String(form.get("id"));
  if (!UUID.test(id)) redirect("/leads");
  if (staff.role !== "admin") redirect(`/leads/${id}?done=denied`);
  if (form.get("confirm") !== "yes") redirect(`/leads/${id}?done=confirm#delete`);

  const [lead] = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  if (!lead) redirect("/leads");

  // Remove files
  const files = (lead.files as { path: string }[] | null) ?? [];
  for (const f of files) {
    if (f.path) {
      const fullPath = join(process.cwd(), "storage", "submissions", f.path);
      await unlink(fullPath).catch(() => {});
    }
  }

  await db.delete(leads).where(eq(leads.id, id));
  await audit(null, staff, "lead.delete", "lead", id, {
    name: lead.name,
    phone: lead.phone,
    form: lead.form,
    files: files.length,
  });

  revalidatePath("/admin/leads");
  redirect("/leads?done=deleted");
}
