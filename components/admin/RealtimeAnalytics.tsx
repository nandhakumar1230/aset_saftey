"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Users } from "lucide-react";
import { Button, Card, Notice, Stat, fmtNum } from "@/components/admin/ui";
import type { GARealtimeResult, GARealtimeRow } from "@/lib/admin/ga4";

function Breakdown({ title, description, rows, unit }: { title: string; description: string; rows: GARealtimeRow[]; unit: string }) {
  return (
    <Card title={title} description={description}>
      {!rows.length ? <p className="a-muted">No activity reported in the last 30 minutes.</p> : (
        <div className="a-table-wrap"><table className="a-table"><thead><tr><th scope="col">Details</th><th scope="col">{unit}</th></tr></thead>
          <tbody>{rows.map((row, index) => <tr key={`${row.label}-${index}`}><td>{row.label}</td><td>{fmtNum(row.count)}</td></tr>)}</tbody>
        </table></div>
      )}
    </Card>
  );
}

/** Refresh only while this page is visible, and do not overlap requests. */
export function RealtimeAnalytics() {
  const [data, setData] = useState<Extract<GARealtimeResult, { status: "ready" }> | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async (signal?: AbortSignal) => {
    setBusy(true);
    try {
      const response = await fetch("/api/admin/analytics/realtime", { cache: "no-store", signal });
      if (response.status === 401 || response.status === 403) throw new Error("Your session has expired or you do not have access to analytics. Please sign in again.");
      if (!response.ok) throw new Error("Realtime analytics could not be loaded. Please try again.");
      const result = await response.json() as GARealtimeResult;
      if (result.status === "not-configured") throw new Error("Connect the GA4 property ID and service account to see realtime data.");
      if (result.status !== "ready") throw new Error("Realtime analytics is unavailable. Check the GA4 service account and Data API settings.");
      setData(result);
      setError("");
    } catch (e) {
      if (!signal?.aborted) setError(e instanceof Error ? e.message : "Realtime analytics could not be loaded.");
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const run = async () => {
      if (document.visibilityState === "visible") await refresh(controller.signal);
      if (!stopped) timer = setTimeout(run, 60000);
    };
    void run();
    return () => { stopped = true; controller.abort(); if (timer) clearTimeout(timer); };
  }, [refresh]);

  return (
    <section className="a-dash__section" aria-labelledby="ga-realtime">
      <div className="a-dash__section-head a-realtime-head">
        <div><h2 id="ga-realtime">Realtime activity</h2><p>Activity during the last 30 minutes. Locations are approximate; individual visitors are not identified.</p></div>
        <Button size="sm" onClick={() => void refresh()} disabled={busy} icon={<RefreshCw size={15} aria-hidden="true" />}>{busy ? "Refreshing…" : "Refresh"}</Button>
      </div>
      {error && <Notice tone="error">{error}{data && " Showing the last successful update below."}</Notice>}
      {!data && !error && <p className="a-muted" role="status">Loading realtime activity…</p>}
      {data && <>
        <div className="a-grid a-grid--stats"><Stat label="Active users · last 30 minutes" icon={<Users />} value={fmtNum(data.activeUsers)} foot={<>Updated {new Date(data.fetchedAt).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" })} IST · refreshes every minute</>} /></div>
        <div className="a-grid a-grid--2">
          <Breakdown title="Visitor locations" description="Approximate city and country for recent active users." rows={data.locations} unit="Users" />
          <Breakdown title="Recent events" description="Events recorded in the last 30 minutes, including page views." rows={data.events} unit="Events" />
        </div>
      </>}
    </section>
  );
}
