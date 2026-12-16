// Port scene (logistics): ship, quay crane, tractor unit, containers, sheds, forklift → port.glb / port-m.glb
import { prep, pack, swingParts } from './lib.mjs';
import fs from 'node:fs';
const texScale = +(process.env.TEXSCALE ?? 1);
const out = process.env.OUT ?? 'out/port.glb';
const swap = (name, file) => (doc) => {
  for (const t of doc.getRoot().listTextures()) if (t.getURI().includes(name)) t.setImage(new Uint8Array(fs.readFileSync(file))).setMimeType('image/png');
};
const matOf = (n) => n.getMesh()?.listPrimitives()[0]?.getMaterial()?.getName() ?? '';
const docs = [];
docs.push(await prep('raw/container_ship/scene.gltf', {
  name: 'ship', scale: 1.06, ratio: 0.08, error: 0.16, prune: 0.25, texScale,
  // ASET on the hull; the deck containers' shipping-line logos painted out (textures.py).
  edit: (doc) => { swap('Hull_baseColor', 'edit/hull.png')(doc); swap('Containers_baseColor', 'edit/ship-containers.png')(doc); },
  tex: { baseColor: 1024, normal: 512, metallicRoughness: 256, emissive: 256, 'Containers.baseColor': 512 },
}));
docs.push(await prep('raw/ship_to_shore_crane/scene.gltf', {
  name: 'crane', scale: 0.075, rotY: Math.PI, texScale,
  parts: (n) => ({ 'Material.001': 'crane', 'Material.004': null, 'Material.005': null, 'Material.006': null, 'Material.007': null, 'Material.008': null })[matOf(n)],
}));
docs.push(await prep('raw/man_tgx_2010_v8__high-detail_semi-truck/scene.gltf', {
  name: 'tractor', scale: 0.135, ratio: 0.45, error: 0.008, prune: 0.02, texScale,
  // The maker's badges (grille "MAN" and lion, "V8", the side-skirt lettering) are left out.
  parts: (n) => {
    if (/\.(002|016)_Metalic/.test(n.getName())) return null;
    const m = n.getName().match(/^Object_3(\.00[12])?_/);
    return m ? { undefined: 'wheels-rear', '.001': 'wheel-a', '.002': 'wheel-b' }[m[1]] : undefined;
  },
  tex: { baseColor: 512, normal: 256 },
}));
for (const [name, ratio, error] of [['container', 0.3, 0.008]]) docs.push(await prep('raw/classic_shipping_container_freegameready/scene.gltf', {
  name, scale: [6.06 / 5.29, 2.59 / 2.34, 2.44 / 2.24], ratio, error, texScale,
  // One door leaf at +x is swung open in the source; close it flush beside the other leaf.
  world: (doc) => swingParts(doc, (lo, hi) => lo[0] > 2.335 && hi[2] > 0.62, [0, 1], 2.33, 0.62, true),
  edit: swap('BODY_baseColor', 'edit/container.png'),
  tex: { baseColor: 1024, normal: name === 'container' ? 512 : 0, metallicRoughness: 256 },
}));
docs.push(await prep('raw/warehouse_fbx_model_free/scene.gltf', {
  name: 'shed', scale: 2, ratio: 0.2, error: 0.2, texScale,
  parts: (n) => (matOf(n) === 'Metal' ? undefined : null), tex: { normal: 0 }, metal: 0.6, rough: 0.5,
}));
docs.push(await prep('raw/forklift_truck/scene.gltf', {
  name: 'forklift', scale: 0.0082, ratio: 0.4, error: 0.01, prune: 0.02, texScale,
  tex: { baseColor: 512, normal: 256, metallicRoughness: 256 },
}));
await pack(docs, out);
