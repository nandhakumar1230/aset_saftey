"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor from the live site: while the pointer is over an element marked [data-cursor-dot],
 * a 16px red dot follows it at (+20px, +12px). Hover-capable pointers only.
 */
export function SiteCursorDot() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = ref.current;
    if (!dot || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      const over = (e.target as Element | null)?.closest?.("[data-cursor-dot]");
      dot.style.transform = `translate(${e.clientX + 20}px, ${e.clientY + 12}px)`;
      dot.classList.toggle("is-on", Boolean(over));
    };
    const onLeave = () => dot.classList.remove("is-on");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div className="hw-cursor" ref={ref} aria-hidden="true" />;
}
