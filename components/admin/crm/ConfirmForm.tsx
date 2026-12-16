import type { ReactNode } from "react";
import { Button } from "@/components/admin/ui";

/**
 * A destructive row action behind a two-step confirmation that works without JavaScript: the button opens a small
 * panel saying what will happen, and only its "Yes, …" button submits. Styles: crm.css (.a-confirm).
 */
export function ConfirmForm({
  action,
  label,
  confirm,
  fields,
}: {
  action: (f: FormData) => Promise<void>;
  label: string;
  confirm: ReactNode;
  fields: Record<string, string>;
}) {
  return (
    <details className="a-confirm">
      <summary className="a-btn a-btn--danger a-btn--sm">{label}…</summary>
      <form action={action} className="a-confirm__panel">
        {Object.entries(fields).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <p>{confirm}</p>
        <Button size="sm" variant="danger" type="submit">
          Yes, {label.toLowerCase()}
        </Button>
      </form>
    </details>
  );
}
