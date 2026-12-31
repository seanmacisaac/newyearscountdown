import {
  CELEBRATE_MS,
  WARNING_MS,
  type Celebrant,
  type Moment,
  type Season,
} from "./schedule";

export const SLOT_MS = 30_000;
const SLOTS_PER_QUIZ = 5;
const QUIZ_ROUND_MS = SLOT_MS / 2;
const MIN_POOL = 24;
const HOUR = 3_600_000;

export interface Featured extends Celebrant {
  at: number;
}

export interface Showing extends Featured {
  /** Goes up by one each time the country comes round again, so each visit can show different facts. */
  visit: number;
}

export interface Slot {
  index: number;
  startsAt: number;
  endsAt: number;
  featured: Showing;
  /** Set when this is a quiz question: the countries it may be about, all shown since the last quiz. */
  quizOn?: Showing[];
}

/**
 * The countries up next, topped up from later new years so a lone Nepal doesn't loop for 15 minutes,
 * then those already celebrated that still have a time zone to go.
 */
export function featuredPool(
  { moments, crossings }: Season,
  next: Moment,
): Featured[] {
  const pool = new Map<string, Featured>();
  for (const { at, celebrants } of moments) {
    if (at < next.at) continue;
    if (at > next.at && pool.size >= MIN_POOL) break;
    for (const celebrant of celebrants) {
      if (!pool.has(celebrant.code))
        pool.set(celebrant.code, { ...celebrant, at });
    }
  }
  const celebrated = moments.filter(({ at }) => at < next.at);
  // Measured from the last celebration, not from now, so the pool holds still between celebrations.
  const since = celebrated.at(-1)?.at ?? next.at;
  const stillCrossing = celebrated
    .flatMap(({ at, celebrants }) =>
      celebrants.map((celebrant) => ({ ...celebrant, at })),
    )
    .filter(({ code }) => crossings[code]?.some(({ at }) => at > since));
  return [...pool.values(), ...stillCrossing];
}

/**
 * Which country is on screen at `now`. Slots are laid out backwards from the one-minute warning,
 * so the last one always gets its full time, and a reloaded page picks up where it left off.
 * A quiz slot comes back as two halves, one per question, each about different countries.
 */
export function slotAt(
  season: Season,
  next: Moment,
  now: number,
): Slot | undefined {
  const { moments } = season;
  const pool = featuredPool(season, next);
  const previous = moments.findLast(({ at }) => at < next.at);
  const opensAt = previous ? previous.at + CELEBRATE_MS : next.at - HOUR;
  const closesAt = next.at - WARNING_MS;
  const slotCount = Math.ceil((closesAt - opensAt) / SLOT_MS);
  const slotsToGo = Math.ceil((closesAt - now) / SLOT_MS);
  const index = slotCount - slotsToGo;
  const quizzesSoFar = Math.floor(index / SLOTS_PER_QUIZ);
  const position = index - quizzesSoFar;
  // Countries stay in the tour from one new year to the next, so each new year starts one visit on.
  const firstVisit = moments.indexOf(next);
  const featuredAt = (i: number): Showing | undefined => {
    const country = pool.at(i % pool.length);
    return (
      country && { ...country, visit: firstVisit + Math.floor(i / pool.length) }
    );
  };
  const featured = featuredAt(position);
  if (!featured) return undefined;
  const endsAt = closesAt - (slotsToGo - 1) * SLOT_MS;
  const slot = { index, startsAt: endsAt - SLOT_MS, endsAt, featured };
  if (index - quizzesSoFar * SLOTS_PER_QUIZ !== SLOTS_PER_QUIZ - 1) return slot;
  const secondRoundAt = slot.startsAt + QUIZ_ROUND_MS;
  const isSecondRound = now >= secondRoundAt;
  const recent = (isSecondRound ? [2, 1] : [4, 3]).map((back) =>
    featuredAt(position - back),
  );
  return {
    ...slot,
    startsAt: isSecondRound ? secondRoundAt : slot.startsAt,
    endsAt: isSecondRound ? endsAt : secondRoundAt,
    quizOn: recent.filter((country) => country !== undefined),
  };
}
