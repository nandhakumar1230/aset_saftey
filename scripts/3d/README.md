# Hero 3D asset pipeline

Builds the compressed models and skies in `public/assets/3d/` for the course-page hero scenes
(`components/scenes/`). Not part of the site build; run by hand when a model or sky changes.

1. Unzip the Sketchfab downloads (glTF) into `raw/<name>/` next to these scripts (the raw files are
   ~390 MB and are not committed; credits are in `lib/courses/credits.ts`).
2. Install the tools in a scratch folder: `npm i @gltf-transform/core @gltf-transform/extensions
   @gltf-transform/functions meshoptimizer sharp gl-matrix`, plus Python 3 with Pillow and NumPy.
3. `python3 textures.py` (ASET lettering on the ship's hull, shipping-line logos painted off its deck
   containers, a clean container texture → `edit/`).
4. `node build-port.mjs` and `node build-fire.mjs` for desktop; for phones add
   `GEO=0.6 TEXSCALE=0.5 OUT=out/port-m.glb` (and `out/fire-m.glb`): fewer triangles, half-size textures.
5. Skies (Poly Haven, CC0): `python3 sky.py <hdri_id> out <prefix>-`, e.g. `kloppenheim_06_puresky out port-`.
   The lighting HDRs in `public/` were then halved once more to 256 × 128.
6. Airliner: `node build-a320.mjs 0.5 out/a320.glb` (hero plane) and
   `PRUNE=0.02 ERR=0.03 QPOS=12 QNRM=8 node build-a320.mjs 0.1 out/a320-lo.glb` (parked copies), from the
   original model saved as `raw/a320-orig.glb`. The aviation lighting HDR was cut to 256 × 128 with its sun
   texels capped at 19000, which keeps the lighting identical to the full-size file.
7. Commerce and hotel scenes: Poly Haven models (CC0), glTF at 1k, into `raw/<id>/` (the originals are
   kept in `fixes/3d/oct19/`). `node build-commerce.mjs` and `node build-hospitality.mjs`, plus the phone
   cuts with `GEO=0.6 TEXSCALE=0.5 OUT=out/commerce-m.glb` (and `out/hospitality-m.glb`). Skies:
   `rosendal_park_sunset_puresky out commerce-` and `qwantani_dusk_1_puresky out hotel-`, lighting HDRs
   halved to 256 × 128 as above.
   The hotel's room finishes are Poly Haven PBR textures (CC0), 1k diffuse/normal resized to 512 (desktop) and
   256 (`-m`) webp in `public/assets/3d/hotel/` (tiles, parquet, marble, plaster, carpet, linen, velvet, teak
   deck, pool tile, concrete).
8. Copy `out/*` into `public/assets/3d/`.

What the pipeline does per model: bake to metres with named moving parts, seam-tolerant simplification
(meshoptimizer "Permissive"), small detached parts pruned, textures resized and converted to WebP (tiny
parts flattened to a colour), then quantised and meshopt-compressed into one GLB per scene.
