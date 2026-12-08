import type { Metadata } from "next";
import ArchiveBrowser from "@/components/ArchiveBrowser";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "NM CLASSIC INDEX · Nord Modular G1 Patch Atlas",
  description: "A searchable index of the Nord Modular Classic Archive at electro-music.org, created by Wout Blommers. Every file links to its home on electro-music.org.",
};

// The archive is Wout Blommers' and electro-music's work, and this page only maps it: the credits are in the colophon.
export default function NmClassicPage() {
  return (
    <>
      <Header path={[{ label: "PATCH ATLAS", href: "/" }, { label: "NM CLASSIC INDEX" }]} />
      <main className="mx-auto grid max-w-[1212px] gap-8 pt-6 gutter-x">
        <ArchiveBrowser />
      </main>
    </>
  );
}
