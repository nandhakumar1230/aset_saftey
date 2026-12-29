"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export function CounsellingPopup() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (pathname === "/live-class") return;
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleApplyNow = () => {
    dialogRef.current?.close();
    if (pathname === "/") {
      document.getElementById("counselling")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push("/#counselling");
  };

  return (
    <dialog
      ref={dialogRef}
      className="aset-counselling-dialog aset-counselling-dialog--poster"
      aria-label="Admissions Open 2027-2028"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      {open && (
        <section className="aset-counselling-dialog__poster-panel">
          <button
            ref={closeRef}
            type="button"
            className="aset-counselling-dialog__close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close admissions popup"
          >
            <span aria-hidden="true">&times;</span>
          </button>
          <img
            src="/assets/img/admissions-popup-2027.jpg"
            alt="ASET College Admissions Open 2027-2028 — Courses Offered in Aviation, Fire & Industrial Safety, Airline & Airport Management, Shipping & Logistics, Commerce and Hotel Management"
            className="aset-counselling-dialog__poster-img"
          />
          <div className="aset-counselling-dialog__poster-actions">
            <button type="button" className="aset-counselling-dialog__apply" onClick={handleApplyNow}>
              Apply Now
            </button>
          </div>
        </section>
      )}
    </dialog>
  );
}
