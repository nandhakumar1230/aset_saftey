import * as THREE from "three";

/*
 * GPU particles for the fire scene: flames, smoke/steam, sprinkler spray and the fire engine's water jet.
 * Each effect is one THREE.Points draw whose particles loop through their lives in the vertex shader from a
 * time uniform; nothing is simulated on the CPU. Sizes are in metres (perspective-scaled via uScale).
 */

type Fx = { points: THREE.Points; uniforms: Record<string, THREE.IUniform> };

const COMMON = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  attribute vec4 aSeed;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
`;

function points(count: number, uniforms: Record<string, THREE.IUniform>, vertex: string, fragment: string, blending: THREE.Blending, extra?: (g: THREE.BufferGeometry) => void): Fx {
  const g = new THREE.BufferGeometry();
  const seeds = new Float32Array(count * 4);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  extra?.(g);
  const u = { uTime: { value: 0 }, uScale: { value: 400 }, ...uniforms };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: COMMON + vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending,
  });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false;
  return { points: p, uniforms: u };
}

/** Flames: additive, white-yellow at the base through orange to dark red, licking upwards and flickering. */
export function flames(count: number, origin: THREE.Vector3, spread: number, height: number) {
  return points(
    count,
    { uOrigin: { value: origin }, uAmount: { value: 0 }, uSpread: { value: spread }, uHeight: { value: height } },
    /* glsl */ `
      uniform vec3 uOrigin;
      uniform float uAmount;
      uniform float uSpread;
      uniform float uHeight;
      varying float vLife;
      varying float vAlpha;
      void main() {
        float speed = 0.9 + aSeed.w * 0.9;
        float life = fract(uTime * speed + aSeed.x);
        float a = aSeed.y * 6.2831;
        float r = sqrt(aSeed.z) * uSpread * (1.0 - 0.7 * life) * (0.4 + 0.6 * uAmount);
        vec3 p = uOrigin + vec3(cos(a) * r, life * uHeight * (0.55 + 0.45 * aSeed.w) * (0.35 + 0.65 * uAmount), sin(a) * r);
        p.x += sin(uTime * 7.0 + aSeed.x * 20.0) * 0.12 * life;
        p.z += cos(uTime * 6.0 + aSeed.y * 20.0) * 0.12 * life;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = (0.32 + 0.42 * aSeed.w) * (1.0 - life * 0.55) * (0.5 + 0.5 * uAmount);
        gl_PointSize = size * uScale / -mv.z;
        vLife = life;
        vAlpha = smoothstep(0.0, 0.08, life) * (1.0 - life) * uAmount;
      }`,
    /* glsl */ `
      varying float vLife;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        // Tongue shape: narrow and pointed at the top of each sprite.
        float w = mix(1.0, 0.45, clamp(0.5 - c.y, 0.0, 1.0));
        float d = length(vec2(c.x / w, c.y * 0.8));
        float a = smoothstep(0.5, 0.0, d) * vAlpha * 0.55;
        vec3 hot = vec3(2.4, 1.7, 0.7);
        vec3 mid = vec3(1.9, 0.6, 0.1);
        vec3 cool = vec3(0.6, 0.07, 0.015);
        vec3 col = mix(hot, mid, smoothstep(0.0, 0.35, vLife));
        col = mix(col, cool, smoothstep(0.35, 0.9, vLife));
        gl_FragColor = vec4(col * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    THREE.AdditiveBlending,
  );
}

/** Smoke (dark) turning to steam (white): soft puffs rising, swelling and drifting downwind. */
export function smoke(count: number, origin: THREE.Vector3, wind: THREE.Vector3) {
  return points(
    count,
    { uOrigin: { value: origin }, uAmount: { value: 0 }, uSteam: { value: 0 }, uWind: { value: wind }, uSun: { value: new THREE.Color("#ffb070") } },
    /* glsl */ `
      uniform vec3 uOrigin;
      uniform float uAmount;
      uniform vec3 uWind;
      varying float vLife;
      varying float vAlpha;
      void main() {
        float life = fract(uTime * (0.12 + 0.06 * aSeed.w) + aSeed.x);
        float a = aSeed.y * 6.2831;
        vec3 p = uOrigin + vec3(cos(a), 0.0, sin(a)) * aSeed.z * 1.2;
        p.y += life * (9.0 + 6.0 * aSeed.w);
        p += uWind * life * life * 10.0;
        p.x += sin(uTime * 0.7 + aSeed.x * 9.0) * life * 1.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float size = (1.2 + 6.5 * life) * (0.7 + 0.5 * aSeed.z);
        gl_PointSize = size * uScale / -mv.z;
        vLife = life;
        vAlpha = smoothstep(0.0, 0.15, life) * (1.0 - life) * uAmount;
      }`,
    /* glsl */ `
      uniform float uSteam;
      uniform vec3 uSun;
      varying float vLife;
      varying float vAlpha;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        // Lumpy edge: a few lobes so puffs don't read as perfect discs.
        float lobes = 0.06 * sin(atan(c.y, c.x) * 5.0 + vLife * 9.0);
        float a = smoothstep(0.5 + lobes, 0.1, d) * vAlpha;
        vec3 soot = mix(vec3(0.018, 0.017, 0.017), vec3(0.11, 0.1, 0.1), smoothstep(0.0, 0.8, vLife));
        vec3 steam = vec3(0.82, 0.84, 0.88);
        vec3 col = mix(soot, steam, uSteam);
        // Underside lit by the fire.
        col += uSun * (1.0 - uSteam) * 0.25 * (1.0 - smoothstep(0.0, 0.3, vLife)) * smoothstep(-0.1, 0.3, c.y);
        gl_FragColor = vec4(col, a * mix(0.62, 0.38, uSteam));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    THREE.NormalBlending,
  );
}

/** Sprinkler spray: water thrown out and down from each head in a wide umbrella. */
export function spray(heads: THREE.Vector3[], perHead: number) {
  return points(
    heads.length * perHead,
    { uAmount: { value: 0 } },
    /* glsl */ `
      uniform float uAmount;
      attribute vec3 aHead;
      varying float vAlpha;
      void main() {
        float life = fract(uTime * (1.3 + 0.5 * aSeed.w) + aSeed.x);
        float a = aSeed.y * 6.2831;
        float out_ = 1.4 + 2.6 * aSeed.z;
        float t = life * 0.75;
        vec3 v = vec3(cos(a) * out_, -0.6 - 1.2 * aSeed.w, sin(a) * out_);
        vec3 p = aHead + v * t + vec3(0.0, -4.9, 0.0) * t * t;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.06 + 0.14 * life) * uScale / -mv.z;
        vAlpha = (1.0 - life) * uAmount;
      }`,
    /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d) * vAlpha * 0.55;
        gl_FragColor = vec4(0.85, 0.92, 1.0, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    THREE.NormalBlending,
    (g) => {
      const at = new Float32Array(heads.length * perHead * 3);
      heads.forEach((h, i) => {
        for (let k = 0; k < perHead; k++) at.set([h.x, h.y, h.z], (i * perHead + k) * 3);
      });
      g.setAttribute("aHead", new THREE.BufferAttribute(at, 3));
    },
  );
}

/** Water jet from the engine's monitor: a ballistic arc from the nozzle onto the target, fanning out. */
export function jet(count: number) {
  return points(
    count,
    { uAmount: { value: 0 }, uFrom: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() }, uFlight: { value: 1.1 } },
    /* glsl */ `
      uniform float uAmount;
      uniform vec3 uFrom;
      uniform vec3 uVel;
      uniform float uFlight;
      varying float vAlpha;
      void main() {
        float life = fract(uTime * 1.1 + aSeed.x);
        float t = life * uFlight;
        vec3 jitter = (aSeed.yzw - 0.5) * (0.15 + 1.6 * life * life);
        vec3 p = uFrom + uVel * t + vec3(0.0, -4.9, 0.0) * t * t + jitter;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.12 + 0.55 * life) * uScale / -mv.z;
        vAlpha = smoothstep(0.0, 0.05, life) * (1.0 - life * 0.7) * uAmount;
      }`,
    /* glsl */ `
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d) * vAlpha * 0.6;
        gl_FragColor = vec4(0.88, 0.94, 1.0, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    THREE.NormalBlending,
  );
}

/** Aim a jet from `from` to land on `to` after `flight` seconds. */
export function aimJet(fx: Fx, from: THREE.Vector3, to: THREE.Vector3, flight: number) {
  fx.uniforms.uFrom.value.copy(from);
  fx.uniforms.uFlight.value = flight;
  (fx.uniforms.uVel.value as THREE.Vector3).subVectors(to, from).addScaledVector(new THREE.Vector3(0, -4.9, 0), -flight * flight).divideScalar(flight);
}

export type { Fx };
