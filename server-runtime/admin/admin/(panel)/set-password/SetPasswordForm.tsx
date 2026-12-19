"use client";

import { useState } from "react";
import { Button, Card, Field, Input, Notice } from "@/components/admin/ui";
import { createClient } from "@/lib/supabase/browser";

export function SetPasswordForm({ after = "/" }: { after?: string }) {
  const [state, setState] = useState<{ busy?: boolean; error?: string; done?: boolean }>({});
  return (
    <Card>
      <form
        className="a-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const pw = String(f.get("password"));
          if (pw.length < 10) return setState({ error: "Use at least 10 characters." });
          if (pw !== f.get("confirm")) return setState({ error: "The two passwords don't match." });
          setState({ busy: true });
          const { error } = await createClient().auth.updateUser({ password: pw });
          if (error) return setState({ error: error.message });
          setState({ done: true });
          window.setTimeout(() => window.location.assign(after), 900);
        }}
      >
        {state.error && <Notice tone="error">{state.error}</Notice>}
        {state.done && <Notice tone="success">Password saved.</Notice>}
        <Field label="New password" htmlFor="password">
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} />
        </Field>
        <Field label="Repeat the new password" htmlFor="confirm">
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={10} />
        </Field>
        <Button variant="primary" type="submit" disabled={state.busy || state.done}>
          {state.busy ? "Saving…" : "Save password"}
        </Button>
      </form>
    </Card>
  );
}
