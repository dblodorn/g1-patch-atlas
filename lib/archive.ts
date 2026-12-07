// The NM Classic Archive index: public/nm-classic/index.json, written by scripts/crawl_nmc.py from the archive's own
// directory listings (names, sizes and dates only). Nothing is hosted here: every file and folder links back to
// electro-music.org. Pure functions, so the browser's folder and search logic is tested (archive.test.ts).

export const SOURCE = "https://electro-music.org/nm_classic/";
export const PAGE = 400;
export const PATCH = /\.(pch|pchlist)$/i;

// the archive's numbered top-level folders, by their names on the archive's front page
export const NAMES: Record<string, string> = {
  "011_1_patches": "Mailing List Patches",
  "011_2_CategoriesArchive": "Categories Archive",
  "011_3_CategoriesArchive_Smith_Tony": "Categories Archive — Tony Smith",
  "011_4_Sound_Subscribers": "Sound Subscribers",
  "011_5_FM_for_Xmas": "FM for Xmas",
  "011_6_Nord_Lead_Emulation_by_Clavia": "Nord Lead emulation — Clavia",
  "011_7_NordLead_Emulation_by_Martinez_Ken": "Nord Lead emulation — Ken Martinez",
  "011_8_Random_Patches": "Random Patches",
  "011_9_Factory_Presets": "Factory Presets",
  "014_threads": "Interesting Threads",
  "015_workshops": "Workshops",
  "016_Koorenhuis_Cursus": "Koorenhuis course",
  "017_FAQ": "FAQ",
};

// index.json, v2: folders once, files as [folder index, name, modified, size]
export interface RawIndex { v: number; source: string; indexed: string; dirs: string[]; files: [number, string, string, string][] }
export interface ArchiveFile { dir: string; name: string; modified: string; size: string }
export interface Archive { files: ArchiveFile[]; dirs: Set<string>; indexed: string }

export function parseIndex(d: RawIndex): Archive {
  const files = d.files.map(([i, name, modified, size]) => ({ dir: d.dirs[i] ?? "", name, modified, size }));
  const dirs = new Set<string>();
  for (const f of files) {
    let acc = "";
    for (const p of f.dir.split("/").filter(Boolean)) { acc += p + "/"; dirs.add(acc); }
  }
  return { files, dirs, indexed: d.indexed };
}

export const label = (seg: string) => NAMES[seg] ?? seg.replace(/_/g, " ");
export const href = (path: string) => SOURCE + path.split("/").map(encodeURIComponent).join("/");
export const isPatch = (f: ArchiveFile) => PATCH.test(f.name);

// "#/011_9_Factory_Presets/Micro/" → the folder, or "" (the archive's root) when it isn't one
export function dirFromHash(hash: string, dirs: Set<string>): string {
  const h = decodeURIComponent(hash.replace(/^#\/?/, ""));
  if (!h) return "";
  const d = h.endsWith("/") ? h : h + "/";
  return dirs.has(d) ? d : "";
}

// the folder's ancestors, root first, for the breadcrumb
export function crumbs(cwd: string): { dir: string; label: string }[] {
  let acc = "";
  return cwd.split("/").filter(Boolean).map(p => { acc += p + "/"; return { dir: acc, label: label(p) }; });
}

export interface Folder { dir: string; label: string; count: number }

// the folders directly inside cwd, each with how many (kept) files it holds at any depth
export function subfolders(a: Archive, cwd: string, keep: (f: ArchiveFile) => boolean): Folder[] {
  const counts = new Map<string, number>();
  for (const d of a.dirs) if (d !== cwd && d.startsWith(cwd)) counts.set(cwd + d.slice(cwd.length).split("/")[0] + "/", 0);
  for (const f of a.files) {
    if (!keep(f) || !f.dir.startsWith(cwd)) continue;
    const child = cwd + f.dir.slice(cwd.length).split("/")[0] + "/";
    const n = counts.get(child);
    if (n !== undefined) counts.set(child, n + 1);
  }
  return [...counts].sort((x, y) => x[0].localeCompare(y[0])).map(([dir, count]) => ({ dir, label: label(dir.slice(cwd.length, -1)), count }));
}

export const filesIn = (a: Archive, cwd: string, keep: (f: ArchiveFile) => boolean) => a.files.filter(f => f.dir === cwd && keep(f));

// files under cwd (any depth) whose path contains the query, any case
export function search(a: Archive, cwd: string, q: string, keep: (f: ArchiveFile) => boolean): ArchiveFile[] {
  const n = q.trim().toLowerCase();
  return a.files.filter(f => f.dir.startsWith(cwd) && keep(f) && (f.dir + f.name).toLowerCase().includes(n));
}
