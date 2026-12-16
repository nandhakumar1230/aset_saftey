import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { loadTexture } from "./util";

/*
 * Photographic sky for the hero scenes: a Poly Haven pure-sky panorama (CC0) as backdrop, its HDR as
 * image-based light, the sun direction read from the HDR's brightest texel, and a distance haze that melts
 * far surfaces into the photo's own horizon instead of a flat fog colour.
 */

const SKY_CROP = 0.525; // the backdrop webp holds the top 52.5% of the panorama: zenith to just below the horizon

/** GLSL: colour of the sky photo in direction d (unit), sRGB-decoded, clamped at the crop's lower edge. */
export const SKY_GLSL = /* glsl */ `
  uniform sampler2D skyMap;
  uniform float skyYaw;
  vec3 skyColor(vec3 d) {
    float c = cos(skyYaw), s = sin(skyYaw);
    d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
    float u = atan(d.z, d.x) * RECIPROCAL_PI2 + 0.5;
    float fromTop = (1.5707963 - asin(clamp(d.y, -1.0, 1.0))) / (PI * ${SKY_CROP.toFixed(3)});
    return texture2D(skyMap, vec2(u, 1.0 - clamp(fromTop, 0.0, 0.995))).rgb;
  }`;

export type SkyOptions = {
  /** Backdrop for wide screens, and the lighter one for phones. */
  sky: string;
  skyCompact: string;
  /** Equirectangular HDR for image-based light (and the sun). */
  env: string;
  /** Panorama rotation (radians), placing its sun where the scene wants it. */
  yaw: number;
  compact: boolean;
  envIntensity?: number;
};

export type Sky = Awaited<ReturnType<typeof createSky>>;

export async function createSky(scene: THREE.Scene, renderer: THREE.WebGLRenderer, opts: SkyOptions) {
  const [sky, hdr] = await Promise.all([
    loadTexture(opts.compact ? opts.skyCompact : opts.sky, renderer),
    new HDRLoader().loadAsync(opts.env),
  ]);
  sky.wrapS = THREE.RepeatWrapping;
  sky.wrapT = THREE.ClampToEdgeWrapping;
  sky.generateMipmaps = false;
  sky.minFilter = THREE.LinearFilter;

  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentRotation.y = -opts.yaw;
  scene.environmentIntensity = opts.envIntensity ?? 0.85;

  // Sun direction = brightest texel of the HDR panorama, turned by the same yaw.
  const sunDir = (() => {
    const { data, width, height } = hdr.image as { data: Uint16Array | Float32Array; width: number; height: number };
    const half = data instanceof Uint16Array;
    const f = half ? THREE.DataUtils.fromHalfFloat : (v: number) => v;
    let best = -1;
    let bi = 0;
    for (let i = 0; i < width * height; i++) {
      const l = f(data[i * 4]) + f(data[i * 4 + 1]) + f(data[i * 4 + 2]);
      if (l > best) {
        best = l;
        bi = i;
      }
    }
    const u = (bi % width) / width;
    const v = 1 - Math.floor(bi / width) / height; // DataTexture rows start at the bottom
    const phi = (u - 0.5) * Math.PI * 2;
    const theta = (v - 0.5) * Math.PI;
    const d = new THREE.Vector3(Math.cos(theta) * Math.cos(phi), Math.sin(theta), Math.cos(theta) * Math.sin(phi));
    // The dome and environment look up R(+yaw)·d, so a feature at panorama direction e shows at R(−yaw)·e.
    return d.applyAxisAngle(new THREE.Vector3(0, 1, 0), -opts.yaw).normalize();
  })();
  hdr.dispose();

  // Sky dome: the photo as-is (not tone-mapped, like three's own sRGB backgrounds).
  const uniforms = { skyMap: { value: sky }, skyYaw: { value: -opts.yaw } };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
      uniforms,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          gl_Position = p.xyww;
        }`,
      fragmentShader: /* glsl */ `
        #include <common>
        ${SKY_GLSL}
        varying vec3 vDir;
        void main() {
          gl_FragColor = vec4(skyColor(normalize(vDir)), 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  scene.add(dome);

  /**
   * Distance haze for ground and building materials: after lighting, tone mapping and colour conversion,
   * blend towards the sky photo seen in the same direction, so far surfaces dissolve into the real horizon.
   */
  const hazy = <M extends THREE.MeshStandardMaterial>(mat: M, near = 260, far = 2200) => {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, { hazeNear: { value: near }, hazeFar: { value: far } });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vHazeWorld;")
        .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvHazeWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vHazeWorld;\nuniform float hazeNear;\nuniform float hazeFar;\n${SKY_GLSL}`)
        .replace(
          "#include <dithering_fragment>",
          `#include <dithering_fragment>
          vec3 toFrag = vHazeWorld - cameraPosition;
          float dist = length(toFrag);
          vec3 dir = toFrag / dist;
          dir.y = max(dir.y, 0.0); // sample the horizon band for anything below it
          float k = smoothstep(hazeNear, hazeFar, dist);
          vec3 haze = sRGBTransferOETF(vec4(skyColor(normalize(dir)), 1.0)).rgb;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, k * k * (3.0 - 2.0 * k));`,
        );
    };
    return mat;
  };

  return {
    sunDir,
    hazy,
    uniforms,
    dome,
    update(camera: THREE.Camera) {
      dome.position.copy(camera.position);
    },
    dispose() {
      pmrem.dispose();
    },
  };
}
