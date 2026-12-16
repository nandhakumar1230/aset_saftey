// Commerce scene (classroom to boardroom): school desk, desk lamp, boardroom armchair, desk plant → commerce.glb / commerce-m.glb
// Poly Haven models (CC0), downloaded as glTF 1k into raw/<id>/.
import { prep, pack } from './lib.mjs';
const texScale = +(process.env.TEXSCALE ?? 1);
const out = process.env.OUT ?? 'out/commerce.glb';
const ph = (id) => `raw/${id}/${id}_1k.gltf`;
const matOf = (n) => n.getMesh()?.listPrimitives()[0]?.getMaterial()?.getName() ?? '';
const docs = [];
docs.push(await prep(ph('SchoolDesk_01'), { name: 'desk', scale: 1.15, ratio: 0.7, error: 0.002, texScale, metal: 0.3, rough: 0.5, tex: { baseColor: 1024, normal: 512, metallicRoughness: 512 } }));
docs.push(await prep(ph('desk_lamp_arm_01'), {
  name: 'lamp', scale: 1, ratio: 0.45, error: 0.002, texScale, metal: 0.5, rough: 0.4,
  parts: (n) => undefined, tex: { baseColor: 512, normal: 256, metallicRoughness: 256 },
}));
docs.push(await prep(ph('modern_arm_chair_01'), { name: 'chair', scale: 1, ratio: 0.6, error: 0.002, texScale, metal: 0, rough: 0.5, tex: { baseColor: 1024, normal: 512, metallicRoughness: 256 } }));
docs.push(await prep(ph('potted_plant_04'), {
  name: 'plant', scale: 1.4, ratio: 0.6, error: 0.001, texScale, metal: 0, rough: 0.8,
  parts: (n) => (/_ground$/.test(n.getName()) ? null : undefined), tex: { baseColor: 512, normal: 256, metallicRoughness: 0 },
}));
void matOf;
await pack(docs, out);
