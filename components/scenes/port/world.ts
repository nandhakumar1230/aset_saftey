import * as THREE from "three";
import type { Sky } from "../sky";
import { SKY_GLSL } from "../sky";
import { canvasTexture, slabTexture } from "../util";

/*
 * The port around the logistics scene, in metres (y up). The sea fills x < 0 at y = 0; the quay apron is
 * concrete at y = QUAY for x ≥ 0, its edge running along z. The truck's road leaves the crane along +z,
 * turns inland at TURN and runs along +x to the ASET warehouse door at DOOR. Container stacks fill the
 * yard between the quay and the warehouse.
 */

export const QUAY = 2.6;
export const LANE_X = 13.5; // truck lane between the crane's legs
export const TURN = { z: 150, r: 24 }; // the road turns from +z to +x here
export const ROAD_Z = TURN.z + TURN.r;
export const WAREHOUSE = { x: 250, z0: 110, z1: 250, depth: 80, height: 14 };
export const DOOR = { z: ROAD_Z, w: 5.4, h: 5.2 };

const RED = "#c8161d";

export type PortWorld = ReturnType<typeof buildPortWorld>;

export function buildPortWorld(
  scene: THREE.Scene,
  sky: Sky,
  tex: { concrete: THREE.Texture; asphalt: THREE.Texture; asphaltNor: THREE.Texture; emblem: THREE.Texture },
  opts: { compact: boolean; anisotropy: number },
) {
  const { hazy } = sky;
  const add = <T extends THREE.Object3D>(o: T, cast = true) => {
    o.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = cast;
        c.receiveShadow = true;
      }
    });
    scene.add(o);
    return o;
  };

  // ---------- Sea ----------
  // Sky-reflecting water: a few travelling wave trains perturb the normal, the reflection is the sky photo
  // itself (Fresnel-weighted over a deep green-blue), with a sun glint. `phase` moves the waves with scroll.
  const water = new THREE.ShaderMaterial({
    uniforms: { ...sky.uniforms, phase: { value: 0 }, sunDir: { value: sky.sunDir }, hazeNear: { value: 400 }, hazeFar: { value: 2600 } },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        vWorld = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      #include <common>
      ${SKY_GLSL}
      uniform float phase;
      uniform vec3 sunDir;
      uniform float hazeNear;
      uniform float hazeFar;
      varying vec3 vWorld;
      vec2 wave(vec2 p, vec2 d, float k, float a, float s) {
        float x = dot(p, d) * k + phase * s;
        return d * (a * k * cos(x));
      }
      void main() {
        vec3 toFrag = vWorld - cameraPosition;
        float dist = length(toFrag);
        vec3 V = toFrag / dist;
        vec2 p = vWorld.xz;
        vec2 g = wave(p, normalize(vec2(1.0, 0.35)), 0.21, 0.09, 1.0)
               + wave(p, normalize(vec2(-0.5, 1.0)), 0.37, 0.05, 1.4)
               + wave(p, normalize(vec2(0.8, -0.7)), 0.83, 0.022, 2.1)
               + wave(p, normalize(vec2(-0.2, -1.0)), 1.7, 0.009, 3.3);
        // Ripples calm with distance (they would only shimmer there).
        g *= 1.0 - smoothstep(60.0, 700.0, dist);
        vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 R = reflect(V, N);
        R.y = abs(R.y) + 0.02;
        vec3 refl = skyColor(normalize(R));
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(-V, N), 0.0), 5.0);
        vec3 deep = vec3(0.012, 0.045, 0.06);
        vec3 col = mix(deep, refl * 0.9, fres);
        col += vec3(1.0, 0.9, 0.75) * pow(max(dot(normalize(R), sunDir), 0.0), 400.0) * 6.0;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        vec3 dir = V;
        dir.y = max(dir.y, 0.0);
        float k = smoothstep(hazeNear, hazeFar, dist);
        vec3 haze = sRGBTransferOETF(vec4(skyColor(normalize(dir)), 1.0)).rgb;
        gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, k * k * (3.0 - 2.0 * k));
      }`,
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000).rotateX(-Math.PI / 2), water);
  scene.add(sea);

  // ---------- Quay apron ----------
  // Concrete slabs (the aviation apron's photo texture), one 6 m slab per tile.
  const slab = slabTexture(tex.concrete, opts.anisotropy);
  const APRON = 3000;
  slab.repeat.set(APRON / 6, APRON / 6);
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(APRON, APRON).rotateX(-Math.PI / 2),
    hazy(new THREE.MeshStandardMaterial({ map: slab, color: "#d4d2cc", roughness: 0.95 }), 300, 2400),
  );
  apron.position.set(APRON / 2, QUAY, 0);
  apron.receiveShadow = true;
  scene.add(apron);
  // Quay wall facing the sea: dark, weathered concrete down into the water.
  const wallTex = canvasTexture(512, 128, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "#8d8a84");
    grad.addColorStop(0.55, "#5d5b57");
    grad.addColorStop(1, "#2c2e2c");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = "rgba(0,0,0,0.18)";
    for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 3, 128);
  });
  wallTex.wrapS = THREE.RepeatWrapping;
  wallTex.repeat.set(APRON / 24, 1);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(APRON, QUAY + 4), hazy(new THREE.MeshStandardMaterial({ map: wallTex, roughness: 1 })));
  wall.rotation.y = -Math.PI / 2;
  wall.position.set(0, (QUAY - 4) / 2, 0);
  scene.add(wall);
  // Fenders (black rubber), bollards and the yellow safety line along the edge.
  const rubber = hazy(new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.85 }));
  const steel = hazy(new THREE.MeshStandardMaterial({ color: "#2b2d30", roughness: 0.55, metalness: 0.6 }));
  const yellow = hazy(new THREE.MeshStandardMaterial({ color: "#e2b21c", roughness: 0.7 }));
  const m4 = new THREE.Matrix4();
  const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[]) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((m, i) => im.setMatrixAt(i, m));
    im.computeBoundingSphere();
    return add(im);
  };
  const along = (step: number, from = -600, to = 600) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
  instanced(new THREE.BoxGeometry(0.9, 2.4, 2.2), rubber, along(14).map((z) => m4.clone().makeTranslation(-0.45, QUAY - 1.4, z)));
  instanced(new THREE.CylinderGeometry(0.28, 0.34, 0.75, 12), steel, along(18, -609, 600).map((z) => m4.clone().makeTranslation(0.9, QUAY + 0.37, z)));
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 1200).rotateX(-Math.PI / 2), yellow);
  edge.position.set(2.0, QUAY + 0.02, 0);
  scene.add(edge);
  // Crane rails under each leg line.
  for (const x of [2.5, 24.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 1200), steel);
    rail.position.set(x, QUAY + 0.06, 0);
    rail.receiveShadow = true;
    scene.add(rail);
  }

  // ---------- Roads ----------
  // Asphalt for the truck's route: along the lane, round the corner, and inland to the warehouse.
  const asphaltMat = (len: number, wid: number) => {
    const a = tex.asphalt.clone();
    const n = tex.asphaltNor.clone();
    a.repeat.set(wid / 4, len / 4);
    n.repeat.copy(a.repeat);
    a.needsUpdate = n.needsUpdate = true;
    return hazy(new THREE.MeshStandardMaterial({ map: a, normalMap: n, normalScale: new THREE.Vector2(0.25, 0.25), color: "#a9a8a5", roughness: 1 }), 300, 2400);
  };
  const strip = (w: number, l: number, x: number, z: number, rotY = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l).rotateX(-Math.PI / 2), asphaltMat(l, w));
    m.rotation.y = rotY;
    m.position.set(x, QUAY + 0.012, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  strip(9, TURN.z + 120, LANE_X, (TURN.z - 120) / 2);
  strip(9, WAREHOUSE.x - LANE_X - TURN.r + 10, (LANE_X + TURN.r + WAREHOUSE.x + 10) / 2, ROAD_Z, Math.PI / 2);
  // The corner: a quarter ring between the two strips.
  const ringTex = tex.asphalt.clone();
  ringTex.repeat.set(4, 4);
  ringTex.needsUpdate = true;
  const corner = new THREE.Mesh(
    new THREE.RingGeometry(TURN.r - 4.5, TURN.r + 4.5, 24, 1, Math.PI / 2, Math.PI / 2).rotateX(-Math.PI / 2),
    hazy(new THREE.MeshStandardMaterial({ map: ringTex, color: "#a9a8a5", roughness: 1 })),
  );
  corner.position.set(LANE_X + TURN.r, QUAY + 0.013, TURN.z);
  corner.receiveShadow = true;
  scene.add(corner);
  // Lane edge lines (white) along the straight parts.
  const white = hazy(new THREE.MeshStandardMaterial({ color: "#efefea", roughness: 0.6 }));
  for (const dx of [-4, 4]) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.18, TURN.z + 120).rotateX(-Math.PI / 2), white);
    l.position.set(LANE_X + dx, QUAY + 0.02, (TURN.z - 120) / 2);
    scene.add(l);
    const r = new THREE.Mesh(new THREE.PlaneGeometry(WAREHOUSE.x - LANE_X - TURN.r, 0.18).rotateX(-Math.PI / 2), white);
    r.position.set((LANE_X + TURN.r + WAREHOUSE.x) / 2, QUAY + 0.02, ROAD_Z + dx);
    scene.add(r);
  }

  // ---------- ASET warehouse ----------
  // A modern logistics shed: ribbed light-grey cladding, a red band and the ASET name, loading docks with
  // roller doors, and one open door the truck drives into (a dark interior that swallows it).
  const W = WAREHOUSE;
  const len = W.z1 - W.z0;
  const ribs = canvasTexture(256, 64, (g) => {
    g.fillStyle = "#d9dbdd";
    g.fillRect(0, 0, 256, 64);
    for (let x = 0; x < 256; x += 16) {
      g.fillStyle = "rgba(0,0,0,0.13)";
      g.fillRect(x, 0, 3, 64);
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.fillRect(x + 4, 0, 2, 64);
    }
  });
  ribs.wrapS = ribs.wrapT = THREE.RepeatWrapping;
  const clad = (u: number, v: number) => {
    const t = ribs.clone();
    t.repeat.set(u / 4, v / 4);
    t.needsUpdate = true;
    return hazy(new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.3 }), 300, 2400);
  };
  const house = new THREE.Group();
  const front = new THREE.Mesh(new THREE.PlaneGeometry(len, W.height), clad(len, W.height));
  front.rotation.y = -Math.PI / 2;
  front.position.set(0, W.height / 2, len / 2);
  const back = front.clone();
  back.rotation.y = Math.PI / 2;
  back.position.x = W.depth;
  const sideA = new THREE.Mesh(new THREE.PlaneGeometry(W.depth, W.height), clad(W.depth, W.height));
  sideA.position.set(W.depth / 2, W.height / 2, len);
  const sideB = sideA.clone();
  sideB.rotation.y = Math.PI;
  sideB.position.z = 0;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W.depth + 1, 0.6, len + 1), hazy(new THREE.MeshStandardMaterial({ color: "#9fa3a8", roughness: 0.7, metalness: 0.3 })));
  roof.position.set(W.depth / 2, W.height + 0.3, len / 2);
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.6, len + 1.2), hazy(new THREE.MeshStandardMaterial({ color: RED, roughness: 0.5, metalness: 0.2 })));
  band.position.set(-0.15, W.height - 0.4, len / 2);
  house.add(front, back, sideA, sideB, roof, band);
  // Name and emblem on the front, above the docks.
  const sign = canvasTexture(2048, 256, (g) => {
    g.fillStyle = RED;
    g.font = "700 210px Antonio, 'Arial Narrow', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ASET LOGISTICS", 1024, 140, 1960);
  });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(44, 5.5), hazy(new THREE.MeshStandardMaterial({ map: sign, transparent: true, roughness: 0.5 })));
  signMesh.rotation.y = -Math.PI / 2;
  signMesh.position.set(-0.08, W.height - 4.4, DOOR.z - W.z0 + 26);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), new THREE.MeshBasicMaterial({ map: tex.emblem, transparent: true, depthWrite: false }));
  badge.rotation.y = -Math.PI / 2;
  badge.position.set(-0.1, W.height - 4.4, DOOR.z - W.z0);
  house.add(signMesh, badge);
  // Loading docks: roller doors every 9 m, each with a dock canopy; the open one at DOOR.z.
  const roller = canvasTexture(128, 128, (g) => {
    g.fillStyle = "#c7cacd";
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "rgba(0,0,0,0.16)";
    for (let y = 0; y < 128; y += 8) g.fillRect(0, y, 128, 2);
  });
  const rollerMat = hazy(new THREE.MeshStandardMaterial({ map: roller, roughness: 0.6, metalness: 0.4 }));
  const frameMat = hazy(new THREE.MeshStandardMaterial({ color: "#3a3d42", roughness: 0.6, metalness: 0.5 }));
  // Dark interior seen through the open door; it writes depth, so the truck vanishes into it as it enters.
  const inside = canvasTexture(256, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#1b1d21");
    grad.addColorStop(1, "#0b0c0e");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(255, 236, 200, 0.85)";
    for (const x of [40, 128, 216]) g.fillRect(x - 14, 10, 28, 5);
    g.fillStyle = "rgba(255, 236, 200, 0.12)";
    g.fillRect(0, 200, 256, 56);
  });
  const doors: number[] = [];
  for (let z = DOOR.z - 9 * Math.floor((DOOR.z - W.z0 - 10) / 9); z < W.z1 - 8; z += 9) doors.push(z);
  for (const zz of doors) {
    const open = zz === DOOR.z;
    const d = new THREE.Mesh(
      new THREE.PlaneGeometry(DOOR.w, DOOR.h),
      open ? new THREE.MeshBasicMaterial({ map: inside }) : rollerMat,
    );
    d.rotation.y = -Math.PI / 2;
    d.position.set(-0.05, DOOR.h / 2, zz - W.z0);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, DOOR.w + 0.8), frameMat);
    top.position.set(-0.2, DOOR.h + 0.2, zz - W.z0);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, DOOR.w + 1.6), frameMat);
    canopy.position.set(-1.1, DOOR.h + 1.2, zz - W.z0);
    house.add(d, top, canopy);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, DOOR.h, 0.4), frameMat);
      post.position.set(-0.2, DOOR.h / 2, zz - W.z0 + s * (DOOR.w / 2 + 0.2));
      // Yellow-and-black bumpers either side of every dock.
      const bump = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.2, 0.3), yellow);
      bump.position.set(-0.3, 0.8, zz - W.z0 + s * (DOOR.w / 2 + 0.7));
      house.add(post, bump);
    }
  }
  house.position.set(W.x, QUAY, W.z0);
  add(house);

  // Light masts across the yard.
  const mastGeo = new THREE.CylinderGeometry(0.22, 0.32, 30, 8);
  mastGeo.translate(0, 15, 0);
  const masts = [
    [60, -40],
    [60, 60],
    [140, -40],
    [140, 60],
    [200, 140],
  ].map(([x, z]) => m4.clone().makeTranslation(x, QUAY, z));
  instanced(mastGeo, steel, masts);
  instanced(new THREE.BoxGeometry(2.4, 1.0, 2.4), steel, masts.map((m) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 30.4, 0))));

  return {
    water,
    hazy,
    update(phase: number) {
      water.uniforms.phase.value = phase;
    },
  };
}
