import { describe, expect, test } from "bun:test";
import { COUNTRIES } from "../src/data/countries";
import { makeRequestedQuiz, optionLabel } from "../src/quiz";
import { Requests } from "../src/requests";
import { slotAt, SLOT_MS } from "../src/rotation";
import { buildSeason } from "../src/schedule";

const season = buildSeason(2027);
const next = season.moments.find(
  ({ at }) => at === Date.parse("2026-12-31T23:00:00Z"),
);
if (!next) throw new Error("No new year at 6pm Eastern");
const start = next.at - 60_000 - 115 * SLOT_MS;
const during = (slot: number, elapsed = 1) => start + slot * SLOT_MS + elapsed;

function party() {
  const requests = new Requests();
  const at = (slot: number, elapsed?: number) =>
    requests.slotAt(season, next!, during(slot, elapsed));
  at(0);
  return { requests, at };
}

describe("requests", () => {
  test("a request takes the next slot, not the one on screen", () => {
    const { requests, at } = party();
    const before = at(0)?.featured.code;
    requests.add("JP", false);
    expect(at(0, 20_000)?.featured.code).toBe(before);
    expect(at(1)).toMatchObject({
      featured: { code: "JP" },
      startsAt: during(1, 0),
      endsAt: during(2, 0),
    });
    expect(at(1, 29_999)?.featured.code).toBe("JP");
    expect(at(2)).toEqual(slotAt(season, next, during(2)));
  });

  test("requests wait their turn, and asking twice doesn't add another", () => {
    const { requests, at } = party();
    for (const code of ["JP", "BR", "JP"]) requests.add(code, false);
    expect([at(1), at(2)].map((slot) => slot?.featured.code)).toEqual([
      "JP",
      "BR",
    ]);
    expect(requests.queue).toEqual([]);
  });

  test("a double click becomes one quiz, with both questions on that country", () => {
    const { requests, at } = party();
    requests.add("JP", false);
    requests.add("JP", false);
    requests.add("JP", true);
    expect(requests.queue).toEqual([{ code: "JP", quiz: true }]);
    for (const [elapsed, round] of [
      [1, 1],
      [14_999, 1],
      [15_000, 2],
    ] as const) {
      expect(at(1, elapsed)).toMatchObject({
        requestedRound: round,
        quizOn: [{ code: "JP" }],
      });
    }
    expect(at(2)?.requestedRound).toBeUndefined();
  });

  test("asking for the country on screen shows its other facts", () => {
    const { requests, at } = party();
    const shown = at(0)?.featured;
    requests.add(shown?.code ?? "", false);
    expect(at(1)?.featured).toMatchObject({
      code: shown?.code,
      visit: (shown?.visit ?? 0) + 1,
    });
  });

  test("the regular quiz asks about the requested country, not the one it replaced", () => {
    const { requests, at } = party();
    const replaced = slotAt(season, next, during(1))?.featured.code;
    requests.add("JP", false);
    for (const slot of [1, 2, 3]) at(slot);
    const asked = at(4)?.quizOn?.map(({ code }) => code);
    expect(asked).toContain("JP");
    expect(asked).not.toContain(replaced);
  });

  test("a request made in the last slot waits until after the celebration", () => {
    const { requests } = party();
    requests.slotAt(season, next, during(114));
    requests.add("JP", false);
    requests.slotAt(season, next, during(114, 29_999));
    expect(requests.queue).toHaveLength(1);
    const later = season.moments[season.moments.indexOf(next) + 1];
    if (!later) throw new Error("No later new year");
    const slot = requests.slotAt(season, later, next.at + 90_001);
    expect(slot?.featured.code).toBe("JP");
  });

  test("ignores places on the map that aren't in the countdown", () => {
    const { requests } = party();
    requests.add("AQ", false);
    expect(requests.queue).toEqual([]);
  });
});

test("every country can be asked for a quiz, and the second question names no answer", () => {
  for (const { code, name } of COUNTRIES) {
    const showing = { code, name, at: 0, visit: 0 };
    for (let seed = 0; seed < 20; seed++) {
      const first = makeRequestedQuiz(showing, 1, seed, () => true);
      const second = makeRequestedQuiz(showing, 2, seed, () => true);
      expect(first?.question.kind).not.toBe("capital");
      expect(second?.question.prompt).toContain(name);
      for (const quiz of [first, second]) {
        if (!quiz) throw new Error(`No quiz for ${name}`);
        const labels = quiz.options.map((option) =>
          optionLabel(quiz.question, option),
        );
        expect(quiz.options).toContain(code);
        expect(new Set(labels).size).toBe(4);
        expect(labels).not.toContain("");
        if (quiz === second)
          expect(labels[quiz.options.indexOf(code)]).not.toContain(name);
      }
    }
  }
});
