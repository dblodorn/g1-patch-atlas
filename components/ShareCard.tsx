"use client";

// The share card (public/og-share.png): a still from the background at 1200×630, after a napkin sketch. Three
// modules drawn 1.4× the background's size: one bleeding off the left edge, one in the middle a little lower, one
// bleeding off the top right. Two cables run from the left module into the middle one, and two from the middle one
// up into the top right. /og-card draws it (everywhere but on Vercel); screenshot that page at 1200×630 to remake
// the PNG.

import { useEffect, useRef } from "react";
import PatchGround from "./PatchGround";
import { drawCable, makeModule, type Kind, type ModuleDesign } from "./PatchField";

const W = 1200, H = 630;
const ZOOM = 1.4;
const AUDIO: Kind = 0, CONTROL: Kind = 1, LOGIC: Kind = 2;

// positions in the background's pixels (the card's divided by ZOOM); ports by row, as in the editor
const LEFT: ModuleDesign = { units: 12, ports: [
  { row: 1, dx: 42, kind: AUDIO, out: false }, { row: 3, dx: 98, kind: CONTROL, out: false },
  { row: 6, kind: AUDIO, out: true }, { row: 8, dx: 176, kind: CONTROL, out: true }, { row: 10, dx: 70, kind: AUDIO, out: false },
] };
const MIDDLE: ModuleDesign = { units: 12, ports: [
  { row: 1, dx: 14, kind: AUDIO, out: false }, { row: 1, kind: AUDIO, out: true }, { row: 3, kind: LOGIC, out: true },
  { row: 6, dx: 42, kind: CONTROL, out: false }, { row: 8, dx: 154, kind: LOGIC, out: false }, { row: 10, kind: CONTROL, out: true },
] };
const TOP_RIGHT: ModuleDesign = { units: 12, ports: [
  { row: 7, kind: CONTROL, out: true }, { row: 9, dx: 182, kind: AUDIO, out: false }, { row: 10, dx: 126, kind: LOGIC, out: false },
  { row: 11, kind: AUDIO, out: true },
] };
const MODULES = [
  { x: -21, y: 86, design: LEFT },
  { x: 315, y: 204, design: MIDDLE },
  { x: 544, y: -89, design: TOP_RIGHT },
];
// [from module, its port], [to module, its port], sag
const CABLES = [
  [[0, 2], [1, 0], 0.18],
  [[0, 3], [1, 3], 0.12],
  [[1, 1], [2, 1], 0.06],
  [[1, 2], [2, 2], 0.08],
] as const;

export default function ShareCard() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr * ZOOM, 0, 0, dpr * ZOOM, 0, 0);
    const mods = MODULES.map(m => makeModule(m.x, m.y, Math.random, dpr * ZOOM, m.design));
    for (const m of mods) ctx.drawImage(m.img, m.x, m.y, m.w, m.h);
    for (const [[fm, fp], [tm, tp], sag] of CABLES) {
      const from = mods[fm]!.ports[fp]!, to = mods[tm]!.ports[tp]!;
      drawCable(ctx, from.mod.x + from.dx, from.mod.y + from.dy, to.mod.x + to.dx, to.mod.y + to.dy, from.kind, sag);
    }
  }, []);

  return (
    <>
      <PatchGround />
      <canvas ref={ref} aria-hidden className="fixed top-0 left-0 z-0" style={{ width: W, height: H }} />
    </>
  );
}
