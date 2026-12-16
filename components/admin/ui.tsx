import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { AlertTriangle, CheckCircle2, CircleHelp, Info, Inbox, MinusCircle, TrendingDown, TrendingUp, XCircle } from "lucide-react";

/*
 * The admin's building blocks (styles in app/(admin)/admin/admin.css). Use these on every admin screen so the
 * panel stays consistent: PageHeader at the top, Cards for sections, Stat for numbers, Badge for statuses.
 */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

type Variant = "primary" | "secondary" | "ghost" | "danger";
type BtnProps = { variant?: Variant; size?: "sm" | "md"; block?: boolean; icon?: ReactNode };

export function Button({ variant = "secondary", size = "md", block, icon, className, children, type = "button", ...rest }: BtnProps & ComponentProps<"button">) {
  return (
    <button type={type} className={cx("a-btn", `a-btn--${variant}`, size === "sm" && "a-btn--sm", block && "a-btn--block", className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}

export function LinkButton({ variant = "secondary", size = "md", block, icon, className, children, ...rest }: BtnProps & ComponentProps<typeof Link>) {
  return (
    <Link className={cx("a-btn", `a-btn--${variant}`, size === "sm" && "a-btn--sm", block && "a-btn--block", className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}

export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="a-page-head">
      <div>
        {back && (
          <Link className="a-crumb" href={back.href}>
            ← {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="a-page-head__actions">{actions}</div>}
    </header>
  );
}

export function Card({ title, description, actions, flush, className, children }: { title?: ReactNode; description?: ReactNode; actions?: ReactNode; flush?: boolean; className?: string; children: ReactNode }) {
  return (
    <section className={cx("a-card", className)}>
      {(title || actions) && (
        <div className="a-card__head">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={cx("a-card__body", flush && "a-card__body--flush")}>{children}</div>
    </section>
  );
}

/** A number with its label, an optional explanation (shown on hover) and change versus the previous period. */
export function Stat({ label, value, icon, help, delta, deltaInverse, foot }: { label: string; value: ReactNode; icon?: ReactNode; help?: string; delta?: number | null; /** A rise is bad (e.g. pending enquiries): shown red. */ deltaInverse?: boolean; foot?: ReactNode }) {
  return (
    <div className="a-card a-stat">
      <div className="a-stat__label">
        {icon}
        {label}
        {help && (
          <span className="a-help" title={help} aria-label={help} role="img">
            <CircleHelp aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="a-stat__value">{value}</div>
      {(delta !== undefined || foot) && (
        <div className="a-stat__foot">
          {delta !== undefined && <Delta value={delta} inverse={deltaInverse} />}
          {foot}
        </div>
      )}
    </div>
  );
}

/** Change in percent: green up, red down, grey when flat or not comparable. */
export function Delta({ value, inverse }: { value: number | null; inverse?: boolean }) {
  if (value === null || !Number.isFinite(value)) return <span className="a-delta a-delta--flat">–</span>;
  const r = Math.round(value);
  const good = inverse ? r < 0 : r > 0;
  const tone = r === 0 ? "flat" : good ? "up" : "down";
  const Icon = r === 0 ? MinusCircle : r > 0 ? TrendingUp : TrendingDown;
  return (
    <span className={`a-delta a-delta--${tone}`}>
      <Icon size={14} aria-hidden="true" />
      {r > 0 ? "+" : ""}
      {r}%
    </span>
  );
}

export type Tone = "gray" | "blue" | "green" | "amber" | "red" | "violet";
export function Badge({ tone = "gray", plain, children }: { tone?: Tone; plain?: boolean; children: ReactNode }) {
  return <span className={cx("a-badge", `a-badge--${tone}`, plain && "a-badge--plain")}>{children}</span>;
}

export function Field({ label, hint, error, htmlFor, children }: { label: string; hint?: ReactNode; error?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="a-field">
      <label className="a-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error && <span className="a-hint">{hint}</span>}
      {error && <span className="a-error">{error}</span>}
    </div>
  );
}

export const Input = ({ className, ...p }: ComponentProps<"input">) => <input className={cx("a-input", className)} {...p} />;
export const Select = ({ className, ...p }: ComponentProps<"select">) => <select className={cx("a-select", className)} {...p} />;
export const Textarea = ({ className, ...p }: ComponentProps<"textarea">) => <textarea className={cx("a-textarea", className)} {...p} />;

const NOTICE_ICON = { info: Info, success: CheckCircle2, warn: AlertTriangle, error: XCircle };
export function Notice({ tone = "info", children }: { tone?: keyof typeof NOTICE_ICON; children: ReactNode }) {
  const Icon = NOTICE_ICON[tone];
  return (
    <div className={`a-notice a-notice--${tone}`} role={tone === "error" ? "alert" : "status"}>
      <Icon aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function Empty({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="a-empty">
      {icon ?? <Inbox aria-hidden="true" />}
      <strong>{title}</strong>
      {children}
    </div>
  );
}

/** Numbers and dates the Indian way (1,23,456; 31 Oct 2026, 2:05 pm), in IST. */
export const fmtNum = (n: number | null | undefined) => (n == null ? "–" : n.toLocaleString("en-IN"));
export const fmtPct = (n: number | null | undefined, digits = 1) => (n == null || !Number.isFinite(n) ? "–" : `${n.toFixed(digits)}%`);
export const fmtMoney = (n: number | null | undefined) => (n == null ? "–" : n.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }));
export const fmtDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "–");
export const fmtDateTime = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "–";
export function fmtDuration(ms: number | null | undefined) {
  if (ms == null || !Number.isFinite(ms)) return "–";
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`;
}
