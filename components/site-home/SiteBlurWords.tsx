"use client";

import { useEffect } from "react";

/**
 * Desktop word blur-in from the live site: once any part of a [data-blur-block] is in view its .wb
 * words fade in from blur(10px) and a 10px drop, staggered word by word (CSS in site-home.css).
 */
export function SiteBlurWords() {
  useEffect(() => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("[data-blur-block]"));
    // A block marked data-blur-continue carries on the word count of the block just before it (on live
    // the two are one text element).
    let prev: { el: HTMLElement; n: number } | null = null;
    blocks.forEach((b) => {
      const offset = prev && b.hasAttribute("data-blur-continue") && b.previousElementSibling === prev.el ? prev.n : 0;
      const words = b.querySelectorAll<HTMLElement>(".wb");
      words.forEach((w, i) => w.style.setProperty("--wi", String(offset + i)));
      prev = { el: b, n: offset + words.length };
    });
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
    );
    blocks.forEach((b) => io.observe(b));

    // Section stickers slide in when they enter the viewport and back out when they leave (as on live).
    const stickerIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-in", e.isIntersecting)),
      { rootMargin: "0px" },
    );
    document.querySelectorAll("[data-sticker]").forEach((s) => stickerIO.observe(s));
    return () => {
      io.disconnect();
      stickerIO.disconnect();
    };
  }, []);
  return null;
}
