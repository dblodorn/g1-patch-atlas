import type { Metadata } from "next";
import Link from "next/link";
import { Note } from "@dblodorn/sound-ui";
import { TextLink, textLinkClass } from "@dblodorn/sound-ui/server";
import ArchiveBrowser from "@/components/ArchiveBrowser";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "NM CLASSIC INDEX · G1 PATCH ATLAS",
  description: "A searchable index of the Nord Modular Classic Archive at electro-music.org, created by Wout Blommers. Every file links to its home on electro-music.org.",
};

// Credits first: the archive is Wout Blommers' and electro-music's work, and this page only maps it.
export default function NmClassicPage() {
  return (
    <main className="mx-auto grid max-w-[1180px] gap-8">
      <Header path={[{ label: "PATCH ATLAS", href: "/" }, { label: "NM CLASSIC INDEX" }]} />
      <Note>A searchable map of the Nord Modular Classic Archive. This page only lists the archive’s contents. Every file and folder links to its home on electro-music.org.</Note>

      <section aria-labelledby="credits-h" className="grid gap-4 border border-foreground p-3 md:grid-cols-2 md:gap-x-10">
        <h2 id="credits-h" className="m-0 text-label font-normal tracking-(--sound-tracking-label) md:col-span-2">CREDITS</h2>
        <p className="m-0 max-w-[62ch]">
          The <TextLink href="https://electro-music.org/nm_classic/" external>Nord Modular Classic Archive</TextLink> was created by <strong>Wout Blommers</strong> and
          is hosted by the <TextLink href="https://electro-music.org/" external>electro-music.com</TextLink> community. Its decades of collected patches, threads
          and workshops are their work. Please visit, browse and download there.
        </p>
        <div className="grid content-start gap-3">
          <Note>Content is copyright Clavia DMI and the members of the Nord Modular mailing lists, as the archive itself states. Each patch belongs to the person who made it.</Note>
          <Note>The archive offers <TextLink href="https://electro-music.org/nm_classic/archive.zip" external>a zip of the whole archive</TextLink>. Roland Kuit’s patches are left out of it at his request, so contact him directly for those.</Note>
          <Note>Nothing is copied or hosted here. Downloads go straight to electro-music.org.</Note>
        </div>
      </section>

      <ArchiveBrowser />

      <footer className="border-t border-foreground pt-3.5 text-label">
        <Link href="/" className={textLinkClass}>BACK TO THE G1 PATCH ATLAS</Link>
      </footer>
    </main>
  );
}
