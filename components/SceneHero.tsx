"use client";

import { useEffect, useRef, useState } from "react";
import { quality, type HeroScene, type SceneOptions } from "./scenes/util";

/**
 * Course-page hero 3D, behind the hero and the open space after it (.lp-scene-space): scrolling through
 * them plays the department's scene, and the page that follows slides up over it with a soft edge.
 *   flight  Aviation: the ASET airliner's take-off (scenes/flight)
 *   port    Logistics: ship to quay crane to truck to warehouse (scenes/port)
 *   fire    Fire & Safety: a fire at a plant brought under control (scenes/fire)
 *   data    Management: data points becoming charts, then a skyline (scenes/data)
 *   commerce     Commerce: from a ledger on a lecture-hall desk up a stair of CA/CMA/CS/ACCA books to the
 *                boardroom, over a city at dusk (scenes/commerce)
 *   hospitality  Hotel Management: a cloche lifted on a plated dessert, back through the restaurant to the
 *                resort's facade at dusk (scenes/hospitality)
 *
 * three.js and the scene start loading as soon as the page is interactive (the page and counselling form
 * never wait for them); until the first frame is drawn, a still render of the opening shot fills the hero
 * (landing.css). Devices that can't do it justice (no WebGL2, data saver, low memory, reduced motion) keep
 * that still render.
 */
const SCENES: Record<SceneName, () => Promise<(canvas: HTMLCanvasElement, opts: SceneOptions) => Promise<HeroScene>>> = {
  flight: () => import("./scenes/flight/scene").then((m) => m.createFlightScene),
  port: () => import("./scenes/port/scene").then((m) => m.createPortScene),
  fire: () => import("./scenes/fire/scene").then((m) => m.createFireScene),
  data: () => import("./scenes/data/scene").then((m) => m.createDataScene),
  commerce: () => import("./scenes/commerce/scene").then((m) => m.createCommerceScene),
  hospitality: () => import("./scenes/hospitality/scene").then((m) => m.createHospitalityScene),
};
export type SceneName = "flight" | "port" | "fire" | "data" | "commerce" | "hospitality";

/** Frame interval while a scene animates on its own (flames, water): 30 fps is plenty and saves battery. */
const LIVE_MS = 1000 / 30;

export function SceneHero({ scene }: { scene: SceneName }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !rootRef.current) return;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const narrow = window.matchMedia("(max-width: 809.98px)").matches;
    const weak =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      nav.connection?.saveData ||
      (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) ||
      (narrow && (nav.hardwareConcurrency ?? 8) <= 4) ||
      !document.createElement("canvas").getContext("webgl2");
    if (weak) {
      rootRef.current.classList.add("is-still");
      return;
    }

    let alive = true;
    let raf = 0;
    let dispose = () => {};
    const start = async () => {
      const create = await SCENES[scene]();
      if (!alive) return;
      const hero3d = await create(canvas, { emblemUrl: "/assets/img/brand-emblem.webp", compact: narrow });
      if (!alive) return hero3d.dispose();

      const hero = document.querySelector<HTMLElement>(".lp-hero");
      const space = document.querySelector<HTMLElement>(".lp-scene-space");
      // The page after the open space slides up over the 3D like a white sheet with a feathered top edge,
      // so the content never sits on the scene and the scene dissolves into the page. spaceEnd is where that
      // sheet starts (document y). Progress runs from the top of the page until the sheet covers 35% of the
      // screen, so each scene finishes in view; as the sheet rises the scene slides up with it, staying
      // framed in the part still showing.
      let spaceEnd = 0;
      const measure = () => {
        const r = (space ?? hero)?.getBoundingClientRect();
        spaceEnd = r ? r.bottom + scrollY : innerHeight;
      };
      measure();
      const watch = new ResizeObserver(measure);
      watch.observe(document.body);
      const length = () => Math.max(1, spaceEnd - 0.65 * innerHeight);
      const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
      const onPointer = (e: PointerEvent) => {
        pointer.tx = (e.clientX / innerWidth) * 2 - 1;
        pointer.ty = -((e.clientY / innerHeight) * 2 - 1);
      };
      const onResize = () => {
        hero3d.resize(innerWidth, innerHeight);
        measure();
      };
      onResize();
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("resize", onResize);

      const root = rootRef.current!;
      const t0 = performance.now();
      // Scroll progress: 0 at the top, 1 when the scene's story is complete. Scenes that keep moving (the
      // airliner flying away) run on past 1 until the page has covered them; the others hold their last frame.
      const progress = () => Math.min(hero3d.overrun ? Math.max(1, spaceEnd / length()) : 1, scrollY / length());
      let p = progress();
      let drawn = { p: -1, x: 0, y: 0, at: 0 };
      let edgeShown = NaN;
      // Adaptive resolution: if frames drawn back to back take too long (a slow GPU), render at a lower
      // resolution, a step at a time (never below 60%).
      let slow = 0;
      let last = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (drawn.at && now - drawn.at < 50 && last) {
          slow = now - last > 30 ? slow + 1 : Math.max(0, slow - 1);
          if (slow > 24 && quality.scale > 0.6) {
            quality.scale = Math.max(0.6, quality.scale * 0.8);
            slow = 0;
            hero3d.resize(innerWidth, innerHeight);
          }
        }
        last = now;
        const target = progress();
        p += (target - p) * 0.12;
        pointer.x += (pointer.tx - pointer.x) * 0.05;
        pointer.y += (pointer.ty - pointer.y) * 0.05;
        // The sheet: its top edge (viewport y), feathered over 30% of the screen above it.
        const edge = Math.round(spaceEnd - scrollY);
        if (edge !== edgeShown) {
          edgeShown = edge;
          const feather = 0.3 * innerHeight;
          const mask = edge >= innerHeight + feather ? "none" : `linear-gradient(to bottom, #000 ${edge - feather}px, transparent ${edge}px)`;
          root.style.maskImage = root.style.webkitMaskImage = mask;
          const covered = Math.min(1, Math.max(0, (innerHeight - edge) / innerHeight));
          canvas.style.transform = covered > 0 ? `translate3d(0, ${(-covered * 0.45 * innerHeight).toFixed(1)}px, 0)` : "";
          // While the 3D covers the screen the ribbon background behind it can rest (RibbonBackground).
          document.documentElement.classList.toggle("ribbon-rest", edge >= innerHeight);
        }
        // Only draw when something visibly changed (scroll, pointer, or a scene animating on its own) and
        // the scene still shows: an idle scene costs nothing and cannot shimmer.
        const moved = Math.abs(p - drawn.p) > 1e-5 || Math.abs(pointer.x - drawn.x) > 1e-4 || Math.abs(pointer.y - drawn.y) > 1e-4;
        const live = hero3d.live?.(p) && now - drawn.at >= LIVE_MS;
        if (edge > 0 && (moved || live)) {
          hero3d.render(p, pointer, (now - t0) / 1000);
          drawn = { p, x: pointer.x, y: pointer.y, at: now };
        }
      };
      raf = requestAnimationFrame(loop);
      setReady(true);
      dispose = () => {
        cancelAnimationFrame(raf);
        watch.disconnect();
        document.documentElement.classList.remove("ribbon-rest");
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("resize", onResize);
        hero3d.dispose();
      };
    };
    // Start at once: the still render already fills the hero, and the live scene replaces it the moment its
    // first frame is drawn.
    void start();
    return () => {
      alive = false;
      dispose();
    };
  }, [scene]);

  return (
    <div ref={rootRef} className={`lp-scene${ready ? " is-ready" : ""}`} data-scene={scene} aria-hidden="true">
      <canvas ref={canvasRef} className="lp-scene__canvas" />
    </div>
  );
}
