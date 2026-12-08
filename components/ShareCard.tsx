"use client";

// The share card (public/og-share.png): a still from the background at 1200×630, the grey ground and three
// modules patched in a chain, the group centred vertically and a little left of centre. /og-card draws it
// (everywhere but on Vercel); screenshot that page at 1200×630 to remake the PNG. The seed is the first that gives
// three modules of some height, a cable between each neighbouring pair (the first may also reach the third), and
// three or more cables in at least two signal colours.

import { useEffect, useRef } from "react";
import PatchGround from "./PatchGround";
import { drawCable, makeModule, rng } from "./PatchField";

const W = 1200, H = 630;
const SPOTS = [[0, 40], [330, 250], [620, 0]] as const; // relative; the group is centred below
const LEFT = 70; // the group's centre sits this far left of the card's

function layout(dpr: number) {
  for (let seed = 1; ; seed++) {
    const rand = rng(seed);
    const mods = SPOTS.map(([x, y]) => makeModule(x, y, rand, dpr));
    if (mods.some(m => m.h < 45)) continue;
    const used = new Set<object>();
    const links = ([[0, 1], [1, 2], [0, 2]] as const).map(([i, j]) => mods[i]!.ports.filter(p => p.out).flatMap(from => {
      const b = mods[j]!;
      const to = b.ports.find(p => !p.out && p.kind === from.kind && !used.has(p));
      if (!to) return [];
      used.add(to);
      return [{ from, to }];
    }));
    const cables = links.flat();
    if (!links[0]?.length || !links[1]?.length || cables.length < 3 || new Set(cables.map(c => c.from.kind)).size < 2) continue;
    const top = Math.min(...mods.map(m => m.y)), bottom = Math.max(...mods.map(m => m.y + m.h));
    const left = Math.min(...mods.map(m => m.x)), right = Math.max(...mods.map(m => m.x + m.w));
    const dx = (W - (right - left)) / 2 - LEFT - left, dy = (H - (bottom - top)) / 2 - top;
    for (const m of mods) { m.x = Math.round(m.x + dx); m.y = Math.round(m.y + dy); }
    return { mods, cables };
  }
}

export default function ShareCard() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const { mods, cables } = layout(dpr);
    for (const m of mods) ctx.drawImage(m.img, m.x, m.y, m.w, m.h);
    for (const [i, { from, to }] of cables.entries()) {
      drawCable(ctx, from.mod.x + from.dx, from.mod.y + from.dy, to.mod.x + to.dx, to.mod.y + to.dy, from.kind, 0.12 + i * 0.05);
    }
  }, []);

  return (
    <>
      <PatchGround />
      <canvas ref={ref} aria-hidden className="fixed top-0 left-0 z-0" style={{ width: W, height: H }} />
    </>
  );
}
