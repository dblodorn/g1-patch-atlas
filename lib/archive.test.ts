import { test } from "node:test";
import assert from "node:assert/strict";
import { crumbs, dirFromHash, href, isPatch, parseIndex, search, subfolders, filesIn, type RawIndex } from "./archive.ts";

const raw: RawIndex = {
  v: 2, source: "https://electro-music.org/nm_classic/", indexed: "2026-10-23",
  dirs: ["011_9_Factory_Presets/Micro/", "011_9_Factory_Presets/", "011_1_patches/Au!/Midi_Morph_Project/", "014_threads/"],
  files: [
    [0, "Robot Vocoder.pch", "2003-01-01 10:00", "4.1K"],
    [0, "Bank.pchList", "2003-01-01 10:00", "1K"],
    [1, "readme.txt", "2003-01-01 10:00", "1K"],
    [2, "Morph 1.pch", "2001-05-05 12:00", "3K"],
    [3, "thread.htm", "2000-01-01 00:00", "9K"],
  ],
};
const a = parseIndex(raw);
const all = () => true;

test("parseIndex fills in every ancestor folder", () => {
  assert.ok(a.dirs.has("011_1_patches/"));
  assert.ok(a.dirs.has("011_1_patches/Au!/"));
  assert.equal(a.files[0]?.dir, "011_9_Factory_Presets/Micro/");
});

test("subfolders counts files at any depth, patches only or all", () => {
  assert.deepEqual(subfolders(a, "", isPatch).map(f => [f.dir, f.count]), [["011_1_patches/", 1], ["011_9_Factory_Presets/", 2], ["014_threads/", 0]]);
  assert.deepEqual(subfolders(a, "011_9_Factory_Presets/", all).map(f => [f.label, f.count]), [["Micro", 2]]);
  assert.equal(subfolders(a, "", all)[1]?.label, "Factory Presets");
});

test("filesIn lists only the folder's own files", () => {
  assert.deepEqual(filesIn(a, "011_9_Factory_Presets/", all).map(f => f.name), ["readme.txt"]);
  assert.deepEqual(filesIn(a, "011_9_Factory_Presets/", isPatch), []);
});

test("search is scoped to the folder and matches the path, any case", () => {
  assert.deepEqual(search(a, "", "VOCODER", all).map(f => f.name), ["Robot Vocoder.pch"]);
  assert.deepEqual(search(a, "014_threads/", "pch", all), []);
  assert.deepEqual(search(a, "", "morph_project", isPatch).map(f => f.name), ["Morph 1.pch"]);
});

test("dirFromHash accepts known folders only", () => {
  assert.equal(dirFromHash("#/011_9_Factory_Presets/Micro/", a.dirs), "011_9_Factory_Presets/Micro/");
  assert.equal(dirFromHash("#/011_9_Factory_Presets%2FMicro", a.dirs), "011_9_Factory_Presets/Micro/");
  assert.equal(dirFromHash("#/nope/", a.dirs), "");
  assert.equal(dirFromHash("", a.dirs), "");
});

test("crumbs and href", () => {
  assert.deepEqual(crumbs("011_9_Factory_Presets/Micro/").map(c => c.label), ["Factory Presets", "Micro"]);
  assert.equal(href("011_1_patches/Au!/Morph 1.pch"), "https://electro-music.org/nm_classic/011_1_patches/Au!/Morph%201.pch");
});
