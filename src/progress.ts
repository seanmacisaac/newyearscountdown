import { COUNTRY_BY_CODE } from "./data/countries";
import type { Moment } from "./schedule";

export type Progress = "waiting" | "done";

export function progressByCountry(
  moments: Moment[],
  now: number,
): Map<string, Progress> {
  return new Map(
    moments.flatMap(({ at, celebrants }) =>
      celebrants.map(
        ({ code }) => [code, at <= now ? "done" : "waiting"] as const,
      ),
    ),
  );
}

export function tally(progress: Map<string, Progress>): {
  celebrated: number;
  total: number;
} {
  const countries = [...progress].filter(
    ([code]) => !COUNTRY_BY_CODE.get(code)?.territory,
  );
  return {
    celebrated: countries.filter(([, state]) => state === "done").length,
    total: countries.length,
  };
}
