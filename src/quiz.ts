import { COUNTRIES, COUNTRY_BY_CODE } from "./data/countries";
import { FACTS, factsOnVisit } from "./data/facts";
import type { Showing } from "./rotation";

export type Question =
  | { kind: "flag"; prompt: string }
  | { kind: "shape"; prompt: string }
  | { kind: "capital" | "fact"; prompt: string; clue: string }
  | { kind: "whichCapital" | "whichAnimal"; prompt: string };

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

const mentions = (name: string, clue: string): boolean =>
  name.split(" ").some((word) => word.length > 3 && clue.includes(word));

const capitalOf = (code: string): string =>
  FACTS.get(code)?.capital.replace(/ \(.*$/, "") ?? "";

const animalOf = (code: string): string => {
  const facts = FACTS.get(code);
  return facts ? `${facts.animalEmoji} ${facts.animal}` : "";
};

/** What to write on an answer: a country's name, unless the question already gave that. */
export function optionLabel({ kind }: Question, code: string): string {
  if (kind === "whichCapital") return capitalOf(code);
  if (kind === "whichAnimal") return animalOf(code);
  return COUNTRY_BY_CODE.get(code)?.name ?? code;
}

/** The questions that can fairly be asked about a country, without naming it, after a visit. */
export function questionsFor(
  { code, visit }: Pick<Showing, "code" | "visit">,
  hasClearShape: boolean,
): Question[] {
  const country = COUNTRY_BY_CODE.get(code);
  const facts = FACTS.get(code);
  if (!country || !facts) return [];
  const givesItAway = (clue: string) => mentions(country.name, clue);
  const questions: Question[] = [
    { kind: "flag", prompt: "Whose flag is this?" },
  ];
  if (hasClearShape)
    questions.push({ kind: "shape", prompt: "Which country has this shape?" });
  const capital = capitalOf(code);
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

function neighbours(code: string): string[] {
  const continent = COUNTRY_BY_CODE.get(code)?.continent;
  return COUNTRIES.filter(
    (country) =>
      country.continent === continent &&
      country.code !== code &&
      !country.territory,
  ).map((country) => country.code);
}

/** Picks a kind of question first, so kinds with several candidates don't crowd out the rest. */
function ask(
  answer: string,
  questions: Question[],
  random: () => number,
): Quiz | undefined {
  const kind = shuffle(
    [...new Set(questions.map((question) => question.kind))],
    random,
  )[0];
  const question = shuffle(
    questions.filter((candidate) => candidate.kind === kind),
    random,
  )[0];
  if (!question) return undefined;
  const labels = new Set([optionLabel(question, answer)]);
  const others = shuffle(neighbours(answer), random).filter((code) => {
    const label = optionLabel(question, code);
    if (labels.has(label)) return false;
    labels.add(label);
    return true;
  });
  const options = shuffle(
    [answer, ...others.slice(0, OPTION_COUNT - 1)],
    random,
  );
  return { question, answer, options };
}

export function makeQuiz(
  recent: Showing[],
  seed: number,
  hasClearShape: (code: string) => boolean,
): Quiz | undefined {
  const random = randomFrom(seed);
  const subject = shuffle(recent, random)[0];
  if (!subject) return undefined;
  const { code } = subject;
  return ask(code, questionsFor(subject, hasClearShape(code)), random);
}

/**
 * Two questions about one country. The first answer names it, so the second asks something else,
 * and the first leaves the capital alone in case that's what comes next.
 */
export function makeRequestedQuiz(
  subject: Showing,
  round: 1 | 2,
  seed: number,
  hasClearShape: (code: string) => boolean,
): Quiz | undefined {
  const { code, name } = subject;
  const random = randomFrom(seed);
  if (round === 1) {
    const questions = questionsFor(subject, hasClearShape(code));
    return ask(
      code,
      questions.filter(({ kind }) => kind !== "capital"),
      random,
    );
  }
  const followUps: Question[] = [
    { kind: "whichCapital", prompt: `What is the capital of ${name}?` },
    { kind: "whichAnimal", prompt: `Which animal goes with ${name}?` },
  ];
  const fair = followUps.filter(
    (question) => !mentions(name, optionLabel(question, code)),
  );
  return ask(code, fair.length > 0 ? fair : followUps, random);
}
