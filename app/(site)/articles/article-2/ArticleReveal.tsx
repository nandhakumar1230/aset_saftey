"use client";

import { useEffect } from "react";

// Matches Article 1's DepartmentSeoBody reveal behavior: animate only plain prose paragraphs
// that were wrapped inside layout divs (never cards, boxes, or headings).
// Direct `.hr-prose > p` and `.hr-table` elements are already handled by DepartmentSeoBody.
const REVEAL_SELECTOR = [
  ".a2-career-block > p",
  ".a2-role-note-wrap > p",
  ".a2-conclusion-body > p",
].join(", ");

/** Applies Article 1's exact `av-reveal` / `avDown` scroll-reveal to wrapped prose paragraphs in Articles 2–6. */
export function ArticleReveal({ scope }: { scope: string }) {
  useEffect(() => {
    const root = document.querySelector(scope);
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cleanups: Array<() => void> = [];
    const tracked: HTMLElement[] = [];

    root.querySelectorAll(".bsc-section").forEach((sec) => {
      sec.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el, i) => {
        if (el.classList.contains("av-reveal") || el.classList.contains("is-in")) return;
        el.classList.add("av-reveal");
        el.style.setProperty("--av-d", `${Math.min(i, 8) * 0.07}s`);
        tracked.push(el);
      });
    });

    if (!tracked.length) return;

    if (!("IntersectionObserver" in window)) {
      tracked.forEach((el) => el.classList.add("is-in"));
      return;
    }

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

    tracked.forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    return () => {
      cleanups.forEach((fn) => fn());
      tracked.forEach((el) => {
        el.classList.remove("av-reveal", "is-in");
        el.style.removeProperty("--av-d");
      });
    };
  }, [scope]);

  return null;
}
