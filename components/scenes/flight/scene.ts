import * as THREE from "three";
import { loadAirliner } from "./airliner";
import { STANDS, buildAirport, parkAircraft } from "./airport";
import { createRenderer, disposeAll, heroPixelRatio, type SceneOptions } from "../util";
import { buildWorld } from "./world";

/*
 * Hero flight scene: the ASET A320 taking off from an airport under a real sky (world.ts, airport.ts).
 * Scroll progress (0 → 1) plays the take-off alone, filmed from a camera tracking alongside: the roll under
 * way, rotation, lift-off and the gear folding away; then the camera stops climbing and the plane pulls
 * away and up out of the frame. (The flight path below also models the climb and a right turn beyond
 * that, which the page no longer shows.)
 */

/** The part of the flight path the scroll plays up to p = 1 (the roll starts at 0.04, lift-off is at 0.5);
 * past that the plane keeps flying away, on along the same path, while the page covers the scene. */
const Q0 = 0.06;
const Q1 = 0.6;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const span = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export type FlightScene = Awaited<ReturnType<typeof createFlightScene>>;

export async function createFlightScene(canvas: HTMLCanvasElement, opts: SceneOptions) {
  const renderer = createRenderer(canvas);

  const scene = new THREE.Scene();
  const emblem = await new THREE.TextureLoader().loadAsync(opts.emblemUrl);
  emblem.colorSpace = THREE.SRGBColorSpace;
  emblem.anisotropy = renderer.capabilities.getMaxAnisotropy();
  // The hero plane, and a light cut of it (a tenth of the triangles) for the aircraft parked at the stands.
  const [world, airliner, parked] = await Promise.all([
    buildWorld(scene, renderer, opts),
    loadAirliner("/assets/3d/a320.glb", emblem),
    loadAirliner("/assets/3d/a320-lo.glb", emblem),
  ]);
  const { plane, setGear } = airliner;
  scene.add(plane);

  buildAirport(scene, world.hazy, emblem);
  // Four ASET aircraft parked at the stands, noses to the terminal (+X); instanced copies of the light plane.
  parkAircraft(
    scene,
    parked.plane,
    STANDS.map((z) => new THREE.Matrix4().compose(new THREE.Vector3(134, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)), new THREE.Vector3(1, 1, 1))),
  );

  // Sun from the panorama's own sun, casting soft shadows around the plane.
  const sun = new THREE.DirectionalLight("#fff2e0", 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.compact ? 1024 : 2048, opts.compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 120 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);

  // Near plane at 1 (nothing comes closer) keeps depth precise enough that decals never fight their surface.
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 4000);
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();

  // Flight path, integrated once: distance along the path, heading (yaw) and altitude for each progress p.
  const ROLL_END = 0.5;
  const along = (p: number) => 90 * span(p, 0.04, ROLL_END) ** 2 + 330 * span(p, 0.46, 1);
  const heading = (p: number) => THREE.MathUtils.degToRad(-80) * ease(span(p, 0.7, 1)); // right turn (towards −X)
  const altitude = (p: number) => 150 * span(p, 0.46, 1) ** 1.55;
  const N = 600;
  const path: THREE.Vector3[] = [new THREE.Vector3()];
  for (let i = 1; i <= N; i++) {
    const p0 = (i - 1) / N;
    const p1 = i / N;
    const d = along(p1) - along(p0);
    const h = heading((p0 + p1) / 2);
    const prev = path[i - 1];
    path.push(new THREE.Vector3(prev.x + Math.sin(h) * d, altitude(p1), prev.z + Math.cos(h) * d));
  }
  const at = (p: number, out: THREE.Vector3) => {
    const f = clamp01(p) * N;
    const i = Math.min(N - 1, Math.floor(f));
    return out.lerpVectors(path[i], path[i + 1], f - i);
  };

  /** Plane pose for a scroll progress p (origin on the main wheels). */
  const where = new THREE.Vector3();
  function pose(p: number) {
    at(p, where);
    const rotate = ease(span(p, 0.38, 0.5));
    const turn = Math.sin(Math.PI * span(p, 0.7, 1));
    return {
      x: where.x,
      y: where.y,
      z: where.z,
      heading: heading(p),
      pitch: THREE.MathUtils.degToRad(-10) * rotate * (1 - 0.3 * ease(span(p, 0.6, 0.72))) - THREE.MathUtils.degToRad(4) * turn,
      bank: THREE.MathUtils.degToRad(30) * turn,
      gear: ease(span(p, 0.53, 0.64)),
    };
  }

  let width = 1;
  let height = 1;
  let far = 1; // portrait screens pull the camera back so the whole plane fits
  function resize(w: number, h: number) {
    width = w;
    height = h;
    far = w / h < 1 ? 1.6 : 1;
    renderer.setPixelRatio(heroPixelRatio(opts.compact));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // The shot: camera position and look target for flight-path progress q.
  const lift = pose(0.5); // where the plane leaves the ground
  const shotA = (q: number, s: ReturnType<typeof pose>, pointer: { x: number; y: number }, pos: THREE.Vector3, look: THREE.Vector3) => {
    // Low front three-quarter view; during the roll it tracks alongside, rising with the plane at
    // lift-off like a camera ship. After lift-off the camera eases off: it climbs and follows more slowly,
    // so the plane pulls ahead and away.
    const track = ease(span(q, 0.06, 0.55));
    const after = q > 0.5 ? 1 : 0;
    const y = s.y * 0.85 * (1 - after) + (lift.y * 0.85 + (s.y - lift.y) * 0.3) * after;
    const z = 22 * far + (s.z - 16 * far) * track;
    const zAfter = 22 * far + (lift.z - 16 * far) * ease(span(0.5, 0.06, 0.55)) + (s.z - lift.z) * 0.45;
    pos.set((-24 + 5 * track) * far + pointer.x * 1.4, 2.2 + 0.6 * track + y + pointer.y * 0.6, after ? zAfter : z);
    look.set(s.x, s.y + 1.6, s.z + 1);
  };

  /** Render one frame for scroll progress p (0–1) and pointer offset (−1…1). */
  function render(p: number, pointer: { x: number; y: number }) {
    const q = Q0 + (Q1 - Q0) * p;
    const s = pose(q);
    plane.position.set(s.x, s.y, s.z);
    plane.rotation.set(s.pitch, s.heading, s.bank, "YXZ");
    setGear(s.gear);

    shotA(q, s, pointer, camPos, camLook);
    // Keep the plane off the hero copy while it is on screen (right of centre on wide screens, behind the
    // counselling form; low on narrow ones), then centre the frame for the take-off.
    const off = 1 - ease(span(p, 0.25, 0.6));
    camera.setViewOffset(width, height, (width > 900 ? -width * 0.25 : 0) * off, (width > 900 ? -height * 0.1 : -height * 0.28) * off, width, height);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    world.update(camera);
    sun.target.position.set(s.x, s.y, s.z);
    sun.position.copy(world.sunDir).multiplyScalar(60).add(sun.target.position);

    renderer.render(scene, camera);
  }

  function dispose() {
    world.dispose();
    disposeAll(scene, renderer);
  }

  // Warm up while loading: compile every shader, then draw tiny frames across the flight so all geometry
  // and textures are on the GPU before the first real frame.
  await renderer.compileAsync(scene, camera);
  resize(64, 40);
  for (const p of [0, 0.6, 0.9]) render(p, { x: 0, y: 0 });

  return { resize, render, dispose, overrun: true, size: () => [width, height] as const, debug: { scene, camera, plane, renderer } };
}
