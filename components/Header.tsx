"use client";

// Both pages' header line, full width and stuck to the top (the page scrolls under its white ground): the Nord
// Modular Editor's own application icon (an homage; credited in the colophon) linking home, the path (each part but the last a link home), a link to the NM Classic
// index (inverted while you're on it), then MENU, which opens a sheet with ABOUT, the COLOPHON and a link to the
// changelog.

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Button, buttonVariants, Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger, Tabs, tabPanelProps, textLinkClass,
} from "@dblodorn/sound-ui";
import About from "./About";
import Colophon from "./Colophon";

const TABS = [{ value: "about", label: "ABOUT" }, { value: "colophon", label: "COLOPHON" }] as const;
type Tab = (typeof TABS)[number]["value"];

export default function Header({ path }: { path: { label: string; href?: string }[] }) {
  const [tab, setTab] = useState<Tab>("about");
  const onIndex = usePathname() === "/nm-classic";
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center gap-2.5 border-b border-foreground bg-background pt-[max(16px,env(safe-area-inset-top,0px))] pb-3.5 gutter-x">
      <Link href="/" aria-label="G1 Patch Atlas home" className="-my-1.5 mr-2.5 shrink-0">
        {/* 32×32 pixel art at 1× and 2×, never smoothed */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/nm-editor-icon.png" srcSet="/nm-editor-icon.png 1x, /nm-editor-icon@2x.png 2x" width={32} height={32} alt=""
          className="block [image-rendering:pixelated]" />
      </Link>
      <h1 className="m-0 text-body font-normal tracking-(--sound-tracking-label)">
        {path.map((p, i) => (
          <span key={p.label}>
            {i > 0 && " / "}
            {p.href ? <Link href={p.href} className={textLinkClass}>{p.label}</Link> : p.label}
          </span>
        ))}
      </h1>
      <span aria-hidden className="min-w-6 flex-1" />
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
