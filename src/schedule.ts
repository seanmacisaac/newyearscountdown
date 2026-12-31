import { COUNTRIES, type Country } from "./data/countries";

export interface Celebrant {
  code: string;
  name: string;
  /** Which part of the country, for countries that reach midnight more than once. */
  place?: string;
}

/** One instant at which it becomes January 1st somewhere. */
export interface Moment {
  at: number;
  celebrants: Celebrant[];
}

export interface Season {
  year: number;
  moments: Moment[];
}

export type Phase =
  | { kind: "showcase"; next: Moment }
  | { kind: "warning"; next: Moment }
  | { kind: "final"; next: Moment }
  | { kind: "celebrate"; current: Moment }
  | { kind: "done" };

const SECOND = 1_000;
const HOUR = 3_600 * SECOND;
export const WARNING_MS = 60 * SECOND;
export const FINAL_MS = 10 * SECOND;
export const CELEBRATE_MS = 90 * SECOND;
const FINALE_MS = 12 * HOUR;

const formatters = new Map<string, Intl.DateTimeFormat>();

function utcOffset(tz: string, at: number): number {
  let formatter = formatters.get(tz);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    formatters.set(tz, formatter);
  }
  const parts = Object.fromEntries(
    formatter.formatToParts(at).map(({ type, value }) => [type, Number(value)]),
  ) as Record<"year" | "month" | "day" | "hour" | "minute" | "second", number>;
  const { year, month, day, hour, minute, second } = parts;
  return Date.UTC(year, month - 1, day, hour, minute, second) - at;
}

export function newYearIn(tz: string, year: number): number {
  const wallClock = Date.UTC(year, 0, 1);
  const estimate = wallClock - utcOffset(tz, wallClock);
  return wallClock - utcOffset(tz, estimate);
}

export function buildSeason(
  year: number,
  countries: Country[] = COUNTRIES,
): Season {
  const byInstant = new Map<number, Map<string, Celebrant>>();
  for (const { code, name, zones } of countries) {
    for (const { tz, place } of zones) {
      const at = newYearIn(tz, year);
      const celebrants = byInstant.get(at) ?? new Map<string, Celebrant>();
      byInstant.set(at, celebrants);
      const existing = celebrants.get(code);
      if (existing?.place && place) existing.place += `, ${place}`;
      else if (!existing)
        celebrants.set(code, place ? { code, name, place } : { code, name });
    }
  }
  const moments = [...byInstant]
    .toSorted(([a], [b]) => a - b)
    .map(([at, celebrants]) => ({
      at,
      celebrants: [...celebrants.values()].toSorted((a, b) =>
        a.name.localeCompare(b.name),
      ),
    }));
  return { year, moments };
}

/** The season under way at `now`, or the next one once the finale has had its time on screen. */
export function seasonAt(now: number): Season {
  const season = buildSeason(new Date(now).getUTCFullYear());
  const last = season.moments.at(-1);
  if (last && now < last.at + FINALE_MS) return season;
  return buildSeason(season.year + 1);
}

export function phaseAt(moments: Moment[], now: number): Phase {
  const current = moments.findLast(({ at }) => at <= now);
  if (current && now < current.at + CELEBRATE_MS)
    return { kind: "celebrate", current };
  const next = moments.find(({ at }) => at > now);
  if (!next) return { kind: "done" };
  const remaining = next.at - now;
  if (remaining <= FINAL_MS) return { kind: "final", next };
  if (remaining <= WARNING_MS) return { kind: "warning", next };
  return { kind: "showcase", next };
}
