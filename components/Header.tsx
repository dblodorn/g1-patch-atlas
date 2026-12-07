"use client";

// Both pages' header line: the path (each part but the last a link home), a leader, then MENU, which opens a
// sheet with the COLOPHON and a link to the changelog.

import { useState } from "react";
import Link from "next/link";
import {
  Button, Leader, Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger, Tabs, tabPanelProps, textLinkClass,
} from "@dblodorn/sound-ui";
import Colophon from "./Colophon";

const TABS = [{ value: "colophon", label: "COLOPHON" }] as const;
type Tab = (typeof TABS)[number]["value"];

export default function Header({ path }: { path: { label: string; href?: string }[] }) {
  const [tab, setTab] = useState<Tab>("colophon");
  return (
    <header className="flex flex-wrap items-center gap-2.5">
      <h1 className="m-0 text-label font-normal tracking-(--sound-tracking-label)">
        {path.map((p, i) => (
          <span key={p.label}>
            {i > 0 && " / "}
            {p.href ? <Link href={p.href} className={textLinkClass}>{p.label}</Link> : p.label}
          </span>
        ))}
      </h1>
      <Leader className="min-w-6" />
      <Sheet>
        <SheetTrigger asChild><Button>MENU</Button></SheetTrigger>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader className="-mx-4 border-b border-foreground px-4 pb-3.5">
            <SheetTitle>{TABS.find(t => t.value === tab)?.label}</SheetTitle>
            <SheetClose asChild><Button>CLOSE</Button></SheetClose>
          </SheetHeader>
          <Tabs label="MENU" idPrefix="menu" tabs={TABS} value={tab} onChange={setTab} />
          <div {...tabPanelProps("menu", "colophon", tab)}><Colophon /></div>
          <footer className="mt-auto flex justify-between border-t border-foreground pt-3.5 text-label">
            <Link href="/changelog" className={textLinkClass}>CHANGELOG</Link>
          </footer>
        </SheetContent>
      </Sheet>
    </header>
  );
}
