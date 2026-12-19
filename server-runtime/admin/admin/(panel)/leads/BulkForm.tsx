"use client";

import { useRef, useState, type ReactNode } from "react";

/**
 * The enquiry table's form: tick rows (or all on the page) and change their status or assign them in one go.
 * Without JavaScript the ticks and buttons still work; this only adds "select all" and the selected count.
 */
export function BulkForm({ action, bar, children }: { action: (f: FormData) => Promise<void>; bar: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLFormElement>(null);
  const [n, setN] = useState(0);
  const boxes = () => Array.from(ref.current?.querySelectorAll<HTMLInputElement>('input[name="id"]') ?? []);
  const sync = () => {
    const all = boxes();
    const on = all.filter((b) => b.checked).length;
    setN(on);
    const head = ref.current?.querySelector<HTMLInputElement>("[data-select-all]");
    if (head) {
      head.checked = on > 0 && on === all.length;
      head.indeterminate = on > 0 && on < all.length;
    }
  };
  return (
    <form
      ref={ref}
      action={action}
      className="a-bulk-form"
      onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement;
        if (t.dataset.selectAll !== undefined) boxes().forEach((b) => (b.checked = t.checked));
        if (t.type === "checkbox") sync();
      }}
    >
      <div className={n ? "a-bulk is-active" : "a-bulk"} role="group" aria-label="Change the selected enquiries">
        <span className="a-bulk__count" aria-live="polite">
          {n ? `${n} selected` : "Tick enquiries to change several at once"}
        </span>
        {bar}
      </div>
      {children}
    </form>
  );
}
