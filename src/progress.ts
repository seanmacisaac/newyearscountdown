import { COUNTRY_BY_CODE } from "./data/countries";
import type { Season } from "./schedule";

export type Progress = "waiting" | "partly" | "done";

/** How far each country has got; big ones cross into the new year a piece at a time. */
export function progressByCountry(
  { moments, crossings }: Pick<Season, "moments" | "crossings">,
  now: number,
): Map<string, Progress> {
  return new Map(
    moments.flatMap(({ at, celebrants }) =>
      celebrants.map(({ code }): [string, Progress] => {
        const times = crossings[code]?.map((crossing) => crossing.at) ?? [at];
        const crossed = times.filter((time) => time <= now).length;
        if (crossed === 0) return [code, "waiting"];
        return [code, crossed === times.length ? "done" : "partly"];
      }),
    ),
  );
}

/** Counts countries as celebrated from the moment we shout for them. */
export function tally(
  { moments }: Season,
  now: number,
): { celebrated: number; total: number } {
  const countries = moments.flatMap(({ at, celebrants }) =>
    celebrants
      .filter(({ code }) => !COUNTRY_BY_CODE.get(code)?.territory)
      .map(() => at),
  );
  return {
    celebrated: countries.filter((at) => at <= now).length,
    total: countries.length,
  };
}
