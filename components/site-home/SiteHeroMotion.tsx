"use client";

import { useEffect, useRef } from "react";

const MOBILE = "(max-width: 809.98px)";
/** Height of the live site's "Scroll section 1" spacer: the card grows while it scrolls through the viewport. */
const SCROLL_SECTION = 1266;
/** Eased start and finish (cubic in-out), so the card neither jumps off nor stops dead. */
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Hero video card (measured from the live site). Over the first (1266 - viewport height) px of scroll the
 * sticky card grows from scale(0.8) into a full-screen backdrop and darkens:
 *   desktop/tablet: scale 0.8 -> 3.2, translate (0,0) -> (-304px, 139px), overlay 0 -> 0.8
 *   mobile:         scale 0.8 -> 2.4, translate (0,0) -> (0, 226px),     overlay 0 -> 0.8 (live: 0.6; darker so the
 *                   banner baked into the video doesn't cut through the About text on phones)
 * Only the video for the current breakpoint is loaded; its first frame is the poster (also the card's CSS
 * background, so it shows before this runs, and stays if the phone won't autoplay, e.g. iOS Low Power Mode).
 *
 * Where those end values would leave a strip of the screen uncovered (screens taller or wider than live's
 * measurements: e.g. a band of page background under the backdrop on tall phones and tablets), the end scale and
 * offset are raised just enough to cover the whole screen.
 *
 * Gentler than live: the growth runs over a longer stretch (until the next section is about to cover the
 * card, never shorter than live's), is eased in and out, and follows the scroll with a little smoothing.
 */
export function SiteHeroMotion({ video, mobileVideo, poster, mobilePoster }: { video: string; mobileVideo: string; poster: string; mobilePoster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const card = document.querySelector<HTMLElement>(".hw__card");
    const v = videoRef.current;
    const hero = document.querySelector<HTMLElement>(".hw");
    const partners = document.querySelector<HTMLElement>(".hw__partners");
    const intro = document.querySelector<HTMLElement>(".hw__intro");
    if (!card || !v || !hero) return;
    const mq = window.matchMedia(MOBILE);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pickVideo = () => {
      const src = mq.matches ? mobileVideo : video;
      if (v.getAttribute("src") !== src) {
        // iOS autoplays only videos that are muted before they load.
        v.muted = true;
        v.defaultMuted = true;
        v.poster = mq.matches ? mobilePoster : poster;
        v.src = src;
        v.play().catch(() => {});
      }
    };

    let raf = 0;
    let shown = -1;
    let end = 0;
    let curTx = 0;
    // Grown state: scale, x/y offset and overlay.
    let full = { s: 3.2, tx: -304, ty: 139, o: 0.8 };
    const measure = () => {
      // Keep the course section clear of the partner logos even when mobile text wraps.
      if (mq.matches && partners) {
        const bottom = partners.getBoundingClientRect().bottom - hero.getBoundingClientRect().top;
        hero.style.setProperty("--hw-mobile-content-start", `${Math.max(945, Math.ceil(bottom + 180))}px`);
        hero.style.setProperty("--hw-mobile-gloss-start", `${Math.ceil(bottom + 32)}px`);
      } else {
        hero.style.removeProperty("--hw-mobile-content-start");
        hero.style.removeProperty("--hw-mobile-gloss-start");
      }
      const next = document.querySelector<HTMLElement>(".hw__content") ?? document.querySelector<HTMLElement>("#programmes");
      const top = next ? next.getBoundingClientRect().top + window.scrollY : SCROLL_SECTION;
      end = Math.max(SCROLL_SECTION - window.innerHeight, top - 0.3 * window.innerHeight);

      const base = mq.matches ? { s: 2.4, tx: 0, ty: 226, o: 0.8 } : { s: 3.2, tx: -304, ty: 139, o: 0.8 };
      // The card sticks at the top (its centre h/2 down) and scales about its centre, so it covers the screen when
      // its scaled half-size reaches both edges. Keep live's values where they do; otherwise scale up just enough
      // and move the centre the least.
      const W = window.innerWidth;
      const H = window.innerHeight;
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      if (w <= 0 || h <= 0 || W <= 0 || H <= 0) return;
      const r = card.getBoundingClientRect();
      const safeCurTx = Number.isFinite(curTx) ? curTx : 0;
      const cx = (r.left + r.right) / 2 - safeCurTx;
      const cy = h / 2;
      const m = 4; // overlap past each edge, so rounding never leaves a hairline
      const sc = Math.max(base.s, (H + 2 * m + 1) / h, (W + 2 * m + 1) / w);
      const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
      const nextTx = clamp(base.tx, W + m - cx - (w * sc) / 2, (w * sc) / 2 - cx - m);
      const nextTy = clamp(base.ty, H + m - cy - (h * sc) / 2, (h * sc) / 2 - cy - m);
      full = {
        s: Number.isFinite(sc) ? sc : base.s,
        tx: Number.isFinite(nextTx) ? nextTx : 0,
        ty: Number.isFinite(nextTy) ? nextTy : 0,
        o: base.o,
      };
    };
    const target = () => Math.min(1, Math.max(0, end > 0 ? window.scrollY / end : 1));
    const apply = (p: number) => {
      const e = ease(p);
      const [s, tx, ty, o, rad] = [
        0.8 + (full.s - 0.8) * e,
        full.tx * e,
        full.ty * e,
        full.o * e,
        22 * (1 - e),
      ];
      curTx = Number.isFinite(tx) ? tx : 0;
      card.style.setProperty("--hw-s", s.toFixed(4));
      card.style.setProperty("--hw-tx", `${curTx.toFixed(2)}px`);
      card.style.setProperty("--hw-ty", `${(Number.isFinite(ty) ? ty : 0).toFixed(2)}px`);
      card.style.setProperty("--hw-o", o.toFixed(4));
      card.style.setProperty("--hw-r", `${rad.toFixed(2)}px`);
    };
    // Each frame closes a sixth of the gap to the scroll position for smooth, damped motion.
    const update = () => {
      raf = 0;
      const t = target();
      shown = shown < 0 || reduce ? t : shown + (t - shown) * 0.14;
      if (Math.abs(t - shown) < 0.0005) shown = t;
      apply(shown);
      if (shown !== t) raf = requestAnimationFrame(update);
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      request();
    };
    const onBreakpoint = () => {
      pickVideo();
      onResize();
    };

    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
    if (intro) observer?.observe(intro);
    if (partners) observer?.observe(partners);
    pickVideo();
    measure();
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onBreakpoint);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onBreakpoint);
      observer?.disconnect();
      hero.style.removeProperty("--hw-mobile-content-start");
      hero.style.removeProperty("--hw-mobile-gloss-start");
      cancelAnimationFrame(raf);
    };
  }, [video, mobileVideo, poster, mobilePoster]);

  return <video ref={videoRef} className="hw__video" autoPlay muted loop playsInline preload="auto" />;
}
