import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SetupNeeded } from "@/components/admin/SetupNeeded";
import { Notice } from "@/components/admin/ui";
import { getStaff, hasSession } from "@/lib/admin/auth";
import { signOut } from "@/lib/admin/actions";
import { supabaseConfigured } from "@/lib/supabase/env";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

/** Only same-site paths are followed after sign-in. */
const safeNext = (n: string | string[] | undefined) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/");

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (!supabaseConfigured()) return <SetupNeeded />;
  const { next, reset } = await searchParams;
  if (await getStaff()) redirect(safeNext(next));
  const blocked = await hasSession();

  return (
    <main className="a-auth">
      <section className="a-auth__card" aria-labelledby="login-title">
        <img className="a-auth__logo" src="/assets/img/footer-logo.png" alt="ASET College" width={120} height={40} />
        <h1 id="login-title">Sign in to the admin</h1>
        <p>Use the email address your administrator invited.</p>
        {blocked ? (
          <div className="a-form">
            <Notice tone="warn">This account doesn&rsquo;t have access to the admin, or it has been switched off. Ask an administrator.</Notice>
            <form action={signOut}>
              <button className="a-btn a-btn--secondary a-btn--block" type="submit">
                Sign out
              </button>
            </form>
          </div>
        ) : (
          <>
            {reset === "sent" && <Notice tone="success">If that address has an account, a reset link is on its way. Check your inbox.</Notice>}
            <LoginForm next={safeNext(next)} />
          </>
        )}
      </section>
    </main>
  );
}
