import {
  makeQuiz,
  makeRequestedQuiz,
  optionLabel,
  type Question,
} from "../quiz";
import type { Showing, Slot } from "../rotation";
import { flag, h } from "./dom";
import { drawOutline, hasClearShape, type Shapes } from "./map";
import type { Sounds } from "./sounds";
import type { View } from "./view";

const THINKING_MS = 10_000;
const LETTERS = ["A", "B", "C", "D"];
const OUTLINE_COLOUR = "#ff5d8f";

function clueElement(
  question: Question,
  answer: string,
  canvas: HTMLCanvasElement,
): HTMLElement {
  switch (question.kind) {
    case "flag":
    case "whichCapital":
    case "whichAnimal":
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
  recent: Showing[],
  shapes: Shapes | undefined,
  sounds: Sounds,
): View | undefined {
  const seed = Math.floor(slot.startsAt / 1_000);
  const isClear = (code: string) =>
    shapes !== undefined && hasClearShape(shapes, code);
  const [subject] = recent;
  const quiz =
    slot.requestedRound && subject
      ? makeRequestedQuiz(subject, slot.requestedRound, seed, isClear)
      : makeQuiz(recent, seed, isClear);
  if (!quiz) return undefined;
  const { question, answer, options } = quiz;
  const canvas = h("canvas");
  const rows = options.map((code, i) =>
    h("li", {}, h("b", {}, LETTERS[i]), optionLabel(question, code)),
  );
  const heading = h("h2", {}, `Quiz time! ${question.prompt}`);
  let revealed = false;
  let chosen: number | undefined;
  rows.forEach((row, i) =>
    row.addEventListener("click", () => {
      if (revealed) return;
      chosen = i;
      rows.forEach((other) => other.classList.toggle("chosen", other === row));
    }),
  );
  const showVerdict = (isRight: boolean) => {
    // Holding the height keeps the clue from jumping when a long question makes way.
    heading.style.minHeight = `${heading.offsetHeight}px`;
    heading.textContent = isRight ? "You got it! 🎉" : "Good try!";
  };

  return {
    element: h(
      "article",
      { className: "quiz" },
      heading,
      h("div", { className: "clue" }, clueElement(question, answer, canvas)),
      h("ul", { className: "options" }, ...rows),
    ),
    update: (now) => {
      if (revealed || now < slot.startsAt + THINKING_MS) return;
      revealed = true;
      rows.forEach((row, i) => {
        const isRight = options[i] === answer;
        row.classList.add(isRight ? "right" : "wrong");
        if (isRight) row.append(flag(answer, optionLabel(question, answer)));
      });
      if (chosen !== undefined) showVerdict(options[chosen] === answer);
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
