"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type ActiveClass = {
  id: string;
  title: string;
  meeting_uri: string;
};

/**
 * Lightweight, site-wide floating banner that appears only when a live class is active.
 * Defers its first check until browser idle and pauses polling when the tab is hidden
 * so it adds minimal overhead to initial page load.
 */
export function LiveClassBanner() {
  const pathname = usePathname();
  const [active, setActive] = useState<ActiveClass | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const load = async () => {
      if (cancelled || document.visibilityState === "hidden") return;
      try {
        const res = await fetch("/api/live-class/active", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { classes?: ActiveClass[] };
        if (!cancelled) {
          setActive(data.classes?.[0] ?? null);
        }
      } catch {
        // Silent fallback when offline or static without backend.
      }
    };

    const startPolling = () => {
      void load();
      timer = window.setInterval(() => void load(), 30_000);
    };

    const onVis = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVis);

    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(startPolling, { timeout: 1500 });
    } else {
      timeoutId = globalThis.setTimeout(startPolling, 800);
    }

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      if (timer !== undefined) window.clearInterval(timer);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) globalThis.clearTimeout(timeoutId);
    };
  }, []);

  if (!active || dismissed || pathname === "/live-class") return null;

  return (
    <div className="live-banner" role="region" aria-label="Live class notification">
      <span className="live-banner__badge">
        <span className="live-banner__dot" aria-hidden="true" />
        LIVE
      </span>
      <span className="live-banner__title">{active.title}</span>
      <Link href="/live-class" prefetch={false} className="live-banner__cta">
        Join Class
      </Link>
      <button
        type="button"
        className="live-banner__close"
        aria-label="Dismiss live class notification"
        onClick={() => setDismissed(true)}
      >
        ×
      </button>
    </div>
  );
}
