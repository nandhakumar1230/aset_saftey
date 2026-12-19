"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { Button, Field, Input, Notice, Select } from "@/components/admin/ui";
import { ROLES } from "@/lib/admin/roles";
import type { InviteState } from "./actions";

/** Invite someone to the admin: they get an email with a link to choose their password. */
export function InviteForm({ action }: { action: (prev: InviteState, form: FormData) => Promise<InviteState> }) {
  const [state, run, pending] = useActionState(action, {});
  const v = state.values;
  return (
    <form action={run} className="a-form">
      {state.ok && <Notice tone="success">{state.ok}</Notice>}
      {state.error && <Notice tone="error">{state.error}</Notice>}
      <div className="a-invite">
        <Field label="Email" htmlFor="inv-email">
          <Input
            id="inv-email"
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="off"
            defaultValue={v?.email}
            key={`e${state.ok ?? v?.email}`}
          />
        </Field>
        <Field label="Name" htmlFor="inv-name">
          <Input id="inv-name" name="name" required maxLength={80} autoComplete="off" defaultValue={v?.name} key={`n${state.ok ?? v?.name}`} />
        </Field>
        <Field label="Role" htmlFor="inv-role">
          <Select id="inv-role" name="role" defaultValue={v?.role ?? "counsellor"} key={`r${state.ok ?? v?.role}`}>
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </Field>
        <Button type="submit" variant="primary" icon={<Send aria-hidden="true" />} disabled={pending}>
          {pending ? "Sending…" : "Send invite"}
        </Button>
      </div>
    </form>
  );
}
