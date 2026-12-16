// Hospitality scene ("A day in the hotel": kitchen, restaurant, lobby, guest room, rooftop) → hospitality.glb / hospitality-m.glb
// Poly Haven models (CC0), downloaded as glTF 1k into raw/<id>/. The building, counters, bed and loungers are
// built in the scene; their PBR textures (Poly Haven, CC0) ship as webp beside the GLB (public/assets/3d/hotel/).
import { prep, pack } from './lib.mjs';
const texScale = +(process.env.TEXSCALE ?? 1);
const out = process.env.OUT ?? 'out/hospitality.glb';
const ph = (id) => `raw/${id}/${id}_1k.gltf`;
const keep = (...names) => (doc) => doc.getRoot().listNodes().forEach((n) => n.getMesh() && !names.includes(n.getName()) && n.dispose());
const docs = [];
const add = async (id, o) => docs.push(await prep(ph(id), { texScale, ...o }));
// Kitchen
await add('brass_pan_01', { name: 'pan', scale: 1.1, metal: 0.9, rough: 0.3, tex: { baseColor: 256, normal: 256, metallicRoughness: 256 } });
await add('steel_frame_shelves_01', { name: 'shelves', scale: 0.1, ratio: 0.6, error: 0.004, metal: 0.4, rough: 0.5, tex: { baseColor: 256, normal: 0, metallicRoughness: 0 } });
await add('ceramic_vase_03', { name: 'jar', scale: 1, ratio: 0.15, error: 0.001, metal: 0, rough: 0.3, tex: { baseColor: 256, normal: 0, metallicRoughness: 0 } });
// Restaurant
await add('round_wooden_table_01', { name: 'table', scale: 0.76, ratio: 0.4, error: 0.002, prune: 0.03, metal: 0, rough: 0.45, tex: { baseColor: 384, normal: 256, metallicRoughness: 0 } });
await add('dining_chair_02', { name: 'chair', scale: 1, ratio: 0.18, error: 0.004, metal: 0, rough: 0.55, tex: { baseColor: 384, normal: 256, metallicRoughness: 0 } });
await add('modern_ceiling_lamp_01', { name: 'pendant', scale: 1, ratio: 0.5, error: 0.002, metal: 0.6, rough: 0.35, origin: [0, 0, 0], tex: { baseColor: 256, normal: 0, metallicRoughness: 0 } });
await add('wine_bottles_01', { name: 'bottle', scale: 1, ratio: 0.4, error: 0.001, metal: 0, rough: 0.2, edit: keep('wine_bottles_01_bordeaux'), tex: { baseColor: 256, normal: 0, metallicRoughness: 0 } });
// Lobby
await add('Sofa_01', { name: 'sofa', scale: 1, ratio: 0.7, error: 0.002, metal: 0, rough: 0.7, tex: { baseColor: 384, normal: 256, metallicRoughness: 0 } });
await add('ArmChair_01', { name: 'armchair', scale: 1, ratio: 0.6, error: 0.002, metal: 0, rough: 0.7, tex: { baseColor: 384, normal: 256, metallicRoughness: 0 } });
await add('Chandelier_01', { name: 'chandelier', scale: 1.5, ratio: 0.15, error: 0.008, metal: 0.9, rough: 0.3, origin: [0, 0, 0], tex: { baseColor: 256, normal: 0, metallicRoughness: 0 } });
await add('vintage_suitcase', { name: 'suitcase', scale: 1, ratio: 0.4, error: 0.002, metal: 0.2, rough: 0.6, edit: keep('vintage_suitcase_01_bottom', 'vintage_suitcase_01_top', 'vintage_suitcase_01_handle', 'vintage_suitcase_01_clasp'), tex: { baseColor: 384, normal: 0, metallicRoughness: 0 } });
await add('planter_box_01', { name: 'planter', scale: 1.4, ratio: 0.5, error: 0.002, metal: 0, rough: 0.8, tex: { baseColor: 384, normal: 0, metallicRoughness: 0 } });
// Guest room
await add('ClassicNightstand_01', { name: 'nightstand', scale: 1, ratio: 0.8, error: 0.002, metal: 0, rough: 0.5, tex: { baseColor: 384, normal: 0, metallicRoughness: 0 } });
await add('throw_pillows_01', { name: 'pillows', scale: 1, ratio: 0.5, error: 0.002, metal: 0, rough: 0.9, tex: { baseColor: 384, normal: 0, metallicRoughness: 0 } });
await add('ornate_mirror_01', { name: 'mirror', scale: 1.6, ratio: 0.35, error: 0.002, metal: 0.8, rough: 0.2, origin: [0, 0, 0], tex: { baseColor: 256, normal: 0, metallicRoughness: 0 } });
await add('mid_century_lounge_chair', { name: 'lounge', scale: 0.9, ratio: 0.6, error: 0.002, metal: 0.1, rough: 0.5, tex: { baseColor: 384, normal: 256, metallicRoughness: 0 } });
await add('potted_plant_04', { name: 'plant', scale: 2.6, ratio: 0.5, error: 0.001, metal: 0, rough: 0.8, parts: (n) => (/_ground$/.test(n.getName()) ? null : undefined), tex: { baseColor: 384, normal: 0, metallicRoughness: 0 } });
await pack(docs, out);
