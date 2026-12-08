"use client";

// The share card (public/og-share.png): a still from the background at 1200×630, the grey ground and two
// modules, the first patched into the second. /og-card draws it (everywhere but on Vercel); screenshot that page
// at 1200×630 to remake the PNG. The seed is the first that gives two modules of some height and two cables.

import { useEffect, useRef } from "react";
import PatchGround from "./PatchGround";
import { drawCable, makeModule, rng } from "./PatchField";

const W = 1200, H = 630;
const SPOTS = [[190, 150], [720, 345]] as const;

function layout(dpr: number) {
  for (let seed = 1; ; seed++) {
    const rand = rng(seed);
    const mods = SPOTS.map(([x, y]) => makeModule(x, y, rand, dpr));
    const [a, b] = mods as [typeof mods[0], typeof mods[0]];
    if (a.h < 60 || b.h < 60) continue;
    const used = new Set<object>();
    const cables = a.ports.filter(p => p.out).flatMap(from => {
      const to = b.ports.find(p => !p.out && p.kind === from.kind && !used.has(p));
      if (!to) return [];
      used.add(to);
      return [{ from, to }];
    });
    if (cables.length >= 2) return { mods, cables };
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
