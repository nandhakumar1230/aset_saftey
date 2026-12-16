"use client";

import { useEffect } from "react";

/**
 * Desktop word blur-in from the live site: when a [data-blur-block] enters the lower part of the
 * viewport its .wb words fade in from blur(10px) and a 10px drop, staggered word by word (CSS in home.css).
 */
export function HomeBlurWords() {
  useEffect(() => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-blur-block]"));
    blocks.forEach((b) => b.querySelectorAll<HTMLElement>(".wb").forEach((w, i) => w.style.setProperty("--wi", String(i))));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      blocks.forEach((b) => b.classList.add("is-in"));
      document.querySelectorAll("[data-sticker]").forEach((s) => s.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -10% 0px" },
    );
    blocks.forEach((b) => io.observe(b));

    // Section stickers slide in when they enter the viewport and back out when they leave (as on live).
    const stickerIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-in", e.isIntersecting)),
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll("[data-sticker]").forEach((s) => stickerIO.observe(s));
    return () => {
      io.disconnect();
      stickerIO.disconnect();
    };
  }, []);
  return null;
}
