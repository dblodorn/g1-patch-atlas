import { Note, Small } from "@dblodorn/sound-ui";
import Atlas from "@/components/Atlas";
import Header from "@/components/Header";
import { CHECKED } from "@/lib/resources";

const H2 = "m-0 text-label font-normal tracking-(--sound-tracking-label)";

// the Micro Modular reads the same patches as the G1, with less room
const MICRO = [
  { title: "SAME PATCH FORMAT", text: "The Micro reads the same .pch “Nord Modular patch 3.0” files as the full G1. Any archive here applies." },
  { title: "ONE DSP SLOT", text: "The full G1 has four slots and the Micro has one. Rack-sized patches can go over 100% load and refuse to run." },
  { title: "THREE KNOBS", text: "Knob assignments beyond three are lost. Re-map the important parameters to knobs 1–3, or to MIDI CC." },
  { title: "ZIP BEFORE SENDING", text: "Forum veterans warn that .pch files get mangled in mail and upload forms. Zip them first." },
];

export default function Page() {
  return (
    <main className="mx-auto grid max-w-[1180px] gap-10">
      <Header path={[{ label: "NORD MODULAR G1 + MICRO" }, { label: "PATCH ATLAS" }]} />

      <Atlas />

      <section aria-labelledby="micro-h" className="grid gap-4 border border-foreground p-3 sm:grid-cols-2 lg:grid-cols-4">
        <h2 id="micro-h" className={`${H2} sm:col-span-2 lg:col-span-4`}>MICRO MODULAR NOTES</h2>
        {MICRO.map(m => (
          <div key={m.title} className="grid content-start gap-1">
            <Small>{m.title}</Small>
            <Note>{m.text}</Note>
          </div>
        ))}
      </section>

      <footer className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-foreground pt-3.5">
        <Note>Compiled from web research. Counts come from the sources or their directory listings. G2 (.pch2) material is out of scope except where it helps tell the formats apart.</Note>
        <Small className="tabular-nums">CHECKED <time dateTime={CHECKED}>{CHECKED}</time></Small>
      </footer>
    </main>
  );
}
