import * as THREE from "three";
import { createSky } from "../sky";
import { canvasTexture, createRenderer, disposeAll, ease, heroPixelRatio, span, type HeroScene, type Pointer, type SceneOptions } from "../util";

/*
 * Management hero scene, "From data to decisions", built entirely here (no models): a 3D bar chart grows
 * out of a white grid and a rising trend line is drawn over it; the bars then stretch
 * and spread into the glass towers of a business district that rises around them at golden hour, the
 * tallest crowned with ASET. Scroll progress p (0 → 1):
 *   0.00–0.34  the bars build up (low, over the grid);
 *   0.30–0.52  the chart and its trend line (orbiting the chart);
 *   0.50–0.84  bars become towers, the district rises, the grid becomes streets (craning up);
 *   0.80–1.00  aerial over the skyline, the ASET crown lit.
 * Metres, y up. The chart's bars sit on a 2.4 m grid around the origin; the city spreads that grid ×5.
 */

const RED = new THREE.Color("#c8161d");
const COLS = 8;
const ROWS = 4;
const PITCH = 2.4; // chart bar spacing
const BAR = 1.6; // chart bar footprint
const SPREAD = 5; // chart → city scale
const BLOCK = PITCH * SPREAD; // 12 m street grid

export async function createDataScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<HeroScene> {
  const renderer = createRenderer(canvas);
  const scene = new THREE.Scene();
  const sky = await createSky(scene, renderer, {
    sky: "/assets/3d/data-sky.webp",
    skyCompact: "/assets/3d/data-sky-m.webp",
    env: "/assets/3d/data-sky-env.hdr",
    yaw: -1.55,
    compact: opts.compact,
    envIntensity: 0.9,
  });
  const { hazy } = sky;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const uCity = { value: 0 };

  // ---------- Ground ----------
  // White grid plaza that becomes the district's streets: grid lines fade out, asphalt roads fade in along
  // the 12 m block grid, pavements stay light.
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2),
    hazy(new THREE.MeshStandardMaterial({ color: "#f1f0ee", roughness: 0.55, metalness: 0.05 }), 300, 2600),
  );
  {
    const mat = ground.material as THREE.MeshStandardMaterial;
    const haze = mat.onBeforeCompile;
    mat.onBeforeCompile = (shader, r) => {
      haze(shader, r);
      shader.uniforms.uCity = uCity;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vGround;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvGround = (modelMatrix * vec4(transformed, 1.0)).xz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vGround;\nuniform float uCity;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          // Chart grid: thin lines every 2.4 m (offset to run between the bars), fading with distance.
          vec2 g = abs(fract(vGround / ${PITCH.toFixed(1)} + 0.5) - 0.5) / fwidth(vGround / ${PITCH.toFixed(1)});
          float line = (1.0 - min(min(g.x, g.y), 1.0)) * (1.0 - smoothstep(14.0, 40.0, length(vGround)));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.12, 0.13), line * 0.55 * (1.0 - uCity));
          // Streets: asphalt bands between the city blocks, with a pale kerb.
          vec2 b = abs(fract(vGround / ${BLOCK.toFixed(1)} + 0.5) - 0.5) * ${BLOCK.toFixed(1)};
          float e = min(b.x, b.y);
          float aa = fwidth(e);
          float road = 1.0 - smoothstep(2.8 - aa, 2.8 + aa, e);
          float kerb = (1.0 - smoothstep(3.2 - aa, 3.2 + aa, e)) - road;
          float near = 1.0 - smoothstep(120.0, 320.0, length(vGround));
          vec3 pave = vec3(0.2, 0.2, 0.2);
          vec3 street = mix(pave, vec3(0.06, 0.06, 0.065), road);
          street = mix(street, vec3(0.32, 0.32, 0.31), kerb);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.15, 0.15, 0.15), street, near), uCity);`,
        );
    };
  }
  ground.receiveShadow = true;
  scene.add(ground);

  // ---------- Bars and towers: one instanced box ----------
  // Glossy chart bars (ASET red front row, charcoal and white behind) that turn into glass towers: the
  // shader mixes in floor bands, window mullions and lit windows (per-floor random) as uCity rises.
  type Block = { x: number; z: number; w: number; d: number; h0: number; h1: number; at: number; color: THREE.Color; glass: THREE.Color; chart: boolean; base?: Block };
  const blocks: Block[] = [];
  const values = [0.22, 0.3, 0.27, 0.42, 0.5, 0.47, 0.68, 0.9];
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++) {
      const v = Math.min(1, values[c] * (1 - r * 0.12) + (rnd() - 0.5) * 0.08);
      blocks.push({
        x: -(c - (COLS - 1) / 2) * PITCH, // rising towards −x: screen right, seen from −z
        z: (r - (ROWS - 1) / 2) * PITCH,
        w: BAR,
        d: BAR,
        h0: 0.6 + v * 8,
        h1: 18 + v * v * 120 + rnd() * 10,
        at: 0,
        color: r === 0 ? RED.clone() : new THREE.Color(r % 2 ? "#2b2d31" : "#e7e7e4"),
        glass: new THREE.Color().setHSL(0.58, 0.12, 0.42 + rnd() * 0.2),
        chart: true,
      });
    }
  // The district around the chart: one building per block, taller towards the centre.
  const reach = opts.compact ? 7 : 10;
  for (let i = -reach; i <= reach; i++)
    for (let j = -reach; j <= reach; j++) {
      const x = i * BLOCK + BLOCK / 2;
      const z = j * BLOCK + BLOCK / 2;
      if (Math.abs(x) < COLS * BLOCK * 0.5 + 2 && Math.abs(z) < ROWS * BLOCK * 0.5 + 2) continue; // the chart's blocks
      const dist = Math.hypot(x, z);
      if (rnd() < 0.18 + dist / 420) continue; // plazas and gaps, more towards the edge
      const tall = Math.exp(-dist / 70);
      const c = new THREE.Color().setHSL(0.57 + rnd() * 0.05, 0.08 + rnd() * 0.1, 0.36 + rnd() * 0.32);
      const b: Block = {
        x,
        z,
        w: 5.5 + rnd() * 3.5,
        d: 5.5 + rnd() * 3.5,
        h0: 0,
        h1: 5 + tall * (30 + rnd() * 75) + rnd() * rnd() * 22,
        at: Math.min(1, dist / (reach * BLOCK)),
        color: c,
        glass: c,
        chart: false,
      };
      blocks.push(b);
      // Taller towers step back: a narrower upper tier on top.
      if (b.h1 > 34 && rnd() < 0.7)
        blocks.push({ ...b, w: b.w * 0.68, d: b.d * 0.68, h1: b.h1 * (0.25 + rnd() * 0.3), base: b, color: c.clone().offsetHSL(0, 0, 0.06), glass: c.clone().offsetHSL(0, 0, 0.06) });
    }
  const boxGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const towerMat = hazy(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3, metalness: 0.3 }), 300, 2600);
  {
    const haze = towerMat.onBeforeCompile;
    towerMat.onBeforeCompile = (shader, r) => {
      haze(shader, r);
      shader.uniforms.uCity = uCity;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;\nvarying vec3 vSize;\nvarying vec3 vObjN;\nvarying float vId;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vLocal = position * vSize;
          vObjN = normal;
          vId = float(gl_InstanceID);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vLocal;\nvarying vec3 vSize;\nvarying vec3 vObjN;\nvarying float vId;\nuniform float uCity;\nfloat h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          // Facade: fine floors and window bays (sides only; roofs stay plain). The district is modelled small
          // (12 m blocks), so the facade grid is drawn at the matching scale.
          float side = 1.0 - step(0.5, abs(vObjN.y));
          float along = abs(vObjN.x) > 0.5 ? vLocal.z : vLocal.x;
          float floorF = vLocal.y / 1.15;
          float bay = along / 0.8;
          // Spandrels and mullions as thin lines; glass between them reflects the sky.
          float glassF = step(0.16, fract(floorF)) * step(0.1, fract(bay)) * side;
          float lit = step(0.94, h1(vec2(floor(floorF), floor(bay) + vId * 7.13))) * glassF;
          vec3 frame = diffuseColor.rgb * 0.55;
          vec3 glass = diffuseColor.rgb * 0.22;
          vec3 facade = mix(frame, glass, glassF);
          diffuseColor.rgb = mix(diffuseColor.rgb, facade, uCity * side);
          float windowGlow = lit * uCity;
          float glassy = glassF * uCity;`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.7, 0.4) * windowGlow * 0.45;")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.06, glassy);")
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.85, glassy);");
    };
  }
  const towers = new THREE.InstancedMesh(boxGeo, towerMat, blocks.length);
  towers.name = "chart";
  blocks.forEach((b, i) => towers.setColorAt(i, b.color));
  towers.castShadow = true;
  towers.receiveShadow = true;
  towers.frustumCulled = false; // heights change every frame; the district always fills the view
  scene.add(towers);

  // The ASET crown on the tallest tower (the chart's last, highest bar): a red band and the name.
  const top = blocks.reduce((a, b) => (b.chart && b.h1 > a.h1 ? b : a), blocks[0]);
  top.h1 = Math.max(top.h1, 128);
  const crownTex = canvasTexture(512, 128, (g) => {
    g.fillStyle = "#c8161d";
    g.fillRect(0, 0, 512, 128);
    g.fillStyle = "#ffffff";
    g.font = "700 104px Antonio, 'Arial Narrow', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("ASET", 256, 70);
  });
  const crownMat = new THREE.MeshStandardMaterial({ map: crownTex, emissive: "#ffffff", emissiveMap: crownTex, emissiveIntensity: 0, roughness: 0.4, transparent: true, opacity: 0 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#7a0d12", roughness: 0.5 });
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [crownMat, crownMat, roofMat, roofMat, crownMat, crownMat]);
  scene.add(crown);

  // ---------- Trend line ----------
  // A glowing red tube over the front row's bar tops, drawn left to right, with an arrowhead.
  const front = blocks.filter((b) => b.chart && b.z === blocks[0].z);
  const trendPts = front.map((b) => new THREE.Vector3(b.x, b.h0 + 1.0, b.z - BAR * 0.5 - 0.4));
  const lastDir = trendPts[trendPts.length - 1].clone().sub(trendPts[trendPts.length - 2]).normalize();
  trendPts.push(trendPts[trendPts.length - 1].clone().addScaledVector(lastDir, 1.4));
  const curve = new THREE.CatmullRomCurve3(trendPts, false, "centripetal");
  const tubeGeo = new THREE.TubeGeometry(curve, 160, 0.09, 10, false);
  const glowMat = new THREE.MeshStandardMaterial({ color: "#d4141b", emissive: "#e0141c", emissiveIntensity: 0.9, roughness: 0.3, transparent: true });
  const trend = new THREE.Mesh(tubeGeo, glowMat);
  const tubeCount = tubeGeo.index!.count;
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.9, 20), glowMat);
  const end = curve.getPoint(1);
  arrow.position.copy(end);
  arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1));
  trend.name = "chart-trend";
  arrow.name = "chart-arrow";
  scene.add(trend, arrow);
  // Small markers on each data point of the line.
  const dotGeo = new THREE.SphereGeometry(0.17, 16, 10);
  const dots = new THREE.InstancedMesh(dotGeo, glowMat, front.length);
  front.forEach((_, i) => dots.setMatrixAt(i, new THREE.Matrix4().makeTranslation(trendPts[i].x, trendPts[i].y, trendPts[i].z)));
  dots.name = "chart-dots";
  scene.add(dots);


  // Low golden-hour sun (kept a little higher than the panorama's for readable shading), soft shadows.
  const sun = new THREE.DirectionalLight("#ffd7a8", 2.0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(opts.compact ? 1024 : 2048, opts.compact ? 1024 : 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);
  const sunDir = sky.sunDir.clone().setY(Math.max(sky.sunDir.y, 0.32)).normalize();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.3, 6000);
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

  // Camera keyframes (position, target) and the progress where each is held.
  const KEYS: { p: number; pos: THREE.Vector3; look: THREE.Vector3 }[] = [
    { p: 0.0, pos: new THREE.Vector3(-14, 6, -30), look: new THREE.Vector3(2, 5.5, 0) },
    { p: 0.3, pos: new THREE.Vector3(-10, 5, -19), look: new THREE.Vector3(1.5, 3.4, 0) },
    { p: 0.5, pos: new THREE.Vector3(6, 7, -20), look: new THREE.Vector3(1, 4, 0) },
    { p: 0.7, pos: new THREE.Vector3(80, 55, -170), look: new THREE.Vector3(0, 42, 0) },
    { p: 0.86, pos: new THREE.Vector3(170, 120, -280), look: new THREE.Vector3(0, 48, 0) },
    { p: 1.0, pos: new THREE.Vector3(210, 140, -320), look: new THREE.Vector3(0, 50, 0) },
  ];
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const colour = new THREE.Color();

  function render(p: number, pointer: Pointer) {
    // Chart build-up, then the morph into the city.
    const fill = 0.1 + 0.9 * ease(span(p, 0.08, 0.36));
    const city = ease(span(p, 0.5, 0.78));
    uCity.value = ease(span(p, 0.5, 0.66));
    blocks.forEach((b, i) => {
      let h: number;
      let x = b.x;
      let z = b.z;
      let w = b.w;
      let d = b.d;
      if (b.chart) {
        h = THREE.MathUtils.lerp(0.02, b.h0, fill);
        h = THREE.MathUtils.lerp(h, b.h1, city);
        x *= THREE.MathUtils.lerp(1, SPREAD, city);
        z *= THREE.MathUtils.lerp(1, SPREAD, city);
        w = d = THREE.MathUtils.lerp(BAR, BLOCK * 0.62, city);
      } else {
        // Rise from the centre outwards.
        h = b.h1 * ease(span(p, 0.52 + b.at * 0.22, 0.62 + b.at * 0.22));
      }
      const y = b.base ? b.base.h1 * ease(span(p, 0.52 + b.at * 0.22, 0.62 + b.at * 0.22)) : 0;
      // Not yet risen: scale to nothing (a flat box would still show its roof on the ground).
      m4.compose(v.set(x, y, z), q, h < 0.01 ? sc.set(0, 0, 0) : sc.set(w, h, d));
      towers.setMatrixAt(i, m4);
      if (b.chart && b !== top) towers.setColorAt(i, colour.lerpColors(b.color, b.glass, uCity.value));
    });
    towers.instanceMatrix.needsUpdate = true;
    towers.instanceColor!.needsUpdate = true;

    // Crown on the tallest tower, lit at the end.
    const tw = BLOCK * 0.62;
    const topH = THREE.MathUtils.lerp(THREE.MathUtils.lerp(0.02, top.h0, fill), top.h1, city);
    crown.position.set(top.x * THREE.MathUtils.lerp(1, SPREAD, city), topH + 2.2, top.z * THREE.MathUtils.lerp(1, SPREAD, city));
    crown.scale.set(tw + 0.3, 4.4, tw + 0.3);
    const lit = ease(span(p, 0.74, 0.86));
    crownMat.opacity = lit;
    crownMat.emissiveIntensity = 1.2 * lit;
    crown.visible = lit > 0.001;

    // Trend line: drawn on as the chart completes, gone as the bars become towers.
    const draw = ease(span(p, 0.3, 0.44));
    const show = 1 - ease(span(p, 0.5, 0.56));
    trend.geometry.setDrawRange(0, Math.floor((tubeCount * draw) / 3) * 3);
    glowMat.opacity = show;
    trend.visible = dots.visible = arrow.visible = draw > 0.001 && show > 0.001;
    arrow.visible = arrow.visible && draw > 0.98;
    dots.count = Math.round(front.length * draw);


    // Camera.
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const k = ease(span(p, KEYS[i].p, KEYS[i + 1].p));
    camPos.lerpVectors(KEYS[i].pos, KEYS[i + 1].pos, k);
    camLook.lerpVectors(KEYS[i].look, KEYS[i + 1].look, k);
    camPos.x = THREE.MathUtils.lerp(camLook.x, camPos.x, portrait) + pointer.x * 1.2;
    camPos.z = THREE.MathUtils.lerp(camLook.z, camPos.z, portrait);
    camPos.y += pointer.y * 0.6;
    const off = 1 - ease(span(p, 0.22, 0.4));
    camera.setViewOffset(width, height, (width > 900 ? -width * 0.22 : 0) * off, (width > 900 ? -height * 0.04 : -height * 0.22) * off, width, height);
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    sky.update(camera);

    // Shadow frustum grows with the scene: tight on the chart, the whole district at the end.
    const extent = THREE.MathUtils.lerp(16, 260, city);
    Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: extent * 4 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.target.position.set(0, 0, 0);
    sun.position.copy(sunDir).multiplyScalar(extent * 2);
    renderer.render(scene, camera);
  }

  // Warm up while loading: compile every shader, then draw tiny frames across the scene so all geometry
  // is on the GPU before the first real frame.
  await renderer.compileAsync(scene, camera);
  resize(64, 40);
  for (const p of [0, 0.4, 0.9]) render(p, { x: 0, y: 0 });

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
