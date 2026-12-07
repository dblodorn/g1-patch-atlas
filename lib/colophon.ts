// MENU → COLOPHON, after the typeface's credit and the design system: ABOUT, then PRIOR WORK (every collection,
// tool and document the atlas points to and draws on, with what it is), then RESOURCES (pages that help a player).

export interface Link { name: string; url: string; text: string }

export const ABOUT =
  "A working catalogue of where to find Nord Modular G1 and Micro Modular patches, and of the editors, format documents and reading around them, with an index of the NM Classic Archive. Nothing is hosted here: every entry and every file links to its home.";

export const PRIOR_WORK: Link[] = [
  { name: "CLAVIA NORD MODULAR EDITOR", url: "https://www.nordkeyboards.com/legacy-products/nord-modular/downloads/", text: "The site's icon is the editor's own application icon, taken from the 2002 OS X beta, and the background is drawn after its patch window: an homage to an instrument Clavia has long since retired. The icon is Clavia DMI's." },
  { name: "NORD MODULAR CLASSIC ARCHIVE", url: "https://electro-music.org/nm_classic/", text: "Created by Wout Blommers and hosted by the electro-music community. Content is copyright Clavia DMI and the members of the Nord Modular mailing lists, as the archive states; each patch belongs to the person who made it. The archive offers a zip of the whole collection, without Roland Kuit’s patches, which he asked to be left out (contact him for those). The NM Classic index lists its files, sizes and dates from its own directory listings and links every one back." },
  { name: "SM-LL / NORD-MODULAR-G1-PATCHES", url: "https://github.com/sm-ll/nord-modular-g1-patches", text: "720 patches from the mono-log.org daily patch blog, on GitHub." },
  { name: "NMEDIT / NOMAD", url: "https://nmedit.sourceforge.net/", text: "The open-source editor and libnmPatch, whose documents describe the .pch format." },
  { name: "JAN PUNTER: PATCH 3.03", url: "https://web.archive.org/web/2008/http://www.iaf.nl/Users/BlueHell/nm/patch303.htm", text: "The reference description of the .pch text format, kept by archive.org." },
  { name: "JIM CLARK: THE NORD MODULAR BOOK", url: "https://www.cim.mcgill.ca/~clark/nordmodularbook/", text: "An online book on patching the Nord Modular." },
];

export const RESOURCES: Link[] = [
  { name: "NORD MODULAR USER MANUAL V3.0", url: "https://cdn.hackaday.io/files/1953518357897184/Nord%20Modular%20English%20User%20Manual%20v3.0%20Edition%203.0.pdf", text: "Clavia's manual (PDF): the modules, the editor and playing live." },
  { name: "SOUND ON SOUND: NM V3.03 & MICROMODULAR", url: "https://www.soundonsound.com/reviews/clavia-nord-modular-v303-micromodular", text: "A period review, on how the Micro plays the same patches with one DSP slot and three knobs." },
];
