"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Smooth wheel scrolling, matching the live site's Framer "Smooth Scroll" component (Lenis 1.1.9 at
 * intensity 10, i.e. `duration: 1` with Lenis's default easing; touch scrolling stays native):
 * - starts at the top of the page on load;
 * - pauses while the page locks scrolling (`overflow: hidden` on <html>, e.g. the media lightbox);
 * - same-page `#hash` links glide to their target, honouring its `scroll-margin-top`;
 * - elements that scroll internally (`overflow: auto`) keep native scrolling.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({ duration: 1 });
    lenisRef.current = lenis;
    lenis.scrollTo(0, { immediate: true });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const html = document.documentElement;
    const syncLock = () => (html.style.overflow === "hidden" ? lenis.stop() : lenis.start());
    const lockObserver = new MutationObserver(syncLock);
    lockObserver.observe(html, { attributes: true, attributeFilter: ["style"] });

    // Capture phase, so the glide wins over next/link's own hash handling.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || !link.href.includes("#")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
      let target: HTMLElement | null = null;
      try {
        target = document.querySelector<HTMLElement>(decodeURIComponent(url.hash));
      } catch {
        return;
      }
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -(parseInt(getComputedStyle(target).scrollMarginTop) || 0) });
    };
    document.addEventListener("click", onClick, true);

    return () => {
      cancelAnimationFrame(raf);
      lockObserver.disconnect();
      document.removeEventListener("click", onClick, true);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Internally scrollable regions keep native scrolling (re-checked for each page).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      for (const el of document.body.getElementsByTagName("*")) {
        if (getComputedStyle(el).overflow === "auto") el.setAttribute("data-lenis-prevent", "true");
      }
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
