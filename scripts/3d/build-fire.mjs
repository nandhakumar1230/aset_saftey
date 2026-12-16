// Fire scene (fire & safety): fire engine, industrial building, tank farm, sprinkler, call point, exit sign → fire.glb / fire-m.glb
import { prep, pack } from './lib.mjs';
const texScale = +(process.env.TEXSCALE ?? 1);
const out = process.env.OUT ?? 'out/fire.glb';
const matOf = (n) => n.getMesh()?.listPrimitives()[0]?.getMaterial()?.getName() ?? '';
const docs = [];
const body = ['kasa_1', 'kasa_2', 'kasa3'];
docs.push(await prep('raw/firetruck/scene.gltf', {
  name: 'engine', scale: 0.0085, ratio: 0.6, error: 0.01, prune: 0.02, texScale, metal: 0.25, rough: 0.45,
  flat: (m) => !['kasa_1', 'kasa_2', 'kasa3', 'teker1', 'teker2', 'far_2', 'far2', 'CAM1', 'tepe_lambas', 'lamba'].includes(m),
  parts: (n) => ({ teker1: 'wheels-front', teker2: 'wheels-rear', tepe_lambas: 'beacons', kanal: 'monitor' })[matOf(n)],
  tex: { baseColor: 256, normal: 0, metallicRoughness: 0, emissive: 128, ...Object.fromEntries(body.flatMap((b) => [[`${b}.baseColor`, 512], [`${b}.normal`, 256]])), 'teker1.baseColor': 256, 'teker2.baseColor': 256 },
}));
docs.push(await prep('raw/old_industrial_building/scene.gltf', {
  name: 'building', scale: 0.01, ratio: 0.35, error: 0.04, prune: 0.15, texScale, metal: 0, rough: 0.9,
  parts: (n) => (matOf(n) === 'building_floor' ? null : undefined),
  tex: { baseColor: 2048, normal: 1024, metallicRoughness: 0 },
}));
docs.push(await prep('raw/large_industrial_storage_tanks/scene.gltf', {
  name: 'tanks', scale: 1, ratio: 0.6, error: 0.01, prune: 0.05, texScale, metal: 0.3, rough: 0.6,
  tex: { baseColor: 512, normal: 256, metallicRoughness: 0 },
}));
docs.push(await prep('raw/fire_alarm_system_sprinkler/scene.gltf', {
  name: 'sprinkler', scale: 0.028, texScale, metal: 0.8, rough: 0.35,
  parts: (n) => (matOf(n) === 'fire_LP_UVinitialShadingGroup' ? null : matOf(n) === 'lambert4SG' ? 'bulb' : undefined),
  tex: { baseColor: 256, normal: 256, metallicRoughness: 0 },
}));
docs.push(await prep('raw/fire_alarm_system_sprinkler/scene.gltf', {
  name: 'callpoint', scale: 0.024, texScale, metal: 0.1, rough: 0.4,
  parts: (n) => (matOf(n) === 'fire_LP_UVinitialShadingGroup' ? undefined : null),
  tex: { baseColor: 256, normal: 0, metallicRoughness: 0 },
}));
docs.push(await prep('raw/exit_sign_board/scene.gltf', {
  name: 'exitsign', scale: 1.2, texScale, metal: 0, rough: 0.4,
  tex: { baseColor: 512 },
}));
await pack(docs, out);
