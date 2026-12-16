import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { SetPasswordForm } from "./SetPasswordForm";

export const metadata: Metadata = { title: "Choose a password" };

/** Reached from invite and password-reset emails (signed in by the link). */
export default async function SetPasswordPage() {
  const staff = await requireStaff();
  return (
    <>
      <PageHeader title="Choose a password" description={`For ${staff.email}. Use at least 10 characters.`} />
      <div style={{ maxWidth: 440 }}>
        <SetPasswordForm />
      </div>
    </>
  );
}
