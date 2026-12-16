"use client";

import { useEffect, useRef } from "react";
import { RIBBON_FRAGMENT, RIBBON_SETTINGS, RIBBON_VERTEX } from "@/lib/ribbonShader";

const hexToVec4 = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1);

/**
 * Site-wide background: the reference site's animated grey "wave ribbon" shader on a fixed,
 * full-viewport canvas behind all content. The pattern is resolution-independent, so it renders at
 * half the device pixel ratio (at least 1x), as Framer does by default. Without WebGL2 the page keeps
 * its plain white background; with reduced motion it draws a single still frame.
 */
export function RibbonBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!canvas || !gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, RIBBON_VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, RIBBON_FRAGMENT);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("Ribbon background shader failed to link", gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const attribute = (name: string, data: number[]) => {
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    const buffers = [
      attribute("a_position", [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      attribute("a_texCoord", [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
    ];

    const u = (name: string) => gl.getUniformLocation(program, name);
    const s = RIBBON_SETTINGS;
    gl.uniform4fv(u("u_colors"), s.colors.flatMap(hexToVec4));
    gl.uniform1i(u("u_colors_length"), s.colors.length);
    gl.uniform1f(u("u_seed"), s.seed);
    gl.uniform1f(u("u_waveSpeed"), s.waveSpeed);
    gl.uniform1f(u("u_waveFreqX"), s.waveFreqX);
    gl.uniform1f(u("u_waveFreqY"), s.waveFreqY);
    gl.uniform1f(u("u_waveAngle"), s.waveAngle);
    gl.uniform1f(u("u_waveAmplitude"), s.waveAmplitude);
    gl.uniform1f(u("u_maskSoftness"), s.maskSoftness);
    gl.uniform1f(u("u_blendAmount"), s.blendAmount);
    const uTime = u("u_time");
    const uResolution = u("u_resolution");

    const resize = () => {
      const ratio = Math.max(window.devicePixelRatio * 0.5, 1);
      const w = Math.round(canvas.offsetWidth * ratio);
      const h = Math.round(canvas.offsetHeight * ratio);
      if (w === canvas.width && h === canvas.height) return;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uResolution, w, h);
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start = 0;
    let raf = 0;
    const html = document.documentElement;
    const draw = (now: number) => {
      start ||= now;
      // Hidden behind the landing page's 3D scene: skip the work, keep the loop alive.
      if (html.classList.contains("ribbon-rest")) {
        if (!still) raf = requestAnimationFrame(draw);
        return;
      }
      resize();
      gl.uniform1f(uTime, still ? 0 : (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      canvas.classList.add("is-ready");
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const onResize = () => still && requestAnimationFrame(draw);
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return <canvas className="ribbon-bg" ref={ref} aria-hidden="true" />;
}
