import { describe, expect, test } from "bun:test";
import { FACTS, factsOnVisit } from "../src/data/facts";
import { COUNTRIES, COUNTRY_BY_CODE } from "../src/data/countries";
import { makeQuiz, questionsFor } from "../src/quiz";
import { slotAt, SLOT_MS, type Slot } from "../src/rotation";
import { buildSeason } from "../src/schedule";

const season = buildSeason(2027);
const { moments } = season;
const next = moments.find(
  ({ at }) => at === Date.parse("2026-12-31T23:00:00Z"),
);
if (!next) throw new Error("No new year at 6pm Eastern");
const firstSlotStart = next.at - 60_000 - 115 * SLOT_MS;
const slots = Array.from({ length: 115 }, (_, i) =>
  slotAt(season, next, firstSlotStart + i * SLOT_MS + 1),
).filter((slot): slot is Slot => slot !== undefined);

describe("quiz slots", () => {
  test("every fifth slot is a quiz on the four countries before it", () => {
    expect(
      slots.flatMap((slot, i) => (slot.quizOn ? [i] : [])).slice(0, 3),
    ).toEqual([4, 9, 14]);
  });

  test("a quiz asks two 15-second questions about different countries", () => {
    const shown = slots.slice(5, 9).map(({ featured }) => featured.code);
    const quizStart = firstSlotStart + 9 * SLOT_MS;
    const rounds = [0, 14_999, 15_000, 29_999].map((elapsed) => {
      const slot = slotAt(season, next, quizStart + elapsed);
      return {
        startsAt: (slot?.startsAt ?? 0) - quizStart,
        endsAt: (slot?.endsAt ?? 0) - quizStart,
        about: slot?.quizOn?.map(({ code }) => code),
      };
    });
    const first = { startsAt: 0, endsAt: 15_000, about: shown.slice(0, 2) };
    const second = { startsAt: 15_000, endsAt: 30_000, about: shown.slice(2) };
    expect(rounds).toEqual([first, first, second, second]);
  });

  test("no country loses its turn to a quiz", () => {
    const shown = slots
      .filter(({ quizOn }) => !quizOn)
      .map(({ featured }) => featured.code);
    expect(shown).toEqual(
      expect.arrayContaining(next.celebrants.map(({ code }) => code)),
    );
  });
});

describe("makeQuiz", () => {
  const recent = slots.slice(0, 4).map(({ featured }) => featured);

  test("offers four different countries from one continent, including the answer", () => {
    for (let seed = 0; seed < 500; seed++) {
      const quiz = makeQuiz(recent, seed, () => true);
      expect(new Set(quiz?.options).size).toBe(4);
      expect(quiz?.options).toContain(quiz?.answer ?? "");
      const continents = quiz?.options.map(
        (code) => COUNTRY_BY_CODE.get(code)?.continent,
      );
      expect(new Set(continents).size).toBe(1);
    }
  });

  test("mixes the kinds of question evenly", () => {
    const kinds = Map.groupBy(
      Array.from({ length: 1_000 }, (_, seed) =>
        makeQuiz(recent, seed, () => true),
      ),
      (quiz) => quiz?.question.kind,
    );
    expect(kinds.size).toBe(4);
    for (const quizzes of kinds.values())
      expect(quizzes.length).toBeGreaterThan(150);
  });

  test("asks the same question again for the same seed", () => {
    expect(makeQuiz(recent, 7, () => true)).toEqual(
      makeQuiz(recent, 7, () => true),
    );
  });
});

test("every country has a question, and clues never name it", () => {
  for (const { code, name } of COUNTRIES) {
    const questions = questionsFor({ code, visit: 0 }, true);
    expect(questions.length).toBeGreaterThanOrEqual(2);
    for (const question of questions) {
      if ("clue" in question) expect(question.clue).not.toContain(name);
    }
  }
});

test("never asks about a fact that a neighbour could also claim", () => {
  const clues = questionsFor({ code: "UG", visit: 0 }, true).map((question) =>
    question.kind === "fact" ? question.clue : question.kind,
  );
  expect(clues).toEqual(["flag", "shape", "capital"]);
  expect(FACTS.get("UG")?.facts).toContain(
    "You can stand with one foot in each half of the world on the equator.",
  );
});

test("keeps the quiz marker out of the facts on screen", () => {
  const shown = [...FACTS.values()].flatMap(({ facts }) => facts);
  expect(shown.filter((fact) => fact.includes("~"))).toEqual([]);
});

describe("fact rotation", () => {
  const facts = FACTS.get("IS");
  if (!facts) throw new Error("No facts about Iceland");

  test("shows a different pair on each visit, then starts again", () => {
    expect(factsOnVisit(facts, 0)).toEqual(facts.facts.slice(0, 2));
    expect(factsOnVisit(facts, 1)).toEqual(facts.facts.slice(2, 4));
    expect(factsOnVisit(facts, 2)).toEqual(facts.facts.slice(0, 2));
  });

  test("a country's next turn on the tour is its next visit", () => {
    const first = slots[0]?.featured;
    const again = slots.find(
      ({ featured }, i) => i > 0 && featured.code === first?.code,
    )?.featured;
    expect(again?.visit).toBe((first?.visit ?? 0) + 1);
  });

  test("the quiz only asks about facts that were on screen", () => {
    for (const { code } of COUNTRIES) {
      for (const visit of [0, 1]) {
        const country = FACTS.get(code);
        const onScreen = country ? factsOnVisit(country, visit) : [];
        for (const question of questionsFor({ code, visit }, true)) {
          if (question.kind === "fact")
            expect(onScreen).toContain(question.clue);
        }
      }
    }
  });
});
