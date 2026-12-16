import * as THREE from "three";
import { createSky } from "../sky";
import { canvasTexture, createRenderer, disposeAll, ease, heroPixelRatio, loadGLB, loadTexture, span, type HeroScene, type Pointer, type SceneOptions } from "../util";
import { buildTruck } from "./truck";
import { DOOR, LANE_X, QUAY, ROAD_Z, TURN, WAREHOUSE, buildPortWorld } from "./world";

/*
 * Logistics hero scene, "Port to doorstep": a container ship at the quay, the crane lifting the ASET-red
 * container off its deck and setting it on a waiting truck, which drives along the quay, turns inland and
 * disappears into the ASET warehouse. Scroll progress p (0 → 1):
 *   0.00–0.46  the lift: hoist, trolley landward along the boom, lower onto the truck (wide shot);
 *   0.46–0.76  the truck pulls away along the quay, the camera tracking alongside;
 *   0.74–1.00  round the corner and into the warehouse, seen from behind.
 * Models (port.glb, slimmed and compressed): container ship by RM02, ship-to-shore crane by JakeBradley,
 * MAN TGX tractor by DevPoly3D, shipping container by Sebastian.Hamish.W, warehouse by Nicholas01, forklift
 * by louir-muir (all CC BY 4.0, credited in the footer).
 */

const SHIP_X = -9; // ship centreline (its side lies against the fenders)
const SHIP_Y = -6; // keel depth: about 6 m draft
const CRANE = { x: 2, z: -1.3 }; // puts the legs on the rails at x 2.5 / 24.5, centred on z = 0
const BOOM_Y = QUAY + 23.2; // underside of the boom, where the trolley runs
const LIFT = { x: SHIP_X, y0: 9.6, top: 16.5 }; // container bottom: hanging over the deck → top of the lift

export async function createPortScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<HeroScene> {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const repeat = (t: THREE.Texture) => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), t);
  const [sky, gltf, emblem, concrete, asphalt, asphaltNor] = await Promise.all([
    createSky(scene, renderer, {
      sky: "/assets/3d/port-sky.webp",
      skyCompact: "/assets/3d/port-sky-m.webp",
      env: "/assets/3d/port-sky-env.hdr",
      yaw: -1.45,
      compact: opts.compact,
      envIntensity: 0.9,
    }),
    loadGLB(opts.compact ? "/assets/3d/port-m.glb" : "/assets/3d/port.glb"),
    loadTexture(opts.emblemUrl, renderer),
    loadTexture("/assets/3d/concrete-diff.webp", renderer),
    loadTexture("/assets/3d/asphalt-diff.webp", renderer).then(repeat),
    loadTexture("/assets/3d/asphalt-nor.webp", renderer, false).then(repeat),
  ]);
  const world = buildPortWorld(scene, sky, { concrete, asphalt, asphaltNor, emblem }, { compact: opts.compact, anisotropy: aniso });

  const model = gltf.scene;
  const part = (name: string) => model.getObjectByName(name)!;
  // Distance haze on every model material, so far ships, cranes and stacks melt into the sky.
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (mat.isMeshStandardMaterial && !mat.userData.hazy) {
      sky.hazy(mat, 300, 2400);
      mat.userData.hazy = true;
    }
  });
  const place = (o: THREE.Object3D, x: number, y: number, z: number, rotY = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = rotY;
    scene.add(o);
    return o;
  };

  // Ships: ours at berth 1 under the working crane, a sister ship at berth 2 further along the quay.
  const ship = part("ship");
  place(ship.clone(), SHIP_X, SHIP_Y, 215, -Math.PI / 2).name = "ship-2";
  place(ship, SHIP_X, SHIP_Y, 0, -Math.PI / 2);
  // Cranes: the working one, plus three standing idle along the quay.
  const crane = part("crane");
  // Steel painted ASET red (the source is a flat orange).
  const craneRed = sky.hazy(new THREE.MeshStandardMaterial({ color: "#b5161c", roughness: 0.5, metalness: 0.35 }), 300, 2400);
  crane.traverse((o) => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).material = craneRed));
  for (const z of [46, 190, 240]) place(crane.clone(), CRANE.x, QUAY, CRANE.z + z);
  place(crane, CRANE.x, QUAY, CRANE.z);
  // Sheds inland and a forklift waiting at the warehouse.
  const shed = part("shed");
  place(shed.clone(), 205, QUAY, -45);
  place(shed, 205, QUAY, 45);
  place(part("forklift"), WAREHOUSE.x - 6, QUAY, DOOR.z + 11, Math.PI * 0.85);

  // Crane rig (built here): trolley under the boom with the driver's cab, ropes, headblock and spreader.
  const rigMat = new THREE.MeshStandardMaterial({ color: "#5a6068", roughness: 0.5, metalness: 0.5 });
  const spreaderMat = new THREE.MeshStandardMaterial({ color: "#e8b21a", roughness: 0.5, metalness: 0.3 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#1d2733", roughness: 0.1, metalness: 0.6 });
  const trolley = new THREE.Group();
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(6, 1.6, 7), rigMat);
  tBody.position.y = -0.8;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.6), new THREE.MeshStandardMaterial({ color: "#f2f2f0", roughness: 0.4 }));
  cab.position.set(2.6, -2.8, -4.6);
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.3, 2.62), glassMat);
  cabGlass.position.set(2.6, -2.9, -4.6);
  trolley.add(tBody, cab, cabGlass);
  scene.add(trolley);
  const hook = new THREE.Group(); // headblock + spreader; origin at the spreader's underside
  const headblock = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 3.6), rigMat);
  headblock.position.y = 1.35;
  const spreader = new THREE.Group();
  const beam = (w: number, h: number, l: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), spreaderMat);
    m.position.set(x, 0.35, z);
    spreader.add(m);
  };
  beam(0.5, 0.6, 6.06, 0, 0); // spine
  beam(2.44, 0.5, 0.4, 0, 2.83); // end beams
  beam(2.44, 0.5, 0.4, 0, -2.83);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const twist = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), rigMat);
    twist.position.set(x * 1.07, 0.1, z * 2.88);
    spreader.add(twist);
  }
  hook.add(headblock, spreader);
  hook.traverse((o) => ((o as THREE.Mesh).isMesh && ((o.castShadow = true), (o.receiveShadow = true))));
  scene.add(hook);
  const ropeGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 6).translate(0, -0.5, 0); // hangs down from y = 0
  const ropeMat = new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.6, metalness: 0.5 });
  const ropes = [-1, 1].flatMap((x) => [-1, 1].map((z) => {
    const r = new THREE.Mesh(ropeGeo, ropeMat);
    r.userData.off = new THREE.Vector3(x * 0.8, 0, z * 1.5);
    scene.add(r);
    return r;
  }));

  // The truck and its cargo.
  const t = buildTruck({ tractor: part("tractor"), container: part("container") }, emblem);
  scene.add(t.truck);
  scene.add(t.cargo);
  t.truck.traverse((o) => ((o as THREE.Mesh).isMesh && ((o.castShadow = true), (o.receiveShadow = true))));
  t.cargo.traverse((o) => ((o as THREE.Mesh).isMesh && ((o.castShadow = true), (o.receiveShadow = true))));

  // Container yard: stacks in muted shipping-line colours, in blocks along the quay and either side of the
  // inland road (fewer on phones). Each yard container is a plain box (12 triangles) with corrugated
  // paint and relief drawn on canvases; one instanced mesh per block, so blocks off screen are skipped.
  const ribsCanvas = (normal: boolean) =>
    canvasTexture(256, 128, (g) => {
      if (normal) {
        // Normal map of vertical corrugations: x component swings with the rib profile.
        for (let x = 0; x < 256; x++) {
          const nx = Math.sin((x / 256) * Math.PI * 2 * 18) * 0.55;
          g.fillStyle = `rgb(${Math.round((nx * 0.5 + 0.5) * 255)}, 128, ${Math.round(Math.sqrt(1 - nx * nx) * 127 + 128)})`;
          g.fillRect(x, 0, 1, 128);
        }
      } else {
        g.fillStyle = "#c9c9c4";
        g.fillRect(0, 0, 256, 128);
        for (let x = 0; x < 256; x++) {
          const k = Math.sin((x / 256) * Math.PI * 2 * 18);
          g.fillStyle = k > 0 ? `rgba(255,255,255,${0.12 * k})` : `rgba(0,0,0,${-0.16 * k})`;
          g.fillRect(x, 0, 1, 128);
        }
        g.fillStyle = "rgba(0,0,0,0.25)";
        g.fillRect(0, 0, 256, 6);
        g.fillRect(0, 122, 256, 6);
        g.fillRect(0, 0, 5, 128);
        g.fillRect(251, 0, 5, 128);
        g.fillStyle = "rgba(60,40,20,0.10)";
        for (let i = 0; i < 40; i++) g.fillRect((i * 97) % 256, 100 + ((i * 37) % 20), 6, 18);
      }
    }, !normal);
  const boxGeo = new THREE.BoxGeometry(6.06, 2.59, 2.44).translate(0, 1.295, 0);
  const boxMat = sky.hazy(new THREE.MeshStandardMaterial({ map: ribsCanvas(false), normalMap: ribsCanvas(true), roughness: 0.6, metalness: 0.3 }), 300, 2400);
  const palette = ["#2f5d8a", "#3f7a4f", "#c9692c", "#8a8f96", "#e5e5e0", "#7a2a2a", "#2a6b6e", "#c9a227", "#24477a", "#e5e5e0"].map((c) => new THREE.Color(c));
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // [x, z, rows, bays, along]: rows of containers lying along z (quayside) or along x (beside the inland road).
  const blocks: [number, number, number, number, boolean][] = opts.compact
    ? [[34, -70, 4, 7, true], [34, 40, 4, 6, true], [70, 70, 5, 8, true], [70, 150, 7, 3, false], [120, 188, 7, 3, false]]
    : [[34, -110, 5, 9, true], [34, 30, 5, 8, true], [70, -60, 6, 10, true], [70, 70, 6, 9, true], [110, 40, 6, 10, true],
       [60, 148, 9, 3, false], [130, 148, 9, 3, false], [60, 186, 9, 4, false], [140, 186, 10, 4, false]];
  const turned = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const straight = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  for (const [x0, z0, rows, bays, along] of blocks) {
    const slots: THREE.Matrix4[] = [];
    for (let r = 0; r < rows; r++)
      for (let b = 0; b < bays; b++) {
        const tiers = 1 + Math.floor(rnd() * 3.4);
        const at = along ? [x0 + r * 2.9, z0 + b * 6.6] : [x0 + r * 6.6, z0 + b * 2.9];
        for (let k = 0; k < tiers; k++) slots.push(new THREE.Matrix4().compose(new THREE.Vector3(at[0], QUAY + k * 2.6, at[1]), along ? turned : straight, one));
      }
    const stack = new THREE.InstancedMesh(boxGeo, boxMat, slots.length);
    slots.forEach((m, i) => {
      stack.setMatrixAt(i, m);
      stack.setColorAt(i, palette[Math.floor(rnd() * palette.length)]);
    });
    stack.castShadow = true;
    stack.receiveShadow = true;
    stack.computeBoundingSphere();
    stack.computeBoundingBox();
    scene.add(stack);
  }

  // Sun: from the panorama's own sun, casting soft shadows around the action.
  const sun = new THREE.DirectionalLight("#fff1dc", 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.compact ? 1024 : 2048, opts.compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 220 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 6000);

  // ---------- Truck route ----------
  // Arc length s along: the lane (+z) from the crane, a quarter turn to +x, then straight to the door. The
  // truck starts where its container seat lies right under the spreader (z = 0).
  const Z0 = -(t.trailer.position.z + t.cargoSeat.z);
  const L1 = TURN.z - Z0;
  const L2 = (Math.PI / 2) * TURN.r;
  const L3 = WAREHOUSE.x - (LANE_X + TURN.r) + 12;
  const ROUTE = L1 + L2 + L3;
  const routeAt = (s: number, out: THREE.Vector3) => {
    if (s <= L1) return { p: out.set(LANE_X, QUAY, Z0 + s), h: 0 };
    if (s <= L1 + L2) {
      const a = (s - L1) / TURN.r; // 0 → π/2
      return { p: out.set(LANE_X + TURN.r - Math.cos(a) * TURN.r, QUAY, TURN.z + Math.sin(a) * TURN.r), h: a };
    }
    return { p: out.set(LANE_X + TURN.r + (s - L1 - L2), QUAY, ROAD_Z), h: Math.PI / 2 };
  };
  // Distance travelled for progress p: a gentle start, then a steady run to the door (reached at p ≈ 0.97).
  const travel = (p: number) => {
    const u = span(p, 0.47, 0.97);
    const f = u < 0.15 ? (u * u) / 0.3 : 0.075 + (u - 0.15) * (0.925 / 0.85);
    return ROUTE * f;
  };

  // ---------- The lift ----------
  const trolleyX = (p: number) => THREE.MathUtils.lerp(LIFT.x, LANE_X, ease(span(p, 0.13, 0.32)));
  /** Height of the container's bottom (or the empty spreader's underside after release). */
  const hookY = (p: number) => {
    const seat = QUAY + 1.35;
    if (p < 0.3) return THREE.MathUtils.lerp(LIFT.y0, LIFT.top, ease(span(p, 0, 0.14)));
    if (p < 0.46) return THREE.MathUtils.lerp(LIFT.top, seat, ease(span(p, 0.3, 0.44)));
    return THREE.MathUtils.lerp(seat + 2.59, LIFT.top + 2, ease(span(p, 0.47, 0.6))); // released, rising
  };

  const truckPos = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const kp = new THREE.Vector3();
  function poseTruck(s: number) {
    const a = routeAt(s, truckPos);
    t.truck.position.copy(a.p);
    t.truck.rotation.y = a.h;
    t.roll(s);
    // Trailer: its axles follow the route a trailer-length behind the kingpin; it points at the kingpin.
    t.truck.updateMatrixWorld(true);
    kp.set(0, 0, t.kingpin).applyMatrix4(t.truck.matrixWorld);
    const back = routeAt(s + t.kingpin - t.trailerAxles, tmp).p;
    const heading = Math.atan2(kp.x - back.x, kp.z - back.z);
    t.trailer.rotation.y = heading - a.h;
    return a.h;
  }

  let width = 1;
  let height = 1;
  let portrait = 1;
  function resize(w: number, h: number) {
    width = w;
    height = h;
    portrait = w / h < 1 ? 1.5 : 1;
    renderer.setPixelRatio(heroPixelRatio(opts.compact));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const posA = new THREE.Vector3();
  const lookA = new THREE.Vector3();
  const posB = new THREE.Vector3();
  const lookB = new THREE.Vector3();
  const cargoPos = new THREE.Vector3();
  const fwd = new THREE.Vector3();

  // Shots (camera position + look target for p).
  const shotA = (p: number, pointer: Pointer, pos: THREE.Vector3, look: THREE.Vector3) => {
    // Wide, looking along the quay: the crane in profile with its boom over the ship and the container
    // rising off the deck. As the container comes down onto the truck the camera descends behind the truck,
    // framed by the crane's legs.
    const k = ease(span(p, 0.14, 0.46));
    pos.set(THREE.MathUtils.lerp(24, 20, k) + pointer.x * 2, THREE.MathUtils.lerp(12, 9, k) + pointer.y, THREE.MathUtils.lerp(-78, -40, k) * portrait);
    look.set(THREE.MathUtils.lerp(-8, LANE_X, k), THREE.MathUtils.lerp(11, 4.5, k), THREE.MathUtils.lerp(2, 2, k));
  };
  /** Camera around the truck: azimuth from its nose (0 = ahead, π = behind, + = its left), distance, height. */
  const orbit = (az: number, dist: number, up: number, h: number, pointer: Pointer, pos: THREE.Vector3, look: THREE.Vector3, ahead: number) => {
    const a = h + az;
    pos.copy(truckPos).add(tmp.set(Math.sin(a) * dist + pointer.x, up + pointer.y * 0.6, Math.cos(a) * dist));
    fwd.set(Math.sin(h), 0, Math.cos(h));
    look.copy(truckPos).addScaledVector(fwd, ahead).setY(QUAY + 2.4);
  };
  const shotTruck = (p: number, h: number, pointer: Pointer, pos: THREE.Vector3, look: THREE.Vector3) => {
    // Front three-quarter on the truck's left (the sea and cranes behind it), swinging round its left side to
    // follow from behind as it turns inland and drives into the warehouse.
    const k = ease(span(p, 0.66, 0.84));
    const az = THREE.MathUtils.lerp(0.45, Math.PI, k);
    const dist = THREE.MathUtils.lerp(17, THREE.MathUtils.lerp(16, 12, ease(span(p, 0.86, 1))), k) * portrait;
    orbit(az, dist, THREE.MathUtils.lerp(3.6, 5.6, k), h, pointer, pos, look, THREE.MathUtils.lerp(-2.5, 7, ease(span(p, 0.8, 0.95))));
  };

  function render(p: number, pointer: Pointer) {
    // Lift.
    const tx = trolleyX(p);
    const hy = hookY(p);
    const carried = p < 0.46;
    trolley.position.set(tx, BOOM_Y, 0);
    hook.position.set(tx, carried ? hy + 2.59 : hy, 0);
    for (const r of ropes) {
      const off = r.userData.off as THREE.Vector3;
      r.position.set(tx + off.x, BOOM_Y - 1.6, off.z);
      r.scale.y = Math.max(0.1, BOOM_Y - 1.6 - (hook.position.y + 1.85));
    }
    // Truck.
    const s = travel(p);
    const h = poseTruck(s);
    if (carried) {
      t.cargo.position.set(tx, hy, 0);
      t.cargo.rotation.set(0, 0, 0);
    } else {
      t.trailer.updateMatrixWorld(true);
      cargoPos.copy(t.cargoSeat).applyMatrix4(t.trailer.matrixWorld);
      t.cargo.position.copy(cargoPos);
      t.cargo.rotation.y = h + t.trailer.rotation.y;
    }
    world.update(p * 22);

    // Camera: the wide lift shot, blending into the shots around the truck from p 0.4.
    if (p < 0.4) shotA(p, pointer, camPos, camLook);
    else if (p < 0.54) {
      shotA(p, pointer, posA, lookA);
      shotTruck(p, h, pointer, posB, lookB);
      const k = ease(span(p, 0.4, 0.54));
      camPos.lerpVectors(posA, posB, k);
      camLook.lerpVectors(lookA, lookB, k);
    } else shotTruck(p, h, pointer, camPos, camLook);
    // Keep the action off the hero copy while it is on screen (right of centre on wide screens, low on
    // narrow ones), then centre the frame.
    const off = 1 - ease(span(p, 0.3, 0.5));
    camera.setViewOffset(width, height, (width > 900 ? -width * 0.22 : 0) * off, (width > 900 ? -height * 0.06 : -height * 0.26) * off, width, height);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    sky.update(camera);
    const focus = p < 0.46 ? tmp.set(tx, QUAY + 6, 0) : tmp.copy(truckPos);
    sun.target.position.copy(focus);
    sun.position.copy(sky.sunDir).multiplyScalar(120).add(focus);
    renderer.render(scene, camera);
  }

  // Warm up while loading: compile every shader (in parallel where the browser allows), then draw tiny
  // frames across the journey so all geometry and textures are on the GPU before the first real frame.
  await renderer.compileAsync(scene, camera);
  resize(64, 40);
  for (const p of [0, 0.6, 0.9]) render(p, { x: 0, y: 0 });

  return {
    resize,
    render,
    debug: { scene, camera, renderer },
    dispose() {
      sky.dispose();
      disposeAll(scene, renderer);
    },
  };
}
