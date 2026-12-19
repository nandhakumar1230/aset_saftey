import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, users, authTokens, toMySqlDateTime } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import { sendMail } from "@/lib/mail/mailer";
import { SetupNeeded } from "@/components/admin/SetupNeeded";
import { Button, Field, Input } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Reset password" };

/** Sends a password-reset link (the same message whether or not the address has an account). */
async function sendReset(form: FormData) {
  "use server";
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (email && isDbConfigured()) {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (user) {
      const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
      const expiresAt = toMySqlDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000));
      await db.insert(authTokens).values({
        userId: user.id,
        tokenHash: token,
        type: "recovery",
        expiresAt,
      });

      const adminUrl = (process.env.ADMIN_URL ?? "").replace(/\/$/, "");
      const link = `${adminUrl}/auth/confirm?token_hash=${token}&type=recovery&next=/set-password`;

      const result = await sendMail({
        to: email,
        subject: "Reset your ASET Admin password",
        text: `Reset your password by opening this link within 24 hours:\n\n${link}`,
        html: `<p>Hello,</p><p>You requested to reset your password for the ASET Admin panel.</p><p><a href="${link}">Click here to reset your password</a> (valid for 24 hours).</p><p>If you didn't request this, you can safely ignore this email.</p>`,
      });

      if (!result.success) {
        console.log(`[auth] Password reset link for ${email}: ${link}`);
      }
    }
  }
  redirect("/login?reset=sent");
}

export default function ForgotPage() {
  if (!isDbConfigured()) return <SetupNeeded />;
  return (
    <main className="a-auth">
      <section className="a-auth__card" aria-labelledby="forgot-title">
        <img className="a-auth__logo" src="/assets/img/footer-logo.png" alt="ASET College" width={120} height={40} />
        <h1 id="forgot-title">Reset your password</h1>
        <p>We&rsquo;ll email you a link to choose a new one.</p>
        <form className="a-form" action={sendReset}>
          <Field label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
          </Field>
          <Button variant="primary" type="submit" block>
            Send reset link
          </Button>
          <div className="a-auth__alt">
            <Link href="/login">Back to sign in</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
