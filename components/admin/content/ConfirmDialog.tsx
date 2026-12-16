"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/admin/ui";

/** A confirmation box for destructive actions: says what will happen, with Cancel as the safe default. */
export function ConfirmDialog({ open, title, children, confirmLabel, busy, onConfirm, onCancel }: { open: boolean; title: string; children: ReactNode; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="a-dialog"
      aria-labelledby="a-confirm-title"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <h2 id="a-confirm-title">{title}</h2>
      <div className="a-dialog__text">{children}</div>
      <div className="a-dialog__actions">
        <Button autoFocus onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={busy}>
          {busy ? "Working…" : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
