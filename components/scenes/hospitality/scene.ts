import * as THREE from "three";
import { flames } from "../fire/fx";
import { createSky } from "../sky";
import { createRenderer, disposeAll, ease, heroPixelRatio, loadGLB, span, type HeroScene, type Pointer, type SceneOptions } from "../util";

/*
 * Hotel Management hero scene, "A day in the hotel": a dollhouse cross-section of a hotel at dusk, its front
 * cut away. The camera rises floor by floor, and each floor lights up in turn, one for each part of the course:
 *   0.00–0.18  the kitchen (food production): flames under the brass pan, steam off the stockpot;
 *   0.18–0.36  the restaurant and bar (food & beverage service): laid tables under warm pendants;
 *   0.36–0.54  the lobby (front office): marble, a brass chandelier, the service bell and key cards;
 *   0.54–0.74  a guest room (housekeeping): the bed's duvet is turned down;
 *   0.74–1.00  the rooftop pool deck at dusk, then the whole building with its windows lighting up.
 * Models (hospitality.glb): Poly Haven (CC0). The shell, counters, range, bed, loungers and tableware are
 * built here, with Poly Haven PBR textures (CC0) from /assets/3d/hotel/. Metres, y up; the cut face is
 * z = 0 (camera side, +z); rooms run back to z = −DEPTH.
 */

const FH = 3.6; // floor to floor
const SLAB = 0.3;
const DEPTH = 5.4;
const HALF = 4.6; // hero bay half-width
const BAY = 7; // side bays
const OUTER = HALF + BAY; // building half-width
const FLOORS = 5; // kitchen, restaurant, lobby, room, roof deck
const ROOF = 4 * FH;
const fy = (f: number) => f * FH;

/** An abstract print for the guest room (soft warm shapes, no text). */
function printTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 276;
  const g = c.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 512, 276);
  bg.addColorStop(0, "#e9dfcf");
  bg.addColorStop(1, "#d8c7ad");
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 276);
  for (const [x, y, r, col] of [[150, 150, 90, "#b5643e"], [290, 120, 70, "#6e1d2b"], [380, 175, 55, "#c9a35a"]] as const) {
    g.globalAlpha = 0.85;
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A lathe from a profile of [radius, height] points. */
const lathe = (pts: [number, number][], segs = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs);

export async function createHospitalityScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<HeroScene> {
  const renderer = createRenderer(canvas);
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const m = opts.compact ? "-m" : "";
  const texLoader = new THREE.TextureLoader();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const TEX = ["kfloor-d", "kfloor-n", "kwall-d", "kwall-n", "rfloor-d", "rfloor-n", "rwall-d", "rwall-n", "lfloor-d", "lfloor-n", "lwall-d", "carpet-d", "carpet-n", "linen-d", "linen-n", "velvet-d", "velvet-n", "deck-d", "deck-n", "pool-d", "pool-n", "concrete-d"];
  const [sky, gltf, ...maps] = await Promise.all([
    createSky(scene, renderer, {
      sky: "/assets/3d/hotel-sky.webp",
      skyCompact: "/assets/3d/hotel-sky-m.webp",
      env: "/assets/3d/hotel-sky-env.hdr",
      yaw: -2.6, // the afterglow behind the building, a little to the left
      compact: opts.compact,
      envIntensity: 0.3,
    }),
    loadGLB(opts.compact ? "/assets/3d/hospitality-m.glb" : "/assets/3d/hospitality.glb"),
    ...TEX.map((t) => texLoader.loadAsync(`/assets/3d/hotel/${t}${m}.webp`)),
  ]);
  const tex = Object.fromEntries(TEX.map((t, i) => [t, maps[i]])) as Record<string, THREE.Texture>;
  for (const [k, t] of Object.entries(tex)) {
    if (k.endsWith("-d")) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
  }
  const { hazy } = sky;
  const model = gltf.scene;
  const part = (name: string) => model.getObjectByName(name)!;
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- Materials ----------
  // Each floor's materials are registered so the floor can be dimmed or brought up (envMapIntensity, its
  // practical light and its glowing fixtures) as the camera reaches it.
  const floorMats: THREE.MeshStandardMaterial[][] = Array.from({ length: FLOORS }, () => []);
  const pbr = (name: string, repeat: [number, number], o: THREE.MeshStandardMaterialParameters & { floor: number }) => {
    const { floor, ...rest } = o;
    const map = tex[`${name}-d`].clone();
    map.repeat.set(...repeat);
    map.needsUpdate = true;
    const normal = tex[`${name}-n`]?.clone();
    if (normal) {
      normal.repeat.set(...repeat);
      normal.needsUpdate = true;
    }
    const mat = new THREE.MeshStandardMaterial({ map, normalMap: normal, roughness: 0.7, ...rest });
    floorMats[floor].push(mat);
    return mat;
  };
  const plain = (color: THREE.ColorRepresentation, floor: number, o: THREE.MeshStandardMaterialParameters = {}) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
    floorMats[floor].push(mat);
    return mat;
  };
  const brass = (floor: number) => plain("#c9a35a", floor, { metalness: 1, roughness: 0.28 });
  const steel = (floor: number) => plain("#c4c7cb", floor, { metalness: 0.9, roughness: 0.32 });
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
    o.position.set(x, y, z);
    scene.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z);
    b.castShadow = b.receiveShadow = true;
    return b;
  };
  // A model placed on a floor: its materials join that floor's dimming.
  const place = (name: string, floor: number, x: number, y: number, z: number, rotY = 0, scale = 1) => {
    const o = part(name).clone();
    o.traverse((c) => {
      const mesh = c as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
      floorMats[floor].push(mat);
      mesh.material = mat;
      mesh.castShadow = mesh.receiveShadow = true;
    });
    o.rotation.y = rotY;
    o.scale.setScalar(scale);
    return add(o, x, y, z);
  };

  // ---------- The building shell ----------
  const concreteMap = tex["concrete-d"];
  concreteMap.repeat.set(6, 1);
  const slabMat = hazy(new THREE.MeshStandardMaterial({ map: concreteMap, color: "#d9d4cc", roughness: 0.85 }), 200, 1800);
  const facadeMat = hazy(new THREE.MeshStandardMaterial({ color: "#e8e1d4", roughness: 0.85 }), 200, 1800);
  // Floor slabs (their cut edges facing us) and the roof parapet.
  for (let f = 0; f < FLOORS; f++) box(OUTER * 2 + 0.6, SLAB, DEPTH + 0.3, slabMat, 0, fy(f) - SLAB / 2, -DEPTH / 2);
  box(OUTER * 2 + 0.6, 0.9, 0.25, facadeMat, 0, ROOF + 0.45, -DEPTH - 0.02);
  // Back wall, and the outer side walls whose windows light up at the end.
  box(OUTER * 2 + 0.6, ROOF, 0.3, facadeMat, 0, ROOF / 2, -DEPTH - 0.15);
  const uLit = { value: 0 };
  const sideMat = hazy(new THREE.MeshStandardMaterial({ color: "#e4dccd", roughness: 0.85 }), 200, 1800);
  {
    const haze = sideMat.onBeforeCompile;
    sideMat.onBeforeCompile = (shader, r) => {
      haze(shader, r);
      shader.uniforms.uLit = uLit;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vW;\nvarying vec3 vN;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvN = normal;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vW;\nvarying vec3 vN;\nuniform float uLit;\nfloat h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          // Windows on the outer faces: one every 2 m per floor, lit room by room as uLit rises.
          float outside = step(0.5, abs(vN.x));
          vec2 f = vec2(fract(-vW.z / 2.0), fract(vW.y / ${FH.toFixed(1)}));
          vec2 cell = vec2(floor(-vW.z / 2.0), floor(vW.y / ${FH.toFixed(1)}) + sign(vW.x) * 20.0);
          float win = step(0.22, f.x) * step(f.x, 0.78) * step(0.22, f.y) * step(f.y, 0.8) * outside * step(0.3, -vW.z) * step(-vW.z, ${(DEPTH - 0.3).toFixed(1)}) * step(vW.y, ${(ROOF - 0.2).toFixed(1)});
          float r = h1(cell);
          float lit = step(r, uLit) * win;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.08, 0.1), win);`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.62, 0.3) * lit * (1.4 + 0.8 * fract(r * 7.3));");
    };
  }
  for (const sx of [-1, 1]) box(0.3, ROOF, DEPTH + 0.3, sideMat, sx * (OUTER + 0.15), ROOF / 2, -DEPTH / 2);
  // Ground: a forecourt that fades into the dusk.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ color: "#8d8a83", roughness: 0.9 }), 120, 1400));
  ground.position.y = -SLAB;
  ground.receiveShadow = true;
  scene.add(ground);

  // Per floor: floor finish, back and side walls of the hero bay, partitions in section, and the side bays
  // (plaster rooms with a warm ceiling glow and furniture in silhouette).
  const ROOMS: { floor: string; wall: string; floorRep: [number, number]; wallRep: [number, number]; wallColor?: string }[] = [
    { floor: "kfloor", wall: "kwall", floorRep: [4, 2], wallRep: [5, 1.5], wallColor: "#5a554e" }, // charcoal tiles: the cooktop glows against them
    { floor: "rfloor", wall: "rwall", floorRep: [5, 2.5], wallRep: [4, 1.2] },
    { floor: "lfloor", wall: "lwall", floorRep: [3, 1.5], wallRep: [3, 1], wallColor: "#efe6d8" },
    { floor: "carpet", wall: "lwall", floorRep: [4, 2], wallRep: [3, 1], wallColor: "#e3d3bd" },
  ];
  const bayGlow: THREE.MeshBasicMaterial[] = [];
  ROOMS.forEach((r, f) => {
    const y = fy(f);
    const h = FH - SLAB;
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, DEPTH).rotateX(-Math.PI / 2), pbr(r.floor, r.floorRep, { floor: f, roughness: f === 2 ? 0.25 : 0.65 }));
    floorMesh.receiveShadow = true;
    add(floorMesh, 0, y + 0.002, -DEPTH / 2);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, h), pbr(r.wall, r.wallRep, { floor: f, color: r.wallColor ?? "#ffffff", roughness: 0.8 }));
    back.receiveShadow = true;
    add(back, 0, y + h / 2, -DEPTH + 0.01);
    for (const sx of [-1, 1]) {
      const side = new THREE.Mesh(new THREE.PlaneGeometry(DEPTH, h), pbr(r.wall, [r.wallRep[0] / 2, r.wallRep[1]], { floor: f, color: r.wallColor ?? "#ffffff", roughness: 0.8 }));
      side.rotation.y = (-sx * Math.PI) / 2;
      add(side, sx * (HALF - 0.01), y + h / 2, -DEPTH / 2);
      box(0.24, h, DEPTH, facadeMat, sx * (HALF + 0.12), y + h / 2, -DEPTH / 2);
      const glow = new THREE.MeshBasicMaterial({ color: "#ffcf96" });
      bayGlow.push(glow);
      box(BAY - 2, 0.04, 0.5, glow, sx * (HALF + BAY / 2), y + h - 0.05, -DEPTH / 2);
      box(BAY, h, 0.05, plain("#d8cfc0", f, { roughness: 0.9 }), sx * (HALF + BAY / 2), y + h / 2, -DEPTH + 0.02);
    }
  });

  // ---------- Floor 0: the kitchen ----------
  const KF = 0;
  {
    const y = fy(KF);
    const st = steel(KF);
    const dark = plain("#1d1e20", KF, { roughness: 0.4, metalness: 0.4 });
    // Range against the back wall, an extraction hood over it, a prep island in front.
    box(2.6, 0.88, 0.85, st, -0.6, y + 0.44, -DEPTH + 0.5);
    box(2.6, 0.04, 0.85, dark, -0.6, y + 0.9, -DEPTH + 0.5);
    // The hood in dark brushed steel, so it frames the lit cooktop instead of competing with it.
    const hoodMat = plain("#3a3c40", KF, { metalness: 0.85, roughness: 0.42 });
    box(2.8, 0.42, 1.0, hoodMat, -0.6, y + 2.25, -DEPTH + 0.5);
    box(1.2, 0.62, 0.5, hoodMat, -0.6, y + 2.77, -DEPTH + 0.28);
    box(2.4, 0.02, 0.12, new THREE.MeshBasicMaterial({ color: "#ffe2b5" }), -0.6, y + 2.035, -DEPTH + 0.85); // the hood's light strip
    const ringMat = plain("#222222", KF, { roughness: 0.5 });
    for (const [bx, bz] of [[-1.3, -DEPTH + 0.35], [-1.3, -DEPTH + 0.68], [0.1, -DEPTH + 0.35], [0.1, -DEPTH + 0.68]]) {
      add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 24).rotateX(Math.PI / 2), ringMat), bx, y + 0.925, bz);
    }
    place("pan", KF, -1.3, y + 0.93, -DEPTH + 0.68, 0.5, 1.1);
    // Stockpot on the back right burner (its steam is below).
    // Copper pots: the stockpot (its steam is below) and a saucepan; brass pans and herb bunches hang from a
    // rail across the tiled backsplash.
    const copper = plain("#b8734a", KF, { metalness: 1, roughness: 0.26 });
    add(new THREE.Mesh(lathe([[0, 0], [0.17, 0], [0.18, 0.02], [0.18, 0.26], [0.19, 0.27], [0.17, 0.27], [0, 0.25]]), copper), 0.1, y + 0.93, -DEPTH + 0.35);
    add(new THREE.Mesh(lathe([[0, 0], [0.12, 0], [0.13, 0.015], [0.13, 0.11], [0.135, 0.12], [0.12, 0.12], [0, 0.1]]), copper), 0.1, y + 0.93, -DEPTH + 0.72);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8).rotateZ(Math.PI / 2), copper), 0.32, y + 1.03, -DEPTH + 0.72);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.5, 10).rotateZ(Math.PI / 2), brass(KF));
    add(rail, 1.55, y + 1.85, -DEPTH + 0.12);
    for (const [hx, rot] of [[1.0, 0.1], [1.5, -0.08], [2.0, 0.05]]) {
      const hp = place("pan", KF, hx, y + 1.82, -DEPTH + 0.14, 0, 0.7);
      hp.rotation.set(-Math.PI / 2, 0, rot);
    }
    // Prep island with a board and plates being finished.
    box(2.2, 0.9, 0.9, st, 1.5, y + 0.45, -2.7);
    box(0.5, 0.03, 0.34, plain("#8a5a34", KF, { roughness: 0.6 }), 0.9, y + 0.915, -2.7);
    const china = plain("#f5f2ec", KF, { roughness: 0.2 });
    const plateGeo = lathe([[0, 0.006], [0.08, 0.006], [0.13, 0.018], [0.135, 0.02], [0.13, 0.022], [0.08, 0.012], [0, 0.012]], 32);
    for (const px of [1.5, 1.9, 2.3]) add(new THREE.Mesh(plateGeo, china), px, y + 0.9, -2.65);
    place("shelves", KF, 3.4, y, -DEPTH + 0.3).scale.set(0.12, 0.1, 0.1);
    for (let k = 0; k < 5; k++) place("jar", KF, 2.8 + k * 0.28, y + 1.05 + (k % 2) * 0.62, -DEPTH + 0.3);
  }
  // Flames under the pan (the fire scene's flames, scaled to a burner) and steam off the pot.
  const burner = flames(opts.compact ? 70 : 110, new THREE.Vector3(0, 0, 0), 0.9, 1.6);
  burner.points.position.set(-1.3, fy(KF) + 0.9, -DEPTH + 0.68);
  burner.points.scale.setScalar(0.12);
  scene.add(burner.points);
  const panGlow = new THREE.PointLight("#ff8a3a", 0, 3.2, 1.8);
  panGlow.position.set(-1.3, fy(KF) + 1.12, -DEPTH + 0.95);
  scene.add(panGlow);
  const STEAM = opts.compact ? 50 : 80;
  const steamGeo = new THREE.BufferGeometry();
  const seeds = new Float32Array(STEAM * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = rnd();
  steamGeo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  steamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(STEAM * 3), 3));
  const steamU = { uTime: { value: 0 }, uScale: { value: 400 }, uAmount: { value: 0 }, uOrigin: { value: new THREE.Vector3(0.1, fy(KF) + 1.2, -DEPTH + 0.35) } };
  const steam = new THREE.Points(
    steamGeo,
    new THREE.ShaderMaterial({
      uniforms: steamU,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uScale;
        uniform float uAmount;
        uniform vec3 uOrigin;
        attribute vec4 aSeed;
        varying float vAlpha;
        void main() {
          float life = fract(uTime * (0.14 + 0.1 * aSeed.w) + aSeed.x);
          float a = aSeed.y * 6.2831 + life * 4.0 + uTime * 0.4;
          float r = 0.04 + 0.08 * aSeed.z + 0.12 * life;
          vec3 p = uOrigin + vec3(cos(a) * r, life * (0.9 + 0.3 * aSeed.w), sin(a) * r * 0.6);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (0.12 + 0.35 * life) * uScale / -mv.z;
          vAlpha = smoothstep(0.0, 0.15, life) * pow(1.0 - life, 1.5) * uAmount;
        }`,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          gl_FragColor = vec4(vec3(1.0, 0.97, 0.94), exp(-dot(c, c) * 12.0) * vAlpha * 0.4);
        }`,
    }),
  );
  steam.frustumCulled = false;
  scene.add(steam);

  // ---------- Floor 1: restaurant and bar ----------
  const RF = 1;
  const pendantGlow: THREE.MeshStandardMaterial[] = [];
  const glow = (mat: THREE.MeshStandardMaterial, color: string) => {
    mat.emissive = new THREE.Color(color);
    pendantGlow.push(mat);
  };
  {
    const y = fy(RF);
    const marble = pbr("lfloor", [1, 0.3], { floor: RF, roughness: 0.2 });
    const wood = pbr("rwall", [2, 0.5], { floor: RF, color: "#2c4a3b", roughness: 0.35 }); // deep green lacquer
    // Bar stools: brass stem, green leather seat.
    const seatMat = plain("#1f3a2e", RF, { roughness: 0.45 });
    for (let k = 0; k < 4; k++) {
      const sx = 1.0 + k * 0.85;
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 10), brass(RF)), sx, y + 0.36, -DEPTH + 2.05);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.02, 24), brass(RF)), sx, y + 0.01, -DEPTH + 2.05);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.08, 28), seatMat), sx, y + 0.76, -DEPTH + 2.05);
    }
    // Bar along the back right: wood front, marble top, a brass foot rail, backlit shelves of bottles.
    box(3.4, 1.08, 0.7, wood, 2.3, y + 0.54, -DEPTH + 1.3);
    box(3.6, 0.06, 0.8, marble, 2.3, y + 1.11, -DEPTH + 1.3);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 12).rotateZ(Math.PI / 2), brass(RF)), 2.3, y + 0.22, -DEPTH + 1.75);
    const shelfGlow = new THREE.MeshBasicMaterial({ color: "#ffbf73" });
    bayGlow.push(shelfGlow);
    for (const sy of [1.55, 2.1, 2.65]) {
      box(3.4, 0.03, 0.26, shelfGlow, 2.3, y + sy, -DEPTH + 0.15);
      for (let x = 0.75; x <= 3.9; x += 0.3 + rnd() * 0.15) place("bottle", RF, x, y + sy + 0.02, -DEPTH + 0.16, rnd() * 3, 0.85 + rnd() * 0.2);
    }
    // Two laid tables with chairs, settings and a candle; a pendant over each.
    const china = plain("#f5f2ec", RF, { roughness: 0.2 });
    const glass = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
    const plateGeo = lathe([[0, 0.006], [0.08, 0.006], [0.13, 0.018], [0.135, 0.02], [0.13, 0.022], [0.08, 0.012], [0, 0.012]], 32);
    const glassGeo = lathe([[0, 0], [0.034, 0], [0.004, 0.006], [0.004, 0.1], [0.04, 0.15], [0.04, 0.2], [0.038, 0.2], [0.037, 0.15], [0, 0.106]], 24);
    const flameMat = new THREE.MeshBasicMaterial({ color: "#ffd38a" });
    for (const [tx, tz] of [[-2.9, -2.4], [-0.4, -3.2]]) {
      const t = place("table", RF, tx, y, tz);
      const top = new THREE.Box3().setFromObject(t).max.y;
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.4;
        const d = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
        place("chair", RF, tx + d.x * 0.82, y, tz + d.z * 0.82, a + Math.PI);
        add(new THREE.Mesh(plateGeo, china), tx + d.x * 0.36, top, tz + d.z * 0.36);
        add(new THREE.Mesh(glassGeo, glass), tx + d.x * 0.3 + d.z * 0.18, top, tz + d.z * 0.3 - d.x * 0.18);
      }
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 12), plain("#f3e7cf", RF, { emissive: "#ffb25e", emissiveIntensity: 0.4 })), tx, top + 0.04, tz);
      add(new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6).scale(1, 2.2, 1), flameMat), tx, top + 0.1, tz);
      place("pendant", RF, tx, y + FH - SLAB - 1.25, tz).traverse((o) => {
        const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (mat && /globe|glass/.test(mat.name)) glow(mat, "#ffc27a");
      });
    }
    place("plant", RF, -4.0, y, -DEPTH + 0.7);
  }

  // ---------- Floor 2: lobby and front desk ----------
  const LF = 2;
  const sconces: THREE.MeshBasicMaterial[] = [];
  const bellTop = new THREE.Group();
  {
    const y = fy(LF);
    const marble = pbr("lfloor", [1.2, 0.4], { floor: LF, roughness: 0.18 });
    const walnut = pbr("rwall", [2, 0.6], { floor: LF, color: "#6f4a33", roughness: 0.45 });
    // Reception desk: walnut front, marble top, brass kick strip.
    box(3.6, 1.1, 0.75, walnut, 0.4, y + 0.55, -DEPTH + 1.8);
    box(3.8, 0.06, 0.85, marble, 0.4, y + 1.13, -DEPTH + 1.8);
    box(3.6, 0.08, 0.02, brass(LF), 0.4, y + 0.06, -DEPTH + 2.18);
    // Service bell (a brass dome on a dark base) and two key cards fanned out beside it.
    const b = brass(LF);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.02, 32), plain("#1b1b1d", LF, { roughness: 0.3, metalness: 0.5 })), 0.9, y + 1.17, -DEPTH + 2.0);
    bellTop.add(new THREE.Mesh(lathe([[0.055, 0], [0.054, 0.015], [0.045, 0.04], [0.025, 0.055], [0, 0.06]], 40), b));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 8), b);
    knob.position.y = 0.068;
    bellTop.add(knob);
    add(bellTop, 0.9, y + 1.18, -DEPTH + 2.0);
    const cardMat = plain("#141518", LF, { roughness: 0.35, metalness: 0.3 });
    const stripe = plain("#c8161d", LF, { roughness: 0.4 });
    for (const [cx, rot] of [[0.45, 0.25], [0.55, -0.1]]) {
      const card = new THREE.Group();
      card.add(new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.002, 0.054), cardMat));
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.0022, 0.012), stripe);
      s.position.z = -0.012;
      card.add(s);
      card.rotation.y = rot;
      add(card, cx, y + 1.163, -DEPTH + 2.02);
    }
    // Wall sconces, the chandelier, seating and luggage.
    for (const sx of [-2.2, 3.0]) {
      const g = new THREE.MeshBasicMaterial({ color: "#ffd9a6" });
      sconces.push(g);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.26, 20, 1, true), g), sx, y + 2.1, -DEPTH + 0.12);
      box(0.04, 0.2, 0.06, brass(LF), sx, y + 1.9, -DEPTH + 0.05);
    }
    place("chandelier", LF, 0.2, y + FH - SLAB, -3.2).traverse((o) => {
      const mat = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (mat && /lamps/.test(mat.name)) glow(mat, "#ffd29a");
    });
    place("sofa", LF, -2.9, y, -2.0, 0.35);
    place("armchair", LF, -1.2, y, -1.3, -0.6);
    // Burgundy rug under the seating, flowers on the desk, and a brass bellhop trolley with a suitcase.
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.4).rotateX(-Math.PI / 2), pbr("velvet", [2, 1.4], { floor: LF, color: "#7a2230", roughness: 0.9 }));
    rug.receiveShadow = true;
    add(rug, -2.2, y + 0.006, -1.9);
    add(new THREE.Mesh(lathe([[0, 0], [0.07, 0], [0.09, 0.08], [0.06, 0.22], [0.07, 0.26]], 24), plain("#f4f1ea", LF, { roughness: 0.15 })), 1.9, y + 1.16, -DEPTH + 1.75);
    const petal = [plain("#e9a7b4", LF, { roughness: 0.7 }), plain("#f6efe6", LF, { roughness: 0.7 }), plain("#c94a63", LF, { roughness: 0.7 })];
    for (let k = 0; k < 11; k++) add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 1), petal[k % 3]), 1.9 + (rnd() - 0.5) * 0.26, y + 1.48 + rnd() * 0.16, -DEPTH + 1.75 + (rnd() - 0.5) * 0.2);
    const trolley = new THREE.Group();
    const tb = brass(LF);
    for (const [px, pz] of [[-0.45, -0.25], [0.45, -0.25]]) {
      const postM = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.6, 10), tb);
      postM.position.set(px, 0.85, pz);
      trolley.add(postM);
    }
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.018, 8, 32, Math.PI), tb);
    arch.position.set(0, 1.65, -0.25);
    trolley.add(arch);
    const deckT = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.6), pbr("velvet", [1, 1], { floor: LF, color: "#7a2230" }));
    deckT.position.y = 0.12;
    trolley.add(deckT);
    trolley.traverse((c) => (c as THREE.Mesh).isMesh && ((c.castShadow = true), (c.receiveShadow = true)));
    trolley.rotation.y = -0.35;
    add(trolley, 2.7, y, -2.3);
    place("suitcase", LF, 2.7, y + 0.15, -2.3, -0.35, 0.95);
    place("planter", LF, 3.6, y, -DEPTH + 0.6);
    place("plant", LF, -4.0, y, -DEPTH + 0.8);
  }

  // ---------- Floor 3: guest room, the bed turned down ----------
  const GF = 3;
  const lampGlow: THREE.MeshStandardMaterial[] = [];
  const BED = { x: -0.6, w: 2.0, l: 2.1 };
  const bedFoot = -DEPTH + 0.2 + BED.l; // z of the bed's foot
  const DUVET = { w: BED.w + 0.16, l: BED.l * 0.78 };
  const duvetGeo = new THREE.PlaneGeometry(DUVET.w, DUVET.l, 28, 28).rotateX(-Math.PI / 2);
  const duvetRest = (duvetGeo.attributes.position.array as Float32Array).slice();
  {
    const y = fy(GF);
    const velvet = pbr("velvet", [2, 1], { floor: GF, color: "#3d4a5c", roughness: 0.85 });
    const linen = pbr("linen", [2, 2], { floor: GF, color: "#fbf8f2", roughness: 0.95, side: THREE.DoubleSide });
    const sheet = pbr("linen", [2, 2], { floor: GF, color: "#ffffff", roughness: 0.95 });
    const walnut = pbr("rwall", [1, 0.4], { floor: GF, color: "#5d3d2a", roughness: 0.5 });
    // Upholstered headboard, base, mattress, the duvet (turned down by the animation) and pillows.
    box(BED.w + 0.5, 1.3, 0.14, velvet, BED.x, y + 0.95, -DEPTH + 0.1);
    box(BED.w + 0.1, 0.32, BED.l, walnut, BED.x, y + 0.16, bedFoot - BED.l / 2);
    box(BED.w, 0.26, BED.l - 0.05, sheet, BED.x, y + 0.45, bedFoot - BED.l / 2);
    const duvet = new THREE.Mesh(duvetGeo, linen);
    duvet.castShadow = duvet.receiveShadow = true;
    add(duvet, BED.x, y + 0.6, bedFoot - DUVET.l / 2 + 0.06);
    const pillows = place("pillows", GF, BED.x, y + 0.56, -DEPTH + 0.42, 0, 1.35);
    pillows.rotation.x = -0.35;
    // Nightstands with lamps (their shades glow when the room is lit).
    for (const sx of [-1, 1]) {
      const nx = BED.x + sx * (BED.w / 2 + 0.55);
      place("nightstand", GF, nx, y, -DEPTH + 0.35);
      add(new THREE.Mesh(lathe([[0, 0], [0.07, 0], [0.05, 0.05], [0.03, 0.3], [0.012, 0.32]], 24), brass(GF)), nx, y + 0.7, -DEPTH + 0.35);
      const shade = plain("#f3e6cf", GF, { emissive: "#ffd7a0", emissiveIntensity: 0, side: THREE.DoubleSide, roughness: 0.9 });
      lampGlow.push(shade);
      add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.22, 28, 1, true), shade), nx, y + 1.08, -DEPTH + 0.35);
    }
    // Rug, a framed print over the bed, and a window with burgundy curtains.
    const rugR = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2).rotateX(-Math.PI / 2), pbr("carpet", [2, 1.4], { floor: GF, color: "#cdbfa8", roughness: 0.95 }));
    rugR.receiveShadow = true;
    add(rugR, BED.x, y + 0.006, bedFoot - 0.3);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.7), plain("#ffffff", GF, { map: printTexture(), roughness: 0.8 }));
    add(art, BED.x, y + 2.3, -DEPTH + 0.03);
    box(1.4, 0.8, 0.02, brass(GF), BED.x, y + 2.3, -DEPTH + 0.015);
    const nightSky = new THREE.MeshBasicMaterial({ color: "#26355a" });
    add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.9), nightSky), 3.0, y + 1.45, -DEPTH + 0.02);
    const drape = pbr("velvet", [1, 2], { floor: GF, color: "#6e1d2b", roughness: 0.85 });
    for (const cx of [2.15, 3.85]) box(0.4, 2.5, 0.08, drape, cx, y + 1.5, -DEPTH + 0.08);
    // Folded towels at the foot of the bed; a chocolate on each pillow, left at turndown.
    const towel = plain("#ffffff", GF, { roughness: 1 });
    box(0.42, 0.05, 0.26, towel, BED.x + 0.45, y + 0.66, bedFoot - 0.35);
    box(0.38, 0.05, 0.22, towel, BED.x + 0.45, y + 0.71, bedFoot - 0.35);
    for (const dx of [-0.45, 0.45]) box(0.07, 0.015, 0.05, plain("#3b2414", GF, { roughness: 0.4 }), BED.x + dx, y + 0.84, -DEPTH + 0.62);
    place("mirror", GF, 3.85, y + 1.9, -DEPTH / 2, -Math.PI / 2);
    place("lounge", GF, 2.8, y, -2.2, -0.7);
    place("plant", GF, 3.9, y, -DEPTH + 0.7);
  }

  let spill: THREE.MeshBasicMaterial | null = null;

  // ---------- Floor 4: the rooftop pool deck ----------
  const PF = 4;
  const stringBulbs: THREE.MeshBasicMaterial[] = [];
  const water = plain("#0f6b78", PF, { emissive: "#0aa3b5", emissiveIntensity: 0.25, roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.92 });
  {
    const y = ROOF;
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(OUTER * 2, DEPTH).rotateX(-Math.PI / 2), pbr("deck", [10, 3], { floor: PF, roughness: 0.7 }));
    deck.receiveShadow = true;
    add(deck, 0, y + 0.003, -DEPTH / 2);
    // Pool: tiled basin, water, coping.
    const P = { x0: -3.5, x1: 3.5, z0: -4.6, z1: -1.8 };
    box(P.x1 - P.x0, 0.6, P.z1 - P.z0, pbr("pool", [6, 1], { floor: PF, roughness: 0.2 }), (P.x0 + P.x1) / 2, y - 0.29, (P.z0 + P.z1) / 2);
    add(new THREE.Mesh(new THREE.PlaneGeometry(P.x1 - P.x0, P.z1 - P.z0).rotateX(-Math.PI / 2), water), (P.x0 + P.x1) / 2, y + 0.02, (P.z0 + P.z1) / 2);
    const coping = plain("#efe9df", PF, { roughness: 0.6 });
    box(P.x1 - P.x0 + 0.5, 0.06, 0.25, coping, (P.x0 + P.x1) / 2, y + 0.03, P.z1 + 0.12);
    box(P.x1 - P.x0 + 0.5, 0.06, 0.25, coping, (P.x0 + P.x1) / 2, y + 0.03, P.z0 - 0.12);
    // Loungers either side of the pool.
    const teak = pbr("deck", [1, 1], { floor: PF, color: "#b07a52", roughness: 0.55 });
    const cushion = pbr("linen", [1, 1], { floor: PF, color: "#f4efe6", roughness: 0.95 });
    for (const lx of [-4.6, 4.4, 5.8]) {
      const l = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 1.9), teak);
      frame.position.y = 0.14;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 1.3), cushion);
      pad.position.set(0, 0.32, 0.25);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.7), cushion);
      back.position.set(0, 0.5, -0.62);
      back.rotation.x = 0.7;
      const towelL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.9), plain("#ffffff", PF, { roughness: 1 }));
      towelL.position.set(0, 0.37, 0.3);
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.022, 0.12), plain("#1c6f7e", PF, { roughness: 1 }));
      stripeL.position.set(0, 0.371, 0.62);
      l.add(frame, pad, back, towelL, stripeL);
      l.rotation.y = lx < 0 ? 0.25 : -0.2;
      l.traverse((c) => (c as THREE.Mesh).isMesh && ((c.castShadow = true), (c.receiveShadow = true)));
      add(l, lx, y, -2.6);
    }
    place("planter", PF, -6.8, y, -DEPTH + 0.6);
    place("planter", PF, 6.8, y, -DEPTH + 0.6);
    for (const px of [-11, -8.6, 9, 11.4]) place("plant", PF, px, y, -DEPTH + 0.8, rnd() * 3, 1.2);
    // String lights between posts along the back.
    const post = plain("#2a2522", PF, { roughness: 0.5, metalness: 0.3 });
    const posts = [-12, -6, 0, 6, 12];
    for (const px of posts) box(0.08, 2.6, 0.08, post, px, y + 1.3, -DEPTH + 0.4);
    const bulbGeo = new THREE.SphereGeometry(0.045, 10, 8);
    for (let i = 0; i < posts.length - 1; i++)
      for (let k = 1; k < 12; k++) {
        const t = k / 12;
        const g = new THREE.MeshBasicMaterial({ color: "#ffd59a" });
        stringBulbs.push(g);
        add(new THREE.Mesh(bulbGeo, g), THREE.MathUtils.lerp(posts[i], posts[i + 1], t), y + 2.5 - Math.sin(t * Math.PI) * 0.5, -DEPTH + 0.4);
      }
    // Glass balustrade along the cut edge.
    const rail = new THREE.Mesh(new THREE.BoxGeometry(OUTER * 2, 1.0, 0.03), new THREE.MeshPhysicalMaterial({ color: "#cfe3ea", roughness: 0.05, transparent: true, opacity: 0.18, depthWrite: false }));
    rail.renderOrder = 2;
    add(rail, 0, y + 0.5, -0.05);
  }

  // ---------- Surroundings: the sea towards the sunset, planters along the forecourt, light spilling out ----------
  {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1400).rotateX(-Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ color: "#16303f", roughness: 0.08, metalness: 0.6 }), 150, 1400));
    sea.position.set(0, -SLAB + 0.02, -760);
    scene.add(sea);
    for (const px of [-11, -6.5, 6.5, 11]) place("planter", PF, px, -SLAB, 1.6, 0, 1.2);
    const spillTex = (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const g = c.getContext("2d")!;
      const grad = g.createRadialGradient(64, 32, 4, 64, 32, 90);
      grad.addColorStop(0, "rgba(255,190,120,0.9)");
      grad.addColorStop(1, "rgba(255,190,120,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    spill = new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(OUTER * 2.2, 7).rotateX(-Math.PI / 2), spill);
    sp.position.set(0, -SLAB + 0.03, 3.2);
    scene.add(sp);
  }

  // ---------- Side bays: more of the same, so the building reads as a working hotel ----------
  {
    const bedLinen = pbr("linen", [1, 1], { floor: GF, color: "#f7f3ec", roughness: 0.95 });
    const head = pbr("velvet", [1, 1], { floor: GF, color: "#4a4038", roughness: 0.85 });
    const st = steel(KF);
    for (const sx of [-1, 1]) {
      const cx = sx * (HALF + BAY / 2);
      // Kitchen: a second line of steel counters and shelving.
      box(BAY - 2.4, 0.9, 0.75, st, cx, fy(KF) + 0.45, -DEPTH + 0.5);
      place("shelves", KF, cx + sx * 2.2, fy(KF), -DEPTH + 0.3).scale.set(0.1, 0.1, 0.1);
      // Restaurant: two more laid tables.
      for (const dx of [-1.6, 1.4]) {
        place("table", RF, cx + dx, fy(RF), -2.8);
        place("chair", RF, cx + dx, fy(RF), -2.0, Math.PI);
        place("chair", RF, cx + dx, fy(RF), -3.6, 0);
      }
      // Lobby: lounge seating.
      place("sofa", LF, cx, fy(LF), -DEPTH + 0.9);
      place("armchair", LF, cx + sx * 2.2, fy(LF), -2.6, -sx * 0.8);
      place("plant", LF, cx - sx * 2.6, fy(LF), -DEPTH + 0.8);
      // Rooms: a made bed and a nightstand in each.
      box(1.8, 1.1, 0.12, head, cx - sx * 0.6, fy(GF) + 0.85, -DEPTH + 0.1);
      box(1.7, 0.55, 2.0, bedLinen, cx - sx * 0.6, fy(GF) + 0.28, -DEPTH + 1.15);
      place("nightstand", GF, cx + sx * 0.75, fy(GF), -DEPTH + 0.35);
      place("lounge", GF, cx + sx * 2.3, fy(GF), -2.2, -sx * 0.7);
    }
  }

  // ---------- Light ----------
  const sun = new THREE.DirectionalLight("#ffb98c", 1.1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.compact ? 1024 : 2048, opts.compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 120 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  sun.target.position.set(0, ROOF, -3);
  sun.position.copy(sky.sunDir.clone().setY(Math.max(sky.sunDir.y, 0.25)).normalize()).multiplyScalar(60).add(sun.target.position);
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight("#ffe2c4", "#2a2018", 0.12));
  // Per indoor floor: a warm pool of light from the ceiling onto the room's subject, and a soft fill;
  // both come up as the camera arrives, so the floor "switches on".
  const SUBJECT: [number, number, number][] = [
    [-0.6, 0.9, -DEPTH + 0.6], // the range
    [-1.2, 0.8, -2.8], // the tables
    [0.4, 1.1, -DEPTH + 1.8], // the front desk
    [-0.6, 0.6, -DEPTH + 1.3], // the bed
  ];
  const floorLights = SUBJECT.map(([sx, sy, sz], f) => {
    // The kitchen's key comes from the hood, straight down onto the cooktop.
    const spot = f === 0 ? new THREE.SpotLight("#ffc98f", 0, 5, 0.75, 0.6, 1.4) : new THREE.SpotLight("#ffc98f", 0, 9, 0.85, 0.75, 1.4);
    if (f === 0) spot.position.set(sx, fy(f) + 2.0, sz + 0.1);
    else spot.position.set(sx + 0.4, fy(f) + FH - SLAB - 0.15, sz + 2.2);
    spot.target.position.set(sx, fy(f) + sy - 0.6, sz);
    const fill = new THREE.PointLight("#ffbf86", 0, 8, 1.8);
    fill.position.set(0.5, fy(f) + 2.2, -1.2);
    scene.add(spot, spot.target, fill);
    return { spot, fill };
  });

  // Dusk deepening at the end: a dark veil over the sky photo, so the interiors glow. It is drawn in the
  // opaque pass straight after the sky dome (custom blending; a transparent material would be drawn last).
  const veil = new THREE.MeshBasicMaterial({ color: "#0b1020", opacity: 0, side: THREE.BackSide, depthTest: false, depthWrite: false, blending: THREE.CustomBlending });
  veil.blendSrc = THREE.SrcAlphaFactor;
  veil.blendDst = THREE.OneMinusSrcAlphaFactor;
  const veilDome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), veil);
  veilDome.frustumCulled = false;
  veilDome.renderOrder = -9;
  veilDome.onBeforeRender = (_r, _s, cam) => veilDome.position.copy(cam.position);
  scene.add(veilDome);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 3000);
  let width = 1;
  let height = 1;
  let portrait = 1;
  function resize(w: number, h: number) {
    width = w;
    height = h;
    portrait = w / h < 1 ? 1.6 : 1;
    renderer.setPixelRatio(heroPixelRatio(opts.compact));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const s = h * renderer.getPixelRatio() * 0.5 * camera.projectionMatrix.elements[5];
    steamU.uScale.value = s;
    burner.uniforms.uScale.value = s * 0.12;
  }

  // Camera path: a smooth curve through these (position, target) keys, each reached at its p.
  const K = (p: number, pos: [number, number, number], look: [number, number, number]) => ({ p, pos, look });
  const KEYS = [
    K(0.0, [1.0, 1.45, -DEPTH + 2.2], [-0.6, 1.02, -DEPTH + 0.5]), // low across the cooktop: pan, flames, copper
    K(0.1, [0.9, 1.6, -DEPTH + 2.6], [-0.6, 1.05, -DEPTH + 0.55]),
    K(0.17, [1.6, 2.0, 6.0], [-0.2, 1.2, -2.8]), // the kitchen, a lit stage in the dark building
    K(0.25, [0.6, fy(1) + 1.9, 6.4], [-0.4, fy(1) + 1.1, -2.8]), // restaurant and bar
    K(0.32, [1.2, fy(1) + 1.8, 5.8], [0, fy(1) + 1.1, -2.8]),
    K(0.4, [-0.4, fy(2) + 1.9, 5.6], [0.4, fy(2) + 1.2, -DEPTH + 1.8]), // lobby, the bell
    K(0.47, [0.4, fy(2) + 1.8, 5.2], [0.6, fy(2) + 1.15, -DEPTH + 1.8]),
    K(0.56, [0.6, fy(3) + 2.6, 3.8], [-0.6, fy(3) + 0.5, -DEPTH + 1.4]), // guest room, the bed
    K(0.64, [1.2, fy(3) + 2.4, 4.6], [-0.4, fy(3) + 0.7, -DEPTH + 1.6]),
    K(0.73, [5.6, ROOF + 6.2, 10.5], [-0.6, ROOF + 0.4, -3.2]), // the roof deck at sunset
    K(0.82, [4.4, ROOF + 5.2, 9.0], [-0.4, ROOF + 0.6, -3.4]),
    K(1.0, [20, ROOF - 1.0, 30], [0, ROOF / 2 + 0.8, -3]), // the whole hotel at dusk
  ];
  const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal");
  const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, "centripetal");
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  // How lit each floor is at p: up as the camera reaches it, back to a low glow after it leaves.
  const SPANS: [number, number][] = [
    [-1, 0.22],
    [0.18, 0.37],
    [0.34, 0.52],
    [0.5, 0.7],
    [0.66, 2],
  ];
  const active = (f: number, p: number) => {
    const [a, b] = SPANS[f];
    return ease(span(p, a, a + 0.08)) * (1 - ease(span(p, b - 0.06, b)));
  };
  const steamAmount = (p: number) => 1 - ease(span(p, 0.15, 0.22));
  const fireAmount = (p: number) => 1 - ease(span(p, 0.17, 0.22));

  // Duvet turndown: the near-left corner folds back diagonally across the bed.
  const dpos = duvetGeo.attributes.position as THREE.BufferAttribute;
  const n = new THREE.Vector2(Math.SQRT1_2, -Math.SQRT1_2); // inward from the corner (−x, +z), in (x, z)
  let turned = -1;
  const turndown = (k: number) => {
    if (Math.abs(k - turned) < 1e-3) return;
    turned = k;
    const hw = DUVET.w / 2;
    const hl = DUVET.l / 2;
    const reach = 1.25 * k; // fold line's distance from the corner
    for (let i = 0; i < dpos.count; i++) {
      const x0 = duvetRest[i * 3];
      const z0 = duvetRest[i * 3 + 2];
      let y = 0.03 * Math.cos((x0 / hw) * Math.PI * 0.5); // a soft crown
      let x = x0;
      let z = z0;
      const past = reach - ((x0 + hw) * n.x + (z0 - hl) * n.y);
      if (past > 0) {
        // Mirror across the fold line, lying on top with a soft roll at the crease.
        x = x0 + 2 * past * n.x;
        z = z0 + 2 * past * n.y;
        y += 0.05 + Math.min(past, 0.14) * 0.6;
      }
      dpos.setXYZ(i, x, y, z);
    }
    dpos.needsUpdate = true;
    duvetGeo.computeVertexNormals();
  };

  function render(p: number, pointer: Pointer, t: number) {
    // Floors: lighting and fixtures.
    const night = ease(span(p, 0.84, 1.0));
    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.05, 0.9, night);
    veil.opacity = 0.7 * night;
    sun.intensity = 1.1 * (1 - 0.7 * night);
    panGlow.intensity = 4 * fireAmount(p) * (0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 5.1));
    if (spill) spill.opacity = 0.15 + 0.55 * night;
    for (let f = 0; f < FLOORS; f++) {
      const on = Math.max(active(f, p), night * 0.85);
      for (const mat of floorMats[f]) mat.envMapIntensity = 0.1 + 0.5 * on;
      if (f < 4) {
        floorLights[f].spot.intensity = 1 + 60 * on;
        floorLights[f].fill.intensity = 0.5 + 9 * on;
      }
    }
    const warm = (g: THREE.MeshBasicMaterial, k: number) => g.color.setRGB(0.25 + 0.75 * k, (0.25 + 0.75 * k) * 0.81, (0.25 + 0.75 * k) * 0.59);
    for (const g of bayGlow) warm(g, Math.max(0.35, night));
    for (const g of pendantGlow) g.emissiveIntensity = 0.5 + 2.4 * Math.max(active(1, p), active(2, p), night * 0.6);
    for (const s of sconces) warm(s, Math.max(active(2, p), night));
    for (const l of lampGlow) l.emissiveIntensity = 0.2 + 1.6 * Math.max(active(3, p), night * 0.7);
    for (const b of stringBulbs) warm(b, Math.max(active(4, p), night));
    uLit.value = 0.1 + 0.9 * ease(span(p, 0.8, 1.0));
    water.emissiveIntensity = 0.15 + 0.4 * night;
    // Kitchen effects.
    burner.uniforms.uTime.value = t;
    burner.uniforms.uAmount.value = 0.85 * fireAmount(p);
    burner.points.visible = fireAmount(p) > 0.001;
    steamU.uTime.value = t;
    steamU.uAmount.value = steamAmount(p);
    steam.visible = steamAmount(p) > 0.001;
    // The bell gives a little bounce as the lobby comes up; the bed is turned down in the guest room.
    bellTop.scale.y = 1 - 0.12 * Math.sin(span(p, 0.41, 0.45) * Math.PI);
    turndown(ease(span(p, 0.54, 0.64)));

    // Camera.
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const u = (i + ease(span(p, KEYS[i].p, KEYS[i + 1].p))) / (KEYS.length - 1);
    posCurve.getPoint(u, camPos);
    lookCurve.getPoint(u, camLook);
    if (portrait > 1) camPos.lerp(camLook, 1 - portrait);
    const scale = Math.min(1, camPos.distanceTo(camLook) / 4);
    camPos.x += pointer.x * 0.35 * scale;
    camPos.y += pointer.y * 0.18 * scale;
    // Keep the opening close-up (pan and flames) in the free space below and right of the hero copy and form.
    const off = 1 - ease(span(p, 0.1, 0.28));
    camera.setViewOffset(width, height, (width > 900 ? -width * 0.2 : 0) * off, (width > 900 ? -height * 0.3 : -height * 0.24) * off, width, height);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    sky.update(camera);
    renderer.render(scene, camera);
  }

  // Warm up while loading: compile every shader, then draw tiny frames across the scene so all geometry
  // and textures are on the GPU before the first real frame.
  await renderer.compileAsync(scene, camera);
  resize(64, 40);
  for (const p of [0, 0.3, 0.6, 1]) render(p, { x: 0, y: 0 }, 0);

  return {
    resize,
    render,
    // The flames and steam move on their own while they show.
    live: (p) => fireAmount(p) > 0.001 || steamAmount(p) > 0.001,
    debug: { scene, camera, renderer },
    dispose() {
      sky.dispose();
      disposeAll(scene, renderer);
    },
  };
}
