"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { getUtmParams } from "@/lib/leads/utm";

/*
 * First-party analytics for the public site (ingest: app/api/t/route.ts; dashboard: the admin). Two cookies:
 * aset_vid, the visitor (a random id, ~400 days) and aset_sid, the visit (30 minutes, renewed on activity). Both
 * names are read by the form APIs to tag enquiries with the visit they came from, so don't rename them.
 * Sends page views (including client-side navigations), call-to-action clicks, brochure downloads and engaged
 * time (visible tab, user active within 30s). Nothing is sent with Do Not Track on, or after ?notrack.
 */
const VID = "aset_vid";
const SID = "aset_sid";
const SESSION_MIN = 30;
const ACTIVE_MS = 30_000;
const TICK_MS = 5_000;

type Hit = { t: "pageview" | "click" | "download" | "engagement"; p: string; n?: string; l?: string; ms?: number };

const readCookie = (k: string) => document.cookie.match(new RegExp(`(?:^|; )${k}=([^;]*)`))?.[1] ?? null;
const writeCookie = (k: string, v: string, maxAge: number) =>
  (document.cookie = `${k}=${v}; Max-Age=${maxAge}; Path=/; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`);
const uuid = () =>
  crypto.randomUUID?.() ??
  "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));

function optedOut() {
  try {
    const q = new URLSearchParams(location.search).get("notrack");
    if (q !== null) {
      if (q === "0") localStorage.removeItem("aset_notrack");
      else localStorage.setItem("aset_notrack", "1");
    }
    if (localStorage.getItem("aset_notrack")) return true;
  } catch {}
  const n = navigator as Navigator & { msDoNotTrack?: string };
  return n.doNotTrack === "1" || n.msDoNotTrack === "1" || (window as Window & { doNotTrack?: string }).doNotTrack === "1";
}

const ENQUIRE_HREF = /(#counselling$|^\/contact\/?$|^\/admission\/apply\/?$)/;
const ENQUIRE_TEXT = /enquire|apply now|counsel|talk to us|request a call|get free counselling/i;

/** What a clicked element is, for the CTA metrics (null: not tracked). */
function classifyClick(el: Element): Pick<Hit, "t" | "n" | "l"> | null {
  const explicit = el.closest<HTMLElement>("[data-track]")?.dataset.track;
  const target = el.closest("a, button");
  if (!target && !explicit) return null;
  // A form's own submit button is a submission (counted by the form API), not an enquiry-button click.
  if (!explicit && target instanceof HTMLButtonElement && target.type === "submit" && target.form) return null;
  const text = (target?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
  const raw = target?.getAttribute("href") ?? "";
  let href = raw;
  try {
    if (raw && !/^(tel|mailto|whatsapp):/i.test(raw)) {
      const u = new URL(raw, location.href);
      href = u.origin === location.origin ? u.pathname + u.hash : u.href;
    }
  } catch {}
  const label = text || href.slice(0, 80);
  if (explicit === "enquire" || explicit === "phone" || explicit === "whatsapp" || explicit === "email") return { t: "click", n: explicit, l: label };
  if (explicit === "brochure") return { t: "download", n: "brochure", l: label };
  if (/^tel:/i.test(href)) return { t: "click", n: "phone", l: href.slice(4, 40) };
  if (/^whatsapp:|\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(href)) return { t: "click", n: "whatsapp", l: label };
  if (/^mailto:/i.test(href)) return { t: "click", n: "email", l: href.slice(7, 80) };
  if (/\/brochures\/|\.pdf($|[?#])/i.test(href)) return { t: "download", n: "brochure", l: href.split("/").pop()?.slice(0, 80) };
  if (ENQUIRE_HREF.test(href) || ENQUIRE_TEXT.test(text)) return { t: "click", n: "enquire", l: label };
  return null;
}

export function Analytics() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const api = useRef<{ send: (h: Hit) => void } | null>(null);
  const last = useRef("");

  // Set up once: identity, sending, click listener and engaged time.
  useEffect(() => {
    if (optedOut()) return;
    let firstOfPage = true;
    let engaged = 0;
    let lastActive = Date.now();
    let lastTick = Date.now();

    const post = (body: object) => {
      const json = JSON.stringify(body);
      try {
        if (navigator.sendBeacon?.("/api/t", new Blob([json], { type: "text/plain" }))) return;
      } catch {}
      fetch("/api/t", { method: "POST", body: json, keepalive: true, headers: { "content-type": "text/plain" } }).catch(() => {});
    };

    const send = (h: Hit) => {
      getUtmParams();
      let vid = readCookie(VID);
      const isNewVisitor = !vid;
      if (!vid) vid = uuid();
      writeCookie(VID, vid, 400 * 86_400);
      let sid = readCookie(SID);
      let start: Record<string, unknown> | undefined;
      if (!sid) {
        // A new visit (the old one expired, so its unsent engaged time is stale): send its attribution.
        engaged = 0;
        sid = uuid();
        const q = new URLSearchParams(location.search);
        start = { land: location.pathname, nv: isNewVisitor, w: window.screen?.width || window.innerWidth };
        if (firstOfPage && document.referrer) start.r = document.referrer;
        for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"]) {
          const v = q.get(k);
          if (v) start[k] = v;
        }
      }
      writeCookie(SID, sid, SESSION_MIN * 60);
      firstOfPage = false;
      post({ ...h, v: vid, s: sid, ...(start && { start }) });
    };
    api.current = { send };

    // Engaged time: counted in ticks while the tab is visible and the user did something in the last 30s.
    const tick = () => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - lastActive < ACTIVE_MS) engaged += Math.min(now - lastTick, TICK_MS * 2);
      lastTick = now;
    };
    function flush() {
      tick();
      if (engaged < 1000 || !readCookie(VID)) return;
      const ms = Math.round(engaged);
      engaged = 0;
      if (readCookie(SID)) send({ t: "engagement", p: location.pathname, ms });
    }
    let lastRenew = 0;
    const active = () => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - lastActive >= ACTIVE_MS) lastTick = now; // resuming: don't count the idle gap
      lastActive = now;
      // Activity keeps the visit open (at most once a minute).
      if (now - lastRenew > 60_000) {
        lastRenew = now;
        const sid = readCookie(SID);
        if (sid) writeCookie(SID, sid, SESSION_MIN * 60);
      }
    };
    const timer = window.setInterval(tick, TICK_MS);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else {
        lastTick = Date.now();
        active();
      }
    };
    const onClick = (e: MouseEvent) => {
      active();
      const el = e.target instanceof Element ? e.target : null;
      const hit = el && classifyClick(el);
      if (hit) send({ ...hit, p: location.pathname } as Hit);
    };
    const opts = { passive: true, capture: true } as const;
    const activity = ["pointerdown", "keydown", "scroll", "wheel", "touchstart", "mousemove"] as const;
    activity.forEach((ev) => window.addEventListener(ev, active, opts));
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      window.clearInterval(timer);
      activity.forEach((ev) => window.removeEventListener(ev, active, opts));
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      api.current = null;
    };
  }, []);

  // A page view on load and on every client-side navigation (once per address).
  useEffect(() => {
    const key = `${pathname}?${search}`;
    if (!api.current || last.current === key) return;
    last.current = key;
    api.current.send({ t: "pageview", p: pathname });
  }, [pathname, search]);

  return null;
}
