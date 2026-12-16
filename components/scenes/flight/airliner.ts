import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/*
 * The ASET airliner: "Airbus A320-200" by Dlourine (CC BY 4.0, credited in the footer), simplified to
 * about half its triangles and compressed with meshopt into public/assets/3d/a320.glb (scripts/3d) and painted here in an ASET livery: red tail carrying the
 * emblem, red engine cowls and "ASET" titles. Scene units: the fuselage is 12 long, nose towards +Z, up
 * +Y, and the plane's origin is on the ground at the main wheels, so rotation lifts the nose about them.
 */

const LENGTH = 12;
const RED = "#c8161d";

// Part selectors, in the model file's coordinates (nose −X, tail +X, Y up, wheels down to y ≈ −0.3).
type Box = { min: THREE.Vector3; max: THREE.Vector3 };
const isFuselage = (b: Box) => b.max.x - b.min.x > 150;
const isFin = (b: Box) => b.min.y > 24 && b.max.y > 50 && b.max.z - b.min.z < 6;
const isCowl = (b: Box) => b.min.x > -21 && b.max.x < -3 && b.max.z - b.min.z > 55 && b.max.y < 15;
const inBox = (b: Box, lo: number[], hi: number[]) =>
  b.min.x >= lo[0] && b.min.y >= lo[1] && b.min.z >= lo[2] && b.max.x <= hi[0] && b.max.y <= hi[1] && b.max.z <= hi[2];
const NOSE_GEAR = { lo: [-54, -1, -2.5], hi: [-46, 10, 2.5], pivot: new THREE.Vector3(-50, 10, 0) };
const MAIN_GEAR = { lo: [6, -1, -23], hi: [14.5, 15, 23], pivot: new THREE.Vector3(10, 14, 0) };

function titleTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = RED;
  g.font = "700 220px Antonio, 'Arial Narrow', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 140, 480);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * Merge every mesh under `root` that shares a material into one mesh in root's space (the source has ~190
 * separate parts: one draw each, times every parked copy). Meshes inside `keep` (the retracting gear) stay
 * as they are. Compressed attributes are expanded to floats so the baked transforms keep their precision.
 */
function mergeStatic(root: THREE.Object3D, keep: THREE.Object3D[]) {
  root.updateMatrixWorld(true);
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  // Materials that look the same (many source parts carry their own copy) count as one.
  const look = (m: THREE.Material) => {
    const s = m as THREE.MeshPhysicalMaterial;
    return [m.type, s.color?.getHexString(), s.emissive?.getHexString(), s.roughness, s.metalness, s.clearcoat, s.map?.uuid, s.normalMap?.uuid, m.transparent, m.opacity, m.side].join("|");
  };
  const groups = new Map<string, THREE.Mesh[]>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material)) return;
    for (let a: THREE.Object3D | null = m.parent; a && a !== root; a = a.parent) if (keep.includes(a)) return;
    const k = look(m.material);
    const list = groups.get(k) ?? [];
    list.push(m);
    groups.set(k, list);
  });
  for (const meshes of groups.values()) {
    const material = meshes[0].material as THREE.Material;
    if (meshes.length < 2) continue;
    const names = ["position", "normal", "uv"].filter((n) => meshes.every((m) => m.geometry.getAttribute(n)));
    const parts = meshes.map((m) => {
      const src = m.geometry;
      const g = new THREE.BufferGeometry();
      for (const n of names) {
        const a = src.getAttribute(n);
        const out = new Float32Array(a.count * a.itemSize);
        for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
        g.setAttribute(n, new THREE.BufferAttribute(out, a.itemSize));
      }
      const count = src.getAttribute("position").count;
      const index = src.index ? Array.from(src.index.array) : Array.from({ length: count }, (_, i) => i);
      const rel = new THREE.Matrix4().multiplyMatrices(toRoot, m.matrixWorld);
      // A mirrored transform turns faces inside out: swap each triangle's winding back.
      if (rel.determinant() < 0) for (let i = 0; i < index.length; i += 3) [index[i + 1], index[i + 2]] = [index[i + 2], index[i + 1]];
      g.setIndex(index);
      g.applyMatrix4(rel);
      return g;
    });
    const merged = new THREE.Mesh(mergeGeometries(parts), material);
    merged.castShadow = true;
    merged.receiveShadow = true;
    root.add(merged);
    parts.forEach((g) => g.dispose());
    for (const m of meshes) {
      m.removeFromParent();
      m.geometry.dispose();
    }
  }
}

export type Airliner = Awaited<ReturnType<typeof loadAirliner>>;

export async function loadAirliner(url: string, emblem: THREE.Texture) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
  const model = gltf.scene;
  model.updateMatrixWorld(true);

  const meshes: THREE.Mesh[] = [];
  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const boxes = new Map(meshes.map((m) => [m, new THREE.Box3().setFromObject(m)]));
  const fuselage = meshes.find((m) => isFuselage(boxes.get(m)!))!;
  const fin = meshes.find((m) => isFin(boxes.get(m)!));

  // Paint: glossy white with a clearcoat, and ASET red on the fin and engine cowls. Double-sided like every
  // material in the source model, which relies on it: its left side is a mirrored copy turned inside out
  // (the near engine cowl and the fin's left skin face inwards), so single-sided paint left that engine open.
  const paint = new THREE.MeshPhysicalMaterial({ color: "#f4f5f7", roughness: 0.3, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const red = new THREE.MeshPhysicalMaterial({ color: RED, roughness: 0.3, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.1, side: THREE.DoubleSide });
  const nose = new THREE.Group();
  const main = new THREE.Group();
  for (const m of meshes) {
    const b = boxes.get(m)!;
    const mat = m.material as THREE.MeshStandardMaterial;
    const white = mat.color && mat.color.r > 0.9 && mat.color.g > 0.9 && mat.color.b > 0.9;
    if (m === fin || isCowl(b)) m.material = red;
    else if (white) m.material = paint;
    m.castShadow = true;
    m.receiveShadow = true;
  }

  // Landing gear, regrouped (world transforms kept) under pivots at the top of each leg.
  for (const [group, spec] of [[nose, NOSE_GEAR], [main, MAIN_GEAR]] as const) {
    group.position.copy(spec.pivot);
    model.add(group);
    group.updateMatrixWorld(true);
    for (const m of meshes) if (inBox(boxes.get(m)!, spec.lo, spec.hi)) group.attach(m);
  }

  // Orient and scale into scene units: nose to +Z, fuselage LENGTH long, main wheels at the origin.
  const fb = boxes.get(fuselage)!;
  const scale = LENGTH / (fb.max.x - fb.min.x);
  model.rotation.y = Math.PI / 2;
  model.scale.setScalar(scale);
  model.position.set(0, 0.3 * scale, 10 * scale);
  const plane = new THREE.Group();
  plane.add(model);
  plane.updateMatrixWorld(true);

  // Livery decals, made while the plane sits at the origin so world space equals the plane's space.
  // Each projects along X onto one side (sx = +1 or −1) and only onto side-facing faces on that side of the
  // centreline, so thin parts like the fin get paint on the near skin alone. (Which side a face lies on, not
  // which way it points: the model's left skins are inside out.)
  const facing = (target: THREE.Mesh, sx: number) => {
    const geo = target.geometry.index ? target.geometry.toNonIndexed() : target.geometry.clone();
    const pos = geo.attributes.position;
    const keep: number[] = [];
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const nrm = new THREE.Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i).applyMatrix4(target.matrixWorld);
      b.fromBufferAttribute(pos, i + 1).applyMatrix4(target.matrixWorld);
      c.fromBufferAttribute(pos, i + 2).applyMatrix4(target.matrixWorld);
      nrm.subVectors(c, b).cross(a.clone().sub(b)).normalize();
      if (Math.abs(nrm.x) > 0.08 && (a.x + b.x + c.x) * sx > 0) for (let k = 0; k < 3; k++) keep.push(i + k);
    }
    const out = new THREE.BufferGeometry();
    for (const [name, attr] of Object.entries(geo.attributes)) {
      const src = attr as THREE.BufferAttribute;
      // Attributes are quantized (meshopt); getComponent de-normalizes, so copy into plain floats.
      const arr = new Float32Array(keep.length * src.itemSize);
      keep.forEach((v, j) => {
        for (let k = 0; k < src.itemSize; k++) arr[j * src.itemSize + k] = src.getComponent(v, k);
      });
      out.setAttribute(name, new THREE.BufferAttribute(arr, src.itemSize));
    }
    const m = new THREE.Mesh(out);
    m.matrixWorld.copy(target.matrixWorld);
    m.matrixAutoUpdate = false;
    return m;
  };
  const decal = (target: THREE.Mesh, at: THREE.Vector3, size: THREE.Vector3, sx: 1 | -1, map: THREE.Texture) => {
    const geo = new DecalGeometry(facing(target, sx), at, new THREE.Euler(0, (sx * Math.PI) / 2, 0), size);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhysicalMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, roughness: 0.3, clearcoat: 0.8, side: THREE.DoubleSide }),
    );
    mesh.renderOrder = 1;
    plane.add(mesh);
  };
  // Model z becomes the plane's x (rotation.y = π/2).
  const at = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(model.matrixWorld);
  const titles = titleTexture("ASET");
  for (const sx of [1, -1] as const) {
    decal(fuselage, at(-36, 15.6, sx * 9.6), new THREE.Vector3(1.8, 0.9, 1.4), sx, titles);
    // Centred in the largest circle that fits the swept fin (measured from the model: leading edge
    // x ≈ 78 and trailing edge x ≈ 97 at y ≈ 39.5, root at y ≈ 30), with a little paint showing around it.
    if (fin) decal(fin, at(88.8, 39.5, 0), new THREE.Vector3(14 * scale, 14 * scale, 1), sx, emblem);
  }

  // Fewer draw calls: the static parts merge into one mesh per material; the gear stays separate.
  mergeStatic(model, [nose, main]);
  mergeStatic(nose, []);
  mergeStatic(main, []);

  /** Gear position: 0 down … 1 retracted (folded up into the wheel wells). */
  const setGear = (k: number) => {
    for (const g of [nose, main]) {
      // Squashed gear parts overlap and flicker, so they fold quickly and disappear halfway.
      g.scale.y = 1 - 0.95 * Math.min(1, k * 2);
      g.visible = k < 0.5;
    }
  };

  return { plane, setGear };
}
