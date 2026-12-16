import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

/* Helpers shared by the hero 3D scenes (SceneHero). */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ease = (t: number) => t * t * (3 - 2 * t);
/** 0 → 1 as p goes from a to b. */
export const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export type Pointer = { x: number; y: number };
export type SceneOptions = { compact: boolean; emblemUrl: string };

/** What every hero scene hands back to SceneHero. */
export type HeroScene = {
  resize(w: number, h: number): void;
  /** Draw the frame for scroll progress p (0–1) and pointer offset (−1…1); t is seconds since start. */
  render(p: number, pointer: Pointer, t: number): void;
  /** True while the frame at p moves on its own (flames, spray), so it keeps drawing between scrolls. */
  live?(p: number): boolean;
  /** Keep playing past p = 1 (up to where the page fully covers the scene) instead of holding the last frame. */
  overrun?: boolean;
  dispose(): void;
  /** For inspection tools; not used by the page. */
  debug?: { scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: THREE.WebGLRenderer };
};

export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

/** Render scale chosen by SceneHero: lowered step by step on machines that can't keep up. */
export const quality = { scale: 1 };

/** Pixel ratio for the hero canvas: sharp on desktop, lighter on phones, times the adaptive scale. */
export const heroPixelRatio = (compact: boolean) => Math.min(window.devicePixelRatio, compact ? 1.5 : 1.75) * quality.scale;

export function loadGLB(url: string) {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
}

export async function loadTexture(url: string, renderer: THREE.WebGLRenderer, srgb = true) {
  const t = await new THREE.TextureLoader().loadAsync(url);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Free every geometry, material and texture under the scene, then the renderer. */
export function disposeAll(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    for (const mm of Array.isArray(mat) ? mat : mat ? [mat] : []) {
      for (const v of Object.values(mm)) if (v instanceof THREE.Texture) v.dispose();
      mm.dispose();
    }
  });
  renderer.dispose();
}

/**
 * Concrete paving from a photo texture: softened (fine grain sparkles when the camera moves), its contrast
 * flattened under a tint, with slab joints drawn on the tile edges. One tile = one slab.
 */
export function slabTexture(photo: THREE.Texture, anisotropy: number, tint = "rgba(170, 168, 162, 0.45)") {
  const img = photo.image as HTMLImageElement;
  const t = canvasTexture(1024, 1024, (g) => {
    g.filter = "blur(2.5px)";
    g.drawImage(img, 0, 0, 1024, 1024);
    g.filter = "none";
    g.fillStyle = tint;
    g.fillRect(0, 0, 1024, 1024);
    g.filter = "blur(1.5px)";
    g.strokeStyle = "rgba(60, 60, 60, 0.4)";
    g.lineWidth = 8;
    g.strokeRect(0, 0, 1024, 1024);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = anisotropy;
  return t;
}
