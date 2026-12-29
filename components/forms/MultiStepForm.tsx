"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { HONEYPOT, allFields, checkField, type FormField as Field, type FormSchema, type FormValues } from "@/lib/site-pages/forms";
import { site } from "@/lib/site";
import { getUtmParams } from "@/lib/leads/utm";
import { FormField, fileSize } from "./FormField";
import { RecaptchaWidget, type RecaptchaStatus } from "./RecaptchaWidget";

type Status = "idle" | "sending" | "sent" | "failed";

const initial = (schema: FormSchema): FormValues =>
  Object.fromEntries(allFields(schema).map((f) => [f.name, f.type === "checkboxes" ? [] : (f.defaultValue ?? "")]));

/**
 * A schema-driven, accessible multi-step form (lib/site-pages/forms.ts): labelled fields grouped into steps
 * with a progress rail, inline validation on blur (announced through a polite live region), file inputs
 * checked for type and size in the browser, an optional review step, and a success screen. Focus moves to
 * each new step's heading, to the first invalid field, or to the result.
 *
 * Delivery: the form POSTs multipart/form-data (the real files included) to /api/forms/<name>, which saves it as
 * an enquiry in the admin and answers { ok: true }, or { ok: false, errors } with the server's own field checks
 * (shown like the browser's). Without JavaScript every step shows at once and the form posts natively to the
 * same route, files and all. Both carry a hidden honeypot field for spam.
 */
export function MultiStepForm({ schema, done, instanceId }: { schema: FormSchema; done?: ReactNode; instanceId?: string }) {
  const { name, steps } = schema;
  const uid = instanceId ?? name;
  const last = steps.length - 1 + (schema.review ? 1 : 0);
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<FormValues>(() => initial(schema));
  const [files, setFiles] = useState<Record<string, File | undefined>>({});
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [say, setSay] = useState("");
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [recaptchaReset, setRecaptchaReset] = useState(0);
  const [recaptchaStatus, setRecaptchaStatus] = useState<RecaptchaStatus>("loading");
  const [recaptchaError, setRecaptchaError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const handleRecaptchaChange = useCallback((token: string) => {
    setRecaptchaToken(token);
    if (token) setRecaptchaError("");
  }, []);
  const headRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const idOf = (f: Field) => `${uid}-${f.name}`;
  const isReview = schema.review && step === steps.length;

  // With JavaScript the form validates itself; without it the browser's own `required` checks apply.
  useEffect(() => {
    if (formRef.current) formRef.current.noValidate = true;
  }, [status]);
  // A new step: bring the form's top below the sticky header, then focus the step's heading.
  useEffect(() => {
    if (!moved.current) return;
    const top = (formRef.current?.closest(".fm")?.getBoundingClientRect().top ?? 0) - 110;
    if (top < 0)
      window.scrollBy({
        top,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    headRef.current?.focus({ preventScroll: true });
  }, [step]);
  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);
  const previewsRef = useRef(previews);
  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);
  useEffect(() => () => Object.values(previewsRef.current).forEach((u) => URL.revokeObjectURL(u)), []);

  const check = (f: Field, vals = values) => {
    if (f.type === "file") {
      const file = files[f.name];
      if (file && f.maxMB && file.size > f.maxMB * 1024 * 1024) return `This file is ${fileSize(file.size)}; the limit is ${f.maxMB} MB.`;
    }
    return checkField(f, vals[f.name], vals);
  };

  const setError = (f: Field, e: string) => setErrors((prev) => ({ ...prev, [f.name]: e }));

  const change = (f: Field, v: string | string[]) => {
    const next = { ...values, [f.name]: v };
    setValues(next);
    // Once a field shows an error, it clears (or updates) as the visitor fixes it.
    if (errors[f.name]) setError(f, check(f, next));
  };

  const blur = (f: Field) => {
    const e = check(f);
    if (e !== (errors[f.name] ?? "")) setError(f, e);
    if (e) setSay(`${f.label}: ${e}`);
  };

  const pickFile = (f: Field, file: File | undefined) => {
    setFiles((prev) => ({ ...prev, [f.name]: file }));
    setPreviews((prev) => {
      const next = { ...prev };
      if (next[f.name]) URL.revokeObjectURL(next[f.name]);
      delete next[f.name];
      if (file && file.type.startsWith("image/")) next[f.name] = URL.createObjectURL(file);
      return next;
    });
    const v = file?.name ?? "";
    const vals = { ...values, [f.name]: v };
    setValues(vals);
    let e = checkField(f, v, vals);
    if (!e && file && f.maxMB && file.size > f.maxMB * 1024 * 1024) e = `This file is ${fileSize(file.size)}; the limit is ${f.maxMB} MB.`;
    if (!e && file && f.accept?.includes(".jpg") && !f.accept.includes(".pdf") && !file.type.startsWith("image/")) e = "Attach a JPG, PNG or WebP image.";
    setError(f, e);
    if (e) {
      setSay(`${f.label}: ${e}`);
      const input = formRef.current?.querySelector<HTMLInputElement>(`#${idOf(f)}`);
      if (input) input.value = "";
      setFiles((prev) => ({ ...prev, [f.name]: undefined }));
      setValues((prev) => ({ ...prev, [f.name]: "" }));
    } else if (!file) {
      const input = formRef.current?.querySelector<HTMLInputElement>(`#${idOf(f)}`);
      if (input) input.value = "";
    }
  };

  /** Validates the given fields; on problems shows them, announces the count and focuses the first. */
  const validate = (fields: Field[]) => {
    const found: Record<string, string> = {};
    fields.forEach((f) => {
      const e = check(f);
      if (e) found[f.name] = e;
    });
    setErrors((prev) => ({
      ...prev,
      ...Object.fromEntries(fields.map((f) => [f.name, found[f.name] ?? ""])),
    }));
    const bad = fields.filter((f) => found[f.name]);
    if (!bad.length) return true;
    setSay(`${bad.length === 1 ? "One field needs" : `${bad.length} fields need`} attention: ${bad.map((f) => f.label).join(", ")}.`);
    formRef.current?.querySelector<HTMLElement>(`#${idOf(bad[0])}`)?.focus();
    return false;
  };

  const go = (to: number) => {
    moved.current = true;
    setStep(to);
    setSay("");
  };

  const stepFields = (i: number) => steps[i].groups.flatMap((g) => g.fields);

  const send = async () => {
    // Every step again: a field edited out of order could have been left invalid.
    for (let i = 0; i < steps.length; i++) {
      const fields = stepFields(i);
      if (fields.some((f) => check(f))) {
        if (i !== step) go(i);
        setTimeout(() => validate(fields), 0);
        return;
      }
    }
    if (recaptchaStatus === "ready" && !recaptchaToken) {
      setRecaptchaError("Please complete the reCAPTCHA check.");
      setSay("Please complete the reCAPTCHA check.");
      return;
    }
    setRecaptchaError("");
    setStatus("sending");
    setSay("Sending…");
    const body = new FormData();
    for (const f of allFields(schema)) {
      const v = values[f.name];
      if (f.type === "file") {
        const file = files[f.name];
        if (file) body.append(f.name, file, file.name);
      } else if (Array.isArray(v)) v.forEach((x) => body.append(f.name, x));
      else body.append(f.name, v);
    }
    body.append("page", location.pathname);
    if (recaptchaToken) body.append("recaptchaToken", recaptchaToken);
    for (const [k, v] of Object.entries(getUtmParams())) {
      if (v) body.append(k, v);
    }
    body.append(HONEYPOT, formRef.current?.querySelector<HTMLInputElement>(`[name="${HONEYPOT}"]`)?.value ?? "");
    try {
      const res = await fetch(`/api/forms/${name}`, { method: "POST", headers: { Accept: "application/json" }, body });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; message?: string; errors?: Record<string, string> };
      if (res.status === 422 && json.errors && Object.keys(json.errors).length) {
        // The server found a problem the browser didn't (e.g. a file that isn't really an image): show it.
        const bad = json.errors;
        setStatus("idle");
        setRecaptchaToken("");
        setRecaptchaReset((n) => n + 1);
        setErrors((prev) => ({ ...prev, ...bad }));
        const at = steps.findIndex((s) => s.groups.some((g) => g.fields.some((f) => bad[f.name])));
        const first = allFields(schema).find((f) => bad[f.name]);
        if (at >= 0 && at !== step) go(at);
        setSay(`${first ? `${first.label}: ${bad[first.name]}` : "Some fields need attention."}`);
        setTimeout(() => first && formRef.current?.querySelector<HTMLElement>(`#${idOf(first)}`)?.focus(), 50);
        return;
      }
      if (res.status === 422 && (json.error || json.message)) {
        setStatus("idle");
        setRecaptchaToken("");
        setRecaptchaReset((n) => n + 1);
        setRecaptchaError(json.error || json.message || "Please complete the reCAPTCHA check.");
        setSay(json.error || json.message || "Please complete the reCAPTCHA check.");
        return;
      }
      if (!res.ok || !json.ok) throw new Error(String(res.status));
      setStatus("sent");
      setSay("");
    } catch {
      setRecaptchaToken("");
      setRecaptchaReset((n) => n + 1);
      setStatus("failed");
    }
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    if (isReview || step === last) {
      if (!isReview && !validate(stepFields(step))) return;
      void send();
      return;
    }
    if (validate(stepFields(step))) go(step + 1);
  };

  const reset = () => {
    Object.values(previews).forEach((u) => URL.revokeObjectURL(u));
    setValues(initial(schema));
    setFiles({});
    setPreviews({});
    setErrors({});
    setStatus("idle");
    moved.current = true;
    setStep(0);
  };

  if (status === "sent") {
    return (
      <div className="fm fm-done" role="status">
        <span className="fm-done__tick" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h3 className="fm-done__title" ref={doneRef} tabIndex={-1}>
          {schema.success.title}
        </h3>
        <p className="fm-done__text">{schema.success.text}</p>
        <div className="ab-btns ab-btns--center">
          {done}
          <button type="button" className="ab-btn ab-btn--line" onClick={reset}>
            Fill in another
          </button>
        </div>
      </div>
    );
  }

  const titles = [...steps.map((s) => s.title), ...(schema.review ? ["Review"] : [])];
  const multi = titles.length > 1;
  const nextLabel = step < last ? `Next: ${titles[step + 1]}` : schema.submitLabel;

  return (
    <div className="fm">
      <p className="fm-target" id={`${uid}-sent`} role="status">
        <strong>{schema.success.title}.</strong> {schema.success.text}
      </p>
      <p className="fm-target fm-target--error" id={`${uid}-error`} role="alert">
        Some details were missing or not valid. Please check the fields marked * and send the form again.
      </p>
      <p className="fm-target fm-target--error" id={`${uid}-failed`} role="alert">
        We couldn&apos;t save your form just now. Please try again, or call <a href={`tel:${site.phoneHref}`}>+91 91594 99973 / 74</a>.
      </p>

      {multi && (
        <nav className="fm-progress fm-js" aria-label={`${schema.title} progress`}>
          <p className="fm-progress__count">
            Step {step + 1} of {titles.length}
          </p>
          <ol style={{ "--k": step / (titles.length - 1) } as CSSProperties}>
            {titles.map((t, i) => (
              <li key={t} className={i < step ? "is-done" : i === step ? "is-current" : undefined} aria-current={i === step ? "step" : undefined}>
                {i < step ? (
                  <button type="button" onClick={() => go(i)}>
                    <span className="fm-progress__dot" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="fm-progress__name">
                      {t}
                      <span className="fm-sr"> (completed, edit)</span>
                    </span>
                  </button>
                ) : (
                  <span className="fm-progress__item">
                    <span className="fm-progress__dot" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="fm-progress__name">{t}</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <p className="fm-sr" aria-live="polite" role="status">
        {say}
      </p>

      <form ref={formRef} action={`/api/forms/${name}`} method="post" encType="multipart/form-data" onSubmit={onSubmit} aria-label={schema.title}>
        <p className="fm-note">
          Fields marked <span className="fm-req">*</span> are required.
        </p>
        <div className="fm-hp" aria-hidden="true">
          <label>
            Leave this field empty
            <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        {steps.map((s, i) => (
          <section key={s.id} className={`fm-step${i === step && !isReview ? " is-current" : ""}`} aria-labelledby={`${uid}-step-${s.id}`}>
            <h3 className={multi ? "fm-step__title" : "fm-sr"} id={`${uid}-step-${s.id}`} ref={i === step ? headRef : undefined} tabIndex={-1}>
              {multi && <span className="fm-step__n">{String(i + 1).padStart(2, "0")}</span>}
              {s.title}
            </h3>
            {s.intro && <p className="fm-step__intro">{s.intro}</p>}
            {s.groups.map((g, gi) => {
              const grid = (
                <div className="fm-grid">
                  {g.fields.map((f) => (
                    <FormField
                      key={f.name}
                      field={f}
                      id={idOf(f)}
                      value={values[f.name]}
                      error={errors[f.name] || undefined}
                      file={files[f.name]}
                      preview={previews[f.name]}
                      onChange={(v) => change(f, v)}
                      onFile={(file) => pickFile(f, file)}
                      onBlur={() => blur(f)}
                    />
                  ))}
                </div>
              );
              return g.title ? (
                <fieldset key={g.title} className="fm-group">
                  <legend className="fm-group__title">{g.title}</legend>
                  {grid}
                </fieldset>
              ) : (
                <div key={gi}>{grid}</div>
              );
            })}
          </section>
        ))}

        {isReview && (
          <section className="fm-step is-current fm-review" aria-labelledby={`${uid}-step-review`}>
            <h3 className="fm-step__title" id={`${uid}-step-review`} ref={headRef} tabIndex={-1}>
              <span className="fm-step__n">{String(titles.length).padStart(2, "0")}</span>
              Review your details
            </h3>
            <p className="fm-step__intro">Check everything once more. Use Edit to change a section, then send.</p>
            {steps.map((s, i) => (
              <div key={s.id} className="fm-review__block">
                <div className="fm-review__head">
                  <h4>{s.title}</h4>
                  <button type="button" className="ab-arrow" onClick={() => go(i)}>
                    Edit<span className="fm-sr"> {s.title}</span>
                  </button>
                </div>
                {s.groups.map((g, gi) => (
                  <div key={g.title ?? gi} className="fm-review__set">
                    {g.title && <p className="fm-review__group">{g.title}</p>}
                    <dl>
                      {g.fields.map((f) => {
                        const v = values[f.name];
                        const shown = Array.isArray(v)
                          ? v.join(", ")
                          : f.type === "file" && files[f.name]
                            ? `${v} (${fileSize(files[f.name]!.size)})`
                            : f.type === "date" && v
                              ? v.split("-").reverse().join("/")
                              : v;
                        return (
                          <div key={f.name}>
                            <dt>{f.label}</dt>
                            <dd>
                              {previews[f.name] && <img src={previews[f.name]} alt="Your passport photo" width={48} height={60} />}
                              {shown || <span className="fm-review__none">Not given</span>}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
              </div>
            ))}
          </section>
        )}

        {status === "failed" && (
          <div className="fm-alert" role="alert">
            We couldn&apos;t send your form just now. Please try again, or call <a href={`tel:${site.phoneHref}`}>+91 91594 99973 / 74</a>.
          </div>
        )}

        {(isReview || step === last) && (
          <div className="fm-recaptcha">
            <RecaptchaWidget resetKey={recaptchaReset} onChange={handleRecaptchaChange} onStatusChange={setRecaptchaStatus} />
            {recaptchaError && (
              <p className="fm-error" role="alert">
                {recaptchaError}
              </p>
            )}
          </div>
        )}

        <div className="fm-nav">
          {step > 0 && (
            <button type="button" className="ab-btn ab-btn--line fm-js" onClick={() => go(step - 1)}>
              Back
            </button>
          )}
          <button type="submit" className="ab-btn ab-btn--red fm-js" aria-disabled={status === "sending" || undefined}>
            {status === "sending" ? "Sending…" : isReview || step === last ? schema.submitLabel : nextLabel}
          </button>
          <button type="submit" className="ab-btn ab-btn--red fm-nojs">
            {schema.submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
