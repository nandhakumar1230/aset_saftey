import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { Badge, Button, Card, Field, Input, PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { roleLabel } from "@/lib/admin/roles";
import { db, profiles } from "@/lib/db";
import { SetPasswordForm } from "../set-password/SetPasswordForm";

export const metadata: Metadata = { title: "My account" };

async function saveName(form: FormData) {
  "use server";
  const staff = await requireStaff();
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (!name) return;
  await db
    .update(profiles)
    .set({ fullName: name })
    .where(eq(profiles.id, staff.id));
  revalidatePath("/admin", "layout");
}

export default async function AccountPage() {
  const staff = await requireStaff("account");
  return (
    <>
      <PageHeader title="My account" description="Your name, role and password." />
      <div className="a-grid a-grid--2" style={{ alignItems: "start" }}>
        <Card title="Profile">
          <form className="a-form" action={saveName}>
            <Field label="Name" htmlFor="name">
              <Input id="name" name="name" defaultValue={staff.name} required maxLength={80} />
            </Field>
            <Field label="Email" htmlFor="acct-email" hint="Ask an administrator to change it.">
              <Input id="acct-email" value={staff.email} readOnly disabled />
            </Field>
            <div className="a-row">
              <span className="a-label">Role</span>
              <Badge tone="blue">{roleLabel(staff.role)}</Badge>
            </div>
            <div>
              <Button variant="primary" type="submit">
                Save
              </Button>
            </div>
          </form>
        </Card>
        <div>
          <h2 className="a-label" style={{ marginBottom: 8 }}>
            Change password
          </h2>
          <SetPasswordForm after="/account" />
        </div>
      </div>
    </>
  );
}
