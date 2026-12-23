"use client";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const STORAGE_KEY = "aset_utm_params";

export type UtmParams = Partial<Record<(typeof UTM_KEYS)[number], string>>;

/** Reads UTM query params from the current URL, saves them to sessionStorage, and returns merged UTMs. */
export function getUtmParams(): UtmParams {
  if (typeof window === "undefined") return {};
  let stored: UtmParams = {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) stored = JSON.parse(raw) as UtmParams;
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }

  const params = new URLSearchParams(window.location.search);
  let updated = false;
  for (const key of UTM_KEYS) {
    const val = params.get(key)?.trim();
    if (val) {
      stored[key] = val.slice(0, 200);
      updated = true;
    }
  }

  if (updated) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Ignore storage errors.
    }
  }

  return stored;
}
