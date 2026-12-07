// What changed, for /changelog. Newest first: add each shipped feature, fix or enhancement at the top, one short
// line about what a reader sees or can do. Spec work, agent notes and tooling get no entry.

export type ChangeKind = "FEATURE" | "ENHANCEMENT" | "FIX";
export interface Change { date: string; type: ChangeKind; text: string }

export const CHANGELOG: Change[] = [
  { date: "2026-12-07", type: "ENHANCEMENT", text: "Rebuilt on the dmbk sound design system: Knif Mono, one ink, each category in its own colour, and a MENU with the colophon." },
  { date: "2026-10-23", type: "FEATURE", text: "The NM Classic index: browse and search every file in the Nord Modular Classic Archive, linked back to electro-music.org." },
  { date: "2026-10-23", type: "FEATURE", text: "First release: the catalogue of patch archives, factory banks, editors, format documents and reading." },
];
