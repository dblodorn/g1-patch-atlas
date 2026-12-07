"use client";

// The page's background artwork, after the Nord Modular G1 editor (an addition to the design system, not part of
// it): over the editor's mottled grey ground (PatchGround, its own shader), a sparse scatter of bevelled module
// panels (no labels or knobs; some carry the editor's teal envelope, waveform or scaling displays), their ports
// (circles in, squares out) and drooping patch cables in the editor's signal colours: red audio, blue control,
// yellow logic. It plays itself: one module at a time slides to a new spot, wipes in or (after its cables unplug)
// wipes out, cables follow their modules and sway, and between module moves a cable is swapped. The displays hold
// still.
// Still for reduced motion, paused while the tab is hidden, rebuilt on resize. Decorative: aria-hidden.

import { useEffect, useRef } from "react";
import PatchGround from "./PatchGround";

type Kind = 0 | 1 | 2; // audio, control, logic
interface Port { dx: number; dy: number; kind: Kind; out: boolean; mod: Mod }
/**
 * A display window, like the editor's envelope and waveform screens: an envelope shape, a waveform, or a
 * keyboard-scaling line, all still. Panel-relative position.
 */
interface Display {
  x: number; y: number; w: number; h: number;
  kind: "env" | "wave" | "line";
  shape: number; // which envelope, waveform or line
  cycles: number; // waveforms
}
interface Mod {
  x: number; y: number; w: number; h: number;
  img: HTMLCanvasElement; // the panel and its ports, prerendered
  ports: Port[];
  state: "in" | "live" | "out";
  t: number; // when the current wipe starts
  move: { fx: number; fy: number; tx: number; ty: number; t: number } | null;
  display: Display | null;
}
interface Cable { from: Port; to: Port; phase: number; sag: number; t: number; dir: 1 | -1 }

// Sampled from the editor's screenshots (Jim Clark's Nord Modular book): a module is a flat face with a two-pixel highlight on its top and left and
// a two-pixel shade plus a one-pixel dark line on its bottom and right.
const PANEL = {
  face: "rgb(198 198 198)",
  top: ["rgb(247 247 247)", "rgb(228 228 228)"], // outermost first
  left: ["rgb(246 246 246)", "rgb(235 235 235)"],
  bottom: ["rgb(60 60 60)", "rgb(154 154 154)", "rgb(178 178 178)"],
  right: ["rgb(61 61 61)", "rgb(161 161 161)", "rgb(180 180 180)"],
};
const SIGNAL = [
  { fill: "#d2343c", dark: "#5c0f14", lit: "#f08a8c" }, // audio
  { fill: "#3d3ddc", dark: "#13135c", lit: "#9a9af2" }, // control
  { fill: "#e3cf26", dark: "#5e5208", lit: "#f8ef9a" }, // logic
] as const;

// The editor's display windows: teal with a bright green trace, set into the panel
const SCREEN = { fill: "rgb(0 128 128)", trace: "rgb(5 255 8)", shade: "rgb(125 123 136)", lit: "rgb(240 240 240)" };
const UNIT = 15; // module heights come in editor-like units
const MODULE_W = 256; // the editor's modules are all one width
const MODULE_AREA = 110000; // px² of page per module: sparse
const CABLE_AREA = 120000; // px² of page per cable
const SPACING = 30; // minimum ground between panels
const REACH = { x: 520, y: 380 }; // how far a cable runs
const MOVE_REACH = 420; // how far a module slides
const MAX_DPR = 2;
const DRAW_MS = 1400; // a cable plugging in or out
const WIPE_MS = 550; // a module appearing or disappearing
const MOVE_MS = 1100; // a module sliding
const CABLE_EVERY = [2500, 6000] as const;
const MODULE_EVERY = [2500, 6500] as const;

/** Small seeded PRNG, so a layout is stable for a given size. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const snap = (v: number) => Math.round(v / UNIT) * UNIT;
const pick = (rand: () => number): Kind => (rand() < 0.62 ? 0 : rand() < 0.7 ? 1 : 2);

function drawPort(r: CanvasRenderingContext2D, p: Port) {
  const s = SIGNAL[p.kind];
  const { dx: x, dy: y } = p;
  if (p.out) {
    r.fillStyle = s.dark;
    r.fillRect(x - 5.5, y - 5.5, 11, 11);
    r.fillStyle = s.fill;
    r.fillRect(x - 4.5, y - 4.5, 9, 9);
    r.fillStyle = s.lit;
    r.fillRect(x - 4.5, y - 4.5, 9, 1.5);
    r.fillRect(x - 4.5, y - 4.5, 1.5, 9);
  } else {
    r.beginPath();
    r.arc(x, y, 5.5, 0, Math.PI * 2);
    r.fillStyle = s.dark;
    r.fill();
    r.beginPath();
    r.arc(x, y, 4.25, 0, Math.PI * 2);
    r.fillStyle = s.fill;
    r.fill();
    r.beginPath();
    r.arc(x - 1.3, y - 1.3, 1.6, 0, Math.PI * 2);
    r.fillStyle = s.lit;
    r.fill();
  }
}

/** A blank module a few units tall with ports on its rows (outputs down the right edge, inputs along the row). */
function makeModule(x: number, y: number, rand: () => number, dpr: number): Mod {
  const units = 1 + Math.floor(rand() * 7);
  const w = MODULE_W, h = units * UNIT;
  const img = document.createElement("canvas");
  img.width = Math.round(w * dpr);
  img.height = Math.round(h * dpr);
  const mod: Mod = { x, y, w, h, img, ports: [], state: "live", t: 0, move: null, display: null };
  // some modules two or more units tall carry a display, left of the output column
  if (units >= 2 && rand() < 0.4) {
    const roll = rand();
    const kind = roll < 0.45 ? "env" : roll < 0.8 ? "wave" : "line";
    const rows = Math.min(units, kind === "env" ? 2 + Math.floor(rand() * 2) : 1 + Math.floor(rand() * 2));
    const dw = kind === "env" ? 70 + Math.floor(rand() * 4) * 8 : 40 + Math.floor(rand() * 4) * 8;
    const row = Math.floor(rand() * (units - rows + 1));
    mod.display = {
      x: w - 24 - dw - Math.floor(rand() * 4) * 14, y: row * UNIT + 3, w: dw, h: rows * UNIT - 5,
      kind, shape: Math.floor(rand() * 4), cycles: 1 + Math.floor(rand() * 3),
    };
  }
  const d = mod.display;
  for (let r = 0; r < units; r++) {
    const dy = r * UNIT + UNIT / 2 + 1;
    if (rand() < 0.35) mod.ports.push({ dx: w - 10, dy, kind: pick(rand), out: true, mod });
    if (rand() < 0.4) {
      const dx = 14 + Math.floor(rand() * ((w - 44) / 14)) * 14;
      // inputs keep clear of the display
      if (!d || dy < d.y - 6 || dy > d.y + d.h + 6 || dx < d.x - 8 || dx > d.x + d.w + 8) mod.ports.push({ dx, dy, kind: pick(rand), out: false, mod });
    }
  }
  const c = img.getContext("2d")!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = PANEL.face;
  c.fillRect(0, 0, w, h);
  // highlight first, then shade over it, so the bottom-right corners go dark as in the editor
  PANEL.top.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, i, w, 1); });
  PANEL.left.forEach((col, i) => { c.fillStyle = col; c.fillRect(i, 0, 1, h); });
  PANEL.bottom.forEach((col, i) => { c.fillStyle = col; c.fillRect(0, h - 1 - i, w, 1); });
  PANEL.right.forEach((col, i) => { c.fillStyle = col; c.fillRect(w - 1 - i, 0, 1, h); });
  if (d) {
    // set into the panel: dark on the top and left, light on the bottom and right
    c.fillStyle = SCREEN.shade; c.fillRect(d.x - 1, d.y - 1, d.w + 2, d.h + 2);
    c.fillStyle = SCREEN.lit; c.fillRect(d.x, d.y, d.w + 1, d.h + 1);
    c.fillStyle = SCREEN.fill; c.fillRect(d.x, d.y, d.w, d.h);
  }
  for (const p of mod.ports) drawPort(c, p);
  return mod;
}

/** The display's trace as a height (0 bottom, 1 top) at t in 0…1. */
function trace(d: Display, t: number): number {
  if (d.kind === "env") {
    switch (d.shape) {
      case 0: return t < 0.04 ? t / 0.04 : Math.exp(-(t - 0.04) * 9); // percussive decay
      case 1: return t < 0.12 ? t / 0.12 : t < 0.3 ? 1 - ((t - 0.12) / 0.18) * 0.4 : t < 0.75 ? 0.6 : Math.max(0, 0.6 - ((t - 0.75) / 0.2) * 0.6); // ADSR
      case 2: return t < 0.08 ? t / 0.08 * 0.9 : t < 0.78 ? 0.9 : Math.max(0, 0.9 - ((t - 0.78) / 0.06) * 0.9); // trapezoid
      default: return t < 0.25 ? t / 0.25 : Math.max(0, 1 - (t - 0.25) / 0.5); // attack and decay
    }
  }
  if (d.kind === "line") return d.shape < 2 ? 0.5 : d.shape === 2 ? 0.2 + t * 0.6 : t < 0.5 ? 0.5 : 0.5 - (t - 0.5) * 0.6; // scaling
  const p = (t * d.cycles) % 1;
  switch (d.shape) {
    case 0: return 0.5 + Math.sin(p * Math.PI * 2) * 0.36;
    case 1: return 0.14 + p * 0.72; // saw
    case 2: return p < 0.5 ? 0.82 : 0.18; // square
    default: return 0.14 + (p < 0.5 ? p * 2 : 2 - p * 2) * 0.72; // triangle
  }
}

export default function PatchField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 0, h = 0, dpr = 1, raf = 0, last = 0, nextCable = 0, nextModule = 0, target = 0;
    let mods: Mod[] = [];
    let cables: Cable[] = [];
    let rand = rng(1);

    const posX = (p: Port) => p.mod.x + p.dx;
    const posY = (p: Port) => p.mod.y + p.dy;
    const settled = (m: Mod) => m.state === "live";

    /** Free of every other module, judged by where each one is heading. */
    const clear = (x: number, y: number, mh: number, except?: Mod) => mods.every(o => {
      if (o === except) return true;
      const ox = o.move ? o.move.tx : o.x, oy = o.move ? o.move.ty : o.y;
      return x + MODULE_W + SPACING < ox || ox + o.w + SPACING < x || y + mh + SPACING < oy || oy + o.h + SPACING < y;
    });
    const spot = (mh: number, near?: Mod): { x: number; y: number } | null => {
      for (let i = 0; i < 40; i++) {
        const x = near ? snap(near.x + (rand() - 0.5) * 2 * MOVE_REACH) : snap(rand() * (w - MODULE_W * 0.5) - MODULE_W * 0.25);
        const y = near ? snap(near.y + (rand() - 0.5) * 2 * MOVE_REACH * 0.6) : snap(rand() * h - UNIT);
        if (x < -MODULE_W * 0.4 || x > w - MODULE_W * 0.4 || y < -mh * 0.5 || y > h - mh * 0.5) continue;
        if (clear(x, y, mh, near)) return { x, y };
      }
      return null;
    };

    // an output with no nearby free input of its signal can't be patched, so try a few outputs
    const newCable = (t: number): Cable | null => {
      const live = mods.filter(settled).flatMap(m => m.ports);
      const outs = live.filter(p => p.out);
      // an input takes one cable, as in the editor
      const used = new Set(cables.filter(c => c.dir === 1).map(c => c.to));
      for (let i = 0; i < 8 && outs.length; i++) {
        const from = outs[Math.floor(rand() * outs.length)]!;
        // cables in the editor run to a nearby module of the same signal
        const near = live.filter(p => !p.out && !used.has(p) && p.kind === from.kind && p.mod !== from.mod
          && Math.abs(posX(p) - posX(from)) < REACH.x && Math.abs(posY(p) - posY(from)) < REACH.y);
        const to = near[Math.floor(rand() * near.length)];
        if (to) return { from, to, phase: rand() * Math.PI * 2, sag: 0.12 + rand() * 0.2, t, dir: 1 };
      }
      return null;
    };

    /** One module action: slide somewhere nearby, appear, or unplug and disappear. Keeps the count near target. */
    function moduleEvent(now: number) {
      const live = mods.filter(settled);
      const roll = rand();
      const add = live.length < target * 0.8 || (live.length < target * 1.2 && roll < 0.25);
      const remove = !add && (live.length > target * 1.2 || roll < 0.5);
      if (add) {
        const units = 1 + Math.floor(rand() * 7);
        const at = spot(units * UNIT);
        if (!at) return;
        const m = makeModule(at.x, at.y, rand, dpr);
        m.state = "in"; m.t = now;
        mods.push(m);
      } else if (remove && live.length) {
        const m = live[Math.floor(rand() * live.length)]!;
        for (const c of cables) if (c.dir === 1 && (c.from.mod === m || c.to.mod === m)) { c.dir = -1; c.t = now; }
        m.state = "out"; m.t = now + DRAW_MS; // wipe once its cables are out
      } else if (live.length) {
        const m = live[Math.floor(rand() * live.length)]!;
        const at = spot(m.h, m);
        if (at) m.move = { fx: m.x, fy: m.y, tx: at.x, ty: at.y, t: now };
      }
    }

    function build() {
      dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      rand = rng(Math.round(w) * 7919 + Math.round(h));

      target = Math.max(4, Math.round((w * h) / MODULE_AREA));
      mods = [];
      for (let tries = 0; mods.length < target && tries < target * 30; tries++) {
        const units = 1 + Math.floor(rand() * 7);
        const at = spot(units * UNIT);
        if (at) mods.push(makeModule(at.x, at.y, rand, dpr));
      }
      cables = [];
      const count = Math.round((w * h) / CABLE_AREA);
      for (let i = 0; i < count; i++) {
        const c = newCable(-DRAW_MS); // already plugged in
        if (c) cables.push(c);
      }
    }

    function drawModule(m: Mod, now: number) {
      // wipes run top to bottom: in reveals downward, out retracts upward
      const e = m.state === "in" ? clamp01((now - m.t) / WIPE_MS)
        : m.state === "out" ? 1 - clamp01((now - m.t) / WIPE_MS) : 1;
      if (e <= 0) return;
      const shown = Math.max(1, Math.round(m.h * ease(e)));
      ctx!.drawImage(m.img, 0, 0, m.img.width, Math.round(shown * dpr), m.x, m.y, m.w, shown);
      const d = m.display;
      if (d && d.y + d.h <= shown) drawTrace(m, d);
    }

    function drawTrace(m: Mod, d: Display) {
      const x0 = m.x + d.x + 2, y0 = m.y + d.y + 2, iw = d.w - 4, ih = d.h - 4;
      ctx!.save();
      ctx!.beginPath();
      ctx!.rect(m.x + d.x, m.y + d.y, d.w, d.h);
      ctx!.clip();
      ctx!.beginPath();
      for (let i = 0; i <= iw; i++) {
        const y = y0 + ih - trace(d, i / iw) * ih;
        if (i === 0) ctx!.moveTo(x0 + i, y); else ctx!.lineTo(x0 + i, y);
      }
      ctx!.strokeStyle = SCREEN.trace;
      ctx!.lineWidth = 1;
      ctx!.lineJoin = "miter";
      ctx!.stroke();
      ctx!.restore();
    }

    function cable(c: Cable, now: number) {
      const ax = posX(c.from), ay = posY(c.from), bx = posX(c.to), by = posY(c.to);
      const age = (now - c.t) / DRAW_MS;
      const shown = c.dir === 1 ? Math.min(1, age) : Math.max(0, 1 - age);
      if (shown <= 0) return;
      const dist = Math.hypot(bx - ax, by - ay);
      const sway = still.matches ? 0 : Math.sin(now / 2600 + c.phase) * 0.035;
      const drop = dist * (c.sag + sway) + 10;
      // a cubic that hangs below both ends, like the editor's drooping cables
      const low = Math.max(ay, by);
      const c1x = ax + (bx - ax) * 0.25, c1y = (low + ay) / 2 + drop;
      const c2x = ax + (bx - ax) * 0.75, c2y = (low + by) / 2 + drop;
      const steps = 48, end = Math.ceil(steps * shown);
      ctx!.beginPath();
      for (let i = 0; i <= end; i++) {
        const t = Math.min(i / steps, shown), u = 1 - t;
        const x = u * u * u * ax + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * bx;
        const y = u * u * u * ay + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * by;
        if (i === 0) ctx!.moveTo(x, y); else ctx!.lineTo(x, y);
      }
      const s = SIGNAL[c.from.kind];
      ctx!.strokeStyle = s.dark;
      ctx!.lineWidth = 4.5;
      ctx!.stroke();
      ctx!.strokeStyle = s.fill;
      ctx!.lineWidth = 2.75;
      ctx!.stroke();
      // plugs: a filled end on each port once the cable reaches it
      ctx!.fillStyle = s.fill;
      ctx!.beginPath();
      ctx!.arc(ax, ay, 3, 0, Math.PI * 2);
      if (shown >= 1) ctx!.arc(bx, by, 3, 0, Math.PI * 2);
      ctx!.fill();
    }

    function frame(now: number) {
      raf = 0;
      if (now - last < 33 && !still.matches) { raf = requestAnimationFrame(frame); return; } // ~30 fps is plenty
      last = now;

      if (!still.matches) {
        // one module at a time: wait until the last one has finished moving, appearing or going
        const busy = mods.some(m => m.move || m.state !== "live");
        if (!busy && now >= nextModule) {
          moduleEvent(now);
          nextModule = now + MODULE_EVERY[0] + rand() * (MODULE_EVERY[1] - MODULE_EVERY[0]);
        }
        if (!busy && now >= nextCable) {
          const live = cables.filter(c => c.dir === 1);
          const gone = live[Math.floor(rand() * live.length)];
          if (gone && live.length >= Math.round((w * h) / CABLE_AREA)) { gone.dir = -1; gone.t = now; }
          const fresh = newCable(now);
          if (fresh) cables.push(fresh);
          nextCable = now + CABLE_EVERY[0] + rand() * (CABLE_EVERY[1] - CABLE_EVERY[0]);
        }
      }

      for (const m of mods) {
        if (m.move) {
          const t = clamp01((now - m.move.t) / MOVE_MS), k = ease(t);
          m.x = m.move.fx + (m.move.tx - m.move.fx) * k;
          m.y = m.move.fy + (m.move.ty - m.move.fy) * k;
          if (t >= 1) { m.x = m.move.tx; m.y = m.move.ty; m.move = null; }
        }
        if (m.state === "in" && now - m.t >= WIPE_MS) m.state = "live";
      }
      mods = mods.filter(m => !(m.state === "out" && now - m.t >= WIPE_MS));
      cables = cables.filter(c => c.dir === 1 || now - c.t < DRAW_MS);

      ctx!.setTransform(1, 0, 0, 1, 0, 0);
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const m of mods) drawModule(m, now);
      ctx!.lineCap = "round";
      ctx!.lineJoin = "round";
      for (const c of cables) cable(c, now);
      if (!still.matches && !document.hidden) raf = requestAnimationFrame(frame);
    }

    const start = () => { if (!raf) raf = requestAnimationFrame(frame); };
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { build(); start(); }, 150);
    };
    const onVisible = () => { if (!document.hidden) start(); };

    build();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisible);
    still.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisible);
      still.removeEventListener("change", start);
    };
  }, []);

  return (
    <>
      <PatchGround />
      <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
    </>
  );
}
