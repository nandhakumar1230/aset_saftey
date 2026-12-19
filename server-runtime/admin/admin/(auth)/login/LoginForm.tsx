"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Field, Input, Notice } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/browser";

export function LoginForm({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <form
      className="a-form"
      style={{ marginTop: 16 }}
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setError("");
        const { error } = await createClient().auth.signInWithPassword({ email: String(f.get("email")).trim(), password: String(f.get("password")) });
        if (error) {
          setBusy(false);
          setError(error.message === "Invalid login credentials" ? "That email and password don't match. Try again or reset your password." : error.message);
          return;
        }
        // A full load, so the server sees the new session cookie.
        window.location.assign(next);
      }}
    >
      {error && <Notice tone="error">{error}</Notice>}
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button variant="primary" type="submit" block disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </Button>
      <div className="a-auth__alt">
        <Link href="/forgot">Forgot your password?</Link>
      </div>
    </form>
  );
}
