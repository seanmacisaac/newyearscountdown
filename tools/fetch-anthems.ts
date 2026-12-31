/**
 * Downloads the recordings named in anthem-sources.json from Wikimedia Commons, trims each to a
 * clip in public/anthems and records its licence in src/data/anthem-credits.json.
 *
 *   bun tools/fetch-anthems.ts <cache directory> [code ...]
 *
 * Needs ffmpeg. Without a recording, a clip is rendered from tools/midi by render-midi.swift,
 * which needs a Mac.
 */
import { mkdir, readdir } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";
import sources from "./anthem-sources.json";

interface Credit {
  title: string;
  artist: string;
  license: string;
  url: string;
}
interface MediaInfo {
  user: string;
  url: string;
  descriptionurl: string;
  derivatives?: { src: string; type: string }[];
  extmetadata: Partial<
    Record<"LicenseShortName" | "Artist", { value: string }>
  >;
}

const API = "https://commons.wikimedia.org/w/api.php";
/** Wikimedia's user agent policy asks for a contact link, and refuses clients without one sooner. */
const HEADERS = {
  "User-Agent":
    "newyearscountdown/1.0 (https://github.com/seanmacisaac/newyearscountdown)",
};
/** Wikimedia gives anonymous clients a small download allowance, and longer bans if they push it. */
const DOWNLOAD_PAUSE_MS = 20_000;
const API_PAUSE_MS = 1_000;
const MAX_ATTEMPTS = 6;
const MIDI = "midi";
const CLIP_SECONDS = 28;
const FADE_SECONDS = 2;

const cache = process.argv[2];
if (!cache)
  throw new Error(
    "Usage: bun tools/fetch-anthems.ts <cache directory> [code ...]",
  );
const root = join(import.meta.dir, "..");
const creditsPath = join(root, "src/data/anthem-credits.json");
await mkdir(cache, { recursive: true });
const midiPath = (code: string) => join(root, "tools/midi", `${code}.mid`);
const titles = new Map(Object.entries(sources));
const requested = process.argv.slice(3);
const wanted = [
  ...new Set(requested.length > 0 ? requested : titles.keys()),
].map((code) => {
  const title = titles.get(code);
  if (!title) throw new Error(`anthem-sources.json has no entry for ${code}`);
  return { code, title };
});

async function politeFetch(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    await Bun.sleep(url.startsWith(API) ? API_PAUSE_MS : DOWNLOAD_PAUSE_MS);
    const response = await fetch(url, {
      headers: HEADERS,
      signal: AbortSignal.timeout(60_000),
    });
    if (response.ok) return response;
    if (response.status !== 429 && response.status < 500) {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    if (attempt === MAX_ATTEMPTS)
      throw new Error(`Gave up on ${url}: HTTP ${response.status}`);
    const asked = Number(response.headers.get("retry-after")) || 10;
    const wait = asked * 2 ** (attempt - 1);
    console.log(`HTTP ${response.status}: waiting ${wait} seconds`);
    await Bun.sleep(wait * 1_000);
  }
}

const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

async function download(
  code: string,
  title: string,
): Promise<{ path: string; credit: Credit }> {
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "videoinfo",
    viprop: "url|user|extmetadata|derivatives",
    viextmetadatafilter: "LicenseShortName|Artist",
    titles: `File:${title}`,
  });
  const metaFile = Bun.file(join(cache ?? "", `${code}.json`));
  if (!(await metaFile.exists())) {
    const body = await (await politeFetch(`${API}?${query}`)).json();
    const found: MediaInfo | undefined = body.query?.pages?.[0]?.videoinfo?.[0];
    if (!found) throw new Error(`Commons has no "${title}"`);
    await Bun.write(metaFile, JSON.stringify(found));
  }
  const info: MediaInfo = await metaFile.json();
  const mp3 = info.derivatives?.find(({ type }) =>
    type.startsWith("audio/mpeg"),
  );
  const file = Bun.file(join(cache ?? "", `${code}.audio`));
  if (!(await file.exists()))
    await Bun.write(
      file,
      await (await politeFetch(mp3?.src ?? info.url)).arrayBuffer(),
    );
  return {
    path: file.name ?? "",
    credit: {
      title,
      artist: plainText(info.extmetadata.Artist?.value ?? "") || info.user,
      license: info.extmetadata.LicenseShortName?.value ?? "Unknown",
      url: info.descriptionurl,
    },
  };
}

async function clip(input: string, code: string): Promise<void> {
  const filters = [
    "silenceremove=start_periods=1:start_threshold=-45dB",
    `atrim=duration=${CLIP_SECONDS}`,
    "loudnorm=I=-16:TP=-1.5",
    "afade=t=in:d=0.1",
    `afade=t=out:st=${CLIP_SECONDS - FADE_SECONDS}:d=${FADE_SECONDS}`,
  ].join(",");
  const output = join(root, "public/anthems", `${code}.m4a`);
  await $`ffmpeg -loglevel error -y -i ${input} -vn -af ${filters} -ar 44100 -ac 2 -c:a aac -b:a 96k -map_metadata -1 -movflags +faststart ${output}`;
}

const credits: Record<string, Credit> = (await Bun.file(creditsPath).exists())
  ? await Bun.file(creditsPath).json()
  : {};
const failures: string[] = [];
async function clipMidi(code: string): Promise<void> {
  const rendered = join(cache ?? "", `${code}.wav`);
  await $`swift ${join(root, "tools/render-midi.swift")} ${midiPath(code)} ${rendered}`;
  await clip(rendered, code);
  delete credits[code];
}

async function prepare(code: string, title: string): Promise<string> {
  if (title !== MIDI) {
    try {
      const { path, credit } = await download(code, title);
      await clip(path, code);
      credits[code] = credit;
      return title;
    } catch (error) {
      if (credits[code] || !(await Bun.file(midiPath(code)).exists()))
        throw error;
      console.warn(
        `${code}: using MIDI because ${error instanceof Error ? error.message : error}`,
      );
    }
  }
  await clipMidi(code);
  return MIDI;
}

for (const { code, title } of wanted) {
  try {
    console.log(`${code}  ${await prepare(code, title)}`);
  } catch (error) {
    failures.push(`${code}: ${error instanceof Error ? error.message : error}`);
  }
}
const sorted = Object.fromEntries(
  Object.entries(credits).toSorted(([a], [b]) => a.localeCompare(b)),
);
await Bun.write(creditsPath, `${JSON.stringify(sorted, null, 2)}\n`);
const clips = (await readdir(join(root, "public/anthems"))).filter((name) =>
  name.endsWith(".m4a"),
);
console.log(`${clips.length} clips ready`);
if (failures.length > 0) {
  console.error(`Failed:\n${failures.join("\n")}`);
  process.exit(1);
}
