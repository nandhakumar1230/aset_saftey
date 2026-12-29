"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { RecaptchaWidget, type RecaptchaStatus } from "@/components/forms/RecaptchaWidget";
import { site } from "@/lib/site";
import { HONEYPOT } from "@/lib/leads/honeypot";
import { getUtmParams } from "@/lib/leads/utm";

type Errors = Partial<Record<"name" | "mobile" | "course" | "campus", string>>;

type Field = "name" | "mobile" | "course" | "campus";
const ORDER: Field[] = ["name", "mobile", "course", "campus"];

/**
 * "Get Free Counselling" card in the landing hero. A valid enquiry is posted to /api/enquiry (saved as an
 * enquiry in the admin, and forwarded to ASET's lead webhook when one is configured) and the thank-you card
 * offers to send the same details to admissions on WhatsApp, so no enquiry depends on the server alone. Errors are tied to their fields and
 * focus moves to the first invalid one, or to the thank-you heading.
 */
export function CounsellingForm({ courses, campuses, id = "counselling", defaultCourse }: { courses: readonly string[]; campuses: readonly string[]; id?: string; defaultCourse?: string }) {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<null | { wa: string }>(null);
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [recaptchaReset, setRecaptchaReset] = useState(0);
  const [recaptchaStatus, setRecaptchaStatus] = useState<RecaptchaStatus>("loading");
  const [recaptchaError, setRecaptchaError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);

  const handleRecaptchaChange = useCallback((token: string) => {
    setRecaptchaToken(token);
    if (token) setRecaptchaError("");
  }, []);

  useEffect(() => {
    if (sent) thanksRef.current?.focus();
  }, [sent]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (k: string) => String(data.get(k) ?? "").trim();
    const mobile = value("mobile").replace(/[\s-]/g, "").replace(/^(\+?91)/, "");
    const next: Errors = {};
    if (!value("name")) next.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(mobile)) next.mobile = "Enter a valid 10-digit mobile number";
    if (!value("course")) next.course = "Choose a course";
    if (!value("campus")) next.campus = "Choose a campus";
    setErrors(next);
    const first = ORDER.find((k) => next[k]);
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
    const lead = { name: value("name"), mobile, course: value("course"), campus: value("campus"), page: location.pathname, recaptchaToken, ...utm, [HONEYPOT]: value(HONEYPOT) };
    void fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead), keepalive: true }).catch(() => {});
    setRecaptchaToken("");
    setRecaptchaReset((n) => n + 1);
    const text = `Hello ASET admissions, I would like free counselling.\nName: ${lead.name}\nMobile: ${lead.mobile}\nCourse: ${lead.course}\nCampus: ${lead.campus}`;
    setSent({ wa: `${site.whatsapp}?text=${encodeURIComponent(text)}` });
  };
  const fieldProps = (k: Field) => ({
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `cf-${k}-error` : undefined,
  });

  return (
    <div className="lp-form" id={id}>
      {sent ? (
        <div className="lp-form__thanks" role="status">
          <span className="lp-form__tick" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </span>
          <h2 className="lp-form__title" ref={thanksRef} tabIndex={-1}>
            Thank you!
          </h2>
          <p className="lp-form__sub">Our admissions team will call you back within one working day.</p>
          <a className="lp-form__wa" href={sent.wa} target="_blank" rel="noopener">
            Send these details on WhatsApp for a faster reply
          </a>
        </div>
      ) : (
        <form ref={formRef} onSubmit={onSubmit} noValidate>
          <h2 className="lp-form__title">Get Free Counselling</h2>
          <p className="lp-form__sub">Reply within one working day</p>
          {/* Spam honeypot: hidden from people (and screen readers), only bots fill it in. */}
          <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -10000, width: 1, height: 1 }} />
          <div className="lp-form__fields">
            <Field id="cf-name" error={errors.name}>
              <input {...fieldProps("name")} type="text" maxLength={80} placeholder="Full name" autoComplete="name" aria-label="Full name" />
            </Field>
            <Field id="cf-mobile" error={errors.mobile}>
              <input {...fieldProps("mobile")} type="tel" maxLength={14} inputMode="tel" placeholder="Mobile (+91)" autoComplete="tel-national" aria-label="Mobile number" />
            </Field>
            <Field id="cf-course" error={errors.course} select>
              <select {...fieldProps("course")} defaultValue={defaultCourse ?? ""} aria-label="Course interested in">
                <option value="" disabled>
                  Course interested in
                </option>
                {courses.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field id="cf-campus" error={errors.campus} select>
              <select {...fieldProps("campus")} defaultValue={campuses.length === 1 ? campuses[0] : ""} aria-label="Preferred campus">
                <option value="" disabled>
                  Preferred campus
                </option>
                {campuses.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <RecaptchaWidget resetKey={recaptchaReset} onChange={handleRecaptchaChange} onStatusChange={setRecaptchaStatus} />
          {recaptchaError && (
            <p className="lp-form__error" role="alert">
              {recaptchaError}
            </p>
          )}
          <button className="lp-form__submit" type="submit">
            Get More Info
          </button>
        </form>
      )}
    </div>
  );
}

function Field({ id, error, select, children }: { id: string; error?: string; select?: boolean; children: ReactNode }) {
  return (
    <label className={`lp-field${select ? " lp-field--select" : ""}${error ? " is-invalid" : ""}`}>
      {children}
      {select && (
        <svg className="lp-field__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      )}
      {error && (
        <span className="lp-field__error" id={`${id}-error`}>
          {error}
        </span>
      )}
    </label>
  );
}
