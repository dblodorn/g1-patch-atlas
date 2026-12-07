"use client";

// The editor's mottled grey ground behind PatchField, as a WebGL shader so it can move, after the animated
// textures sketch in sigil-x-native-interviews (sketches/textures/animated). Same recipe as the still version:
// two octaves of smoothed value noise (5 px and 2.2 px cells) embossed by a light from the top left, plus grain.
// The movement is slow and small: the bumps re-form over about twenty seconds, the stucco creeps a few pixels
// and the light swings about 20° either side of the top left. 30 fps at most, the device pixel ratio capped at
// 2, still under reduced motion; without WebGL the canvas's own grey shows. Decorative: aria-hidden.

import { useEffect, useRef } from "react";

const GROUND = "rgb(132 132 142)"; // sampled from the editor's screenshots
const FRAME_MS = 1000 / 30;
const MAX_DPR = 2;

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

// value noise, smoothstepped between lattice points, 0..1; z is time
float vnoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), u.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), u.x), u.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), u.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), u.x), u.y),
    u.z);
}

// fine stucco: bumps of a few pixels
float height(vec2 q) {
  return vnoise(vec3(q / 5.0, uTime * 0.05)) * 0.6 + vnoise(vec3(q / 2.2 + 17.0, uTime * 0.04)) * 0.4;
}

void main() {
  // CSS pixels, y down
  vec2 p = gl_FragCoord.xy / uDpr;
  p.y = uRes.y / uDpr - p.y;
  // the surface creeps rather than sliding as a whole
  vec2 q = p + 3.0 * vec2(vnoise(vec3(p / 300.0, uTime * 0.03)), vnoise(vec3(p / 300.0 + 31.7, uTime * 0.03)));
  // bumps catch light on the faces turned to it; 225° is the top left, as in the editor
  float az = radians(225.0 + 20.0 * sin(uTime * 0.13) + 8.0 * sin(uTime * 0.05 + 1.3));
  float slope = height(q) - height(q - 1.414 * vec2(cos(az), sin(az)));
  float grain = hash(vec3(floor(p), 3.0)) - 0.5;
  float v = slope * 85.0 + grain * 6.0;
  gl_FragColor = vec4((vec3(132.0, 132.0, 142.0) + v) / 255.0, 1.0);
}
`;

export default function PatchGround() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = ref.current;
    const gl = el?.getContext("webgl", { alpha: false, antialias: false });
    if (!el || !gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    gl.useProgram(program);
    const uRes = gl.getUniformLocation(program, "uRes");
    const uDpr = gl.getUniformLocation(program, "uDpr");
    const uTime = gl.getUniformLocation(program, "uTime");

    // one triangle that covers the viewport
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let dpr = 1;
    const resize = () => {
      dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    const draw = (seconds: number) => {
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(uRes, el.width, el.height);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uTime, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const now = () => (still.matches ? 0 : (performance.now() - start) / 1000);

    // requestAnimationFrame stops in a background tab on its own
    let raf = 0, last = -Infinity;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (t - last < FRAME_MS - 2) return;
      last = t;
      draw((t - start) / 1000);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still.matches) draw(0);
      else raf = requestAnimationFrame(frame);
    };

    resize();
    run();
    const observer = new ResizeObserver(() => { resize(); draw(now()); });
    observer.observe(el);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      still.removeEventListener("change", run);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" style={{ background: GROUND }} />;
}
