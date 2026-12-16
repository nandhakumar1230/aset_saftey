"use client";

import { useEffect, useRef } from "react";

/** A thin red bar along the top of the window showing how far through the article you are. */
export function ReadingProgress({ target }: { target: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = document.querySelector<HTMLElement>(target);
    if (!el || !bar.current) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const k = Math.min(1, Math.max(0, (innerHeight * 0.4 - r.top) / Math.max(1, total)));
      bar.current!.style.transform = `scaleX(${k})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [target]);
  return <div ref={bar} className="bl-progress" aria-hidden="true" />;
}
