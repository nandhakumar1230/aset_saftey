"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { RecaptchaWidget, type RecaptchaStatus } from "@/components/forms/RecaptchaWidget";
import { HONEYPOT } from "@/lib/leads/honeypot";
import { getUtmParams } from "@/lib/leads/utm";

type Errors = Partial<Record<"name" | "contact" | "city", string>>;

/**
 * "Get Brochure" button in the hero: opens a modal collecting the visitor's name,
 * contact number, and city, logs the enquiry, and opens the brochure PDF.
 */
export function BrochureButton({
  brochureUrl,
  className,
  children,
}: {
  brochureUrl: string;
  className?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [recaptchaReset, setRecaptchaReset] = useState(0);
  const [recaptchaStatus, setRecaptchaStatus] = useState<RecaptchaStatus>("loading");
  const [recaptchaError, setRecaptchaError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const handleRecaptchaChange = useCallback((token: string) => {
    setRecaptchaToken(token);
    if (token) setRecaptchaError("");
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => nameRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setSubmitting(false);
    setErrors({});
    setRecaptchaToken("");
    setRecaptchaError("");
    setRecaptchaReset((n) => n + 1);
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    const data = new FormData(e.currentTarget);
    const value = (k: string) => String(data.get(k) ?? "").trim();
    const name = value("name");
    const mobile = value("contact").replace(/[\s-]/g, "").replace(/^(\+?91)/, "");
    const city = value("city");

    const next: Errors = {};
    if (!name) next.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(mobile)) next.contact = "Enter a valid 10-digit mobile number";
    if (!city) next.city = "Please enter your city";
    setErrors(next);

    const first = (["name", "contact", "city"] as const).find((k) => next[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (recaptchaStatus === "ready" && !recaptchaToken) {
      setRecaptchaError("Please complete the reCAPTCHA check.");
      return;
    }
    setRecaptchaError("");

    const utm = getUtmParams();
    setSubmitting(true);
    try {
      await fetch("/api/brochure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact: mobile,
          city,
          page: window.location.pathname,
          recaptchaToken,
          ...utm,
          [HONEYPOT]: value(HONEYPOT),
        }),
        keepalive: true,
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // Still allow opening the brochure PDF if the request fails or times out.
    }

    close();
    const win = window.open(brochureUrl, "_blank");
    if (!win) {
      window.location.assign(brochureUrl);
    }
  };

  return (
    <>
      <button type="button" className={className ?? "hw-btn hw-btn--outline"} onClick={() => setOpen(true)}>
        {children ?? (
          <>
            <span className="hw-btn__fill" aria-hidden="true" />
            <span className="hw-btn__label">Get Brochure</span>
          </>
        )}
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="hw-brochure-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hw-brochure-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <div className="hw-brochure-dialog">
              <button
                type="button"
                className="hw-brochure-close"
                aria-label="Close brochure form"
                onClick={close}
              >
                ×
              </button>
              <p className="hw-brochure-eyebrow">ASET College Brochure</p>
              <h2 className="hw-brochure-title" id="hw-brochure-title">
                Download Prospectus
              </h2>
              <p className="hw-brochure-sub">
                Share your details below to open the ASET College brochure PDF.
              </p>
              <form ref={formRef} className="hw-brochure-form" onSubmit={onSubmit} noValidate>
                <input
                  type="text"
                  name={HONEYPOT}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", left: -10000, width: 1, height: 1 }}
                />
                <div className="hw-brochure-field">
                  <label htmlFor="br-name">Full Name</label>
                  <input
                    ref={nameRef}
                    id="br-name"
                    name="name"
                    type="text"
                    maxLength={80}
                    placeholder="Enter your name"
                    autoComplete="name"
                    aria-invalid={errors.name ? true : undefined}
                  />
                  {errors.name && <p className="hw-brochure-error">{errors.name}</p>}
                </div>
                <div className="hw-brochure-field">
                  <label htmlFor="br-contact">Contact Number</label>
                  <input
                    id="br-contact"
                    name="contact"
                    type="tel"
                    maxLength={14}
                    inputMode="tel"
                    placeholder="10-digit mobile number"
                    autoComplete="tel-national"
                    aria-invalid={errors.contact ? true : undefined}
                  />
                  {errors.contact && <p className="hw-brochure-error">{errors.contact}</p>}
                </div>
                <div className="hw-brochure-field">
                  <label htmlFor="br-city">City</label>
                  <input
                    id="br-city"
                    name="city"
                    type="text"
                    maxLength={80}
                    placeholder="Enter your city"
                    autoComplete="address-level2"
                    aria-invalid={errors.city ? true : undefined}
                  />
                  {errors.city && <p className="hw-brochure-error">{errors.city}</p>}
                </div>
                <RecaptchaWidget resetKey={recaptchaReset} onChange={handleRecaptchaChange} onStatusChange={setRecaptchaStatus} />
                {recaptchaError && <p className="hw-brochure-error" role="alert">{recaptchaError}</p>}
                <button type="submit" className="hw-brochure-submit" disabled={submitting}>
                  {submitting ? "Opening Brochure..." : "View Brochure PDF"}
                </button>
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
