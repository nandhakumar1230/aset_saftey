"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { PRESETS, type RangeKey } from "@/lib/admin/range";

/**
 * Period filter for admin screens: the client's presets plus a custom range. Writes ?range= (and from/to for
 * custom) to the URL, keeping other filters, so the server page re-reads and every number updates.
 */
export function RangePicker({ value, fromDay, toDay, today }: { value: RangeKey; fromDay: string; toDay: string; today: string }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [custom, setCustom] = useState(value === "custom");
  const [from, setFrom] = useState(fromDay);
  const [to, setTo] = useState(toDay);

  const go = (key: RangeKey, f?: string, t?: string) => {
    const q = new URLSearchParams(params.toString());
    q.set("range", key);
    q.delete("page");
    if (key === "custom" && f && t) {
      q.set("from", f);
      q.set("to", t);
    } else {
      q.delete("from");
      q.delete("to");
    }
    router.push(`${path}?${q.toString()}`, { scroll: false });
  };

  return (
    <div className="a-row" role="group" aria-label="Period">
      <CalendarDays size={16} aria-hidden="true" className="a-muted" />
      <select
        className="a-select"
        style={{ width: "auto", minWidth: 170 }}
        aria-label="Period"
        value={custom ? "custom" : value}
        onChange={(e) => {
          const k = e.target.value as RangeKey;
          if (k === "custom") setCustom(true);
          else {
            setCustom(false);
            go(k);
          }
        }}
      >
        {PRESETS.map((p) => (
          <option key={p.key} value={p.key}>
            {p.label}
          </option>
        ))}
      </select>
      {custom && (
        <form
          className="a-row"
          onSubmit={(e) => {
            e.preventDefault();
            go("custom", from, to);
          }}
        >
          <input className="a-input" style={{ width: "auto" }} type="date" aria-label="From" value={from} max={today} onChange={(e) => setFrom(e.target.value)} required />
          <span className="a-muted">to</span>
          <input className="a-input" style={{ width: "auto" }} type="date" aria-label="To" value={to} max={today} onChange={(e) => setTo(e.target.value)} required />
          <button className="a-btn a-btn--secondary" type="submit">
            Apply
          </button>
        </form>
      )}
    </div>
  );
}
