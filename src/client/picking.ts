import { COUNTRY_BY_CODE } from "../data/countries";
import { h } from "./dom";
import { countryAt, type Shapes } from "./map";

/** Long enough to aim, short enough that a mouse left on the map doesn't hide the list all night. */
const ENLARGED_MS = 5_000;

/** Calls `pick` when a country is clicked, by name, by flag or on either map. */
export function listenForPicks(
  element: HTMLElement,
  shapes: Shapes | undefined,
  pick: (code: string, quiz: boolean) => void,
): void {
  const label = h("div", { className: "map-label", hidden: true });
  element.append(label);
  let shrinkTimer = 0;

  const codeAt = (event: MouseEvent): string | undefined => {
    const { target } = event;
    if (target instanceof HTMLCanvasElement) {
      return (
        shapes &&
        countryAt(target, shapes, event, (code) => COUNTRY_BY_CODE.has(code))
      );
    }
    if (!(target instanceof Element)) return undefined;
    return target.closest<HTMLElement>("[data-code]")?.dataset.code;
  };
  const settle = () => {
    label.hidden = true;
    element.querySelector(".enlarged")?.classList.remove("enlarged");
  };

  element.addEventListener("click", (event) => {
    const code = codeAt(event);
    if (code) pick(code, false);
  });
  element.addEventListener("dblclick", (event) => {
    const code = codeAt(event);
    if (code) pick(code, true);
  });
  element.addEventListener("pointermove", (event) => {
    clearTimeout(shrinkTimer);
    const { target: canvas } = event;
    if (!(canvas instanceof HTMLCanvasElement)) return settle();
    if (canvas.matches(".world")) canvas.classList.add("enlarged");
    shrinkTimer = window.setTimeout(settle, ENLARGED_MS);
    const code = codeAt(event);
    canvas.style.cursor = code ? "pointer" : "";
    label.hidden = !code;
    label.textContent = (code && COUNTRY_BY_CODE.get(code)?.name) ?? "";
    label.style.left = `${event.clientX}px`;
    label.style.top = `${event.clientY}px`;
  });
  element.addEventListener("pointerleave", settle);
}
