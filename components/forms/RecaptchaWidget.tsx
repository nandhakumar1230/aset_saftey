"use client";

import { useEffect, useRef, useState } from "react";

type RecaptchaApi = {
  ready(callback: () => void): void;
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ): number;
  reset(widgetId?: number): void;
};

declare global {
  interface Window {
    grecaptcha?: RecaptchaApi;
  }
}

const SCRIPT_ID = "aset-google-recaptcha";
let scriptPromise: Promise<void> | null = null;

function loadRecaptcha(): Promise<void> {
  if (window.grecaptcha) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("Google reCAPTCHA could not be loaded.")), { once: true });
    if (!existing) {
      script.id = SCRIPT_ID;
      script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  });

  return scriptPromise;
}

export type RecaptchaStatus = "loading" | "ready" | "unconfigured" | "error";

export function RecaptchaWidget({
  resetKey,
  onChange,
  onStatusChange,
}: {
  resetKey: number;
  onChange: (token: string) => void;
  onStatusChange?: (status: RecaptchaStatus) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState("");
  const [siteKey, setSiteKey] = useState("");
  const [configError, setConfigError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    onStatusChange?.("loading");

    const loadSiteKey = async () => {
      try {
        const response = await fetch("/api/recaptcha-config", {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        if (!response.ok) {
          onStatusChange?.("unconfigured");
          return;
        }

        const config: unknown = await response.json();
        if (!config || typeof config !== "object" || !("siteKey" in config) || typeof config.siteKey !== "string" || !config.siteKey.trim()) {
          onStatusChange?.("unconfigured");
          return;
        }
        setSiteKey(config.siteKey.trim());
      } catch (error) {
        if (controller.signal.aborted) return;
        onStatusChange?.("error");
        setConfigError(error instanceof Error ? error.message : "The reCAPTCHA configuration could not be loaded.");
      }
    };

    void loadSiteKey();
    return () => controller.abort();
  }, [onStatusChange]);

  useEffect(() => {
    if (!siteKey) return;

    let active = true;
    let widgetId: number | undefined;
    const container = containerRef.current;

    void loadRecaptcha()
      .then(() => {
        const recaptcha = window.grecaptcha;
        if (!recaptcha) {
          if (active) {
            onStatusChange?.("error");
            setLoadError("Google reCAPTCHA could not be initialized.");
          }
          return;
        }
        recaptcha.ready(() => {
          if (!active || !container) return;
          widgetId = recaptcha.render(container, {
            sitekey: siteKey,
            callback: onChange,
            "expired-callback": () => onChange(""),
            "error-callback": () => onChange(""),
          });
          onStatusChange?.("ready");
        });
      })
      .catch((error: unknown) => {
        if (active) {
          onStatusChange?.("error");
          setLoadError(error instanceof Error ? error.message : "Google reCAPTCHA could not be loaded.");
        }
      });

    return () => {
      active = false;
      if (widgetId !== undefined) window.grecaptcha?.reset(widgetId);
      container?.replaceChildren();
    };
  }, [onChange, onStatusChange, resetKey, siteKey]);

  if (!siteKey && !configError && !loadError) return null;

  return (
    <div className="lp-recaptcha">
      <div ref={containerRef} />
      {(configError || loadError) && <p className="lp-form__error" role="alert">{configError || loadError}</p>}
    </div>
  );
}
