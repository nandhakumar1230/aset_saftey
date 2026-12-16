"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, adSpend } from "@/lib/db";
import { audit } from "@/lib/admin/audit";
import { requireStaff } from "@/lib/admin/auth";
import { SPEND_CHANNELS } from "./spend";

/* Ad spend entries, admins only. */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const validDay = (s: string) => DAY_RE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

export type SpendValues = { id: string; period_start: string; period_end: string; channel: string; campaign: string; amount: string; notes: string };
export type SpendState = { error?: string; field?: keyof SpendValues; values?: SpendValues };

export async function saveSpend(_prev: SpendState, form: FormData): Promise<SpendState> {
  const staff = await requireStaff("ad-spend");
  const v: SpendValues = {
    id: String(form.get("id") ?? ""),
    period_start: String(form.get("period_start") ?? "").trim(),
    period_end: String(form.get("period_end") ?? "").trim(),
    channel: String(form.get("channel") ?? ""),
    campaign: String(form.get("campaign") ?? "")
      .trim()
      .slice(0, 100),
    amount: String(form.get("amount") ?? "").trim(),
    notes: String(form.get("notes") ?? "")
      .trim()
      .slice(0, 500),
  };
  const fail = (field: keyof SpendValues, error: string): SpendState => ({ error, field, values: v });
  if (!validDay(v.period_start)) return fail("period_start", "Enter the date the spend started.");
  if (!validDay(v.period_end)) return fail("period_end", "Enter the date the spend ended.");
  if (v.period_end < v.period_start) return fail("period_end", "The end date can’t be before the start date.");
  if ((Date.parse(v.period_end) - Date.parse(v.period_start)) / 86_400_000 > 366)
    return fail("period_end", "Enter one entry per year at most (split longer periods).");
  if (!(SPEND_CHANNELS as readonly string[]).includes(v.channel)) return fail("channel", "Choose a channel.");
  const amount = Number(v.amount.replace(/[₹,\s]/g, ""));
  if (!v.amount || !Number.isFinite(amount) || amount < 0 || amount > 100_000_000) return fail("amount", "Enter the amount in rupees, for example 25000.");
  if (v.id && !UUID.test(v.id)) return fail("id", "That entry no longer exists.");

  const row = {
    periodStart: v.period_start,
    periodEnd: v.period_end,
    channel: v.channel,
    campaign: v.campaign || null,
    amount: (Math.round(amount * 100) / 100).toFixed(2),
    notes: v.notes || null,
  };

  const id = v.id || crypto.randomUUID();
  try {
    if (v.id) {
      await db.update(adSpend).set(row).where(eq(adSpend.id, v.id));
    } else {
      await db.insert(adSpend).values({
        id,
        ...row,
        createdBy: staff.id,
      });
    }

    await audit(null, staff, v.id ? "ad_spend.update" : "ad_spend.create", "ad_spend", id, row);
    revalidatePath("/admin/ad-spend");
    redirect(`/ad-spend?done=${v.id ? "updated" : "added"}`);
  } catch (err) {
    if ((err as any)?.digest?.includes("NEXT_REDIRECT")) throw err;
    return { error: "This entry couldn’t be saved. Please try again.", values: v };
  }
}

export async function deleteSpend(form: FormData) {
  const staff = await requireStaff("ad-spend");
  const id = String(form.get("id"));
  if (!UUID.test(id)) redirect("/ad-spend");

  const [data] = await db.select().from(adSpend).where(eq(adSpend.id, id)).limit(1);
  if (data) {
    await db.delete(adSpend).where(eq(adSpend.id, id));
    await audit(null, staff, "ad_spend.delete", "ad_spend", id, {
      period_start: data.periodStart,
      period_end: data.periodEnd,
      channel: data.channel,
      campaign: data.campaign,
      amount: data.amount,
    });
  }

  revalidatePath("/admin/ad-spend");
  redirect("/ad-spend?done=deleted");
}
