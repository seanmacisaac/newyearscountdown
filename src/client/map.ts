/** Rings of alternating longitude and latitude, in hundredths of a degree. */
export type Shapes = Record<string, number[][]>;

interface Camera {
  lon: number;
  lat: number;
  /** Pixels per degree of latitude. */
  scale: number;
  /** How much longitude is squeezed, to keep shapes true at this latitude. */
  squeeze: number;
}

interface Box {
  west: number;
  east: number;
  south: number;
  north: number;
}

interface Ring {
  points: number[];
  box: Box;
}

const UNITS_PER_DEGREE = 100;
const FLIGHT_MS = 4_500;
const MIN_VISIBLE_DEGREES = 7;
const PIN_BELOW_PIXELS = 70;
const MIN_PIN_RADIUS = 30;
const WORLD_CENTRE = { lon: 11, lat: 14 };
const WORLD_DEGREES_TALL = 145;
/** The world map grows this much under the mouse; must match `.world.enlarged` in styles.css. */
const WORLD_SHARPNESS = 2.4;
const NEAR_MISS_PIXELS = 12;

const prepared = new WeakMap<Shapes, Map<string, Ring[]>>();
/** Where each canvas is looking, for working out what was clicked. */
const cameras = new WeakMap<HTMLCanvasElement, Camera>();

function boxOf(points: number[]): Box {
  const box = {
    west: Infinity,
    east: -Infinity,
    south: Infinity,
    north: -Infinity,
  };
  for (let i = 0; i < points.length; i += 2) {
    const lon = (points[i] ?? 0) / UNITS_PER_DEGREE;
    const lat = (points[i + 1] ?? 0) / UNITS_PER_DEGREE;
    box.west = Math.min(box.west, lon);
    box.east = Math.max(box.east, lon);
    box.south = Math.min(box.south, lat);
    box.north = Math.max(box.north, lat);
  }
  return box;
}

function ringsOf(shapes: Shapes): Map<string, Ring[]> {
  const cached = prepared.get(shapes);
  if (cached) return cached;
  const rings = new Map(
    Object.entries(shapes).map(([code, list]) => [
      code,
      list.map((points) => ({ points, box: boxOf(points) })),
    ]),
  );
  prepared.set(shapes, rings);
  return rings;
}

const area = ({ west, east, south, north }: Box) =>
  (east - west) * (north - south);
const middle = ({ west, east, south, north }: Box) => ({
  lon: (west + east) / 2,
  lat: (south + north) / 2,
});

/** The mainland and whatever is near it, so France doesn't zoom out to include French Guiana. */
export function mainBox(shapes: Shapes, code: string): Box | undefined {
  const boxes = (ringsOf(shapes).get(code) ?? []).map(({ box }) => box);
  const largest = boxes.toSorted((a, b) => area(b) - area(a))[0];
  if (!largest) return undefined;
  const centre = middle(largest);
  const reach = Math.max(
    3,
    largest.east - largest.west,
    largest.north - largest.south,
  );
  return boxes
    .filter((box) => {
      const { lon, lat } = middle(box);
      return (
        Math.abs(lon - centre.lon) < reach && Math.abs(lat - centre.lat) < reach
      );
    })
    .reduce((all, box) => ({
      west: Math.min(all.west, box.west),
      east: Math.max(all.east, box.east),
      south: Math.min(all.south, box.south),
      north: Math.max(all.north, box.north),
    }));
}

function fitCanvas(canvas: HTMLCanvasElement, sharpness = 1): void {
  const width = Math.round(canvas.clientWidth * devicePixelRatio * sharpness);
  const height = Math.round(canvas.clientHeight * devicePixelRatio * sharpness);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
}

const worldCamera = ({ width, height }: HTMLCanvasElement): Camera => ({
  ...WORLD_CENTRE,
  scale: Math.min(width / 360, height / WORLD_DEGREES_TALL),
  squeeze: 1,
});

function cameraFor(
  canvas: HTMLCanvasElement,
  box: Box,
  { filling = 0.6, minDegrees = MIN_VISIBLE_DEGREES } = {},
): Camera {
  const { lon, lat } = middle(box);
  const squeeze = Math.max(0.25, Math.cos((lat * Math.PI) / 180));
  const scale = Math.min(
    (canvas.width * filling) / Math.max(0.01, (box.east - box.west) * squeeze),
    (canvas.height * filling) / Math.max(0.01, box.north - box.south),
    canvas.height / minDegrees,
  );
  return { lon, lat, scale, squeeze };
}

function between(from: Camera, to: Camera, t: number): Camera {
  const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  // Panning ahead of the zoom keeps the destination in view the whole way down.
  const pan = 1 - (1 - eased) ** 2;
  const mix = (a: number, b: number, amount: number) => a + (b - a) * amount;
  return {
    lon: mix(from.lon, to.lon, pan),
    lat: mix(from.lat, to.lat, pan),
    scale: from.scale * (to.scale / from.scale) ** eased,
    squeeze: mix(from.squeeze, to.squeeze, eased),
  };
}

const CLEAR_SHAPE_DEGREES = 2;

/** Whether a country is one recognisable outline and not a sprinkle of islands. */
export function hasClearShape(shapes: Shapes, code: string): boolean {
  const largest = (ringsOf(shapes).get(code) ?? [])
    .map(({ box }) => Math.max(box.east - box.west, box.north - box.south))
    .toSorted((a, b) => b - a)[0];
  return largest !== undefined && largest >= CLEAR_SHAPE_DEGREES;
}

export function drawOutline(
  canvas: HTMLCanvasElement,
  shapes: Shapes,
  code: string,
  colour: string,
): void {
  const box = mainBox(shapes, code);
  if (!box) return;
  fitCanvas(canvas);
  const only = { [code]: shapes[code] ?? [] };
  const camera = cameraFor(canvas, box, { filling: 0.95, minDegrees: 0.1 });
  draw(canvas, only, camera, () => colour);
}

function draw(
  canvas: HTMLCanvasElement,
  shapes: Shapes,
  camera: Camera,
  fill: (code: string) => string,
): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  cameras.set(canvas, camera);
  const { width, height } = canvas;
  const { lon, lat, scale, squeeze } = camera;
  context.clearRect(0, 0, width, height);
  context.strokeStyle = "rgb(11 16 48 / 70%)";
  context.lineWidth = Math.max(0.5, Math.min(2, scale / 12)) * devicePixelRatio;
  context.lineJoin = "round";
  const x = (value: number) => width / 2 + (value - lon) * squeeze * scale;
  const y = (value: number) => height / 2 - (value - lat) * scale;

  for (const [code, rings] of ringsOf(shapes)) {
    context.beginPath();
    for (const { points, box } of rings) {
      if (y(box.south) < 0 || y(box.north) > height) continue;
      for (const wrap of [-360, 0, 360]) {
        if (x(box.east + wrap) < 0 || x(box.west + wrap) > width) continue;
        for (let i = 0; i < points.length; i += 2) {
          const px = x((points[i] ?? 0) / UNITS_PER_DEGREE + wrap);
          const py = y((points[i + 1] ?? 0) / UNITS_PER_DEGREE);
          if (i === 0) context.moveTo(px, py);
          else context.lineTo(px, py);
        }
        context.closePath();
      }
    }
    context.fillStyle = fill(code);
    context.fill("evenodd");
    context.stroke();
  }
}

export function drawWorld(
  canvas: HTMLCanvasElement,
  shapes: Shapes,
  fill: (code: string) => string,
): void {
  fitCanvas(canvas, WORLD_SHARPNESS);
  draw(canvas, shapes, worldCamera(canvas), fill);
}

function contains(rings: Ring[], lon: number, lat: number): boolean {
  let inside = false;
  for (const { points, box } of rings) {
    if (lat < box.south || lat > box.north) continue;
    if (lon < box.west || lon > box.east) continue;
    const x = lon * UNITS_PER_DEGREE;
    const y = lat * UNITS_PER_DEGREE;
    for (let i = 0; i < points.length; i += 2) {
      const j = i === 0 ? points.length - 2 : i - 2;
      const [xi = 0, yi = 0] = [points[i], points[i + 1]];
      const [xj = 0, yj = 0] = [points[j], points[j + 1]];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
        inside = !inside;
    }
  }
  return inside;
}

/** The country at a point on the page, or the closest one if the point just misses. */
export function countryAt(
  canvas: HTMLCanvasElement,
  shapes: Shapes,
  { clientX, clientY }: { clientX: number; clientY: number },
  isCountry: (code: string) => boolean,
): string | undefined {
  const camera = cameras.get(canvas);
  const bounds = canvas.getBoundingClientRect();
  if (!camera || bounds.width === 0) return undefined;
  const zoom = canvas.width / bounds.width;
  const x = (clientX - bounds.left) * zoom - canvas.width / 2;
  const y = (clientY - bounds.top) * zoom - canvas.height / 2;
  const degreesAcross = camera.squeeze * camera.scale;
  const lat = camera.lat - y / camera.scale;
  const lons = [-360, 0, 360].map(
    (wrap) => camera.lon + x / degreesAcross + wrap,
  );
  let nearest: string | undefined;
  let nearestPixels = NEAR_MISS_PIXELS * zoom;
  for (const [code, rings] of ringsOf(shapes)) {
    if (!isCountry(code)) continue;
    if (lons.some((lon) => contains(rings, lon, lat))) return code;
    for (const { box } of rings) {
      for (const lon of lons) {
        const pixels = Math.hypot(
          Math.max(box.west - lon, 0, lon - box.east) * degreesAcross,
          Math.max(box.south - lat, 0, lat - box.north) * camera.scale,
        );
        // Zero means inside the box but outside the outline: a bay, not a near miss.
        if (pixels > 0 && pixels < nearestPixels) {
          nearest = code;
          nearestPixels = pixels;
        }
      }
    }
  }
  return nearest;
}

/** Flies from the whole world down to one country. Returns a function that stops the flight. */
export function flyTo(
  canvas: HTMLCanvasElement,
  shapes: Shapes,
  code: string,
  fill: (code: string) => string,
  colour: string,
  elapsed = 0,
): () => void {
  const box = mainBox(shapes, code);
  const startedAt = performance.now() - elapsed;
  let request = 0;

  const frame = () => {
    fitCanvas(canvas);
    const world = worldCamera(canvas);
    const progress = Math.min(1, (performance.now() - startedAt) / FLIGHT_MS);
    const camera = box
      ? between(world, cameraFor(canvas, box), progress)
      : world;
    draw(canvas, shapes, camera, fill);
    if (box) ring(canvas, camera, box, colour);
    if (progress < 1) request = requestAnimationFrame(frame);
  };
  frame();
  return () => cancelAnimationFrame(request);
}

/** Circles places too small to spot by their colour alone. */
function ring(
  canvas: HTMLCanvasElement,
  camera: Camera,
  box: Box,
  colour: string,
): void {
  const context = canvas.getContext("2d");
  const pixels = Math.max(
    (box.east - box.west) * camera.squeeze * camera.scale,
    (box.north - box.south) * camera.scale,
  );
  if (!context || pixels > PIN_BELOW_PIXELS * devicePixelRatio) return;
  const { lon, lat } = middle(box);
  context.beginPath();
  context.arc(
    canvas.width / 2 + (lon - camera.lon) * camera.squeeze * camera.scale,
    canvas.height / 2 - (lat - camera.lat) * camera.scale,
    Math.max(MIN_PIN_RADIUS * devicePixelRatio, pixels * 0.8),
    0,
    Math.PI * 2,
  );
  context.strokeStyle = colour;
  context.lineWidth = 5 * devicePixelRatio;
  context.stroke();
}
