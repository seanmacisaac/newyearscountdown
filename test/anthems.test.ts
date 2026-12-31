import { expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import credits from "../src/data/anthem-credits.json";

const clips = (await readdir(`${import.meta.dir}/../public/anthems`))
  .filter((name) => name.endsWith(".m4a"))
  .map((name) => name.replace(".m4a", ""));
const midis = (await readdir(`${import.meta.dir}/../tools/midi`)).map((name) =>
  name.replace(".mid", ""),
);

test("every anthem clip is credited or comes from one of our MIDI files", () => {
  const known = new Set([...Object.keys(credits), ...midis]);
  expect(clips.filter((name) => !known.has(name))).toEqual([]);
});

test("every credit names a licence and links to its source", () => {
  for (const { license, url } of Object.values<{
    license: string;
    url: string;
  }>(credits)) {
    expect(license).toMatch(/public domain|cc/i);
    expect(url).toStartWith("https://commons.wikimedia.org/");
  }
});
