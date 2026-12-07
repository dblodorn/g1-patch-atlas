"use client";

// MENU → COLOPHON: how the catalogue was compiled and when its links were checked, then the typeface's credit (Knif Mono is licensed under A is for fonts' webfont EULA, which asks
// for it), then the design system, then lib/colophon.ts: ABOUT, PRIOR WORK and RESOURCES.

import { Note, Small, TextLink, TypeCredit, textLinkClass } from "@dblodorn/sound-ui";
import { ABOUT, PRIOR_WORK, RESOURCES, type Link } from "@/lib/colophon";
import { CHECKED } from "@/lib/resources";

const ITEM = "grid gap-1 border-t border-dashed border-foreground py-2";
const HEAD = "m-0 pt-3 text-small font-normal tracking-(--sound-tracking-label)";

function Links({ title, links }: { title: string; links: Link[] }) {
  if (!links.length) return null;
  return (
    <>
      <li><h3 className={HEAD}>{title}</h3></li>
      {links.map(l => (
        <li key={l.url} className={ITEM}>
          <TextLink href={l.url} external>{l.name}</TextLink>
          <Note>{l.text}</Note>
        </li>
      ))}
    </>
  );
}

export default function Colophon() {
  return (
    <ul className="m-0 grid list-none p-0">
      <li className={ITEM}>
        <Note>Compiled from web research. Counts come from the sources or their directory listings. G2 (.pch2) material is out of scope except where it helps tell the formats apart.</Note>
        <Small className="tabular-nums">CHECKED <time dateTime={CHECKED}>{CHECKED}</time></Small>
      </li>
      <li className={ITEM}>
        <TypeCredit className={textLinkClass} />
        <Note>Set in Knif Mono, licensed from the foundry A is for fonts.</Note>
      </li>
      <li className={ITEM}>
        <TextLink href="https://soundsystem.dmbk.io/" external>SOUND DESIGN SYSTEM</TextLink>
        <Note>The type, colours and controls this site shares with the dmbk sound apps.</Note>
      </li>
      <li><h3 className={HEAD}>ABOUT</h3></li>
      <li className={ITEM}><Note>{ABOUT}</Note></li>
      <Links title="PRIOR WORK" links={PRIOR_WORK} />
      <Links title="RESOURCES" links={RESOURCES} />
    </ul>
  );
}
