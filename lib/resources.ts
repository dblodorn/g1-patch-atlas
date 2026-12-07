// The catalogue: where to find Nord Modular G1 and Micro Modular patches, and the editors, format docs and reading
// around them. Add a resource to RESOURCES with its category, a status (live: opened and browsed; beta: early
// software; archive: only via archive.org; dead: link broken; listed: not yet opened) and optional count, compat
// and note. Each category draws in a channel ink from the sound tokens.

import type { StatusKind } from "@dblodorn/sound-ui/server";

export type CategoryId = "archives" | "factory" | "editors" | "format" | "reading" | "commercial";
export interface Category { id: CategoryId; name: string; blurb: string; ink: string }
export interface Resource { cat: CategoryId; title: string; url: string; status: StatusKind; desc: string; count?: string; compat?: string; note?: string }

export const CATEGORIES: Category[] = [
  { id: "archives", name: "Patch archives", blurb: "Community collections", ink: "var(--sound-channel-2)" },
  { id: "factory", name: "Factory presets", blurb: "Clavia banks by OS version", ink: "var(--sound-channel-5)" },
  { id: "editors", name: "Editors & tools", blurb: "Software that talks to the synth", ink: "var(--sound-channel-3)" },
  { id: "format", name: "Format & manuals", blurb: "How .pch files work", ink: "var(--sound-channel-6)" },
  { id: "reading", name: "Learning & reading", blurb: "Workshops, threads, reviews", ink: "var(--sound-channel-8)" },
  { id: "commercial", name: "Commercial", blurb: "Paid packs", ink: "var(--sound-channel-16)" },
];

// the status key, in the order the page shows it
export const STATUS_KEY: { kind: StatusKind; gloss: string }[] = [
  { kind: "live", gloss: "opened and browsed" },
  { kind: "beta", gloss: "early software" },
  { kind: "archive", gloss: "via archive.org" },
  { kind: "dead", gloss: "link broken" },
  { kind: "listed", gloss: "not yet opened" },
];

export const CHECKED = "2026-10-23";

const NMC = "https://electro-music.org/nm_classic/";
export const RESOURCES: Resource[] = [
  { cat: "archives", title: "Nord Modular Classic Archive", url: NMC, status: "live",
    desc: "The old Clavia NM mailing-list archive, rehosted by electro-music. This is the hub, and most entries below are its subfolders.", count: "hub" },
  { cat: "archives", title: "Categories Archive", url: NMC + "011_2_CategoriesArchive/", status: "live",
    desc: "About 7,400 patches split into five zips (7400PatchesPart1–5), sorted into categories such as Bass, Effects, Bells, Brass, Strings, Vox and World.", count: "~7,400 patches" },
  { cat: "archives", title: "Tony Smith's sorted 3.03 archive", url: NMC + "011_3_CategoriesArchive_Smith_Tony/", status: "live",
    desc: "The archive re-sorted into folders (“SORTED CLAVIA 3.03”), with a PDF and DOC index of the folder layout." },
  { cat: "archives", title: "Mailing List Patches", url: NMC + "011_1_patches/", status: "live",
    desc: "Patches posted to the original mailing list, in one folder per author." },
  { cat: "archives", title: "Sound Subscribers (1998–99)", url: NMC + "011_4_Sound_Subscribers/", status: "live",
    desc: "A monthly patch series, one folder per issue, starting July 1998." },
  { cat: "archives", title: "Nord Lead emulation by Clavia", url: NMC + "011_6_Nord_Lead_Emulation_by_Clavia/", status: "live",
    desc: "Clavia's patches recreating the Nord Lead on the Modular: Lead2Card banks, LeadRandom and a SetUp01.pch." },
  { cat: "archives", title: "Nord Lead emulation by Ken Martinez", url: NMC + "011_7_NordLead_Emulation_by_Martinez_Ken/", status: "listed",
    desc: "A community take on the same idea." },
  { cat: "archives", title: "Random Patches", url: NMC + "011_8_Random_Patches/", status: "live",
    desc: "Output from patch randomizers by Ico Doornekamp and Steve Harris." },
  { cat: "archives", title: "FM for Xmas", url: NMC + "011_5_FM_for_Xmas/", status: "listed",
    desc: "A seasonal FM patch collection on the archive." },
  { cat: "archives", title: "sm-ll / nord-modular-g1-patches", url: "https://github.com/sm-ll/nord-modular-g1-patches", status: "live",
    desc: "720 G1 patches (Snd NN.pch) from the mono-log.org daily patch blog, on GitHub so you can clone them.", note: "No license stated.", count: "720 patches" },
  { cat: "archives", title: "electro-music NM Classic forum", url: "https://electro-music.org/forum/forum-94.html", status: "live",
    desc: "The active G1/NM1 board. Patches are posted as thread attachments." },
  { cat: "archives", title: "nm-archives.electro-music.com", url: "http://nm-archives.electro-music.com", status: "dead",
    desc: "The old archive address that many 2000s forum posts link to.", note: "It now redirects to the electro-music front page. Use the Classic Archive above instead." },

  { cat: "factory", title: "Micro Modular factory presets", url: NMC + "011_9_Factory_Presets/Micro/", status: "live",
    desc: "The Micro's own factory set with its Bank.pchList: vocoders (Robot, Ghost, Chord, Noise, Phase, Pulse, Saw), 5–8 voice polys, SC Prophet 5, MrBassman, MicroWelcome and more.", count: "29 patches", compat: "Micro" },
  { cat: "factory", title: "Factory presets v3.03", url: NMC + "011_9_Factory_Presets/Factory_Presets_Version_3.03/", status: "live",
    desc: "The last OS release's factory set, including Gritarr, Fett!!, Shift-O-Mania, AmbiensOrgWAP and RampantLFO02. It also has a Micro30patchlist.htm.", count: "21 patches" },
  { cat: "factory", title: "Factory presets v1.10, v2.00, v2.10", url: NMC + "011_9_Factory_Presets/", status: "listed",
    desc: "Earlier factory banks, in one folder per OS version. Probably the source of names like Goliath, Starfield and Patternoia." },
  { cat: "factory", title: "Factory Stereo Compress", url: NMC + "011_9_Factory_Presets/Factory_Stereo_Compress/", status: "listed",
    desc: "A separate factory folder next to the versioned sets." },

  { cat: "editors", title: "Animatek NME", url: "https://rekkerd.org/free-animatek-nme-open-source-editor-for-clavia-nord-modular-g1/", status: "live",
    desc: "A native JUCE/C++ rewrite of the Nomad editor for Windows, macOS and Linux. It has bank save and send, a Patch Mutator, and an optional MCP bridge for AI assistants.", note: "Reported as MIT-licensed; check the repo's license file to confirm.", compat: "G1 + Micro" },
  { cat: "editors", title: "Nord Modular G1 Editor (browser)", url: "https://nordmodulareditor.com/", status: "beta",
    desc: "Peter van der Noord's free web editor, released April 2026. It uses Web MIDI (Chrome recommended) and has a built-in MIDI monitor. Patch sharing is planned.", note: "The author says many features don't work yet." },
  { cat: "editors", title: "nmEdit / Nomad", url: "https://nmedit.sourceforge.net/documentation.html", status: "live",
    desc: "The original open-source Java editor (formerly jMod), with the jnmProtocol MIDI library. Started after Clavia ended NM software work, around 2005–06." },

  { cat: "format", title: "libnmPatch (nmEdit)", url: "https://nmedit.sourceforge.net/subprojects/libnmpatch.html", status: "live",
    desc: "A library that reads and writes native .pch files. Its docs say the v3.03 format is fully known." },
  { cat: "format", title: "Jan Punter's patch 3.03 spec", url: "https://web.archive.org/web/2008/http://www.iaf.nl/Users/BlueHell/nm/patch303.htm", status: "archive",
    desc: "The reference description of the .pch text format, section by section.", note: "The original iaf.nl page is gone, and only archive.org snapshots remain." },
  { cat: "format", title: "nmEdit implementation notes", url: "https://nmedit.sourceforge.net/subprojects/jpatch/implementations.html", status: "live",
    desc: "Lists the format documents and parsers the nmEdit project built on." },
  { cat: "format", title: "Nord Modular English User Manual v3.0", url: "https://cdn.hackaday.io/files/1953518357897184/Nord%20Modular%20English%20User%20Manual%20v3.0%20Edition%203.0.pdf", status: "listed",
    desc: "Clavia's official manual (PDF). It covers modules, the editor and performance use, but not the file format." },
  { cat: "format", title: "G2 patch format (for contrast)", url: "https://wiki.linuxaudio.org/apps/all/nord_modular_g2_patch_format", status: "live",
    desc: "The G2's binary .pch2 format, which is a different format from the G1. Useful for telling search results apart." },

  { cat: "reading", title: "Interesting Threads from the mailing list", url: NMC + "014_threads/", status: "live",
    desc: "Curated technical discussions from the original NM mailing list." },
  { cat: "reading", title: "Clavia workshops", url: NMC + "015_workshops/Clavia/NordModularWorkshops&ThreadsWerkMap/WorkShops", status: "listed",
    desc: "Clavia's patching workshops, mirrored on the archive." },
  { cat: "reading", title: "Koorenhuis course", url: NMC + "016_Koorenhuis_Cursus", status: "listed",
    desc: "Course material from the Koorenhuis school, hosted on the archive." },
  { cat: "reading", title: "NM Classic FAQ", url: NMC + "017_FAQ", status: "listed",
    desc: "The archive's FAQ." },
  { cat: "reading", title: "FM algorithms (Nord Modular book)", url: "https://www.cim.mcgill.ca/~clark/nordmodularbook/fmalgorithms.htm", status: "listed",
    desc: "A chapter from Jim Clark's online Nord Modular book on building FM algorithms." },
  { cat: "reading", title: "Sound On Sound: NM v3.03 & MicroModular", url: "https://www.soundonsound.com/reviews/clavia-nord-modular-v303-micromodular", status: "live",
    desc: "A period review. It confirms the Micro plays exactly the same patches, with one DSP slot and three knobs." },
  { cat: "reading", title: "Synthtopia: free online G1 editor", url: "https://www.synthtopia.com/content/2026/04/05/free-online-nord-modular-g1-patch-editor", status: "live",
    desc: "News coverage of the 2026 browser editor launch." },
  { cat: "reading", title: "Nord Modular (Wikipedia)", url: "https://en.wikipedia.org/wiki/Nord_Modular", status: "listed",
    desc: "Background and model history: NM, Rack, Micro, Keyboard and G2." },

  { cat: "commercial", title: "Faxi pack by Ocean Swift Synthesis", url: "https://www.kvraudio.com/product/faxi-nord-modular-pack-abc-by-ocean-swift-synthesis", status: "live",
    desc: "A paid G1/G2 patch pack listed on KVR.", note: "The vendor warns that a Micro may struggle with the heavier patches." },
];

// the host and path of a URL, as shown under a title
export function host(u: string): string {
  try { const x = new URL(u); return x.host + x.pathname.replace(/\/$/, ""); } catch { return u; }
}

// a resource matches when the query appears in any of its words, its URL or its status
export function matches(r: Resource, q: string): boolean {
  if (!q) return true;
  return [r.title, r.desc, r.note, r.url, r.count, r.compat, r.status].join(" ").toLowerCase().includes(q.toLowerCase());
}
