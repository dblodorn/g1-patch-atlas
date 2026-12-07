"use client";

// Both pages' header line: the path (each part but the last a link home), a leader, a link to the NM Classic
// index (inverted while you're on it), then MENU, which opens a sheet with ABOUT, the COLOPHON and a link to the
// changelog.

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Button, buttonVariants, Leader, Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger, Tabs, tabPanelProps, textLinkClass,
} from "@dblodorn/sound-ui";
import About from "./About";
import Colophon from "./Colophon";

const TABS = [{ value: "about", label: "ABOUT" }, { value: "colophon", label: "COLOPHON" }] as const;
type Tab = (typeof TABS)[number]["value"];

export default function Header({ path }: { path: { label: string; href?: string }[] }) {
  const [tab, setTab] = useState<Tab>("about");
  const onIndex = usePathname() === "/nm-classic";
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
      <Link href="/nm-classic" aria-current={onIndex ? "page" : undefined}
        className={buttonVariants({ className: onIndex ? "bg-foreground! text-background!" : undefined })}>NM CLASSIC INDEX</Link>
      <Sheet>
        <SheetTrigger asChild><Button>MENU</Button></SheetTrigger>
        <SheetContent aria-describedby={undefined}>
          <SheetHeader className="-mx-4 border-b border-foreground px-4 pb-3.5">
            <SheetTitle>{TABS.find(t => t.value === tab)?.label}</SheetTitle>
            <SheetClose asChild><Button>CLOSE</Button></SheetClose>
          </SheetHeader>
          <Tabs label="MENU" idPrefix="menu" tabs={TABS} value={tab} onChange={setTab} />
          <div {...tabPanelProps("menu", "about", tab)}><About /></div>
          <div {...tabPanelProps("menu", "colophon", tab)}><Colophon /></div>
          <footer className="mt-auto flex justify-between border-t border-foreground pt-3.5 text-label">
            <Link href="/changelog" className={textLinkClass}>CHANGELOG</Link>
          </footer>
        </SheetContent>
      </Sheet>
    </header>
  );
}
