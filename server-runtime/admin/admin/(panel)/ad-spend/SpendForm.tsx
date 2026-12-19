"use client";

import { useActionState } from "react";
import { Button, Field, Input, LinkButton, Notice, Select } from "@/components/admin/ui";
import type { SpendState, SpendValues } from "./actions";
import { SPEND_CHANNELS } from "./spend";

/** Add or edit one ad spend entry. Server-checked; on a problem the message shows by the field and nothing is lost. */
export function SpendForm({
  action,
  initial,
  campaigns,
  today,
}: {
  action: (p: SpendState, f: FormData) => Promise<SpendState>;
  initial: SpendValues;
  campaigns: string[];
  today: string;
}) {
  const [state, run, pending] = useActionState(action, {});
  const v = state.values ?? initial;
  const err = (f: keyof SpendValues) => (state.field === f ? state.error : undefined);
  const editing = Boolean(initial.id);
  return (
    <form action={run} className="a-form" key={initial.id || "new"}>
      {state.error && !state.field && <Notice tone="error">{state.error}</Notice>}
      <input type="hidden" name="id" value={initial.id} />
      <div className="a-spend-form">
        <Field label="From" htmlFor="sp-start" error={err("period_start")}>
          <Input
            id="sp-start"
            name="period_start"
            type="date"
            required
            max={today}
            defaultValue={v.period_start}
            aria-invalid={Boolean(err("period_start")) || undefined}
          />
        </Field>
        <Field label="To" htmlFor="sp-end" error={err("period_end")} hint="The last day of the spend (the same day for one day).">
          <Input id="sp-end" name="period_end" type="date" required defaultValue={v.period_end} aria-invalid={Boolean(err("period_end")) || undefined} />
        </Field>
        <Field label="Amount (₹)" htmlFor="sp-amount" error={err("amount")} hint="What was actually spent, including GST if you count it.">
          <Input
            id="sp-amount"
            name="amount"
            inputMode="decimal"
            required
            placeholder="25000"
            defaultValue={v.amount}
            aria-invalid={Boolean(err("amount")) || undefined}
          />
        </Field>
        <Field label="Channel" htmlFor="sp-channel" error={err("channel")} hint="Paid Search: Google Ads. Paid Social: Meta (Facebook, Instagram) and similar.">
          <Select id="sp-channel" name="channel" required defaultValue={v.channel}>
            <option value="" disabled>
              Choose…
            </option>
            {SPEND_CHANNELS.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <div className="a-span-all">
          <Field
            label="Campaign (optional)"
            htmlFor="sp-campaign"
            hint="Exactly as in the ad link’s utm_campaign, e.g. admissions-2026-search. Leave empty for the whole channel."
          >
            <Input id="sp-campaign" name="campaign" list="sp-campaigns" maxLength={100} autoComplete="off" defaultValue={v.campaign} />
            <datalist id="sp-campaigns">
              {campaigns.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>
        <div className="a-span-all">
          <Field label="Notes (optional)" htmlFor="sp-notes" hint="Anything useful later, e.g. “Open day push, 3 ad sets”.">
            <Input id="sp-notes" name="notes" maxLength={500} defaultValue={v.notes} />
          </Field>
        </div>
      </div>
      <div className="a-row">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "Saving…" : editing ? "Save changes" : "Add spend"}
        </Button>
        {editing && (
          <LinkButton variant="ghost" href="/ad-spend">
            Cancel
          </LinkButton>
        )}
      </div>
    </form>
  );
}
