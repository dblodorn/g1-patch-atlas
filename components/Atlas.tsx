"use client";

// The catalogue: a search field and category filters, then one bordered section per category, drawn in that
// category's channel ink (InkScope). The chosen category is kept in ?cat= and remembered on this device.

import { useEffect, useState } from "react";
import { Button, InkScope, Leader, Note, Small, Status, TextField } from "@dblodorn/sound-ui";
import { CATEGORIES, RESOURCES, STATUS_KEY, matches, type CategoryId } from "@/lib/resources";
import ResourceRow from "./ResourceRow";

type Filter = CategoryId | "all";
const KEY = "atlas-cat";
const isFilter = (v: string | null): v is Filter => v === "all" || CATEGORIES.some(c => c.id === v);

// the ink's square, beside a category's name
const Mark = () => <span aria-hidden className="inline-block size-2 shrink-0 bg-current" />;

export default function Atlas() {
  const [active, setActive] = useState<Filter>("all");
  const [q, setQ] = useState("");

  // the URL wins over what this device remembers; both are read after mount (SSR)
  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get("cat");
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    const v = isFilter(fromUrl) ? fromUrl : isFilter(saved) ? saved : "all";
    setActive(v);
  }, []);

  const choose = (v: Filter) => {
    setActive(v);
    try { localStorage.setItem(KEY, v); } catch {}
    const url = new URL(location.href);
    if (v === "all") url.searchParams.delete("cat"); else url.searchParams.set("cat", v);
    history.replaceState(null, "", url);
  };

  const sections = CATEGORIES.filter(c => active === "all" || active === c.id)
    .map(c => ({ c, rows: RESOURCES.filter(r => r.cat === c.id && matches(r, q.trim())) }))
    .filter(s => s.rows.length);

  return (
    <div className="grid gap-8">
      <div className="grid gap-3.5">
        <div className="grid max-w-[420px] gap-1">
          <Small id="q-label">SEARCH</Small>
          <TextField id="q" type="search" aria-labelledby="q-label" placeholder="FACTORY, VOCODER, SPEC…" autoComplete="off"
            value={q} onChange={e => setQ(e.target.value)} />
        </div>
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
          <Button aria-pressed={active === "all"} onClick={() => choose("all")}>ALL {RESOURCES.length}</Button>
          {CATEGORIES.map(c => (
            <InkScope key={c.id} ink={c.ink} className="contents">
              <Button aria-pressed={active === c.id} onClick={() => choose(c.id)}>
                <Mark />{c.name} {RESOURCES.filter(r => r.cat === c.id).length}
              </Button>
            </InkScope>
          ))}
        </div>
        <ul aria-label="Status key" className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0">
          {STATUS_KEY.map(s => <li key={s.kind}><Status kind={s.kind} /> <Small className="opacity-60">{s.gloss}</Small></li>)}
        </ul>
      </div>

      {sections.length ? sections.map(({ c, rows }) => (
        <InkScope key={c.id} ink={c.ink}>
          <section aria-labelledby={`h-${c.id}`} className="grid border border-foreground px-3 pt-3">
            <header className="flex items-baseline gap-2.5 pb-3">
              <Mark />
              <h2 id={`h-${c.id}`} className="m-0 text-label font-normal uppercase tracking-(--sound-tracking-label)">{c.name}</h2>
              <Leader className="hidden sm:block" />
              <Small className="hidden uppercase sm:inline">{c.blurb}</Small>
            </header>
            <ul className="m-0 list-none p-0">{rows.map(r => <ResourceRow key={r.url + r.title} r={r} />)}</ul>
          </section>
        </InkScope>
      )) : (
        <Note className="border-t border-dashed border-foreground py-6">Nothing matches “{q.trim()}”. Clear the search or pick another category.</Note>
      )}
    </div>
  );
}
