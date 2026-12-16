"use client";

import type { FocusEvent } from "react";
import type { FormField as Field } from "@/lib/site-pages/forms";

type Props = {
  field: Field;
  id: string;
  value: string | string[];
  error?: string;
  file?: File;
  preview?: string;
  onChange: (value: string | string[]) => void;
  onFile: (file: File | undefined) => void;
  onBlur: () => void;
};

const KB = 1024;
export const fileSize = (n: number) => (n < KB * KB ? `${Math.max(1, Math.round(n / KB))} KB` : `${(n / KB / KB).toFixed(1)} MB`);

/**
 * One labelled field of a schema-driven form: its label (with a visible * and native `required` when
 * required), an optional hint, and an inline error tied to the control by aria-describedby. Radio and
 * checkbox groups are fieldsets with a legend; file inputs show the chosen file's name, size and a preview.
 */
export function FormField({ field: f, id, value, error, file, preview, onChange, onFile, onBlur }: Props) {
  const hintId = f.hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-err` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(" ") || undefined;
  const cls = `fm-field fm-w-${f.width ?? "half"}${error ? " is-invalid" : ""}`;
  const label = (
    <>
      {f.label}
      {f.required && (
        <span className="fm-req" aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </>
  );
  const hint = f.hint && (
    <p className="fm-hint" id={hintId}>
      {f.hint}
    </p>
  );
  const err = error && (
    <p className="fm-err" id={errId}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="8" r="7" />
        <path d="M8 4.5v4.2M8 11.2v.3" />
      </svg>
      {error}
    </p>
  );
  const common = {
    id,
    name: f.name,
    required: f.required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    onBlur,
  };

  if (f.type === "radio" || f.type === "checkboxes") {
    const list = Array.isArray(value) ? value : [];
    // Validate once focus leaves the whole group, not between its options.
    const leave = (e: FocusEvent<HTMLFieldSetElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur();
    };
    return (
      <fieldset className={`${cls} fm-choice`} aria-describedby={describedBy} onBlur={leave}>
        <legend className="fm-label">{label}</legend>
        {hint}
        <div className="fm-opts">
          {f.options!.map((o, i) => {
            const checked = f.type === "radio" ? value === o : list.includes(o);
            return (
              <label key={o} className="fm-opt">
                <input
                  type={f.type === "radio" ? "radio" : "checkbox"}
                  id={i === 0 ? id : undefined}
                  name={f.name}
                  value={o}
                  checked={checked}
                  required={f.type === "radio" ? f.required : undefined}
                  aria-invalid={error ? true : undefined}
                  onChange={(e) => {
                    if (f.type === "radio") onChange(o);
                    else onChange(e.target.checked ? [...list, o] : list.filter((x) => x !== o));
                  }}
                />
                <span>{o}</span>
              </label>
            );
          })}
        </div>
        {err}
      </fieldset>
    );
  }

  if (f.type === "file") {
    return (
      <div className={`${cls} fm-file`}>
        <span className="fm-label" id={`${id}-label`}>
          {label}
        </span>
        {hint}
        <div className={`fm-drop${file ? " has-file" : ""}`}>
          {preview && <img className="fm-drop__thumb" src={preview} alt="Preview of the chosen photo" width={56} height={72} />}
          <input
            {...common}
            className="fm-drop__input"
            type="file"
            accept={f.accept}
            aria-labelledby={`${id}-label ${id}-btn`}
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <span className="fm-drop__btn" id={`${id}-btn`} aria-hidden="true">
            {file ? "Change file" : "Choose file"}
          </span>
          <span className="fm-drop__name">{file ? `${file.name} · ${fileSize(file.size)}` : "No file chosen"}</span>
          {file && (
            <button type="button" className="fm-drop__remove" onClick={() => onFile(undefined)}>
              Remove<span className="fm-sr"> {file.name}</span>
            </button>
          )}
        </div>
        {err}
      </div>
    );
  }

  return (
    <div className={cls}>
      <label className="fm-label" htmlFor={id}>
        {label}
      </label>
      {hint}
      {f.type === "textarea" ? (
        <textarea
          {...common}
          rows={5}
          maxLength={f.maxLength}
          placeholder={f.placeholder}
          autoComplete={f.autoComplete}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : f.type === "select" ? (
        <span className="fm-select">
          <select {...common} value={String(value)} onChange={(e) => onChange(e.target.value)}>
            <option value="">{f.label.startsWith("Select") ? `${f.label}…` : `Select ${f.label.toLowerCase()}…`}</option>
            {f.options!.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      ) : (
        <input
          {...common}
          type={f.type}
          maxLength={f.maxLength ?? 400}
          placeholder={f.placeholder}
          autoComplete={f.autoComplete}
          inputMode={f.check === "year" || f.check === "aadhaar" ? "numeric" : f.check === "percent" ? "decimal" : undefined}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {err}
    </div>
  );
}
