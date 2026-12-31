/** Builds dist/, a copy of the countdown that any static host can serve from any folder. */
import { cp, rm } from "node:fs/promises";
import { join } from "node:path";
import { creditsPage } from "../src/credits";
import { seasonAt } from "../src/schedule";

const ROOT = join(import.meta.dir, "..");
const DIST = join(ROOT, "dist");

await rm(DIST, { recursive: true, force: true });
await Bun.build({
  entrypoints: [join(ROOT, "src/client/index.html")],
  outdir: DIST,
  minify: true,
  publicPath: "./",
});
await cp(join(ROOT, "public"), DIST, {
  recursive: true,
  filter: (source) => !source.endsWith(".DS_Store"),
});
await Bun.write(
  join(DIST, "season.json"),
  JSON.stringify(seasonAt(Date.now())),
);
await Bun.write(join(DIST, "credits.html"), creditsPage());

console.log(`Built ${DIST}`);
