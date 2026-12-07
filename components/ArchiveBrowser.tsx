"use client";

// The NM Classic Archive browser: fetches public/nm-classic/index.json, then shows the current folder (in the URL's
// hash, #/011_9_Factory_Presets/Micro/) as a breadcrumb, its folders with patch or file counts, and its files.
// A search lists matching files anywhere under the current folder. 400 rows at a time.

import { useCallback, useEffect, useMemo, useState } from "react";
import { Breadcrumb, Button, Check, Note, Small, TextField, TextLink } from "@dblodorn/sound-ui";
import {
  PAGE, SOURCE, crumbs, dirFromHash, filesIn, href, isPatch, parseIndex, search, subfolders, type Archive, type ArchiveFile, type RawIndex,
} from "@/lib/archive";

const ROW = "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-0.5 border-t border-dashed border-foreground py-2 first:border-t-0 sm:grid-cols-[minmax(0,1fr)_5rem_6.5rem]";
const NUM = "text-small tabular-nums text-right opacity-60";
const UP = "cursor-pointer border-0 bg-transparent p-0 text-left text-inherit opacity-60 hover:opacity-100 focus-visible:opacity-100";
const ext = (n: string) => n.match(/\.([a-z0-9]+)$/i)?.[1] ?? "";

export default function ArchiveBrowser() {
  const [archive, setArchive] = useState<Archive | null>(null);
  const [failed, setFailed] = useState(false);
  const [cwd, setCwd] = useState("");
  const [q, setQ] = useState("");
  const [patchesOnly, setPatchesOnly] = useState(true);
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    fetch("/nm-classic/index.json")
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<RawIndex>; })
      .then(d => { const a = parseIndex(d); setArchive(a); setCwd(dirFromHash(location.hash, a.dirs)); })
      .catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    if (!archive) return;
    const onHash = () => { setCwd(dirFromHash(location.hash, archive.dirs)); setShown(PAGE); };
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, [archive]);

  const go = useCallback((dir: string) => {
    setQ(""); setCwd(dir); setShown(PAGE);
    history.replaceState(null, "", dir ? "#/" + encodeURIComponent(dir) : location.pathname);
    document.getElementById("path")?.scrollIntoView({ block: "start" });
  }, []);

  const keep = useCallback((f: ArchiveFile) => !patchesOnly || isPatch(f), [patchesOnly]);
  const query = q.trim();
  const view = useMemo(() => {
    if (!archive) return null;
    if (query) return { folders: [], files: search(archive, cwd, query, keep) };
    return { folders: subfolders(archive, cwd, keep), files: filesIn(archive, cwd, keep) };
  }, [archive, cwd, query, keep]);

  const stats = useMemo(() => archive && {
    patches: archive.files.filter(isPatch).length, files: archive.files.length, folders: archive.dirs.size,
  }, [archive]);

  const total = view ? view.folders.length + view.files.length : 0;
  const files = view ? view.files.slice(0, Math.max(0, shown - view.folders.length)) : [];
  const rows = (view?.folders.length ?? 0) + files.length;

  const path = [{ label: "ARCHIVE", onSelect: () => go("") }, ...crumbs(cwd).map(c => ({ label: c.label, onSelect: () => go(c.dir) }))];
  if (query) path.push({ label: `SEARCH: ${query}`, onSelect: () => {} });

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3 border border-foreground bg-background p-3">
        <div className="grid min-w-0 flex-[1_1_280px] gap-1 sm:max-w-[420px]">
          <Small id="q-label">SEARCH FILE AND FOLDER NAMES</Small>
          <TextField id="q" type="search" aria-labelledby="q-label" placeholder="VOCODER, BASS, PUNTER, LEAD2CARD…" autoComplete="off"
            value={q} onChange={e => { setQ(e.target.value); setShown(PAGE); }} />
        </div>
        <Check checked={patchesOnly} onChange={v => { setPatchesOnly(v); setShown(PAGE); }}>PATCHES ONLY (.PCH, .PCHLIST)</Check>
        <Small className="tabular-nums opacity-60" aria-live="polite">
          {stats ? `${stats.patches.toLocaleString()} PATCHES · ${stats.files.toLocaleString()} FILES · ${stats.folders.toLocaleString()} FOLDERS` : failed ? "" : "LOADING INDEX…"}
        </Small>
      </div>

      <div className="grid border border-foreground bg-background px-3 pt-3">
        <Breadcrumb id="path" label="Folder path" items={path} className="scroll-mt-4"
          end={<TextLink href={href(cwd)} external className="text-label">Open on electro-music ↗</TextLink>} />
        {failed ? (
          <Note className="py-6">The index didn’t load. Reload the page, or browse the archive at <TextLink href={SOURCE} external>electro-music.org/nm_classic</TextLink>.</Note>
        ) : !view ? null : rows === 0 ? (
          <Note className="py-6">{query ? `Nothing matches “${query}” here. Try the whole archive or clear the search.` : "This folder has no matching files."}</Note>
        ) : (
          <ul className="m-0 list-none p-0">
            {view.folders.map(f => (
              <li key={f.dir} className={ROW}>
                <button type="button" onClick={() => go(f.dir)}
                  className="cursor-pointer justify-self-start border-0 bg-transparent p-0 text-left text-inherit underline-offset-3 hover:underline focus-visible:outline-(length:--sound-focus-width) focus-visible:outline-offset-(--sound-focus-offset) focus-visible:outline-dashed focus-visible:outline-ring">
                  <span aria-hidden>▸ </span>{f.label}
                </button>
                <span className={NUM}>{f.count.toLocaleString()}</span>
                <span className={`${NUM} hidden sm:block`}>{patchesOnly ? "PATCHES" : "FILES"}</span>
              </li>
            ))}
            {files.map(f => (
              <li key={f.dir + f.name} className={ROW}>
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  <TextLink href={href(f.dir + f.name)} external>{f.name}</TextLink>
                  {ext(f.name) && <Small className="ml-2 uppercase opacity-60">{ext(f.name)}</Small>}
                  {query && <span className="block text-small"><button type="button" className={UP} onClick={() => go(f.dir)}>{f.dir || "/"}</button></span>}
                </span>
                <span className={NUM}>{f.size}</span>
                <span className={`${NUM} hidden sm:block`}>{f.modified.slice(0, 10)}</span>
              </li>
            ))}
          </ul>
        )}
        {view && rows < total && (
          <div className="flex flex-wrap items-center gap-3 border-t border-dashed border-foreground py-3">
            <Small className="tabular-nums">SHOWING {rows.toLocaleString()} OF {total.toLocaleString()}</Small>
            <Button onClick={() => setShown(s => s + PAGE)}>SHOW MORE</Button>
          </div>
        )}
      </div>
      {archive && <div className="border border-foreground bg-background p-3"><Note className="opacity-60">Indexed {archive.indexed} from the archive’s own directory listings: names, sizes and dates only.</Note></div>}
    </div>
  );
}
