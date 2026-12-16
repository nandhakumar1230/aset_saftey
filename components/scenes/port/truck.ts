import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import { canvasTexture } from "../util";

/*
 * The ASET truck: the MAN TGX tractor unit (port.glb "tractor", "MAN TGX 2010 V8" by DevPoly3D, CC BY 4.0)
 * repainted white, a skeletal container chassis built here, and the ASET-red container ("Classic Shipping
 * Container" by Sebastian.Hamish.W, CC BY 4.0) with the ASET name on both sides. Metres; the tractor faces
 * +z with its origin on the ground between the wheels.
 */

const RED = "#c8161d";
export const BED = 1.35; // chassis bed height: the container's bottom sits here
const KINGPIN_Z = -1.75; // tractor fifth wheel (tractor space)
const TRAILER_AXLES = 4.55; // kingpin to the centre of the trailer's axle pair
const CHASSIS = { front: 0.9, len: 6.6 }; // a 20 ft skeletal chassis, starting 0.9 m ahead of the kingpin

type Part = { pivot: THREE.Group; r: number };

/**
 * A wheel's axle in pivot space. Its vertices spread equally in the wheel's plane, so the axle is the
 * principal direction whose spread differs from the other two: least for a single tyre (a flat disc), most
 * for a twin-wheel axle that spans both sides.
 */
function axleOf(meshes: THREE.Object3D[], pivot: THREE.Object3D) {
  const inv = pivot.matrixWorld.clone().invert();
  const v = new THREE.Vector3();
  const pts: THREE.Vector3[] = [];
  for (const o of meshes) {
    const pos = (o as THREE.Mesh).geometry.attributes.position;
    const step = Math.max(1, Math.floor(pos.count / 2000));
    for (let i = 0; i < pos.count; i += step) pts.push(v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).applyMatrix4(inv).clone());
  }
  const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length);
  const a = [0, 1, 2].map(() => [0, 0, 0]);
  for (const p of pts) {
    const d = [p.x - c.x, p.y - c.y, p.z - c.z];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) a[i][j] += d[i] * d[j] / pts.length;
  }
  // Eigen-decomposition of the symmetric 3×3 covariance (Jacobi rotations); columns of vec are the axes.
  const vec = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  for (let sweep = 0; sweep < 20; sweep++) {
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (Math.abs(a[p][q]) < 1e-12) continue;
      const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]);
      const cs = Math.cos(th);
      const sn = Math.sin(th);
      for (let k = 0; k < 3; k++) {
        const kp = a[k][p];
        const kq = a[k][q];
        a[k][p] = cs * kp - sn * kq;
        a[k][q] = sn * kp + cs * kq;
      }
      for (let k = 0; k < 3; k++) {
        const pk = a[p][k];
        const qk = a[q][k];
        a[p][k] = cs * pk - sn * qk;
        a[q][k] = sn * pk + cs * qk;
      }
      for (let k = 0; k < 3; k++) {
        const kp = vec[k][p];
        const kq = vec[k][q];
        vec[k][p] = cs * kp - sn * kq;
        vec[k][q] = sn * kp + cs * kq;
      }
    }
  }
  const ev = [a[0][0], a[1][1], a[2][2]];
  // The odd one out: the eigenvalue farthest from the mean of the other two.
  const sum = ev[0] + ev[1] + ev[2];
  const gap = (i: number) => Math.abs(ev[i] - (sum - ev[i]) / 2);
  const odd = [0, 1, 2].reduce((best, i) => (gap(i) > gap(best) ? i : best), 0);
  const axle = new THREE.Vector3(vec[0][odd], vec[1][odd], vec[2][odd]).normalize();
  return axle.x < 0 ? axle.negate() : axle;
}

/**
 * Regroup meshes under a pivot at their bounding-box centre so they can spin about x. The source model's
 * front wheels are steered: they are turned straight first (axle onto x), or spinning about x would make
 * them wobble like a coin.
 */
function wheelPivot(meshes: THREE.Object3D[], parent: THREE.Object3D): Part {
  const box = new THREE.Box3();
  meshes.forEach((m) => box.expandByObject(m));
  const c = box.getCenter(new THREE.Vector3());
  const pivot = new THREE.Group();
  pivot.position.copy(c);
  parent.add(pivot);
  pivot.updateMatrixWorld(true);
  const straight = new THREE.Group();
  pivot.add(straight);
  straight.updateMatrixWorld(true);
  meshes.forEach((m) => straight.attach(m));
  straight.quaternion.setFromUnitVectors(axleOf(meshes, pivot), new THREE.Vector3(1, 0, 0));
  pivot.updateMatrixWorld(true);
  const size = new THREE.Box3().setFromObject(pivot).getSize(new THREE.Vector3());
  return { pivot, r: size.y / 2 };
}

/**
 * Most a wheel visibly turns between two frames (radians). The truck covers its ~400 m route in a short
 * scroll, so a wheel can turn many radians per frame, and its lugs and tread then strobe (spinning at random
 * or backwards). Capping the step keeps them reading as a fast roll in the direction of travel.
 */
const MAX_STEP = 0.3;

/** ASET name for the container sides: white Antonio capitals with the emblem. */
function containerLivery(emblem: THREE.Texture) {
  return canvasTexture(1024, 256, (g) => {
    const img = emblem.image as HTMLImageElement;
    g.drawImage(img, 30, 28, 200, 200);
    g.fillStyle = "#ffffff";
    g.font = "700 190px Antonio, 'Arial Narrow', sans-serif";
    g.textBaseline = "middle";
    g.fillText("ASET", 270, 140, 700);
  });
}

export function buildTruck(parts: { tractor: THREE.Object3D; container: THREE.Object3D }, emblem: THREE.Texture) {
  const truck = new THREE.Group(); // positioned at the tractor's rear axle, facing +z
  const tractor = parts.tractor;
  tractor.position.set(0, 0, 0);

  // Paint: glossy white cab (the source's blue "Grey" body material).
  tractor.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    if (mat.name === "tractor:Grey") m.material = new THREE.MeshPhysicalMaterial({ color: "#f3f4f6", roughness: 0.28, metalness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.1 });
    if (mat.name === "tractor:Glass") Object.assign(mat, { color: new THREE.Color("#20262c"), opacity: 0.85, roughness: 0.05, metalness: 0.4 });
    m.castShadow = true;
    m.receiveShadow = true;
  });
  // An ASET number plate over the model's own (which carries its author's name), on the front bumper.
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.14),
    new THREE.MeshStandardMaterial({
      roughness: 0.4,
      map: canvasTexture(512, 120, (g) => {
        g.fillStyle = "#f4f4f2";
        g.fillRect(0, 0, 512, 120);
        g.strokeStyle = "#1a1a1a";
        g.lineWidth = 8;
        g.strokeRect(4, 4, 504, 112);
        g.fillStyle = "#1a1a1a";
        g.font = "700 84px Antonio, 'Arial Narrow', sans-serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("TN 01 ASET", 256, 64, 470);
      }),
    }),
  );
  plate.position.set(0.007, 0.435, 2.49);
  tractor.add(plate);
  // Wheels: rear axle (both sides in one mesh) and the two front wheels, each spinning about its centre.
  // A part's primitives load as meshes named "part", "part_1", "part_2"… (collect each once, outermost).
  const byName = (n: string) => {
    const re = new RegExp(`^${n}(_\\d+)?$`);
    const out: THREE.Object3D[] = [];
    tractor.traverse((o) => {
      if (!re.test(o.name) || !(o as THREE.Mesh).isMesh) return;
      for (let a = o.parent; a; a = a.parent) if (out.includes(a)) return;
      out.push(o);
    });
    return out;
  };
  tractor.updateMatrixWorld(true);
  const rearWheels = byName("wheels-rear");
  const wheels: Part[] = [wheelPivot(rearWheels, tractor), wheelPivot(byName("wheel-a"), tractor), wheelPivot(byName("wheel-b"), tractor)];
  const rearAxleZ = wheels[0].pivot.position.z;
  // The truck group's origin is the tractor's rear axle on the ground.
  tractor.position.z = -rearAxleZ;
  truck.add(tractor);

  // Trailer: articulates about the kingpin; its own origin is the kingpin on the ground, facing +z.
  const trailer = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: "#2a2c30", roughness: 0.5, metalness: 0.6 });
  const darkRubber = new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.9 });
  const lamp = new THREE.MeshStandardMaterial({ color: "#d01818", emissive: "#a00000", emissiveIntensity: 0.6 });
  const box = (w: number, h: number, l: number, x: number, y: number, z: number, mat: THREE.Material = steel) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mat);
    m.position.set(x, y, z);
    trailer.add(m);
    return m;
  };
  const zFront = CHASSIS.front;
  const zBack = zFront - CHASSIS.len;
  for (const x of [-0.5, 0.5]) box(0.16, 0.36, CHASSIS.len, x, BED - 0.24, (zFront + zBack) / 2); // main beams
  for (let z = zFront - 0.3; z > zBack; z -= 1.5) box(2.44, 0.12, 0.14, 0, BED - 0.06, z); // crossmembers / container rests
  box(2.44, 0.32, 0.22, 0, BED - 0.2, zFront - 0.1); // front bolster
  box(2.44, 0.32, 0.22, 0, BED - 0.2, zBack + 0.1); // rear bolster
  box(2.3, 0.18, 0.12, 0, 0.75, zBack + 0.05); // underrun bar
  for (const x of [-1.05, 1.05]) box(0.32, 0.12, 0.04, x, 0.95, zBack - 0.02, lamp); // tail lamps
  for (const x of [-0.85, 0.85]) box(0.1, BED - 0.5, 0.1, x, (BED - 0.5) / 2 + 0.25, -1.2); // landing legs
  // Axles: two copies of the tractor's rear axle (tyres, rims, hubs) under mudguards.
  const trailerWheels: Part[] = [];
  // (Compressed meshes keep their dequantisation in their own transforms, so copies keep them as they are.)
  for (const dz of [-0.62, 0.62]) {
    const pivot = wheels[0].pivot.clone();
    pivot.position.set(0, wheels[0].r, -TRAILER_AXLES + dz);
    trailer.add(pivot);
    trailerWheels.push({ pivot, r: wheels[0].r });
  }

  // Mudguards over each wheel set.
  for (const x of [-0.92, 0.92]) box(0.62, 0.05, 2.5, x, 2 * wheels[0].r + 0.1, -TRAILER_AXLES, darkRubber);

  // The container (long axis x in the model) turned to run along the trailer, with the ASET livery.
  const container = parts.container;
  container.rotation.y = Math.PI / 2;
  const cRed = new THREE.MeshStandardMaterial({ color: RED, roughness: 0.55, metalness: 0.35 });
  container.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const src = m.material as THREE.MeshStandardMaterial;
    Object.assign(cRed, { map: src.map, normalMap: src.normalMap, roughnessMap: src.roughnessMap, metalnessMap: src.metalnessMap });
    m.material = cRed;
    m.castShadow = true;
    m.receiveShadow = true;
  });
  // Livery decals, made with the container at the origin (container space = world space).
  container.updateMatrixWorld(true);
  const target = (() => {
    let mesh: THREE.Mesh | undefined;
    container.traverse((o) => !mesh && (o as THREE.Mesh).isMesh && (mesh = o as THREE.Mesh));
    return mesh!;
  })();
  const livery = containerLivery(emblem);
  const decalMat = new THREE.MeshStandardMaterial({ map: livery, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, roughness: 0.55 });
  const decals = new THREE.Group();
  for (const sx of [1, -1]) {
    // After the turn the container's sides face ±x; project onto each, thin enough to miss the far side.
    const geo = new DecalGeometry(target, new THREE.Vector3(sx * 1.22, 1.45, 0), new THREE.Euler(0, (sx * Math.PI) / 2, 0), new THREE.Vector3(4.4, 1.1, 0.5));
    const d = new THREE.Mesh(geo, decalMat);
    d.renderOrder = 1;
    decals.add(d);
  }
  const cargo = new THREE.Group(); // container + livery, origin at the container's bottom centre
  cargo.add(container, decals);

  truck.add(trailer);
  trailer.position.z = KINGPIN_Z - rearAxleZ; // kingpin, relative to the rear axle

  /** Where the cargo sits on the trailer (trailer space): centred on the chassis, on the bed. */
  const cargoSeat = new THREE.Vector3(0, BED, (zFront + zBack) / 2);
  let rolled = 0; // distance at the last roll()
  let angle = 0; // shown rotation of the rear wheels

  return {
    truck,
    tractor,
    trailer,
    cargo,
    cargoSeat,
    kingpin: KINGPIN_Z - rearAxleZ,
    trailerAxles: TRAILER_AXLES,
    /** Spin all wheels for distance travelled s (metres), at most MAX_STEP per call (see above). */
    roll(s: number) {
      const step = THREE.MathUtils.clamp((s - rolled) / wheels[0].r, -MAX_STEP, MAX_STEP);
      rolled = s;
      angle = (angle + step) % (2 * Math.PI);
      for (const w of [...wheels, ...trailerWheels]) w.pivot.rotation.x = (angle * wheels[0].r) / w.r;
    },
  };
}

export type Truck = ReturnType<typeof buildTruck>;
