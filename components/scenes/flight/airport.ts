import * as THREE from "three";

/*
 * Airport buildings and apron for the hero flight scene (scene units are 3.13 m; the runway is x = 0, the
 * parallel taxiway x = 46). Across the taxiway: a concrete apron with four stands, a glass-fronted
 * terminal with jet bridges, a control tower, hangars and light masts. Everything sits on the +X side, the
 * backdrop to the camera's opening view. `hazy` blends distant surfaces into the sky photo (world.ts).
 */

type Hazy = <M extends THREE.MeshStandardMaterial>(mat: M, near?: number, far?: number) => M;

export const STANDS = [-20, 30, 80, 130]; // z of each stand
const TERMINAL_X = 159; // the terminal's glass front faces the runway (−X)

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function buildAirport(scene: THREE.Scene, hazy: Hazy, emblem: THREE.Texture) {
  const add = (o: THREE.Object3D) => {
    o.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });
    scene.add(o);
    return o;
  };
  const concreteWall = hazy(new THREE.MeshStandardMaterial({ color: "#d7d8da", roughness: 0.85 }));
  const metal = hazy(new THREE.MeshStandardMaterial({ color: "#b9bec5", roughness: 0.45, metalness: 0.7 }));
  const darkMetal = hazy(new THREE.MeshStandardMaterial({ color: "#4a4f57", roughness: 0.5, metalness: 0.6 }));
  const red = hazy(new THREE.MeshStandardMaterial({ color: "#c8161d", roughness: 0.45, metalness: 0.2 }));

  // Curtain-wall glass: a coarse, softened mullion grid (fine lines shimmer as the camera moves) over a
  // slightly blue, semi-matte glass that still picks up the real sky.
  const glassGrid = canvasTexture(512, 256, (g) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, 512, 256);
    g.filter = "blur(3px)";
    g.fillStyle = "#59606a";
    for (let x = 0; x < 512; x += 128) g.fillRect(x - 6, -10, 12, 276);
    g.fillRect(-10, 122, 532, 10);
  });
  glassGrid.wrapS = glassGrid.wrapT = THREE.RepeatWrapping;
  const glass = (repeatX: number, repeatY: number) => {
    const map = glassGrid.clone();
    map.repeat.set(repeatX, repeatY);
    map.needsUpdate = true;
    return hazy(new THREE.MeshPhysicalMaterial({ map, color: "#9fb3c6", metalness: 0.6, roughness: 0.22, envMapIntensity: 1.1 }));
  };

  // Terminal: long, low concrete block with a full-height glass front, a cantilevered roof with a red
  // fascia, the ASET emblem and name, and jet bridges out to the stands.
  const terminal = new THREE.Group();
  const LEN = 280;
  const body = new THREE.Mesh(new THREE.BoxGeometry(26, 10, LEN), concreteWall);
  body.position.set(13, 5, 0);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(LEN, 8.4), glass(LEN / 9, 1));
  front.rotation.y = -Math.PI / 2;
  front.position.set(-0.05, 4.4, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(32, 0.9, LEN + 6), metal);
  roof.position.set(11, 10.4, 0);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.2, LEN + 6), red);
  fascia.position.set(-5.2, 10.4, 0);
  terminal.add(body, front, roof, fascia);
  const sign = canvasTexture(1024, 256, (g) => {
    g.fillStyle = "#c8161d";
    g.font = "700 200px Antonio, 'Arial Narrow', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ASET FLYING SCHOOL", 512, 140, 1000);
  });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), hazy(new THREE.MeshStandardMaterial({ map: sign, transparent: true, roughness: 0.5 })));
  signMesh.rotation.y = -Math.PI / 2;
  signMesh.position.set(-0.8, 14, 55);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ map: emblem, transparent: true, depthWrite: false }));
  badge.rotation.y = -Math.PI / 2;
  badge.position.set(-0.8, 14, 27);
  terminal.add(signMesh, badge);
  for (const z of STANDS) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(15, 2.6, 2.4), metal);
    bridge.position.set(-7.5, 4.6, z + 1.3);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 3.4, 8), darkMetal);
    leg.position.set(-12, 1.7, z + 1.3);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3, 3), darkMetal);
    cab.position.set(-15.4, 4.6, z + 1.3);
    terminal.add(bridge, leg, cab);
  }
  terminal.position.set(TERMINAL_X, 0, (STANDS[0] + STANDS[STANDS.length - 1]) / 2);
  add(terminal);

  // Control tower: concrete shaft, glass cab, red-trimmed roof and a mast.
  const tower = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 30, 32), concreteWall);
  shaft.position.y = 15;
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 4.4, 1.6, 32), concreteWall);
  deck.position.y = 30.6;
  const cabGlass = new THREE.Mesh(new THREE.CylinderGeometry(5.4, 4.8, 4.4, 32, 1, true), glass(10, 1));
  cabGlass.position.y = 33.6;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.2, 1, 32), red);
  cap.position.y = 36.3;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 7, 8), darkMetal);
  mast.position.y = 40.3;
  tower.add(shaft, deck, cabGlass, cap, mast);
  tower.position.set(110, 0, 250);
  add(tower);

  // Hangars: metal-clad with arched roofs, big doors facing the runway, near the runway's start.
  const doorTex = canvasTexture(512, 256, (g) => {
    g.fillStyle = "#c2c7ce";
    g.fillRect(0, 0, 512, 256);
    g.filter = "blur(2px)";
    g.fillStyle = "#9ba1aa";
    for (let x = 0; x < 512; x += 64) g.fillRect(x - 4, -10, 8, 240);
    g.filter = "none";
    g.fillStyle = "#c8161d";
    g.fillRect(0, 222, 512, 14);
  });
  for (const z of [-140, -96]) {
    const h = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(34, 11, 40), metal);
    walls.position.set(17, 5.5, 0);
    const arch = new THREE.Mesh(new THREE.CylinderGeometry(20, 20, 34, 40, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2), metal);
    arch.scale.set(1, 0.3, 1);
    arch.position.set(17, 11, 0);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(36, 10.4), hazy(new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.5, metalness: 0.5 })));
    door.rotation.y = -Math.PI / 2;
    door.position.set(-0.05, 5.2, 0);
    h.add(walls, arch, door);
    h.position.set(96, 0, z);
    add(h);
  }

  // Apron light masts.
  for (const z of [-45, 5, 55, 105, 155]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 16, 8), darkMetal);
    pole.position.set(147, 8, z);
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2.4), darkMetal);
    head.position.set(147, 16.2, z);
    add(pole);
    add(head);
  }

  // Apron markings: yellow lead-in lines from the taxiway to each stand, with stop bars and stand numbers.
  const yellow = hazy(new THREE.MeshStandardMaterial({ color: "#e8b21a", roughness: 0.7 }));
  const line = (x0: number, x1: number, z: number, w = 0.35) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, w).rotateX(-Math.PI / 2), yellow);
    m.position.set((x0 + x1) / 2, 0.025, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  STANDS.forEach((z, i) => {
    line(50, 146, z);
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 5).rotateX(-Math.PI / 2), yellow);
    bar.position.set(141, 0.026, z);
    scene.add(bar);
    const num = canvasTexture(128, 128, (g) => {
      g.fillStyle = "#e8b21a";
      g.font = "700 96px Arial, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(i + 1), 64, 70);
    });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(3, 3).rotateX(-Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ map: num, transparent: true, depthWrite: false })));
    label.rotation.z = Math.PI / 2;
    label.position.set(120, 0.027, z + 4);
    scene.add(label);
  });
  // Taxiway centreline (yellow), along the parallel taxiway.
  const taxi = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 960).rotateX(-Math.PI / 2), yellow);
  taxi.position.set(46, 0.024, 440);
  scene.add(taxi);
}

/**
 * Parked aircraft as instances of the hero plane: one InstancedMesh per part, so four parked A320s cost the
 * draw calls of one. `plane` must be at the origin (identity transform) when this is called.
 */
export function parkAircraft(scene: THREE.Scene, plane: THREE.Object3D, transforms: THREE.Matrix4[]) {
  plane.updateMatrixWorld(true);
  const group = new THREE.Group();
  plane.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !o.visible) return;
    const inst = new THREE.InstancedMesh(mesh.geometry, mesh.material, transforms.length);
    transforms.forEach((t, i) => inst.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(t, mesh.matrixWorld)));
    // The shadow map only covers the hero plane's surroundings, so parked aircraft never show a shadow:
    // casting would only add them to every shadow pass.
    inst.castShadow = false;
    inst.receiveShadow = true;
    inst.renderOrder = mesh.renderOrder;
    inst.computeBoundingSphere();
    group.add(inst);
  });
  scene.add(group);
  return group;
}
