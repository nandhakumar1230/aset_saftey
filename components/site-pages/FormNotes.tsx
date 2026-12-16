import type { ReactNode } from "react";

/**
 * A form page's help notes: the side column beside the form on desktop and, below 1200px, a collapsible
 * <details> above the form (native, so it opens without JavaScript). Only one of the two is ever displayed.
 */
export function FormNotes({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <>
      <details className="sp-formnotes-m">
        <summary>{summary}</summary>
        <div className="sp-formnotes-m__body">{children}</div>
      </details>
      <aside className="sp-formnotes sp-formnotes--d" aria-label={summary}>
        {children}
      </aside>
    </>
  );
}
