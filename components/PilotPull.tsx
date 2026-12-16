"use client";

import { useEffect, useRef } from "react";

/**
 * Lead-in to "Zero to Cockpit": an ASET airliner seen from above flies across the screen from left to right
 * and pulls the dark section in behind it, as a wedge that opens from the left edge of the screen to the
 * plane's tail (public/assets/img/av-plane-top.webp, nose right, tail at its left edge).
 *
 * Render it directly before the section. While the section's top travels from the bottom of the screen to
 * the top, a fixed layer draws the wedge (dark) over the part of the page the section has entered and the
 * section itself is clipped to the same wedge, so its content shows inside the wedge as it scrolls in. The wedge fills the screen exactly when the
 * section's top reaches the top of the screen; then both hand over to the plain section.
 */
export function PilotPull() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const section = layer?.nextElementSibling as HTMLElement | null;
    if (!layer || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const ease = (x: number) => x * x * (3 - 2 * x);
    const frame = () => {
      raf = 0;
      const top = section.getBoundingClientRect().top;
      const vw = innerWidth;
      const vh = innerHeight;
      // 0 when the section's top is at the bottom of the screen, 1 when it reaches the top.
      const t = (vh - top) / vh;
      if (t <= 0 || t >= 1) {
        layer.classList.remove("is-on");
        section.style.clipPath = t <= 0 ? "polygon(0 0, 0 0, 0 0)" : "";
        return;
      }
      // Tail (the wedge's apex) from just off the left edge to well past the right. The wedge rides in the
      // middle of the strip the section has already entered (below its top edge), so the plane never crosses
      // the programmes table above it; its mouth on the left edge opens with the strip and, near the end,
      // grows to cover the whole screen.
      const x = (-0.45 + 2.55 * ease(t)) * vw;
      const y = (top + vh) / 2;
      const a = Math.max(0.03 * vh, ((vh - top) / 2) * (1 + 1.2 * Math.pow(t, 4)));
      layer.classList.add("is-on");
      layer.style.setProperty("--x", `${x.toFixed(1)}px`);
      layer.style.setProperty("--y", `${y.toFixed(1)}px`);
      layer.style.clipPath = "";
      const wedge = (dy: number) => `polygon(0 ${(y - a - dy).toFixed(1)}px, ${x.toFixed(1)}px ${(y - dy).toFixed(1)}px, 0 ${(y + a - dy).toFixed(1)}px)`;
      layer.style.setProperty("--wedge", wedge(0));
      // The same wedge in the section's own coordinates (its top is `top` px down the screen).
      section.style.clipPath = wedge(top);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    frame();
    return () => {
      cancelAnimationFrame(raf);
      section.style.clipPath = "";
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, []);

  return (
    <div className="lp-pull" ref={ref} aria-hidden="true">
      <div className="lp-pull__wedge" />
      <img className="lp-pull__plane" src="/assets/img/av-plane-top.webp" alt="" width={771} height={700} />
    </div>
  );
}
