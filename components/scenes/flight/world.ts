import * as THREE from "three";
import { createSky } from "../sky";

/*
 * Photographic surroundings for the hero flight: a real sky (Poly Haven "Kloofendal 48d Partly Cloudy
 * (Pure Sky)", CC0; ../sky.ts) as backdrop and image-based light, over an all-concrete airport built from
 * CC0 photo textures (Poly Haven "Asphalt 04", "Concrete Floor 01", turned neutral grey) with buildings
 * from airport.ts. Scene units are 3.13 m (the A320 is 12 long). The runway runs along +Z from z = −40; the far
 * ground melts into the photo's own horizon rather than a flat fog colour.
 */

export type World = Awaited<ReturnType<typeof buildWorld>>;

export async function buildWorld(scene: THREE.Scene, renderer: THREE.WebGLRenderer, opts: { compact: boolean }) {
  const tex = new THREE.TextureLoader();
  const load = (url: string, srgb = true, repeat = 1) =>
    tex.loadAsync(url).then((t) => {
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat, repeat);
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    });
  // Rotate the panorama so its sun sits behind the camera's left shoulder (front-lit plane, long shadows).
  const [sky, asphalt, asphaltNor, concrete] = await Promise.all([
    createSky(scene, renderer, { sky: "/assets/3d/sky.webp", skyCompact: "/assets/3d/sky-m.webp", env: "/assets/3d/sky-env.hdr", yaw: 2.1, compact: opts.compact }),
    load("/assets/3d/asphalt-diff.webp"),
    load("/assets/3d/asphalt-nor.webp", false),
    load("/assets/3d/concrete-diff.webp"),
  ]);
  const { hazy } = sky;

  // Ground: concrete slabs everywhere (an airport, not a field). Each texture tile is one 6 m slab with its
  // joints drawn on the edges, so the paving reads correctly up close and calms down with distance.
  const slab = (() => {
    const img = concrete.image as HTMLImageElement;
    const c = document.createElement("canvas");
    c.width = c.height = 1024;
    const g = c.getContext("2d")!;
    // Softened slightly: fine grain sparkles when the camera moves over it.
    g.filter = "blur(2.5px)";
    g.drawImage(img, 0, 0, 1024, 1024);
    g.filter = "none";
    g.fillStyle = "rgba(178, 178, 176, 0.45)"; // flatten the grain's contrast
    g.fillRect(0, 0, 1024, 1024);
    g.filter = "blur(1.5px)";
    g.strokeStyle = "rgba(60, 60, 60, 0.45)";
    g.lineWidth = 8;
    g.strokeRect(0, 0, 1024, 1024);
    g.strokeStyle = "rgba(255, 255, 255, 0.18)";
    g.lineWidth = 2;
    g.strokeRect(4, 4, 1016, 1016);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  })();
  const SLAB = 1.92; // 6 m
  slab.repeat.set(6000 / SLAB, 6000 / SLAB);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(6000, 6000),
    hazy(new THREE.MeshStandardMaterial({ map: slab, color: "#d9d9d7", roughness: 1 })),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Runway: 45 m × 3 km of photographed asphalt, with painted markings on a separate transparent layer.
  const W = 14.4;
  const L = 960;
  const Z0 = -40;
  const asphaltMat = (len: number, wid: number) => {
    const a = asphalt.clone();
    const n = asphaltNor.clone();
    a.repeat.set(wid / 3.2, len / 3.2);
    n.repeat.copy(a.repeat);
    a.needsUpdate = n.needsUpdate = true;
    return hazy(new THREE.MeshStandardMaterial({ map: a, normalMap: n, normalScale: new THREE.Vector2(0.2, 0.2), color: "#c9c9c7", roughness: 1 }));
  };
  const strip = (w: number, l: number, x: number, z: number, y = 0.01) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), asphaltMat(l, w));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };
  strip(W + 3, L, 0, Z0 + L / 2); // runway with shoulders
  strip(7, L, 46, Z0 + L / 2, 0.008); // parallel taxiway
  for (const z of [30, 210, 420]) {
    const link = strip(7, 40, 23, z, 0.009);
    link.rotation.z = Math.PI / 2;
  }
  // Apron: the concrete ground itself; airport.ts adds its markings, stands and buildings.

  // Markings, drawn once onto a canvas that repeats along the runway.
  const marks = (() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 2048;
    const g = c.getContext("2d")!;
    g.fillStyle = "rgba(255,255,255,0.92)";
    const px = 256 / (W + 3);
    g.fillRect(1.5 * px, 0, 0.3 * px, 2048); // edge lines
    g.fillRect(256 - 1.8 * px, 0, 0.3 * px, 2048);
    for (let y = 0; y < 2048; y += 2048 / 4) g.fillRect(128 - 0.45 * px, y + 60, 0.9 * px, 2048 / 4 / 2); // centreline dashes
    const t = new THREE.CanvasTexture(c);
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, L / 48);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  })();
  const markMat = hazy(new THREE.MeshStandardMaterial({ map: marks, transparent: true, roughness: 0.7, depthWrite: false }));
  const markings = new THREE.Mesh(new THREE.PlaneGeometry(W + 3, L), markMat);
  markings.rotation.x = -Math.PI / 2;
  markings.position.set(0, 0.03, Z0 + L / 2);
  markings.receiveShadow = true;
  scene.add(markings);
  // Threshold "piano keys" and touchdown-zone bars near the start.
  const bar = hazy(new THREE.MeshStandardMaterial({ color: "#f2f2f0", roughness: 0.7 }));
  const bars = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.55, 9.5).rotateX(-Math.PI / 2), bar, 32);
  const m4 = new THREE.Matrix4();
  let n = 0;
  for (let i = 0; i < 16; i++) {
    const x = -W / 2 + 1 + i * ((W - 2) / 15) + (i >= 8 ? 0.4 : -0.4);
    bars.setMatrixAt(n++, m4.makeTranslation(x, 0.035, Z0 + 8));
  }
  for (const z of [90, 180]) for (const x of [-4.4, -3.4, 3.4, 4.4]) bars.setMatrixAt(n++, m4.compose(new THREE.Vector3(x, 0.035, Z0 + z), new THREE.Quaternion(), new THREE.Vector3(1.2, 1, 0.75)));
  bars.count = n;
  bars.receiveShadow = true;
  scene.add(bars);

  // Edge lights (white) and taxiway lights (blue).
  const lamp = new THREE.SphereGeometry(0.09, 8, 6);
  const lights = (color: string, xs: number[], z0: number, step: number, count: number) => {
    const mesh = new THREE.InstancedMesh(lamp, new THREE.MeshBasicMaterial({ color }), xs.length * count);
    let k = 0;
    for (let i = 0; i < count; i++) for (const x of xs) mesh.setMatrixAt(k++, m4.makeTranslation(x, 0.12, z0 + i * step));
    scene.add(mesh);
  };
  lights("#fff6dd", [-W / 2 - 1.1, W / 2 + 1.1], Z0 + 2, 19, 50);
  lights("#3f7bff", [42.2, 49.8], Z0 + 4, 16, 58);

  return { sunDir: sky.sunDir, hazy, update: sky.update, dispose: sky.dispose };
}
