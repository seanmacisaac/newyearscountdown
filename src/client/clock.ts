export interface Clock {
  now: () => number;
  simulated: boolean;
}

/** Accepts seconds or milliseconds; second-based timestamps stay under this until the year 5138. */
const MILLISECONDS_FROM = 1e11;

export function parseTimestamp(value: string): number | undefined {
  if (!/^\d+(\.\d+)?$/.test(value.trim())) return undefined;
  const number = Number(value);
  return number < MILLISECONDS_FROM ? number * 1_000 : number;
}

export function createClock(
  startAt: number | undefined,
  realNow: () => number = Date.now,
): Clock {
  if (startAt === undefined) return { now: realNow, simulated: false };
  const offset = startAt - realNow();
  return { now: () => realNow() + offset, simulated: true };
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1_000));
  const pad = (value: number) => String(value).padStart(2, "0");
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3_600);
  const clock = `${pad(Math.floor((total % 3_600) / 60))}:${pad(total % 60)}`;
  if (days > 0) return `${days}d ${pad(hours)}:${clock}`;
  return hours > 0 ? `${hours}:${clock}` : clock;
}

export const formatTime = (at: number): string =>
  new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
