"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CounsellingForm } from "@/components/CounsellingForm";
import { site } from "@/lib/site";

const DEPARTMENTS = [
  "Aviation",
  "Logistics & Shipping",
  "Fire & Industrial Safety",
  "Management Studies",
  "Commerce",
  "Hotel Management",
] as const;
const SHOWN_KEY = "aset-counselling-popup-shown";

function departmentForPath(pathname: string) {
  if (pathname.startsWith("/aviation")) return "Aviation";
  if (pathname.startsWith("/logistics")) return "Logistics & Shipping";
  if (pathname.startsWith("/fire-safety")) return "Fire & Industrial Safety";
  if (pathname.startsWith("/management")) return "Management Studies";
  if (pathname.startsWith("/commerce")) return "Commerce";
  if (pathname.startsWith("/hotel-management")) return "Hotel Management";
  return undefined;
}

export function CounsellingPopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const defaultCourse = departmentForPath(pathname);

  useEffect(() => {
    if (window.sessionStorage.getItem(SHOWN_KEY)) return;
    const timer = window.setTimeout(() => {
      window.sessionStorage.setItem(SHOWN_KEY, "true");
      setOpen(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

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

  return (
    <dialog
      ref={dialogRef}
      className="aset-counselling-dialog"
      aria-label="Request free counselling"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      {open && (
        <section className="aset-counselling-dialog__panel css-home">
          <button ref={closeRef} type="button" className="aset-counselling-dialog__close" onClick={() => dialogRef.current?.close()} aria-label="Close counselling form">
            <span aria-hidden="true">&times;</span>
          </button>
          <p className="aset-counselling-dialog__eyebrow">ASET College Admissions</p>
          <CounsellingForm id="counselling-popup" courses={DEPARTMENTS} campuses={site.campuses} defaultCourse={defaultCourse} />
        </section>
      )}
    </dialog>
  );
}
