// Shared glTF build helpers: load a raw asset, bake it into metres under one named root, slim it.
import { NodeIO, Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, dedup, prune, weld, join, quantize, meshopt, flatten, mergeDocuments, getBounds, transformMesh } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { mat4 } from 'gl-matrix';
await MeshoptSimplifier.ready; await MeshoptEncoder.ready; await MeshoptDecoder.ready;
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

export const tris = (doc) => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const i = p.getIndices(); t += (i ? i.getCount() : p.getAttribute('POSITION').getCount()) / 3; } return Math.round(t); };

/**
 * opts: name, scale, rotY (radians), origin ('base' centres x/z and puts min y at 0 | [x,y,z] offset applied after scale),
 * edit(doc) before baking, parts(node) → name to keep separate or undefined, ratio (simplify), error,
 * tex: { default: px, [slotRegex]: px | 0 (drop) }, texScale (mobile factor).
 */
export async function prep(file, o) {
  const doc = await io.read(file);
  const root = doc.getRoot();
  if (o.edit) await o.edit(doc);
  // Bake every node's world transform (and the global scale/rotation) into its mesh.
  const scene = root.listScenes()[0];
  await doc.transform(flatten());
  // Bake world transforms first (model units), so o.world can edit geometry in the model's own frame.
  for (const n of root.listNodes()) {
    const m = n.getMesh();
    if (!m) continue;
    const own = m.listParents().filter((p) => p.propertyType === 'Node').length > 1 ? m.clone() : m;
    n.setMesh(own);
    transformMesh(own, n.getWorldMatrix());
    n.setMatrix(mat4.create());
  }
  if (o.world) o.world(doc);
  const g = mat4.create();
  mat4.rotateY(g, g, o.rotY ?? 0);
  mat4.scale(g, g, Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale]);
  for (const n of root.listNodes()) {
    const m = n.getMesh();
    if (!m) continue;
    const w = g;
    // Shared meshes are cloned so each node gets its own baked copy.
    transformMesh(m, w);
  }
  for (const n of root.listNodes()) if (!n.getMesh()) n.dispose();
  // Origin: centre x/z, ground at y = 0 (or an explicit offset).
  const meshNodes = root.listNodes().filter((n) => n.getMesh());
  const tmp = doc.createNode('tmp'); meshNodes.forEach((n) => tmp.addChild(n)); scene.addChild(tmp);
  const b = getBounds(tmp);
  const off = o.origin === 'base' || !o.origin ? [-(b.min[0] + b.max[0]) / 2, -b.min[1], -(b.min[2] + b.max[2]) / 2] : o.origin;
  for (const n of meshNodes) transformMesh(n.getMesh(), mat4.fromTranslation(mat4.create(), off));
  tmp.dispose();
  const top = doc.createNode(o.name);
  scene.addChild(top);
  for (const n of meshNodes) {
    const part = o.parts?.(n);
    if (part === null) { n.dispose(); continue; }
    n.setName(part ?? '');
    n.getMesh().setName(part ?? '');
    top.addChild(n);
  }
  for (const n of scene.listChildren()) if (n !== top) n.dispose();
  // Materials named for the runtime: prefix with the asset name.
  for (const m of root.listMaterials()) m.setName(`${o.name}:${m.getName()}`);
  await doc.transform(dedup(), prune(), weld({}), join({ keepNamed: true }));
  const before = tris(doc);
  // Phones get a lighter cut (GEO < 1 scales every asset's triangle budget).
  const geo = +(process.env.GEO ?? 1);
  if ((o.ratio ?? 1) * geo < 1) slim(doc, { ...o, ratio: (o.ratio ?? 1) * geo, error: (o.error ?? 0.02) / Math.sqrt(geo) });
  // Small parts whose texture is barely visible: replace the base colour texture by its average colour.
  if (o.flat) for (const mat of root.listMaterials()) {
    const t = mat.getBaseColorTexture();
    if (!t || !o.flat(mat.getName().split(':')[1])) continue;
    const { channels } = await sharp(Buffer.from(t.getImage())).stats();
    const f = mat.getBaseColorFactor();
    const lin = (c) => ((c / 255) <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);
    mat.setBaseColorFactor([lin(channels[0].mean) * f[0], lin(channels[1].mean) * f[1], lin(channels[2].mean) * f[2], f[3]]);
    mat.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null);
    mat.setMetallicFactor(o.metal ?? 0.2).setRoughnessFactor(o.rough ?? 0.6);
  }
  // Textures: per-slot sizes; 0 drops that slot.
  const tex = { baseColor: 1024, normal: 512, metallicRoughness: 512, emissive: 256, occlusion: 0, ...(o.tex || {}) };
  for (const mat of root.listMaterials()) {
    const slots = { baseColor: mat.getBaseColorTexture(), normal: mat.getNormalTexture(), metallicRoughness: mat.getMetallicRoughnessTexture(), emissive: mat.getEmissiveTexture(), occlusion: mat.getOcclusionTexture() };
    for (const [slot, t] of Object.entries(slots)) {
      if (!t) continue;
      const px = tex[`${mat.getName().split(':')[1]}.${slot}`] ?? tex[slot];
      if (px === 0) {
        const set = { baseColor: 'setBaseColorTexture', normal: 'setNormalTexture', metallicRoughness: 'setMetallicRoughnessTexture', emissive: 'setEmissiveTexture', occlusion: 'setOcclusionTexture' }[slot];
        mat[set](null);
        if (slot === 'metallicRoughness') { mat.setMetallicFactor(o.metal ?? 0.2); mat.setRoughnessFactor(o.rough ?? 0.6); }
        if (slot === 'emissive') mat.setEmissiveFactor([0, 0, 0]);
        continue;
      }
      t.setExtras({ ...(t.getExtras() || {}), px: Math.max(64, Math.round(px * (o.texScale ?? 1))) });
    }
  }
  await doc.transform(prune());
  for (const t of root.listTextures()) {
    const px = t.getExtras()?.px ?? 512;
    const img = sharp(Buffer.from(t.getImage()));
    const meta = await img.metadata();
    const k = Math.min(1, px / Math.max(meta.width, meta.height));
    const out = await img.resize(Math.round(meta.width * k), Math.round(meta.height * k), { kernel: 'lanczos3' }).webp({ quality: o.quality ?? 82, effort: 6, alphaQuality: 90 }).toBuffer();
    t.setImage(new Uint8Array(out)).setMimeType('image/webp').setURI('').setExtras({});
  }
  doc.createExtension((await import('@gltf-transform/extensions')).EXTTextureWebP).setRequired(true);
  console.log(`  ${o.name.padEnd(10)} tris ${String(before).padStart(7)} → ${String(tris(doc)).padStart(7)}   textures ${root.listTextures().length}`);
  return doc;
}

/** Merge prepared docs into one GLB with quantized, meshopt-compressed geometry. */
export async function pack(docs, out) {
  const doc = new Document();
  doc.createBuffer();
  for (const d of docs) mergeDocuments(doc, d);
  // One scene, one buffer.
  const root = doc.getRoot();
  const [scene, ...rest] = root.listScenes();
  for (const s of rest) { for (const n of s.listChildren()) scene.addChild(n); s.dispose(); }
  const [buf, ...bufs] = root.listBuffers();
  for (const a of root.listAccessors()) a.setBuffer(buf);
  bufs.forEach((b) => b.dispose());
  await doc.transform(dedup(), prune({ keepLeaves: true }), quantize({ quantizePosition: +(process.env.QPOS ?? 14), quantizeNormal: +(process.env.QNRM ?? 10), quantizeTexcoord: 12 }), meshopt({ encoder: MeshoptEncoder, level: process.env.LEVEL ?? 'high' }));
  await io.write(out, doc);
  const { size } = await import('node:fs').then((fs) => fs.statSync(out));
  console.log(`→ ${out} ${(size / 1024) | 0} KB, tris ${tris(doc)}`);
}

/**
 * Seam-tolerant simplification (meshoptimizer "Permissive"): hard-surface models are flat-shaded and UV-split
 * everywhere, so the standard simplifier can barely collapse anything. Detached parts smaller than o.prune
 * metres are dropped first; o.error is the allowed deviation in metres.
 */
function slim(doc, o) {
  for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) {
    const posA = p.getAttribute('POSITION');
    const n = posA.getCount();
    const pos = new Float32Array(n * 3); const v = [];
    for (let i = 0; i < n; i++) { posA.getElement(i, v); pos.set(v, i * 3); }
    let idx = p.getIndices() ? Uint32Array.from(p.getIndices().getArray()) : Uint32Array.from({ length: n }, (_, i) => i);
    const scale = MeshoptSimplifier.getScale(pos, 3);
    if (o.prune) idx = MeshoptSimplifier.simplifyPrune(idx, pos, 3, o.prune / scale);
    const nrm = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0');
    const stride = (nrm ? 3 : 0) + (uv ? 2 : 0);
    let out;
    if (stride) {
      const attr = new Float32Array(n * stride);
      for (let i = 0; i < n; i++) { let k = i * stride; if (nrm) { attr.set(nrm.getElement(i, [0, 0, 0]), k); k += 3; } if (uv) attr.set(uv.getElement(i, [0, 0]), k); }
      const w = [...(nrm ? [0.6, 0.6, 0.6] : []), ...(uv ? [3, 3] : [])];
      [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, stride, w, null, Math.floor((idx.length * o.ratio) / 3) * 3, (o.error ?? 0.02) / scale, ['Permissive', 'Prune']);
    } else [out] = MeshoptSimplifier.simplify(idx, pos, 3, Math.floor((idx.length * o.ratio) / 3) * 3, (o.error ?? 0.02) / scale, ['Prune']);
    if (out.length === 0) { p.dispose(); continue; }
    const acc = doc.createAccessor().setType('SCALAR').setArray(n > 65535 ? out : Uint16Array.from(out)).setBuffer(posA.getBuffer());
    p.setIndices(acc);
    compactPrimitive(p);
  }
  for (const mesh of doc.getRoot().listMeshes()) if (!mesh.listPrimitives().length) mesh.listParents().forEach((x) => x.propertyType === 'Node' && x.setMesh(null));
}

/** Rigidly rotate (about Y) the detached parts selected by pick(bboxMin, bboxMax) so their main plate aligns
 * with direction target (in xz), then move them so their bbox max x/z land at (maxX, maxZ). */
export function swingParts(doc, pick, target, maxX, maxZ, flip = false) {
  for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) {
    const pos = p.getAttribute('POSITION'); const I = p.getIndices().getArray(); const n = pos.getCount();
    const P = Array.from({ length: n }, (_, i) => pos.getElement(i, [0, 0, 0]));
    const key = new Map(); const id = P.map((q) => { const k = q.map((a) => Math.round(a * 1000)).join(); if (!key.has(k)) key.set(k, key.size); return key.get(k); });
    const par = Int32Array.from({ length: key.size }, (_, i) => i); const f = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
    for (let t = 0; t < I.length; t += 3) { const a = f(id[I[t]]); par[f(id[I[t + 1]])] = a; par[f(id[I[t + 2]])] = a; }
    const box = new Map();
    P.forEach((q, i) => { const r = f(id[i]); let b = box.get(r); if (!b) box.set(r, b = { min: [...q], max: [...q] }); for (let a = 0; a < 3; a++) { b.min[a] = Math.min(b.min[a], q[a]); b.max[a] = Math.max(b.max[a], q[a]); } });
    const sel = P.map((_, i) => { const b = box.get(f(id[i])); return pick(b.min, b.max); });
    const pts = P.filter((_, i) => sel[i]); if (!pts.length) continue;
    // Principal direction in xz of the selected parts.
    const cx = pts.reduce((s, q) => s + q[0], 0) / pts.length, cz = pts.reduce((s, q) => s + q[2], 0) / pts.length;
    let xx = 0, xz = 0, zz = 0; for (const q of pts) { const dx = q[0] - cx, dz = q[2] - cz; xx += dx * dx; xz += dx * dz; zz += dz * dz; }
    const ang = 0.5 * Math.atan2(2 * xz, xx - zz);
    let th = Math.atan2(target[1], target[0]) - ang + (flip ? Math.PI : 0);
    const c = Math.cos(th), s2 = Math.sin(th);
    const R = (q) => [cx + (q[0] - cx) * c - (q[2] - cz) * s2, q[1], cz + (q[0] - cx) * s2 + (q[2] - cz) * c];
    const moved = pts.map(R);
    const mx = Math.max(...moved.map((q) => q[0])), mz = Math.max(...moved.map((q) => q[2]));
    P.forEach((q, i) => { if (!sel[i]) return; const r = R(q); pos.setElement(i, [r[0] + maxX - mx, r[1], r[2] + maxZ - mz]); });
    const nrm = p.getAttribute('NORMAL');
    if (nrm) for (let i = 0; i < n; i++) if (sel[i]) { const v = nrm.getElement(i, [0, 0, 0]); nrm.setElement(i, [v[0] * c - v[2] * s2, v[1], v[0] * s2 + v[2] * c]); }
    console.log(`  swung ${pts.length} vertices by ${(th * 180 / Math.PI).toFixed(1)}°`);
  }
}
