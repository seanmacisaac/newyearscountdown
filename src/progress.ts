import { COUNTRY_BY_CODE } from "./data/countries";
import type { Moment } from "./schedule";

export type Progress = "waiting" | "partly" | "done";

/** How far each country has got; big ones cross into the new year a piece at a time. */
export function progressByCountry(
  moments: Moment[],
  now: number,
): Map<string, Progress> {
  const progress = new Map<string, Progress>();
  for (const { at, celebrants } of moments) {
    for (const { code } of celebrants) {
      const before = progress.get(code);
      if (at <= now) progress.set(code, "done");
      else if (before === undefined) progress.set(code, "waiting");
      else if (before === "done") progress.set(code, "partly");
    }
  }
  return progress;
}

export function tally(progress: Map<string, Progress>): {
  celebrated: number;
  total: number;
} {
  const countries = [...progress].filter(
    ([code]) => !COUNTRY_BY_CODE.get(code)?.territory,
  );
  return {
    celebrated: countries.filter(([, state]) => state !== "waiting").length,
    total: countries.length,
  };
}
