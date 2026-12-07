import Link from "next/link";
import { Note, textLinkClass } from "@dblodorn/sound-ui";

// The MENU's first tab: what the atlas is, and where the NM Classic index fits.
export default function About() {
  return (
    <div className="grid gap-3">
      <p className="m-0 max-w-[60ch]">A working catalogue of where to find Nord Modular G1 patches, plus the editors, format docs and reading around them.</p>
      <p className="m-0 max-w-[60ch]">Browse every file in the Nord Modular Classic Archive in the <Link href="/nm-classic" className={textLinkClass}>NM CLASSIC INDEX</Link>. It lists the files and links each one back to electro-music.org.</p>
      <Note>Every patch here also loads on the Micro Modular. The Micro has one DSP slot instead of four, so big patches may not fit.</Note>
    </div>
  );
}
