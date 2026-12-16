"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/*
 * Shared behaviours, driven by data attributes so page markup stays declarative (server-rendered).
 * Re-initialised for every route; all listeners and observers are removed on cleanup.
 *
 *  [data-reveal="up|left|right|scale|blur|fade|down"]  animate in when visible; data-delay="ms"
 *  [data-stagger="ms"]        children with [data-reveal] get incremental delays
 *  [data-words]               words (pre-split into .w spans) light up as the block scrolls through view
 *  [data-accordion]           .acc-item > .acc-head + .acc-body; data-single closes siblings
 *  [data-filter="#list"]      text input filtering [data-filter-item] children of #list
 *  [data-carousel]            .car-slide children; [data-prev] [data-next] [data-dots]; data-autoplay="ms"
 *  [data-progress]            sets --p (0..1) as the element scrolls through the viewport
 *                             and --pin (0..1) while a taller-than-viewport element is pinned
 *  [data-parallax="0.15"]     translateY proportional to scroll offset
 *  [data-tabs]                [data-tab="key"] buttons toggle [data-panel="key"]
 *
 * Elsewhere: counters -> <Count>, marquees -> <Marquee>, nav -> <Header>.
 */
export function SiteEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) =>
      Array.from(r.querySelectorAll<T & Element>(s)) as T[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ac = new AbortController();
    const { signal } = ac;
    const cleanups: (() => void)[] = [];

    /* ---------- Reveal ---------- */
    $$("[data-stagger]").forEach((group) => {
      const step = Number(group.dataset.stagger) || 80;
      $$("[data-reveal]", group).forEach((el, i) => {
        if (!el.dataset.delay) el.style.setProperty("--d", `${i * step}ms`);
      });
    });
    $$("[data-reveal][data-delay]").forEach((el) => el.style.setProperty("--d", `${el.dataset.delay}ms`));
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            revealIO.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    $$("[data-reveal]").forEach((el) => (reduce ? el.classList.add("is-in") : revealIO.observe(el)));
    cleanups.push(() => revealIO.disconnect());

    /* ---------- Accordion ---------- */
    $$("[data-accordion]").forEach((acc) => {
      const single = acc.hasAttribute("data-single");
      $$(".acc-head", acc).forEach((head) => {
        const item = head.closest(".acc-item");
        if (!item) return;
        head.setAttribute("aria-expanded", String(item.classList.contains("is-open")));
        head.addEventListener(
          "click",
          () => {
            const open = !item.classList.contains("is-open");
            if (single)
              $$(".acc-item.is-open", acc).forEach((other) => {
                if (other === item) return;
                other.classList.remove("is-open");
                other.querySelector(".acc-head")?.setAttribute("aria-expanded", "false");
              });
            item.classList.toggle("is-open", open);
            head.setAttribute("aria-expanded", String(open));
          },
          { signal },
        );
      });
    });

    /* ---------- Filter ---------- */
    $$<HTMLInputElement>("[data-filter]").forEach((input) => {
      const list = document.querySelector(input.dataset.filter!);
      if (!list) return;
      const empty = list.parentElement?.querySelector<HTMLElement>("[data-filter-empty]");
      input.addEventListener(
        "input",
        () => {
          const q = input.value.trim().toLowerCase();
          let shown = 0;
          $$("[data-filter-item]", list).forEach((item) => {
            const hit = !q || (item.textContent || "").toLowerCase().includes(q);
            item.hidden = !hit;
            if (hit) shown++;
          });
          if (empty) empty.hidden = shown > 0;
        },
        { signal },
      );
    });

    /* ---------- Carousel ---------- */
    $$("[data-carousel]").forEach((car) => {
      const slides = $$(".car-slide", car);
      if (!slides.length) return;
      const dots = car.querySelector<HTMLElement>("[data-dots]");
      const dotButtons = dots ? $$("button", dots) : [];
      let i = Math.max(0, slides.findIndex((s) => s.classList.contains("is-active")));
      let timer: number | undefined;
      const ms = Number(car.dataset.autoplay) || 0;
      const go = (n: number) => {
        i = (n + slides.length) % slides.length;
        slides.forEach((s, k) => {
          const off = (((k - i) % slides.length) + slides.length) % slides.length;
          s.classList.toggle("is-active", off === 0);
          s.classList.toggle("is-next", off === 1);
          s.classList.toggle("is-prev", off === slides.length - 1);
          s.setAttribute("aria-hidden", String(off !== 0));
        });
        dotButtons.forEach((d, k) => d.classList.toggle("is-active", k === i));
        car.style.setProperty("--i", String(i));
      };
      const restart = () => {
        if (!ms || reduce) return;
        window.clearInterval(timer);
        timer = window.setInterval(() => go(i + 1), ms);
      };
      $$("[data-prev]", car).forEach((b) => b.addEventListener("click", () => (go(i - 1), restart()), { signal }));
      $$("[data-next]", car).forEach((b) => b.addEventListener("click", () => (go(i + 1), restart()), { signal }));
      dots?.addEventListener(
        "click",
        (e) => {
          const b = (e.target as Element).closest("button");
          if (b) {
            go(dotButtons.indexOf(b));
            restart();
          }
        },
        { signal },
      );
      go(i);
      restart();
      cleanups.push(() => window.clearInterval(timer));
    });

    /* ---------- Tabs ---------- */
    $$("[data-tabs]").forEach((t) => {
      $$("[data-tab]", t).forEach((btn) =>
        btn.addEventListener(
          "click",
          () => {
            $$("[data-tab]", t).forEach((b) => b.classList.toggle("is-active", b === btn));
            $$("[data-panel]", t).forEach((p) => (p.hidden = p.dataset.panel !== btn.dataset.tab));
          },
          { signal },
        ),
      );
    });

    /* ---------- Scroll-linked: words, progress, parallax ---------- */
    const wordsEls = $$("[data-words]").map((el) => ({ el, words: $$(".w", el) }));
    const progEls = $$("[data-progress]");
    const paraEls = reduce ? [] : $$("[data-parallax]");
    let ticking = false;
    let raf = 0;
    const onScroll = () => {
      ticking = false;
      const vh = window.innerHeight;
      wordsEls.forEach(({ el, words }) => {
        const r = el.getBoundingClientRect();
        const start = vh * (parseFloat(el.dataset.wordsStart!) || 0.85);
        const end = vh * (parseFloat(el.dataset.wordsEnd!) || 0.35);
        const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
        const n = reduce ? words.length : Math.round(p * words.length);
        words.forEach((w, k) => w.classList.toggle("on", k < n));
      });
      progEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        el.style.setProperty("--p", p.toFixed(4));
        // pinned-section progress: 0 when the top hits the viewport top, 1 when the bottom reaches the viewport bottom
        const span = r.height - vh;
        el.style.setProperty(
          "--pin",
          span > 0 ? Math.min(1, Math.max(0, -r.top / span)).toFixed(4) : r.top < 0 ? "1" : "0",
        );
      });
      paraEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - vh / 2) * (parseFloat(el.dataset.parallax!) || 0.15);
        el.style.transform = `translate3d(0, ${(-offset).toFixed(1)}px, 0)`;
      });
    };
    const request = () => {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(onScroll);
      }
    };
    window.addEventListener("scroll", request, { passive: true, signal });
    window.addEventListener("resize", request, { signal });
    onScroll();
    cleanups.push(() => cancelAnimationFrame(raf));

    return () => {
      ac.abort();
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  return null;
}
