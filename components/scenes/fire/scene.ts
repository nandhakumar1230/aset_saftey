import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { createSky } from "../sky";
import { canvasTexture, createRenderer, disposeAll, ease, heroPixelRatio, loadGLB, loadTexture, slabTexture, span, type HeroScene, type Pointer, type SceneOptions } from "../util";
import { aimJet, flames, jet, smoke, spray, type Fx } from "./fx";

/*
 * Fire & Safety hero scene, "Under control": an industrial plant at dusk. A fire starts among the drums and
 * pallets under the loading canopy, the sprinklers burst and spray, an ASET fire engine arrives and puts it
 * out with its monitor, the smoke turns to steam and the safety signs light up. Scroll progress p (0 → 1):
 *   0.00–0.30  the plant at dusk; the fire takes hold (wide);
 *   0.30–0.46  the sprinkler heads burst over the fire (close, under the canopy);
 *   0.42–0.80  the engine arrives and its monitor puts the fire out (low, from the road);
 *   0.78–1.00  steam clears and the exit and assembly signs light up (pulling back).
 * Models (fire.glb, slimmed and compressed): fire truck by OzerGokmen, old industrial building by gazdahrco,
 * storage tanks by duanesmind, sprinkler by tasha.kosaykina, exit sign by roy.3dartist (CC BY 4.0, credited
 * in the footer). Metres, y up; the building's front faces −z, the road runs along x at ROAD_Z.
 */

const RED = "#c8161d";
const ROAD_Z = -18;
const FIRE = new THREE.Vector3(9.5, 0, -3.4);
const CANOPY = { x0: 3, x1: 15, z0: 0.3, z1: -6.6, y: 5.2 };
const HEADS = [4.8, 7.6, 10.4, 13.2].map((x) => new THREE.Vector3(x, CANOPY.y - 0.62, -3.2));
const ENGINE_STOP = FIRE.x - 0.6;

export async function createFireScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<HeroScene> {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const repeat = (t: THREE.Texture) => ((t.wrapS = t.wrapT = THREE.RepeatWrapping), t);
  const [sky, gltf, emblem, concrete, asphalt, asphaltNor] = await Promise.all([
    createSky(scene, renderer, {
      sky: "/assets/3d/fire-sky.webp",
      skyCompact: "/assets/3d/fire-sky-m.webp",
      env: "/assets/3d/fire-sky-env.hdr",
      yaw: 0.36,
      compact: opts.compact,
      envIntensity: 0.55,
    }),
    loadGLB(opts.compact ? "/assets/3d/fire-m.glb" : "/assets/3d/fire.glb"),
    loadTexture(opts.emblemUrl, renderer),
    loadTexture("/assets/3d/concrete-diff.webp", renderer),
    loadTexture("/assets/3d/asphalt-diff.webp", renderer).then(repeat),
    loadTexture("/assets/3d/asphalt-nor.webp", renderer, false).then(repeat),
  ]);
  const { hazy } = sky;
  const shadowed = <T extends THREE.Object3D>(o: T) => {
    o.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.castShadow = c.receiveShadow = true;
    });
    return o;
  };
  const model = gltf.scene;
  const part = (name: string) => model.getObjectByName(name)!;
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (m.isMesh && mat.isMeshStandardMaterial && !mat.userData.hazy) {
      hazy(mat, 220, 1800);
      mat.userData.hazy = true;
    }
  });

  // ---------- Ground ----------
  const slab = slabTexture(concrete, aniso, "rgba(150, 148, 144, 0.5)");
  slab.repeat.set(3000 / 6, 3000 / 6);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ map: slab, color: "#c9c6c0", roughness: 0.95 }), 220, 1800));
  ground.receiveShadow = true;
  scene.add(ground);
  const a = asphalt.clone();
  const an = asphaltNor.clone();
  a.repeat.set(400 / 4, 9 / 4);
  an.repeat.copy(a.repeat);
  a.needsUpdate = an.needsUpdate = true;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 9).rotateX(-Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ map: a, normalMap: an, normalScale: new THREE.Vector2(0.25, 0.25), color: "#9d9c99", roughness: 1 }), 220, 1800));
  road.position.set(0, 0.012, ROAD_Z);
  road.receiveShadow = true;
  scene.add(road);
  const lineMat = hazy(new THREE.MeshStandardMaterial({ color: "#e9c22c", roughness: 0.6 }));
  for (const dz of [-4, 4]) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(400, 0.16).rotateX(-Math.PI / 2), lineMat);
    l.position.set(0, 0.02, ROAD_Z + dz);
    scene.add(l);
  }

  // ---------- Plant ----------
  // The brick works building, long side to the road, its windows lit from inside at dusk.
  const building = part("building");
  building.rotation.y = Math.PI / 2;
  building.position.set(0, 0, 6);
  scene.add(shadowed(building));
  building.traverse((o) => {
    const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
    if (mat?.name === "building:building_windows") Object.assign(mat, { emissive: new THREE.Color("#ffb36b"), emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.3 });
  });
  const tanks = part("tanks");
  tanks.position.set(-34, 0, 22);
  tanks.rotation.y = 0.4;
  scene.add(shadowed(tanks));
  scene.add(shadowed(tanks.clone().translateX(-40).translateZ(10)));

  // Background works: a banded chimney stack with its warning light, a pipe rack and a clad shed.
  const bands = canvasTexture(64, 512, (g) => {
    g.fillStyle = "#b9b4ab";
    g.fillRect(0, 0, 64, 512);
    for (let y = 0; y < 150; y += 50) {
      g.fillStyle = y % 100 === 0 ? RED : "#eeeeea";
      g.fillRect(0, y, 64, 50);
    }
  });
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.3, 56, 24, 1, true), hazy(new THREE.MeshStandardMaterial({ map: bands, roughness: 0.8 }), 220, 1800));
  chimney.position.set(-6, 28, 46);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), new THREE.MeshBasicMaterial({ color: "#ff3020" }));
  beacon.position.set(-6, 56.4, 46);
  scene.add(shadowed(chimney), beacon);
  const pipeMat = hazy(new THREE.MeshStandardMaterial({ color: "#a9adb2", roughness: 0.4, metalness: 0.7 }));
  const yellowPipe = hazy(new THREE.MeshStandardMaterial({ color: "#d8a51e", roughness: 0.5, metalness: 0.4 }));
  const rack = new THREE.Group();
  for (let x = -70; x <= -22; x += 6) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6, 0.25), pipeMat);
    leg.position.set(x, 3, 12);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 3), pipeMat);
    bar.position.set(x, 6, 12);
    rack.add(leg, bar);
  }
  [[-0.9, pipeMat, 0.32], [0, yellowPipe, 0.22], [0.9, pipeMat, 0.4]].forEach(([dz, mat, r]) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(r as number, r as number, 50, 12).rotateZ(Math.PI / 2), mat as THREE.Material);
    pipe.position.set(-46, 6.1 + (r as number), 12 + (dz as number));
    rack.add(pipe);
  });
  scene.add(shadowed(rack));
  const cladding = canvasTexture(256, 64, (g) => {
    g.fillStyle = "#c4c7c9";
    g.fillRect(0, 0, 256, 64);
    for (let x = 0; x < 256; x += 16) {
      g.fillStyle = "rgba(0,0,0,0.14)";
      g.fillRect(x, 0, 3, 64);
    }
  });
  cladding.wrapS = THREE.RepeatWrapping;
  cladding.repeat.set(10, 1);
  const shed = new THREE.Mesh(new THREE.BoxGeometry(42, 11, 22), hazy(new THREE.MeshStandardMaterial({ map: cladding, roughness: 0.6, metalness: 0.3 }), 220, 1800));
  shed.position.set(44, 5.5, 26);
  scene.add(shadowed(shed));

  // Loading canopy: steel posts and roof over the yard, a red sprinkler main underneath with four heads.
  const steel = hazy(new THREE.MeshStandardMaterial({ color: "#5b6168", roughness: 0.5, metalness: 0.55 }));
  const canopy = new THREE.Group();
  for (const x of [CANOPY.x0, (CANOPY.x0 + CANOPY.x1) / 2, CANOPY.x1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, CANOPY.y, 0.3), steel);
    post.position.set(x, CANOPY.y / 2, CANOPY.z1 + 0.2);
    canopy.add(post);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(CANOPY.x1 - CANOPY.x0 + 1, 0.25, CANOPY.z0 - CANOPY.z1 + 0.6), steel);
  roof.position.set((CANOPY.x0 + CANOPY.x1) / 2, CANOPY.y + 0.12, (CANOPY.z0 + CANOPY.z1) / 2);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(CANOPY.x1 - CANOPY.x0 + 1, 0.5, 0.3), steel);
  beam.position.set((CANOPY.x0 + CANOPY.x1) / 2, CANOPY.y - 0.25, CANOPY.z1 + 0.2);
  const main = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, CANOPY.x1 - CANOPY.x0 - 1, 10).rotateZ(Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ color: RED, roughness: 0.45, metalness: 0.3 })));
  main.position.set((CANOPY.x0 + CANOPY.x1) / 2, CANOPY.y - 0.42, HEADS[0].z);
  canopy.add(roof, beam, main);
  scene.add(shadowed(canopy));
  // Pendent sprinkler heads (deflector down), each with its glass bulb, which bursts when the fire is hot.
  const head = part("sprinkler");
  const bulbs: THREE.Object3D[] = [];
  for (const h of HEADS) {
    const s = head.clone();
    s.scale.setScalar(2.2); // a little larger than life so they read from the canopy shot
    s.rotation.x = Math.PI;
    s.position.set(h.x, CANOPY.y - 0.36, h.z - 0.18);
    scene.add(s);
    s.traverse((o) => o.name === "bulb" && bulbs.push(o));
  }

  // The fire's fuel: drums and pallets of crates under the canopy.
  const props = new THREE.Group();
  const drumMats = ["#1f4f8a", "#1f4f8a", "#b7262b", "#2b6d3a"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.4 }));
  const drumGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.88, 18);
  [[-1.4, -0.6], [-0.8, -0.9], [-1.6, 0.1], [1.2, 0.6], [1.6, -0.2], [-0.9, 1.1]].forEach(([x, z], i) => {
    const d = new THREE.Mesh(drumGeo, drumMats[i % drumMats.length]);
    d.position.set(FIRE.x + x, 0.44, FIRE.z + z);
    props.add(d);
  });
  const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2c", roughness: 0.9 });
  const charred = new THREE.MeshStandardMaterial({ color: "#2b211b", roughness: 1 });
  for (const [x, z, n] of [[0, 0, 3], [0.2, 1.3, 2], [-0.3, -1.4, 1]]) {
    for (let k = 0; k < n; k++) {
      const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.15, 1.0), wood);
      pallet.position.set(FIRE.x + x, 0.08 + k * 0.6, FIRE.z + z);
      const crate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.42, 0.85), k === 0 && x === 0 ? charred : wood);
      crate.position.set(FIRE.x + x, 0.36 + k * 0.6, FIRE.z + z);
      props.add(pallet, crate);
    }
  }
  scene.add(shadowed(props));

  // Doors, exit signs above them and floodlight poles along the front.
  const exit = part("exitsign");
  const signMats: THREE.MeshStandardMaterial[] = [];
  const doorMat = hazy(new THREE.MeshStandardMaterial({ color: "#3b4148", roughness: 0.5, metalness: 0.5 }));
  for (const x of [-11, -3]) {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.3), doorMat);
    door.rotation.y = Math.PI; // facing the road (−z)
    door.position.set(x, 1.15, 0.24);
    scene.add(door);
    const s = exit.clone();
    s.position.set(x - 0.5, 2.7, 0.22);
    s.rotation.y = Math.PI;
    scene.add(s);
    s.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = (m.material as THREE.MeshStandardMaterial).clone();
      mat.emissive = new THREE.Color("#ffffff");
      mat.emissiveMap = mat.map;
      mat.emissiveIntensity = 0;
      m.material = mat;
      signMats.push(mat);
    });
  }
  const lampMat = new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: "#ffd9a0", emissiveIntensity: 2.2 });
  for (const [x, z] of [[-16, -9], [22, -9], [-48, -9]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 9, 8), steel);
    pole.position.set(x, 4.5, z);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.5), lampMat);
    lamp.position.set(x, 9, z + 0.3);
    scene.add(shadowed(pole), lamp);
  }
  // Assembly point sign by the road (lights up with the exit signs at the end).
  const assemblyTex = canvasTexture(512, 512, (g) => {
    g.fillStyle = "#13853f";
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#ffffff";
    g.font = "700 64px Arial, sans-serif";
    g.textAlign = "center";
    g.fillText("ASSEMBLY", 256, 380);
    g.fillText("POINT", 256, 450);
    // Four arrows pointing in to a group of people.
    g.lineWidth = 16;
    g.strokeStyle = "#ffffff";
    for (const [x, y, dx, dy] of [[96, 70, 1, 1], [416, 70, -1, 1], [96, 300, 1, -1], [416, 300, -1, -1]]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + dx * 60, y + dy * 60);
      g.stroke();
    }
    for (const x of [206, 256, 306]) {
      g.beginPath();
      g.arc(x, 150, 18, 0, Math.PI * 2);
      g.fill();
      g.fillRect(x - 16, 175, 32, 70);
    }
  });
  const assemblyMat = new THREE.MeshStandardMaterial({ map: assemblyTex, emissive: "#ffffff", emissiveMap: assemblyTex, emissiveIntensity: 0, roughness: 0.4 });
  signMats.push(assemblyMat);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), assemblyMat);
  board.position.set(-20, 2.4, ROAD_Z + 6.5);
  board.rotation.y = Math.PI * 1.08;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), steel);
  post.position.set(-20, 1.2, ROAD_Z + 6.52);
  scene.add(board, shadowed(post));

  // ---------- The ASET fire engine ----------
  const engine = part("engine");
  scene.add(shadowed(engine));
  engine.updateMatrixWorld(true);
  const pivots = ["wheels-front", "wheels-rear"].map((n) => {
    const parts: THREE.Object3D[] = [];
    engine.traverse((o) => new RegExp(`^${n}(_\\d+)?$`).test(o.name) && (o as THREE.Mesh).isMesh && parts.push(o));
    const box = new THREE.Box3();
    parts.forEach((m) => box.expandByObject(m));
    const pivot = new THREE.Group();
    pivot.position.copy(box.getCenter(new THREE.Vector3()));
    engine.add(pivot);
    pivot.updateMatrixWorld(true);
    parts.forEach((m) => pivot.attach(m));
    return { pivot, r: (box.max.y - box.min.y) / 2 };
  });
  // Roof beacons: their own material, flashed red and blue; a light that flashes with them.
  const beaconMats: THREE.MeshStandardMaterial[] = [];
  engine.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && /^beacons(_\d+)?$/.test(m.name)) {
      const mat = (m.material as THREE.MeshStandardMaterial).clone();
      mat.emissive = new THREE.Color("#ff2020");
      m.material = mat;
      beaconMats.push(mat);
    }
  });
  const beaconLight = new THREE.PointLight("#ff2a2a", 0, 26, 2);
  beaconLight.position.set(0, 3.4, 3.3);
  engine.add(beaconLight);
  // "ASET FIRE & SAFETY" on both sides of the body.
  const livery = canvasTexture(1024, 256, (g) => {
    g.drawImage(emblem.image as HTMLImageElement, 16, 28, 200, 200);
    g.fillStyle = "#ffffff";
    g.font = "700 150px Antonio, 'Arial Narrow', sans-serif";
    g.textBaseline = "middle";
    g.fillText("ASET", 250, 92, 360);
    g.font = "600 74px Antonio, 'Arial Narrow', sans-serif";
    g.fillText("FIRE & SAFETY", 252, 196, 740);
  });
  const liveryMat = new THREE.MeshStandardMaterial({ map: livery, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, roughness: 0.4 });
  let bodyMesh: THREE.Mesh | undefined;
  engine.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && (m.material as THREE.Material).name === "engine:kasa_2") bodyMesh = m;
  });
  if (bodyMesh) {
    for (const sx of [1, -1]) {
      const geo = new DecalGeometry(bodyMesh, new THREE.Vector3(sx * 1.55, 1.95, -2.5), new THREE.Euler(0, (sx * Math.PI) / 2, 0), new THREE.Vector3(2.7, 0.68, 0.6));
      const d = new THREE.Mesh(geo, liveryMat);
      d.renderOrder = 1;
      engine.attach(d);
    }
  }
  // Where the monitor's nozzle ends (the barrel points out of the engine's left side, −x).
  const nozzleLocal = (() => {
    const box = new THREE.Box3();
    engine.traverse((o) => /^monitor(_\d+)?$/.test(o.name) && (o as THREE.Mesh).isMesh && box.expandByObject(o));
    return new THREE.Vector3(box.min.x + 0.1, box.max.y - 0.25, (box.min.z + box.max.z) / 2);
  })();

  // ---------- Effects ----------
  const fire = flames(opts.compact ? 260 : 420, FIRE.clone().setY(0.5), 1.25, 3.6);
  // Smoke rolls out from under the canopy's front edge, then rises and drifts.
  const fumes = smoke(opts.compact ? 80 : 120, new THREE.Vector3(FIRE.x, CANOPY.y - 0.4, CANOPY.z1 - 0.9), new THREE.Vector3(0.45, 0, -0.12));
  const rain = spray(HEADS, opts.compact ? 110 : 170);
  const hose = jet(opts.compact ? 160 : 240);
  const effects: Fx[] = [fumes, fire, rain, hose];
  for (const e of effects) scene.add(e.points);
  const fireLight = new THREE.PointLight("#ff7a2a", 0, 34, 1.6);
  fireLight.position.copy(FIRE).setY(1.6);
  scene.add(fireLight);

  // Dusk sun, low and warm.
  const sun = new THREE.DirectionalLight("#ffc79a", 1.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.compact ? 1024 : 2048, opts.compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 200 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.3, 5000);

  // ---------- Timeline ----------
  const fireAmount = (p: number) => (0.14 + 0.86 * ease(span(p, 0.02, 0.2))) * (1 - 0.3 * ease(span(p, 0.33, 0.46))) * (1 - ease(span(p, 0.62, 0.84)));
  const sprinkling = (p: number) => span(p, 0.3, 0.33) * (1 - ease(span(p, 0.86, 0.94)));
  const engineX = (p: number) => {
    const u = span(p, 0.4, 0.6);
    return THREE.MathUtils.lerp(-150, ENGINE_STOP, 1 - (1 - u) ** 2.4);
  };
  const jetting = (p: number) => ease(span(p, 0.6, 0.64)) * (1 - ease(span(p, 0.86, 0.92)));
  const steam = (p: number) => ease(span(p, 0.5, 0.72));
  const glow = (p: number) => ease(span(p, 0.8, 0.9));

  let width = 1;
  let height = 1;
  let portrait = 1;
  function resize(w: number, h: number) {
    width = w;
    height = h;
    portrait = w / h < 1 ? 1.45 : 1;
    renderer.setPixelRatio(heroPixelRatio(opts.compact));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // Point sizes are in metres: pixels per metre at distance 1.
    const scale = h * renderer.getPixelRatio() * 0.5 * camera.projectionMatrix.elements[5];
    for (const e of effects) e.uniforms.uScale.value = scale;
  }

  // Camera keyframes (position, target) and the progress where each is held.
  const KEYS: { p: number; pos: THREE.Vector3; look: THREE.Vector3 }[] = [
    { p: 0.0, pos: new THREE.Vector3(-26, 8, -50), look: new THREE.Vector3(4, 4.5, -4) }, // the plant at dusk
    { p: 0.22, pos: new THREE.Vector3(-14, 6, -34), look: new THREE.Vector3(8, 3.4, -4) }, // closing in on the fire
    { p: 0.36, pos: new THREE.Vector3(1.5, 2.2, -12), look: new THREE.Vector3(9.5, 4.2, -3.6) }, // under the canopy: heads burst
    { p: 0.48, pos: new THREE.Vector3(-6, 2.4, -30), look: new THREE.Vector3(4, 2.6, -14) }, // low from the road: engine arrives
    { p: 0.66, pos: new THREE.Vector3(-4, 3.2, -31), look: new THREE.Vector3(9, 3.0, -9) }, // the monitor on the fire
    { p: 0.84, pos: new THREE.Vector3(-30, 14, -58), look: new THREE.Vector3(2, 4.0, -4) }, // pulling back: signs lit
    { p: 1.0, pos: new THREE.Vector3(-38, 19, -70), look: new THREE.Vector3(0, 4.5, -2) },
  ];
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  function shot(p: number, pointer: Pointer) {
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const k = ease(span(p, KEYS[i].p, KEYS[i + 1].p));
    camPos.lerpVectors(KEYS[i].pos, KEYS[i + 1].pos, k);
    camLook.lerpVectors(KEYS[i].look, KEYS[i + 1].look, k);
    camPos.x = THREE.MathUtils.lerp(camLook.x, camPos.x, portrait) + pointer.x * 1.2;
    camPos.z = THREE.MathUtils.lerp(camLook.z, camPos.z, portrait);
    camPos.y += pointer.y * 0.6;
  }

  const nozzle = new THREE.Vector3();
  const target = FIRE.clone().setY(1.0);
  function render(p: number, pointer: Pointer, t: number) {
    const f = fireAmount(p);
    const sp = sprinkling(p);
    const jt = jetting(p);
    const st = steam(p);
    for (const e of effects) e.uniforms.uTime.value = t;
    fire.uniforms.uAmount.value = f;
    fumes.uniforms.uAmount.value = Math.min(1, f * 1.1 + 0.85 * st * (1 - ease(span(p, 0.86, 0.99))));
    fumes.uniforms.uSteam.value = st;
    rain.uniforms.uAmount.value = sp;
    for (const b of bulbs) b.visible = p < 0.3;
    // Fire light flickers with the flames.
    const flick = 0.82 + 0.18 * Math.sin(t * 17.0) * Math.sin(t * 7.3 + 1.0);
    fireLight.intensity = 60 * f * flick;

    // Engine: drive in along the road, wheels turning, beacons flashing red/blue.
    const x = engineX(p);
    engine.position.set(x, 0, ROAD_Z + 1.6);
    engine.rotation.y = Math.PI / 2;
    for (const w of pivots) w.pivot.rotation.x = (x + 150) / w.r;
    const arrived = p > 0.4;
    const phase = Math.floor(t * 4) % 2;
    for (const m of beaconMats) {
      m.emissive.set(phase ? "#ff1a1a" : "#1a4dff");
      m.emissiveIntensity = arrived ? 3 : 0;
    }
    beaconLight.color.set(phase ? "#ff2a2a" : "#2a5cff");
    beaconLight.intensity = arrived ? 30 : 0;
    engine.updateMatrixWorld(true);
    nozzle.copy(nozzleLocal).applyMatrix4(engine.matrixWorld);
    aimJet(hose, nozzle, target, 1.05);
    hose.uniforms.uAmount.value = jt;
    // Safety signs light up at the end.
    const g = glow(p);
    for (const m of signMats) m.emissiveIntensity = 0.15 + 1.6 * g;

    shot(p, pointer);
    // Keep the scene off the hero copy while it is on screen (right of centre on wide screens, low on
    // narrow ones), then centre the frame.
    const off = 1 - ease(span(p, 0.2, 0.36));
    camera.setViewOffset(width, height, (width > 900 ? -width * 0.22 : 0) * off, (width > 900 ? -height * 0.05 : -height * 0.24) * off, width, height);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    sky.update(camera);
    sun.target.position.set(4, 0, -6);
    sun.position.copy(sky.sunDir).multiplyScalar(100).add(sun.target.position);
    renderer.render(scene, camera);
  }

  // Warm up while loading: compile every shader, then draw tiny frames across the scene so all geometry
  // and textures are on the GPU before the first real frame.
  await renderer.compileAsync(scene, camera);
  resize(64, 40);
  for (const p of [0, 0.4, 0.7, 0.95]) render(p, { x: 0, y: 0 }, 0);

  return {
    resize,
    render,
    // The flames, smoke and water move on their own while any of them is on screen.
    live: (p) => p < 0.97,
    debug: { scene, camera, renderer },
    dispose() {
      sky.dispose();
      disposeAll(scene, renderer);
    },
  };
}
