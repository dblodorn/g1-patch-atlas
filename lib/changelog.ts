// What changed, for /changelog. Newest first: add each shipped feature, fix or enhancement at the top, one short
// line about what a reader sees or can do. Spec work, agent notes and tooling get no entry.

export type ChangeKind = "FEATURE" | "ENHANCEMENT" | "FIX";
export interface Change { date: string; type: ChangeKind; text: string }

export const CHANGELOG: Change[] = [
  { date: "2026-12-08", type: "ENHANCEMENT", text: "The background's modules are blank again: no teal displays." },
  { date: "2026-12-08", type: "ENHANCEMENT", text: "A new share card, a still from the background, and a new title: Nord Modular G1 Patch Atlas." },
  { date: "2026-12-08", type: "FEATURE", text: "The atlas lives at nord-modular.dmbk.io, and its share card links there." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "Catalogue rows drop the small web address under each title; the title is the link." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The background's grey stucco moves, slowly: its bumps re-form and the light on them swings a little." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "Some of the background's modules carry the editor's teal displays: envelopes, waveforms and scaling lines, held still." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The Nord Modular Editor's own icon sits at the left of the header, links home, and is the site's icon." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The background's modules come and go: one at a time they slide to a new spot, appear or unplug and disappear." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The status key above the catalogue is gone (each row still shows its status), and so is the Commercial category." },
  { date: "2026-12-07", type: "FEATURE", text: "An animated background after the Nord Modular editor: blank modules, their ports and patch cables that plug and unplug." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The header drops its dotted leader line." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The NM CLASSIC INDEX opens straight on the archive: its credits moved into the colophon, and the back link is gone." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "The introduction moved into the MENU, under ABOUT, and an NM CLASSIC INDEX button sits beside MENU on every page. The Micro Modular notes at the bottom are gone." },
  { date: "2026-12-07", type: "FEATURE", text: "A share card: links to the atlas show the G1 and the Micro Modular." },
  { date: "2026-12-07", type: "ENHANCEMENT", text: "Rebuilt on the dmbk sound design system: Knif Mono, one ink, each category in its own colour, and a MENU with the colophon." },
  { date: "2026-10-23", type: "FEATURE", text: "The NM Classic index: browse and search every file in the Nord Modular Classic Archive, linked back to electro-music.org." },
  { date: "2026-10-23", type: "FEATURE", text: "First release: the catalogue of patch archives, factory banks, editors, format documents and reading." },
];
