import { COUNTRY_BY_CODE } from "../data/countries";
import { makeQuiz, type Question } from "../quiz";
import type { Featured, Slot } from "../rotation";
import { flag, h } from "./dom";
import { drawOutline, hasClearShape, type Shapes } from "./map";
import type { Sounds } from "./sounds";
import type { View } from "./view";

const THINKING_MS = 15_000;
const LETTERS = ["A", "B", "C", "D"];
const OUTLINE_COLOUR = "#ff5d8f";

const nameOf = (code: string): string =>
  COUNTRY_BY_CODE.get(code)?.name ?? code;

function clueElement(
  question: Question,
  answer: string,
  canvas: HTMLCanvasElement,
): HTMLElement {
  switch (question.kind) {
    case "flag":
      return flag(answer, "a mystery country");
    case "shape":
      return canvas;
    case "capital":
    case "fact":
      return h("p", {}, question.clue);
  }
}

export function quizView(
  slot: Slot,
  recent: Featured[],
  shapes: Shapes | undefined,
  sounds: Sounds,
): View | undefined {
  const seed = Math.floor(slot.startsAt / 1_000);
  const quiz = makeQuiz(
    recent,
    seed,
    (code) => shapes !== undefined && hasClearShape(shapes, code),
  );
  if (!quiz) return undefined;
  const { question, answer, options } = quiz;
  const canvas = h("canvas");
  const rows = options.map((code, i) =>
    h("li", {}, h("b", {}, LETTERS[i]), nameOf(code)),
  );
  let revealed = false;

  return {
    element: h(
      "article",
      { className: "quiz" },
      h("h2", {}, `Quiz time! ${question.prompt}`),
      h("div", { className: "clue" }, clueElement(question, answer, canvas)),
      h("ul", { className: "options" }, ...rows),
    ),
    update: (now) => {
      if (revealed || now < slot.startsAt + THINKING_MS) return;
      revealed = true;
      rows.forEach((row, i) => {
        const isRight = options[i] === answer;
        row.classList.add(isRight ? "right" : "wrong");
        if (isRight) row.append(flag(answer, nameOf(answer)));
      });
      sounds.quizReveal();
    },
    layout: () => {
      if (shapes && question.kind === "shape")
        drawOutline(canvas, shapes, answer, OUTLINE_COLOUR);
    },
    mounted: () => {
      if (shapes && question.kind === "shape")
        drawOutline(canvas, shapes, answer, OUTLINE_COLOUR);
    },
  };
}
