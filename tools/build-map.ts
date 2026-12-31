/**
 * Turns Natural Earth's country outlines into public/map.json.
 *
 *   bun tools/build-map.ts ne_50m_admin_0_countries.geojson
 */
type Point = [number, number];
interface Feature {
  properties: { NAME: string; ISO_A2_EH: string };
  geometry:
    | { type: "Polygon"; coordinates: Point[][] }
    | { type: "MultiPolygon"; coordinates: Point[][][] };
}

const UNITS_PER_DEGREE = 100;
const MAX_TOLERANCE = 0.06;
const TOLERANCE_PER_DEGREE_OF_SIZE = 0.003;
const UNCODED = "-99";
/** Areas Natural Earth draws separately, filed under the country the UN lists them with. */
const MERGED: Record<string, string> = { Somaliland: "SO", "N. Cyprus": "CY" };

function size(ring: Point[]): number {
  const lons = ring.map(([lon]) => lon);
  const lats = ring.map(([, lat]) => lat);
  return Math.max(
    Math.max(...lons) - Math.min(...lons),
    Math.max(...lats) - Math.min(...lats),
  );
}

function distanceToLine(
  [x, y]: Point,
  [ax, ay]: Point,
  [bx, by]: Point,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const t =
    length === 0
      ? 0
      : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Douglas-Peucker. */
function simplify(points: Point[], tolerance: number): Point[] {
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last || points.length < 3) return points;
  let farthest = 0;
  let distance = 0;
  points.forEach((point, i) => {
    const d = distanceToLine(point, first, last);
    if (d > distance) [farthest, distance] = [i, d];
  });
  if (distance <= tolerance) return [first, last];
  return [
    ...simplify(points.slice(0, farthest + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(farthest), tolerance),
  ];
}

const input = process.argv[2];
if (!input)
  throw new Error("Usage: bun tools/build-map.ts <countries.geojson>");
const { features } = (await Bun.file(input).json()) as { features: Feature[] };

const shapes: Record<string, number[][]> = {};
for (const { properties, geometry } of features) {
  const { NAME, ISO_A2_EH } = properties;
  const code = MERGED[NAME] ?? (ISO_A2_EH === UNCODED ? "other" : ISO_A2_EH);
  const polygons =
    geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const ring of polygons.flat()) {
    const tolerance = Math.min(
      MAX_TOLERANCE,
      size(ring) * TOLERANCE_PER_DEGREE_OF_SIZE,
    );
    const points = simplify(ring, tolerance);
    if (points.length < 4) continue;
    (shapes[code] ??= []).push(
      points.flatMap(([lon, lat]) => [
        Math.round(lon * UNITS_PER_DEGREE),
        Math.round(lat * UNITS_PER_DEGREE),
      ]),
    );
  }
}

const output = new URL("../public/map.json", import.meta.url).pathname;
const bytes = await Bun.write(output, JSON.stringify(shapes));
console.log(
  `${Object.keys(shapes).length} countries, ${Math.round(bytes / 1024)} KB`,
);
