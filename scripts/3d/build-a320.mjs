// Slim the hero airliner in place (node structure and coordinates kept, so airliner.ts's part selectors still
// work): a320.glb for the hero plane, a320-lo.glb for the parked aircraft.
import { io, tris } from './lib.mjs';
import { dequantize, quantize, meshopt, prune, compactPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
const [ratio, out] = [+process.argv[2], process.argv[3]];
const doc = await io.read('raw/a320-orig.glb');
await doc.transform(dequantize());
const before = tris(doc);
for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) {
  const posA = p.getAttribute('POSITION'); const n = posA.getCount();
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set(posA.getElement(i, [0, 0, 0]), i * 3);
  let idx = Uint32Array.from(p.getIndices().getArray());
  const nrm = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0');
  const stride = (nrm ? 3 : 0) + (uv ? 2 : 0);
  const attr = new Float32Array(n * Math.max(stride, 1));
  for (let i = 0; i < n; i++) { let k = i * stride; if (nrm) { attr.set(nrm.getElement(i, [0, 0, 0]), k); k += 3; } if (uv) attr.set(uv.getElement(i, [0, 0]), k); }
  if (process.env.PRUNE) idx = MeshoptSimplifier.simplifyPrune(idx, pos, 3, +process.env.PRUNE);
  if (idx.length < 3 * 40 && !process.env.PRUNE) continue; // tiny parts: leave as they are
  if (idx.length === 0) { p.dispose(); continue; }
  const target = Math.min(idx.length, Math.max(3 * 12, Math.floor((idx.length * ratio) / 3) * 3));
  const [o] = stride
    ? MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attr, stride, [...(nrm ? [0.5, 0.5, 0.5] : []), ...(uv ? [2, 2] : [])], null, target, (+process.env.ERR || 0.004) / 1, ['Permissive'])
    : MeshoptSimplifier.simplify(idx, pos, 3, target, 0.004, []);
  if (o.length < 3) { p.dispose(); continue; }
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(n > 65535 ? o : Uint16Array.from(o)).setBuffer(posA.getBuffer()));
  compactPrimitive(p);
}
for (const m of doc.getRoot().listMeshes()) if (!m.listPrimitives().length) m.listParents().forEach((x) => x.propertyType === 'Node' && x.setMesh(null));
await doc.transform(prune(), quantize({ quantizePosition: +(process.env.QPOS ?? 14), quantizeNormal: +(process.env.QNRM ?? 10) }), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
await io.write(out, doc);
const fs = await import('node:fs');
console.log(out, 'tris', before, '→', tris(doc), (fs.statSync(out).size / 1024) | 0, 'KB');
