"use client";

import { useEffect } from "react";

/** Single-owner FAQ accordion handler for Articles 3 and 6 (prevents double-toggle from SiteEffects + DepartmentSeoBody). */
export function FaqAccordion({ scope }: { scope: string }) {
  useEffect(() => {
    const root = document.querySelector(scope);
    if (!root) return;

    const cleanups: Array<() => void> = [];

    root.querySelectorAll<HTMLElement>("[data-article-accordion]").forEach((list) => {
      const single = list.hasAttribute("data-single");

      list.querySelectorAll<HTMLButtonElement>(".acc-head").forEach((head) => {
        const item = head.closest(".acc-item, .faq__item");
        if (!item) return;
        head.setAttribute("aria-expanded", String(item.classList.contains("is-open")));
      });

      const onClick = (event: Event) => {
        const target = event.target as Element | null;
        const button = target?.closest<HTMLButtonElement>(".acc-head");
        if (!button || !list.contains(button)) return;
        const item = button.closest(".acc-item, .faq__item");
        if (!item) return;

        const willOpen = !item.classList.contains("is-open");
        if (single) {
          list.querySelectorAll(".acc-item.is-open, .faq__item.is-open").forEach((open) => {
            if (open === item) return;
            open.classList.remove("is-open");
            open.querySelector(".acc-head")?.setAttribute("aria-expanded", "false");
          });
        }
        item.classList.toggle("is-open", willOpen);
        button.setAttribute("aria-expanded", String(willOpen));
      };

      list.addEventListener("click", onClick);
      cleanups.push(() => list.removeEventListener("click", onClick));
    });

    return () => cleanups.forEach((fn) => fn());
  }, [scope]);

  return null;
}
