"use client";

import { useEffect, useRef } from "react";

/** The public programme page, with its sidebar, counselling form, FAQ and reveal motion. */
export function DepartmentSeoBody({ html }: { html: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const cleanups: Array<() => void> = [];

    root.querySelectorAll(".dept-side__list").forEach((list) => {
      const onClick = (event: Event) => {
        const button = (event.target as Element).closest(".dept-side__dept--btn");
        if (!button || !list.contains(button)) return;
        const item = button.parentElement;
        if (!item) return;
        const willOpen = !item.classList.contains("is-open");
        list.querySelectorAll(".dept-side__group.is-open").forEach((open) => {
          open.classList.remove("is-open");
          open.querySelector(".dept-side__dept--btn")?.setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-open", willOpen);
        button.setAttribute("aria-expanded", willOpen ? "true" : "false");
      };
      list.addEventListener("click", onClick);
      cleanups.push(() => list.removeEventListener("click", onClick));
    });

    root.querySelectorAll("[data-accordion]").forEach((list) => {
      const onClick = (event: Event) => {
        const button = (event.target as Element).closest(".acc-head");
        if (!button || !list.contains(button)) return;
        const item = button.parentElement;
        if (!item) return;
        const willOpen = !item.classList.contains("is-open");
        if (list.hasAttribute("data-single")) {
          list.querySelectorAll(".acc-item.is-open, .faq__item.is-open").forEach((open) => {
            open.classList.remove("is-open");
            open.querySelector(".acc-head")?.setAttribute("aria-expanded", "false");
          });
        }
        item.classList.toggle("is-open", willOpen);
        button.setAttribute("aria-expanded", willOpen ? "true" : "false");
      };
      list.addEventListener("click", onClick);
      cleanups.push(() => list.removeEventListener("click", onClick));
    });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.querySelectorAll(".bsc-section").forEach((sec) => {
      const nodes = sec.querySelectorAll(".bsc-section-head, .hr-prose > p, .av-ticks > li, .hr-table, .lp-campuses");
      nodes.forEach((el, i) => {
        if (reduce) return;
        el.classList.add("av-reveal");
        (el as HTMLElement).style.setProperty("--av-d", `${Math.min(i, 8) * 0.07}s`);
      });
    });
    const reveals = root.querySelectorAll(".av-reveal");
    if (!reveals.length || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (!en.isIntersecting) return;
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          });
        },
        { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
      );
      reveals.forEach((el) => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    root.querySelectorAll<HTMLElement>("[data-marquee]").forEach((marquee) => {
      const track = marquee.querySelector<HTMLElement>(".marquee__track");
      if (!track) return;
      const speed = 70;
      const apply = () => {
        const width = track.scrollWidth;
        if (width > 0) track.style.setProperty("--dur", `${width / 2 / speed}s`);
      };
      apply();
      const ro = new ResizeObserver(apply);
      ro.observe(track);
      cleanups.push(() => ro.disconnect());
    });

    const form = root.querySelector<HTMLFormElement>("#hr-counselling");
    const box = root.querySelector<HTMLElement>("#hr-recaptcha");
    const error = root.querySelector<HTMLElement>("#hr-form-error");
    if (form && box && error) {
      let token = "";
      let widgetId: number | undefined;
      let dead = false;
      const showError = (message: string) => {
        error.hidden = !message;
        error.textContent = message || "";
      };
      type RecaptchaWindow = Window & { grecaptcha?: { render: (el: HTMLElement, opts: object) => number; ready: (cb: () => void) => void; reset: (id: number) => void } };
      const loadScript = () =>
        new Promise<void>((resolve, reject) => {
          const w = window as unknown as RecaptchaWindow;
          if (w.grecaptcha) {
            resolve();
            return;
          }
          const existing = document.getElementById("hr-recaptcha-script");
          if (existing) {
            existing.addEventListener("load", () => resolve());
            existing.addEventListener("error", () => reject(new Error("Google reCAPTCHA could not be loaded.")));
            return;
          }
          const script = document.createElement("script");
          script.id = "hr-recaptcha-script";
          script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
          script.async = true;
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Google reCAPTCHA could not be loaded."));
          document.head.appendChild(script);
        });
      fetch("/api/recaptcha-config", { headers: { Accept: "application/json" } })
        .then((response) => {
          if (!response.ok) throw new Error("reCAPTCHA is not configured.");
          return response.json();
        })
        .then((config) => {
          if (!config || !config.siteKey) throw new Error("reCAPTCHA is not configured.");
          return loadScript().then(() => config.siteKey as string);
        })
        .then((siteKey) => {
          if (dead) return;
          const w = window as unknown as RecaptchaWindow;
          w.grecaptcha?.ready(() => {
            if (dead || !box.isConnected || !w.grecaptcha) return;
            widgetId = w.grecaptcha.render(box, {
              sitekey: siteKey,
              callback: (value: string) => {
                token = value;
                showError("");
              },
              "expired-callback": () => {
                token = "";
              },
              "error-callback": () => {
                token = "";
              },
            });
          });
        })
        .catch((err: Error) => {
          if (!dead) showError(err.message || "The reCAPTCHA configuration could not be loaded.");
        });

      const onSubmit = (event: Event) => {
        event.preventDefault();
        const data = new FormData(form);
        const mobile = String(data.get("mobile") || "").replace(/\D/g, "").replace(/^91/, "").slice(-10);
        const payload = {
          form: "counselling",
          name: String(data.get("name") || "").trim(),
          mobile,
          course: String(data.get("course") || "").trim(),
          campus: String(data.get("campus") || "").trim(),
          page: location.pathname,
          pathname: location.pathname,
          recaptchaToken: token,
          aset_hp: String(data.get("aset_hp") || ""),
        };
        if (!payload.name || !payload.mobile || !payload.campus) {
          showError("Please complete your name, mobile number and campus.");
          return;
        }
        if (payload.mobile.length < 10) {
          showError("Please enter a valid 10-digit mobile number.");
          return;
        }
        const captchaBox = root.querySelector("#hr-recaptcha");
        if (captchaBox && captchaBox.childElementCount > 0 && !payload.recaptchaToken) {
          showError("Please complete the reCAPTCHA check.");
          return;
        }
        const button = form.querySelector("button");
        if (button) button.disabled = true;
        showError("");
        fetch("/api/enquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        })
          .then((response) => response.json().catch(() => null).then((body) => ({ ok: response.ok, body })))
          .then((result) => {
            if (!result.ok || !result.body || !result.body.ok) throw new Error((result.body && result.body.message) || "We couldn't save your request. Please try again.");
            const text = `Hello ASET admissions, I would like free counselling.\nName: ${payload.name}\nMobile: ${payload.mobile}\nCourse: ${payload.course}\nCampus: ${payload.campus}`;
            const waNumber = payload.campus === "Coimbatore" ? "919159499975" : "919159499973";
            form.innerHTML = `<div class="lp-form__thanks" role="status"><h2 class="lp-form__title">Thank you!</h2><p class="lp-form__sub">Our admissions team will call you back within one working day.</p><a class="lp-form__wa" href="https://wa.me/${waNumber}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Send these details on WhatsApp</a></div>`;
          })
          .catch((err: Error) => {
            showError(err.message || "We couldn't save your request. Please try again.");
            if (button) button.disabled = false;
            const w = window as unknown as RecaptchaWindow;
            if (w.grecaptcha && widgetId !== undefined) {
              token = "";
              w.grecaptcha.reset(widgetId);
            }
          });
      };
      form.addEventListener("submit", onSubmit);
      cleanups.push(() => {
        dead = true;
        form.removeEventListener("submit", onSubmit);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [html]);

  return <div ref={rootRef} dangerouslySetInnerHTML={{ __html: html }} />;
}
