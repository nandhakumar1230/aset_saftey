import * as THREE from "three";
import { createSky } from "../sky";
import { canvasTexture, createRenderer, disposeAll, ease, heroPixelRatio, loadGLB, loadTexture, span, type HeroScene, type Pointer, type SceneOptions } from "../util";

/*
 * Commerce hero scene, "From Classroom to Boardroom": an open ledger and a calculator on a desk in a lecture
 * hall. Four stacks of books, CA, CMA, CS and ACCA, build up one after another in front of the chalkboard as
 * a staircase; the camera climbs it, step by step, to the boardroom on the mezzanine above, where an ASET
 * nameplate waits at the end of the table and the city lights up at dusk behind the glass. Scroll progress p:
 *   0.00–0.14  close on the ledger and calculator (the calculator totals up);
 *   0.12–0.46  the four stacks build, book by book (pulling back to the hall);
 *   0.46–0.80  climbing over the stacks' tops;
 *   0.80–1.00  at the head of the boardroom table, the city lit at dusk.
 * Models (commerce.glb): school desk, desk lamp, armchair and plant from Poly Haven (CC0); the rest is built
 * here. Metres, y up; the hall looks towards −z, where the glass wall faces the sunset.
 */

const RED = "#c8161d";
const STACKS = [
  { label: "CA", name: "Chartered Accountancy", h: 1.2, colors: ["#7d1418", "#2c3e5c", "#5a3b26"] },
  { label: "CMA", name: "Cost & Management Accountancy", h: 1.95, colors: ["#23402f", "#7d1418", "#3b3f46"] },
  { label: "CS", name: "Company Secretaryship", h: 2.7, colors: ["#2c3e5c", "#5a3b26", "#6b5a2a"] },
  { label: "ACCA", name: "Association of Chartered Certified Accountants", h: 3.45, colors: ["#3b3f46", "#23402f", "#7d1418"] },
];
const STACK_X = 0.45;
const STACK_Z = (i: number) => -1.25 - i * 0.92;
const STACK_W = 1.05;
const STACK_D = 0.82;
const CARD_Z = STACK_D * 0.47 + 0.012; // the label card's offset in front of a stack's centre
const MEZZ_Y = STACKS[3].h; // the top step is flush with the boardroom floor
const MEZZ_Z = STACK_Z(3) - STACK_D / 2; // front edge of the mezzanine
const WALL_Z = -11.5; // glass wall
const CEIL_Y = 8;
const BUILD = [0.12, 0.2, 0.28, 0.36].map((a) => [a, a + 0.11]); // when each stack builds

export async function createCommerceScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<HeroScene> {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const [sky, gltf, emblem] = await Promise.all([
    createSky(scene, renderer, {
      sky: "/assets/3d/commerce-sky.webp",
      skyCompact: "/assets/3d/commerce-sky-m.webp",
      env: "/assets/3d/commerce-sky-env.hdr",
      yaw: -2.2, // the sunset glow straight out of the glass wall (−z)
      compact: opts.compact,
      envIntensity: 0.32,
    }),
    loadGLB(opts.compact ? "/assets/3d/commerce-m.glb" : "/assets/3d/commerce.glb"),
    loadTexture(opts.emblemUrl, renderer),
  ]);
  const { hazy } = sky;
  const model = gltf.scene;
  const part = (name: string) => model.getObjectByName(name)!;
  const shadowed = <T extends THREE.Object3D>(o: T, cast = true) => {
    o.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = cast;
        c.receiveShadow = true;
      }
    });
    return o;
  };
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  // ---------- The hall ----------
  // Warm timber floor (planks drawn), panelled side walls, a dark ceiling; the front wall below the
  // mezzanine carries the chalkboard.
  const planks = canvasTexture(512, 512, (g) => {
    for (let i = 0; i < 8; i++) {
      const l = 30 + ((i * 37) % 11);
      g.fillStyle = `hsl(24, 32%, ${l}%)`;
      g.fillRect(0, i * 64, 512, 64);
      g.fillStyle = "rgba(0,0,0,0.25)";
      g.fillRect(0, i * 64, 512, 2);
      g.fillRect(((i * 197) % 512) | 0, i * 64, 2, 64);
      for (let k = 0; k < 14; k++) {
        g.fillStyle = `rgba(${k % 2 ? "255,230,200" : "40,20,10"},0.05)`;
        g.fillRect(0, i * 64 + 4 + k * 4, 512, 1.5);
      }
    }
  });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
  planks.repeat.set(9, 9);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: planks, roughness: 0.55 }));
  floor.position.set(0, 0, -2);
  floor.receiveShadow = true;
  scene.add(floor);
  const wallMat = new THREE.MeshStandardMaterial({ color: "#4a3426", roughness: 0.7 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: "#1d1a18", roughness: 0.9 });
  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  };
  box(0.3, CEIL_Y, 20, wallMat, -9, CEIL_Y / 2, -2).receiveShadow = true;
  box(0.3, CEIL_Y, 20, wallMat, 9.5, CEIL_Y / 2, -2).receiveShadow = true;
  box(20, CEIL_Y, 0.3, wallMat, 0, CEIL_Y / 2, 7);
  box(20, 0.3, 20, ceilMat, 0, CEIL_Y + 0.15, -2);
  // Ceiling downlights over the hall.
  const downMat = new THREE.MeshBasicMaterial({ color: "#ffe2b8" });
  for (const x of [-4.5, 0, 4.5]) for (const z of [-2, 2.5]) box(0.5, 0.04, 0.5, downMat, x, CEIL_Y - 0.02, z);

  // Front wall with the chalkboard (a T-account and the accounting equation, chalked).
  const front = box(18.5, MEZZ_Y, 0.3, new THREE.MeshStandardMaterial({ color: "#d9d2c5", roughness: 0.85 }), 0.25, MEZZ_Y / 2, MEZZ_Z - 0.2);
  front.receiveShadow = true;
  const chalk = canvasTexture(1024, 512, (g) => {
    g.fillStyle = "#24362c";
    g.fillRect(0, 0, 1024, 512);
    const smudge = g.createRadialGradient(500, 260, 40, 500, 260, 560);
    smudge.addColorStop(0, "rgba(255,255,255,0.06)");
    smudge.addColorStop(1, "rgba(0,0,0,0.12)");
    g.fillStyle = smudge;
    g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = g.fillStyle = "rgba(240,240,232,0.85)";
    g.lineWidth = 4;
    g.font = "44px 'Comic Sans MS', 'Chalkboard', cursive";
    g.fillText("Assets = Liabilities + Capital", 60, 90);
    // T-account
    g.beginPath();
    g.moveTo(80, 190);
    g.lineTo(520, 190);
    g.moveTo(300, 190);
    g.lineTo(300, 440);
    g.stroke();
    g.font = "36px 'Comic Sans MS', 'Chalkboard', cursive";
    g.fillText("Cash A/c", 230, 175);
    g.fillText("Dr", 90, 235);
    g.fillText("Cr", 470, 235);
    g.font = "30px 'Comic Sans MS', 'Chalkboard', cursive";
    g.fillText("To Capital  5,00,000", 92, 290);
    g.fillText("To Sales    1,20,000", 92, 340);
    g.fillText("By Rent     40,000", 316, 290);
    g.fillText("By Wages    25,000", 316, 340);
    g.font = "40px 'Comic Sans MS', 'Chalkboard', cursive";
    g.fillText("CA · CMA · CS · ACCA", 600, 220);
    g.font = "32px 'Comic Sans MS', 'Chalkboard', cursive";
    g.fillText("Debit what comes in,", 620, 320);
    g.fillText("credit what goes out.", 620, 365);
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.9 }));
  board.position.set(-3.6, 1.85, MEZZ_Z - 0.04);
  const frame = box(5.8, 2.3, 0.05, new THREE.MeshStandardMaterial({ color: "#6b4a2c", roughness: 0.6 }), -3.6, 1.85, MEZZ_Z - 0.06);
  frame.receiveShadow = true;
  scene.add(board);

  // ---------- Desks ----------
  const desk = part("desk");
  const deskTop = new THREE.Box3().setFromObject(desk).max.y;
  const desks = new THREE.Group();
  // The neighbours sit a little apart so none of them reaches into the opening close-up (which sits under
  // the hero copy).
  for (const [x, z] of [[0, 0], [-2.2, 0], [1.8, 0], [-4.1, 0], [3.6, 0], [-2.2, 1.6], [0, 1.9], [1.8, 1.6], [-5.8, 0.2], [5.4, 0.2]]) {
    const d = x === 0 && z === 0 ? desk : desk.clone();
    d.position.set(x, 0, z);
    desks.add(d);
  }
  scene.add(shadowed(desks));
  const lamp = part("lamp");
  lamp.scale.setScalar(0.55);
  // On the next desk to the right: in the hall shots, but clear of the opening close-up and the hero copy.
  lamp.position.set(1.8 + 0.25, deskTop, -0.14);
  lamp.rotation.y = -0.6;
  scene.add(shadowed(lamp));
  const plant = part("plant");
  plant.scale.setScalar(0.6);
  plant.position.set(0.32, deskTop, -0.2);
  scene.add(shadowed(plant));

  // The open ledger: two ruled pages (curving up to the spine) on a green cloth cover.
  const ledgerTex = canvasTexture(1024, 720, (g) => {
    g.fillStyle = "#f4efe2";
    g.fillRect(0, 0, 1024, 720);
    for (const ox of [0, 512]) {
      g.strokeStyle = "rgba(70,110,160,0.45)";
      g.lineWidth = 1.5;
      for (let y = 110; y < 690; y += 26) {
        g.beginPath();
        g.moveTo(ox + 24, y);
        g.lineTo(ox + 488, y);
        g.stroke();
      }
      g.strokeStyle = "rgba(200,22,29,0.6)";
      g.lineWidth = 2;
      for (const x of [80, 300, 340, 488]) {
        g.beginPath();
        g.moveTo(ox + x, 80);
        g.lineTo(ox + x, 690);
        g.stroke();
      }
      g.fillStyle = "#3a3a48";
      g.font = "600 22px Georgia, serif";
      g.fillText(ox ? "Cr." : "Dr.", ox + 30, 70);
      g.fillText("Particulars", ox + 140, 100);
      g.fillText("₹", ox + 400, 100);
      g.font = "italic 21px Georgia, serif";
      const rows = ox
        ? [["Apr 3", "By Purchases", "48,500"], ["Apr 9", "By Rent", "40,000"], ["Apr 15", "By Wages", "25,000"], ["Apr 22", "By Bank", "1,10,000"], ["Apr 30", "By Balance c/d", "4,21,500"]]
        : [["Apr 1", "To Capital", "5,00,000"], ["Apr 6", "To Sales", "1,20,000"], ["Apr 18", "To Debtors", "25,000"]];
      rows.forEach(([d, t, a], i) => {
        const y = 154 + i * 52;
        g.fillText(d, ox + 26, y);
        g.fillText(t, ox + 92, y);
        g.fillText(a, ox + 352, y);
      });
    }
    const gutter = g.createLinearGradient(472, 0, 552, 0);
    gutter.addColorStop(0, "rgba(0,0,0,0)");
    gutter.addColorStop(0.5, "rgba(60,40,20,0.35)");
    gutter.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gutter;
    g.fillRect(472, 0, 80, 720);
  });
  const LW = 0.46;
  const LD = 0.32;
  const pagesGeo = new THREE.PlaneGeometry(LW, LD, 32, 1).rotateX(-Math.PI / 2);
  {
    const pos = pagesGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = Math.abs(pos.getX(i)) / (LW / 2); // 0 at the spine, 1 at the edge
      pos.setY(i, 0.018 * Math.sqrt(Math.max(0, u)) * (1 - 0.35 * u) + 0.004);
    }
    pagesGeo.computeVertexNormals();
  }
  const ledger = new THREE.Group();
  const pages = new THREE.Mesh(pagesGeo, new THREE.MeshStandardMaterial({ map: ledgerTex, roughness: 0.85 }));
  const cover = new THREE.Mesh(new THREE.BoxGeometry(LW + 0.02, 0.008, LD + 0.02), new THREE.MeshStandardMaterial({ color: "#1f3d2e", roughness: 0.7 }));
  cover.position.y = 0.004;
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.14, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.3, metalness: 0.6 }));
  pen.position.set(0.1, 0.03, 0.06);
  pen.rotation.y = 0.5;
  ledger.add(cover, pages, pen);
  ledger.position.set(-0.04, deskTop, 0.04);
  ledger.rotation.y = 0.06;
  scene.add(shadowed(ledger));

  // The calculator: a rounded body with a key face and a display that totals up while the page loads.
  const keysTex = canvasTexture(256, 384, (g) => {
    g.fillStyle = "#2a2c30";
    g.fillRect(0, 0, 256, 384);
    g.fillStyle = "#9fb39a";
    g.fillRect(20, 22, 216, 70);
    const labels = ["MC", "MR", "M−", "M+", "7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"];
    labels.forEach((l, i) => {
      const x = 22 + (i % 4) * 54;
      const y = 112 + Math.floor(i / 4) * 52;
      g.fillStyle = i % 4 === 3 || l === "=" ? RED : "#4a4d53";
      g.fillRect(x, y, 44, 40);
      g.fillStyle = "#f2f2f2";
      g.font = "600 20px Arial, sans-serif";
      g.textAlign = "center";
      g.fillText(l, x + 22, y + 27);
    });
  });
  const display = document.createElement("canvas");
  display.width = 256;
  display.height = 64;
  const displayTex = new THREE.CanvasTexture(display);
  displayTex.colorSpace = THREE.SRGBColorSpace;
  let shownTotal = "";
  const showTotal = (v: string) => {
    if (v === shownTotal) return;
    shownTotal = v;
    const g = display.getContext("2d")!;
    g.fillStyle = "#9fb39a";
    g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#1d2a1d";
    g.font = "600 44px 'Courier New', monospace";
    g.textAlign = "right";
    g.fillText(v, 244, 48);
    displayTex.needsUpdate = true;
  };
  const calc = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.014, 0.145), new THREE.MeshStandardMaterial({ color: "#222428", roughness: 0.5 }));
  body.position.y = 0.007;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.087, 0.13).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: keysTex, roughness: 0.45 }));
  face.position.y = 0.0145;
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.074, 0.019).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: displayTex, emissive: "#ffffff", emissiveMap: displayTex, emissiveIntensity: 0.25, roughness: 0.3 }));
  lcd.position.set(0, 0.0148, -0.0475);
  calc.add(body, face, lcd);
  calc.position.set(0.27, deskTop, 0.07);
  calc.rotation.y = -0.22;
  scene.add(shadowed(calc));

  // ---------- The stair of books ----------
  // Every book is an instance of two boxes sharing its matrix: the cloth cover (spine and boards, in the
  // book's colour) and the cream page block inside it. Each stack's top book carries its label.
  type Book = { stack: number; y: number; h: number; w: number; d: number; x: number; z: number; rot: number; at: number; color: THREE.Color };
  const books: Book[] = [];
  STACKS.forEach((s, i) => {
    let y = 0;
    const list: Book[] = [];
    while (y < s.h - 0.02) {
      const h = Math.min(s.h - y, 0.06 + rnd() * 0.05);
      list.push({
        stack: i,
        y,
        h,
        w: STACK_W * (0.9 + rnd() * 0.1),
        d: STACK_D * (0.88 + rnd() * 0.12),
        x: STACK_X + (rnd() - 0.5) * 0.05,
        z: STACK_Z(i) + (rnd() - 0.5) * 0.04,
        rot: (rnd() - 0.5) * 0.07,
        at: 0,
        color: new THREE.Color(s.colors[Math.floor(rnd() * s.colors.length)]).offsetHSL(0, 0, (rnd() - 0.5) * 0.06),
      });
      y += h;
    }
    // Keep every book behind the label card on the stack's front (CARD_Z): a deeper or turned book would
    // poke through it and slice the label once the books above it land.
    for (const b of list) {
      const reach = (d: number) => b.z - STACK_Z(i) + (d / 2) * Math.cos(b.rot) + (b.w / 2) * Math.abs(Math.sin(b.rot));
      const limit = CARD_Z - 0.012;
      if (reach(b.d) > limit) b.d = Math.max(STACK_D * 0.7, 2 * ((limit - (b.z - STACK_Z(i)) - (b.w / 2) * Math.abs(Math.sin(b.rot))) / Math.cos(b.rot)));
    }
    list.forEach((b, k) => (b.at = k / list.length));
    books.push(...list);
  });
  const coverGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const pageGeo = new THREE.BoxGeometry(0.97, 0.86, 0.94).translate(0.02, 0.5, 0); // set back from the spine (−x)
  const covers = new THREE.InstancedMesh(coverGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }), books.length);
  const pageBlocks = new THREE.InstancedMesh(pageGeo, new THREE.MeshStandardMaterial({ color: "#efe6d2", roughness: 0.9 }), books.length);
  books.forEach((b, i) => covers.setColorAt(i, b.color));
  for (const m of [covers, pageBlocks]) {
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    scene.add(m);
  }
  // Labels: a card on each stack's front, and the title on its top cover.
  const labelTex = (s: (typeof STACKS)[number], top: boolean) =>
    canvasTexture(512, top ? 400 : 256, (g) => {
      const H = top ? 400 : 256;
      g.fillStyle = top ? RED : "#f3ede0";
      g.fillRect(0, 0, 512, H);
      g.strokeStyle = top ? "#e8c36a" : RED;
      g.lineWidth = 8;
      g.strokeRect(14, 14, 484, H - 28);
      g.fillStyle = top ? "#f4d27e" : RED;
      g.textAlign = "center";
      g.font = `700 ${top ? 170 : 130}px Antonio, 'Arial Narrow', sans-serif`;
      g.fillText(s.label, 256, top ? 225 : 150);
      g.fillStyle = top ? "#f7e7c0" : "#3b3b40";
      g.font = `600 ${top ? 30 : 28}px Arial, sans-serif`;
      g.fillText(s.name, 256, top ? 300 : 210, 470);
    });
  const labels = STACKS.map((s, i) => {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshStandardMaterial({ map: labelTex(s, false), roughness: 0.6 }));
    card.position.set(STACK_X, Math.min(s.h - 0.28, 0.75 + i * 0.2), STACK_Z(i) + CARD_Z);
    const topCover = new THREE.Mesh(new THREE.PlaneGeometry(STACK_W * 0.8, STACK_D * 0.75).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: labelTex(s, true), roughness: 0.55, metalness: 0.1 }));
    topCover.position.set(STACK_X, s.h + 0.003, STACK_Z(i));
    scene.add(card, topCover);
    return { card, topCover };
  });

  // ---------- Mezzanine boardroom ----------
  const slab = box(18.5, 0.3, -WALL_Z + MEZZ_Z, new THREE.MeshStandardMaterial({ color: "#2c2622", roughness: 0.7 }), 0.25, MEZZ_Y - 0.15, (MEZZ_Z + WALL_Z) / 2);
  slab.receiveShadow = true;
  slab.castShadow = true;
  // Its timber fascia, and a glass balustrade either side of where the stair arrives.
  box(18.5, 0.32, 0.05, new THREE.MeshStandardMaterial({ color: "#8a5a34", roughness: 0.5 }), 0.25, MEZZ_Y - 0.15, MEZZ_Z - 0.01);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: "#cfe3ea", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false });
  for (const [x0, x1] of [[-9, STACK_X - 0.75], [STACK_X + 0.75, 9.3]]) {
    box(x1 - x0, 1.0, 0.02, glassMat, (x0 + x1) / 2, MEZZ_Y + 0.5, MEZZ_Z - 0.08);
    box(x1 - x0, 0.04, 0.06, new THREE.MeshStandardMaterial({ color: "#b8b8b4", metalness: 0.8, roughness: 0.3 }), (x0 + x1) / 2, MEZZ_Y + 1.02, MEZZ_Z - 0.08);
  }
  // Boardroom carpet.
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.6).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#3a3f48", roughness: 0.95 }));
  carpet.position.set(STACK_X, MEZZ_Y + 0.004, -7.9);
  carpet.receiveShadow = true;
  scene.add(carpet);

  // The table: a long walnut top on two dark pedestals, chairs down both sides and one at the far end.
  const TABLE = { x: STACK_X, z0: -5.6, z1: -9.8, w: 1.5, y: MEZZ_Y + 0.75 };
  const walnut = canvasTexture(1024, 256, (g) => {
    g.fillStyle = "#5a3520";
    g.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${i % 3 ? "30,14,6" : "140,90,55"},${0.08 + (i % 5) * 0.03})`;
      g.lineWidth = 1 + (i % 4);
      g.beginPath();
      const y = (i * 2.9) % 256;
      g.moveTo(0, y);
      g.bezierCurveTo(300, y + 10 * Math.sin(i), 700, y - 8 * Math.cos(i * 1.3), 1024, y + 4);
      g.stroke();
    }
  });
  const tableMat = new THREE.MeshPhysicalMaterial({ map: walnut, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.3 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(TABLE.w, 0.06, TABLE.z0 - TABLE.z1), tableMat);
  walnut.rotation = Math.PI / 2;
  top.position.set(TABLE.x, TABLE.y - 0.03, (TABLE.z0 + TABLE.z1) / 2);
  const baseMat = new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.4, metalness: 0.5 });
  const table = new THREE.Group();
  table.add(top);
  for (const z of [TABLE.z0 - 0.9, TABLE.z1 + 0.9]) {
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.69, 0.5), baseMat);
    ped.position.set(TABLE.x, MEZZ_Y + 0.345, z);
    table.add(ped);
  }
  scene.add(shadowed(table));
  const chair = part("chair");
  chair.scale.setScalar(0.82);
  const chairs = new THREE.Group();
  for (const z of [-6.3, -7.6, -8.9])
    for (const side of [-1, 1]) {
      const c = chair.clone();
      c.position.set(TABLE.x + side * 1.18, MEZZ_Y, z);
      c.rotation.y = (-side * Math.PI) / 2 + (rnd() - 0.5) * 0.15;
      chairs.add(c);
    }
  chair.position.set(TABLE.x, MEZZ_Y, TABLE.z1 - 0.75);
  chair.rotation.y = 0; // the far end, facing up the table (+z)
  chairs.add(chair);
  scene.add(shadowed(chairs));
  // Folders and a water glass at each place.
  const folderMat = new THREE.MeshStandardMaterial({ color: "#151b2c", roughness: 0.5 });
  const waterMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.05, transmission: 0, transparent: true, opacity: 0.35, metalness: 0.1 });
  for (const z of [-6.3, -7.6, -8.9])
    for (const side of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.32), folderMat);
      f.position.set(TABLE.x + side * 0.5, TABLE.y + 0.006, z);
      f.rotation.y = (rnd() - 0.5) * 0.2;
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 16), waterMat);
      w.position.set(TABLE.x + side * 0.55, TABLE.y + 0.06, z - 0.28);
      scene.add(shadowed(f), w);
    }
  // The nameplate at the far end, facing up the table: ASET emblem and name.
  const plateTex = canvasTexture(1024, 256, (g) => {
    g.fillStyle = "#14161a";
    g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = "#c9a35a";
    g.lineWidth = 6;
    g.strokeRect(10, 10, 1004, 236);
    g.drawImage(emblem.image as HTMLImageElement, 40, 30, 196, 196);
    g.fillStyle = "#ffffff";
    g.font = "700 140px Antonio, 'Arial Narrow', sans-serif";
    g.textBaseline = "middle";
    g.fillText("ASET", 270, 104);
    g.fillStyle = "#c9a35a";
    g.font = "600 40px Arial, sans-serif";
    g.fillText("SCHOOL OF COMMERCE", 274, 200, 700);
  });
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35, metalness: 0.2 });
  const sideMat = new THREE.MeshStandardMaterial({ color: "#14161a", roughness: 0.35, metalness: 0.4 });
  const plateGeo = new THREE.BoxGeometry(0.6, 0.15, 0.008);
  const nameplate = new THREE.Mesh(plateGeo, [sideMat, sideMat, sideMat, sideMat, plateMat, sideMat]);
  nameplate.position.set(TABLE.x, TABLE.y + 0.07, TABLE.z1 + 0.4);
  nameplate.rotation.x = -0.32;
  const plateBack = new THREE.Mesh(plateGeo, sideMat);
  plateBack.position.set(TABLE.x, TABLE.y + 0.07, TABLE.z1 + 0.355);
  plateBack.rotation.x = 0.32;
  scene.add(shadowed(nameplate), shadowed(plateBack));
  // A linear pendant over the table.
  const barMat = new THREE.MeshBasicMaterial({ color: "#fff1d8" });
  box(0.08, 0.04, 3.4, barMat, TABLE.x, MEZZ_Y + 2.55, (TABLE.z0 + TABLE.z1) / 2);
  for (const z of [TABLE.z0 - 0.4, TABLE.z1 + 0.4]) box(0.006, CEIL_Y - MEZZ_Y - 2.55, 0.006, baseMat, TABLE.x, (CEIL_Y + MEZZ_Y + 2.55) / 2, z);
  const tableLight = new THREE.PointLight("#ffd9a8", 0, 7, 1.6);
  tableLight.position.set(TABLE.x, MEZZ_Y + 2.3, (TABLE.z0 + TABLE.z1) / 2);
  scene.add(tableLight);

  // ---------- Glass wall and the city ----------
  const mullionMat = new THREE.MeshStandardMaterial({ color: "#26282c", roughness: 0.4, metalness: 0.6 });
  for (let x = -9; x <= 9.5; x += 2.1) box(0.08, CEIL_Y - MEZZ_Y, 0.12, mullionMat, x, (CEIL_Y + MEZZ_Y) / 2, WALL_Z);
  box(18.5, 0.1, 0.14, mullionMat, 0.25, MEZZ_Y + 0.05, WALL_Z);
  box(18.5, 0.12, 0.14, mullionMat, 0.25, CEIL_Y - 0.06, WALL_Z);
  const pane = box(18.5, CEIL_Y - MEZZ_Y, 0.02, new THREE.MeshPhysicalMaterial({ color: "#b9d0dc", roughness: 0.02, transparent: true, opacity: 0.08, depthWrite: false }), 0.25, (CEIL_Y + MEZZ_Y) / 2, WALL_Z + 0.03);
  pane.renderOrder = 2;

  // The city, 30 floors below and stretching to the horizon: instanced glass towers whose windows light
  // up as the scene ends.
  const GROUND_Y = -95;
  const uLit = { value: 0 };
  const towerData: { x: number; z: number; w: number; d: number; h: number }[] = [];
  const reach = opts.compact ? 26 : 34;
  for (let i = -reach; i <= reach; i++)
    for (let j = 1; j <= reach; j++) {
      if (rnd() < 0.35) continue;
      const x = i * 34 + (rnd() - 0.5) * 10;
      const z = WALL_Z - 90 - j * 34 + (rnd() - 0.5) * 10;
      const dist = Math.hypot(x * 0.8, z - WALL_Z);
      const tall = Math.exp(-Math.abs(x) / 260) * (0.5 + 0.5 * Math.exp(-dist / 500));
      towerData.push({ x, z, w: 12 + rnd() * 12, d: 12 + rnd() * 12, h: 20 + tall * (60 + rnd() * 120) + rnd() * rnd() * 40 });
    }
  const towerMat = hazy(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.22, metalness: 0.65 }), 250, 2000);
  {
    const haze = towerMat.onBeforeCompile;
    towerMat.onBeforeCompile = (shader, r) => {
      haze(shader, r);
      shader.uniforms.uLit = uLit;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;\nvarying vec3 vObjN;\nvarying float vId;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vLocal = position * vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vObjN = normal;
          vId = float(gl_InstanceID);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;\nvarying vec3 vObjN;\nvarying float vId;\nuniform float uLit;\nfloat h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float side = 1.0 - step(0.5, abs(vObjN.y));
          float along = abs(vObjN.x) > 0.5 ? vLocal.z : vLocal.x;
          vec2 cell = vec2(floor(along / 1.6), floor(vLocal.y / 3.4));
          float win = step(0.2, fract(along / 1.6)) * step(0.28, fract(vLocal.y / 3.4)) * side;
          float r = h1(cell + vId * 3.17);
          float on = step(r, uLit * 0.42) * win;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55, win);
          float lit = on * (0.55 + 0.9 * fract(r * 13.7));`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.72, 0.42) * lit * 1.1;");
    };
  }
  const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), towerMat, towerData.length);
  const m4 = new THREE.Matrix4();
  towerData.forEach((t, i) => {
    towers.setMatrixAt(i, m4.compose(new THREE.Vector3(t.x, GROUND_Y, t.z), new THREE.Quaternion(), new THREE.Vector3(t.w, t.h, t.d)));
    towers.setColorAt(i, new THREE.Color().setHSL(0.6 + rnd() * 0.05, 0.14, 0.12 + rnd() * 0.14));
  });
  scene.add(towers);
  const cityGround = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000).rotateX(-Math.PI / 2), hazy(new THREE.MeshStandardMaterial({ color: "#2a2c33", roughness: 0.9 }), 150, 1500));
  cityGround.position.y = GROUND_Y;
  scene.add(cityGround);
  // Street lights along the avenues: a cloud of warm points on the ground.
  const lightsGeo = new THREE.BufferGeometry();
  const lp: number[] = [];
  for (let k = 0; k < 1600; k++) {
    const lane = Math.floor(rnd() * 2 * reach) - reach;
    const along = WALL_Z - 90 - rnd() * reach * 34;
    if (rnd() < 0.5) lp.push(lane * 34 + 17, GROUND_Y + 0.5, along);
    else lp.push((rnd() - 0.5) * reach * 68, GROUND_Y + 0.5, WALL_Z - 90 - Math.floor(rnd() * reach) * 34 - 17);
  }
  lightsGeo.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  const streetMat = new THREE.PointsMaterial({ color: "#ffc27a", size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0 });
  scene.add(new THREE.Points(lightsGeo, streetMat));

  // ---------- Light ----------
  // Low sunset through the glass; the desk lamp on the ledger; soft fill in the hall.
  const sun = new THREE.DirectionalLight("#ffb98a", 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.compact ? 1024 : 2048, opts.compact ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  const sunDir = sky.sunDir.clone().setY(Math.min(Math.max(sky.sunDir.y, 0.16), 0.3)).normalize();
  sun.target.position.set(STACK_X, MEZZ_Y, -6);
  sun.position.copy(sunDir).multiplyScalar(30).add(sun.target.position);
  scene.add(sun, sun.target);
  const deskLight = new THREE.SpotLight("#ffd6a0", 14, 4, 0.75, 0.6, 1.6);
  deskLight.position.set(-0.2, deskTop + 0.7, -0.05);
  deskLight.target.position.set(0.02, deskTop, 0.05);
  deskLight.castShadow = true;
  deskLight.shadow.mapSize.set(1024, 1024);
  deskLight.shadow.bias = -0.0008;
  scene.add(deskLight, deskLight.target);
  const hall = new THREE.HemisphereLight("#ffe7c9", "#3a2a20", 0.55);
  scene.add(hall);
  const boardLight = new THREE.SpotLight("#fff0dc", 12, 12, 0.6, 0.7, 1.4);
  boardLight.position.set(-1, CEIL_Y - 0.3, 1.5);
  boardLight.target.position.set(-1.5, 1.5, MEZZ_Z);
  scene.add(boardLight, boardLight.target);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 6000);
  let width = 1;
  let height = 1;
  let portrait = 1;
  function resize(w: number, h: number) {
    width = w;
    height = h;
    portrait = w / h < 1 ? 1.4 : 1;
    renderer.setPixelRatio(heroPixelRatio(opts.compact));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // Camera path: a smooth curve through these points (position, target), each reached at its p.
  const D = deskTop;
  const KEYS: { p: number; pos: [number, number, number]; look: [number, number, number] }[] = [
    { p: 0.0, pos: [0.1, D + 0.95, 0.85], look: [0.08, D, -0.04] }, // the ledger and calculator
    { p: 0.12, pos: [0.4, D + 1.05, 1.25], look: [0.12, D + 0.05, -0.55] },
    { p: 0.3, pos: [2.0, 1.9, 2.9], look: [0.35, 1.2, -2.0] }, // the hall: stacks building
    { p: 0.46, pos: [2.5, 2.5, 1.6], look: [0.3, 2.1, -3.0] }, // all four
    { p: 0.56, pos: [0.85, STACKS[0].h + 1.25, STACK_Z(0) + 0.75], look: [STACK_X, STACKS[1].h, STACK_Z(1) - 0.3] }, // climbing
    { p: 0.64, pos: [0.65, STACKS[1].h + 1.3, STACK_Z(1) + 0.6], look: [STACK_X, STACKS[2].h, STACK_Z(2) - 0.3] },
    { p: 0.72, pos: [0.5, STACKS[2].h + 1.35, STACK_Z(2) + 0.45], look: [STACK_X, STACKS[3].h + 0.2, STACK_Z(3) - 0.8] },
    { p: 0.82, pos: [0.45, MEZZ_Y + 1.4, STACK_Z(3) + 0.1], look: [STACK_X, MEZZ_Y + 0.85, -9] }, // on the top step
    { p: 1.0, pos: [STACK_X, MEZZ_Y + 1.12, -6.1], look: [STACK_X, MEZZ_Y + 0.98, -11] }, // the head of the table
  ];
  const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.pos)), false, "centripetal");
  const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k.look)), false, "centripetal");
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  function render(p: number, pointer: Pointer) {
    // The calculator totals up on the opening shot.
    showTotal(Math.round(625000 * ease(span(p, 0.0, 0.12))).toLocaleString("en-IN"));

    // Books drop onto their stacks one after another (each stack in its own window of p).
    books.forEach((b, i) => {
      const [a0, a1] = BUILD[b.stack];
      const t = span(p, a0 + b.at * (a1 - a0) * 0.85, a0 + (b.at + 0.06) * (a1 - a0));
      const k = ease(t);
      if (t <= 0) {
        m4.makeScale(0, 0, 0);
      } else {
        q.setFromAxisAngle(up, b.rot + (1 - k) * 0.5);
        m4.compose(v.set(b.x, b.y + (1 - k) * 0.5, b.z), q, sc.set(b.w, b.h * 0.985, b.d));
      }
      covers.setMatrixAt(i, m4);
      pageBlocks.setMatrixAt(i, m4);
    });
    covers.instanceMatrix.needsUpdate = pageBlocks.instanceMatrix.needsUpdate = true;
    labels.forEach((l, i) => {
      const done = span(p, BUILD[i][1] - 0.01, BUILD[i][1]);
      l.topCover.visible = done > 0;
      l.card.visible = span(p, BUILD[i][0], BUILD[i][1]) > 0.5;
    });

    // Dusk deepens towards the end: the boardroom light comes on, the city's windows and streets light up.
    const dusk = ease(span(p, 0.55, 1.0));
    uLit.value = 0.25 + 0.75 * dusk;
    streetMat.opacity = 0.25 + 0.75 * dusk;
    tableLight.intensity = 2 + 5 * ease(span(p, 0.7, 0.9));
    deskLight.intensity = 14 * (1 - 0.6 * ease(span(p, 0.4, 0.7)));

    // Camera along the curve; each key is a gentle hold.
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const u = (i + ease(span(p, KEYS[i].p, KEYS[i + 1].p))) / (KEYS.length - 1);
    posCurve.getPoint(u, camPos);
    lookCurve.getPoint(u, camLook);
    // Phones: step back along the view so the frame holds the same subject.
    if (portrait > 1) camPos.lerp(camLook, 1 - portrait);
    const scale = Math.min(1, camPos.distanceTo(camLook));
    camPos.x += pointer.x * 0.12 * scale;
    camPos.y += pointer.y * 0.06 * scale;
    // Keep the subject off the hero copy and form while they show (low right on wide screens, low on narrow).
    const off = 1 - ease(span(p, 0.14, 0.32));
    camera.setViewOffset(width, height, (width > 900 ? -width * 0.22 : 0) * off, (width > 900 ? -height * 0.17 : -height * 0.2) * off, width, height);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    sky.update(camera);
    renderer.render(scene, camera);
  }

  // Warm up while loading: compile every shader, then draw tiny frames across the scene so all geometry
  // and textures are on the GPU before the first real frame.
  await renderer.compileAsync(scene, camera);
  resize(64, 40);
  for (const p of [0, 0.4, 0.75, 1]) render(p, { x: 0, y: 0 });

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
