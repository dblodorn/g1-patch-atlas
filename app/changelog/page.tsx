import type { Metadata } from "next";
import Link from "next/link";
import { CHANGELOG } from "@/lib/changelog";
import { Badge, buttonVariants } from "@dblodorn/sound-ui/server";

export const metadata: Metadata = { title: "Changelog · Nord Modular G1 Patch Atlas" };

const SMALL = "text-[10px] tracking-[.08em]";

export default function ChangelogPage() {
  return (
    <main className="grid max-w-[592px] gap-3.5 pt-5 gutter-x">
      <header className="flex items-center justify-between gap-3 border border-foreground bg-background p-3">
        <h1 className="m-0 text-[11px] font-normal tracking-[.08em]">CHANGELOG</h1>
        <Link href="/" className={buttonVariants()}>BACK</Link>
      </header>
      <ul className="m-0 grid list-none border border-foreground bg-background px-3 pt-1 pb-1">
        {CHANGELOG.map((e, i) => (
          <li key={i} className="grid gap-0.5 border-t border-dashed border-foreground py-2">
            <span className={`flex items-center gap-3 ${SMALL}`}>
              <time dateTime={e.date}>{e.date}</time>
              <Badge tone={e.type.toLowerCase() as "feature" | "enhancement" | "fix"}>{e.type}</Badge>
            </span>
            <span className="text-[13px] [overflow-wrap:anywhere]">{e.text}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
