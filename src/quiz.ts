import { COUNTRIES, COUNTRY_BY_CODE } from "./data/countries";
import { FACTS, factsOnVisit } from "./data/facts";
import type { Showing } from "./rotation";

export type Question =
  | { kind: "flag"; prompt: string }
  | { kind: "shape"; prompt: string }
  | { kind: "capital" | "fact"; prompt: string; clue: string };

export interface Quiz {
  question: Question;
  answer: string;
  /** Country codes in the order to show them. */
  options: string[];
}

const OPTION_COUNT = 4;

/** A small repeatable generator (mulberry32), so a reloaded page shows the same question. */
function randomFrom(seed: number): () => number {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  return items
    .map((item) => ({ item, order: random() }))
    .toSorted((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

/** The questions that can fairly be asked about a country, without naming it, after a visit. */
export function questionsFor(
  { code, visit }: Pick<Showing, "code" | "visit">,
  hasClearShape: boolean,
): Question[] {
  const country = COUNTRY_BY_CODE.get(code);
  const facts = FACTS.get(code);
  if (!country || !facts) return [];
  const givesItAway = (clue: string) =>
    country.name
      .split(" ")
      .some((word) => word.length > 3 && clue.includes(word));
  const questions: Question[] = [
    { kind: "flag", prompt: "Whose flag is this?" },
  ];
  if (hasClearShape)
    questions.push({ kind: "shape", prompt: "Which country has this shape?" });
  const capital = facts.capital.replace(/ \(.*$/, "");
  if (!capital.includes(",") && !givesItAway(capital)) {
    questions.push({
      kind: "capital",
      prompt: "Which country has this capital?",
      clue: capital,
    });
  }
  for (const clue of factsOnVisit(facts, visit)) {
    if (facts.quizFacts.includes(clue) && !givesItAway(clue))
      questions.push({ kind: "fact", prompt: "Which country is this?", clue });
  }
  return questions;
}

export function makeQuiz(
  recent: Showing[],
  seed: number,
  hasClearShape: (code: string) => boolean,
): Quiz | undefined {
  const random = randomFrom(seed);
  const subject = shuffle(recent, random)[0];
  if (!subject) return undefined;
  const answer = subject.code;
  const questions = questionsFor(subject, hasClearShape(answer));
  const kind = shuffle(
    [...new Set(questions.map((question) => question.kind))],
    random,
  )[0];
  const question = shuffle(
    questions.filter((candidate) => candidate.kind === kind),
    random,
  )[0];
  if (!question) return undefined;
  const continent = COUNTRY_BY_CODE.get(answer)?.continent;
  const others = COUNTRIES.filter(
    (country) =>
      country.continent === continent &&
      country.code !== answer &&
      !country.territory,
  ).map(({ code }) => code);
  const options = shuffle(
    [answer, ...shuffle(others, random).slice(0, OPTION_COUNT - 1)],
    random,
  );
  return { question, answer, options };
}
