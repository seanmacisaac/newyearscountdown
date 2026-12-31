import { join } from "node:path";
import index from "./client/index.html";
import { creditsPage } from "./credits";
import { seasonAt } from "./schedule";

const PUBLIC_DIR = join(import.meta.dir, "..", "public");
const SAFE_NAME = /^[\w-]+\.\w+$/;

async function serveFrom(directory: string, name: string): Promise<Response> {
  if (!SAFE_NAME.test(name))
    return new Response("Bad file name", { status: 400 });
  const file = Bun.file(join(PUBLIC_DIR, directory, name));
  if (!(await file.exists())) return new Response("Not found", { status: 404 });
  return new Response(file, { headers: { "Cache-Control": "max-age=3600" } });
}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 2027),
  hostname: "localhost",
  routes: {
    "/": index,
    "/credits.html": () =>
      new Response(creditsPage(), {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    "/map.json": Bun.file(join(PUBLIC_DIR, "map.json")),
    "/anthems/:name": ({ params }) => serveFrom("anthems", params.name),
    "/flags/:name": ({ params }) => serveFrom("flags", params.name),
    // Midnights are worked out here because Bun's time zone data is pinned by .tool-versions,
    // while a browser's can be months behind the latest government decisions.
    "/season.json": (request) => {
      const at = Number(new URL(request.url).searchParams.get("at"));
      if (!Number.isFinite(at) || at <= 0 || at > 8.64e15) {
        return Response.json(
          { error: "`at` must be a time in milliseconds" },
          { status: 400 },
        );
      }
      return Response.json(seasonAt(at));
    },
  },
  fetch: () => new Response("Not found", { status: 404 }),
});

console.log(`🎆 New Year's countdown is ready at ${server.url}`);
