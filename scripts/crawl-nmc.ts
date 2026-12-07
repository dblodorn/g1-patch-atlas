// Index the NM Classic archive's directory listings: names, sizes and dates only, nothing downloaded.
// Writes the v2 index that lib/archive.ts reads (RawIndex): folders once, files as [folder index, name, date, size].
//
//   pnpm crawl                                  # → public/nm-classic/index.json
//   node scripts/crawl-nmc.ts OUT.json [LIMIT]    # LIMIT: list only the first LIMIT folders (a quick check)

import { writeFileSync } from "node:fs";
import type { RawIndex } from "../lib/archive.ts";

const BASE = "https://electro-music.org";
const ROOT = "/nm_classic/";
const UA = "g1-patch-atlas-indexer/2.0 (metadata only; links back to source)";
const DELAY = 350; // ms between requests

const ROW = /<td class="indexcolname"><a href="([^"]+)">(.*?)<\/a><\/td><td class="indexcollastmod">([^<]*)<\/td><td class="indexcolsize">([^<]*)<\/td>/g;
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'" };
const unescape = (s: string) => s.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, e: string) => ENTITIES[e] ?? _);
// percent-decoding: UTF-8 where it is valid, else byte by byte as latin-1 (some old names are)
const latin1 = (s: string) => s.replace(/%([0-9a-f]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
const decode = (s: string) => { try { return decodeURIComponent(s); } catch { return latin1(s); } };
// re-encode a decoded path, keeping the characters the archive's URLs use as they are
const encode = (p: string) => encodeURI(p).replace(/#/g, "%23").replace(/\?/g, "%3F");

async function get(path: string): Promise<string> {
  const r = await fetch(BASE + path, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return new TextDecoder("latin1").decode(await r.arrayBuffer());
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function main(out: string, limit: number) {
  const tree = await get(ROOT + "tree.php");
  const found = new Set([ROOT, ...[...tree.matchAll(/href="(\/nm_classic\/[^"]*\/)"/g)].map(m => m[1]!)]);
  const listings = [...found].sort().slice(0, limit);
  const dirs: string[] = [];
  const dirIndex = new Map<string, number>();
  const files: RawIndex["files"] = [];
  const failed: { dir: string; error: string }[] = [];

  for (const [i, d] of listings.entries()) {
    const dir = decode(d).slice(ROOT.length);
    let body: string;
    try {
      body = await get(encode(decode(d)));
    } catch (e) {
      failed.push({ dir: d, error: String(e) });
      continue;
    }
    for (const [, href, , mod, size] of body.matchAll(ROW)) {
      if (!href || href.endsWith("/") || href.startsWith("?") || href.startsWith("/")) continue;
      let n = dirIndex.get(dir);
      if (n === undefined) { n = dirs.push(dir) - 1; dirIndex.set(dir, n); }
      files.push([n, unescape(decode(href)), (mod ?? "").trim().split(" ")[0] ?? "", (size ?? "").trim()]);
    }
    if (i % 50 === 0) console.log(`${i}/${listings.length} folders, ${files.length} files`);
    await sleep(DELAY);
  }

  const index: RawIndex & { failed: typeof failed } = {
    v: 2, source: BASE + ROOT, indexed: new Date().toISOString().slice(0, 10), failed, dirs, files,
  };
  writeFileSync(out, JSON.stringify(index));
  console.log(`done: ${listings.length} folders listed, ${dirs.length} with files, ${files.length} files, ${failed.length} failed`);
}

await main(process.argv[2] ?? "public/nm-classic/index.json", Number(process.argv[3] ?? Infinity));
