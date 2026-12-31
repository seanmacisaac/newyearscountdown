import { FACTS } from "../data/facts";
import { progressByCountry, tally } from "../progress";
import { slotAt, type Featured, type Slot } from "../rotation";
import type { Celebrant, Moment, Season } from "../schedule";
import { formatCountdown, formatTime } from "./clock";
import { celebrantRow, fitList, flag, h } from "./dom";
import { drawWorld, flyTo, type Shapes } from "./map";
import type { View } from "./view";

const LATER_MOMENTS_SHOWN = 3;
const LONG_NAME = 18;
const COLOURS = {
  waiting: "#5560a8",
  partly: "#b98f3e",
  done: "#ffd166",
  other: "#474f86",
  featured: "#ff5d8f",
};

const nameWithPlace = ({ name, place }: Celebrant): string =>
  place ? `${name} (${place})` : name;

const detail = (label: string, value: string): HTMLElement =>
  h("div", {}, h("dt", {}, label), h("dd", {}, value));

function featureView(
  { code, name, place, at }: Featured,
  shapes: Shapes | undefined,
  fill: (code: string) => string,
): View {
  const facts = FACTS.get(code);
  const canvas = h("canvas", { className: "locator" });
  let stopFlight = () => {};
  let mountedAt = 0;
  const fly = (elapsed: number) => {
    if (!shapes) return;
    stopFlight();
    stopFlight = flyTo(
      canvas,
      shapes,
      code,
      (other) => (other === code ? COLOURS.featured : fill(other)),
      COLOURS.featured,
      elapsed,
    );
  };
  return {
    element: h(
      "article",
      { className: "feature" },
      h(
        "header",
        {},
        flag(code, name),
        h(
          "div",
          {},
          h(
            "p",
            { className: "eyebrow" },
            `New year at ${formatTime(at)}${place ? ` · ${place}` : ""}`,
          ),
          h("h2", { className: name.length > LONG_NAME ? "long" : "" }, name),
          facts && h("p", { className: "greeting" }, `“${facts.greeting}”`),
        ),
      ),
      facts &&
        h(
          "dl",
          {},
          detail("Capital", facts.capital),
          detail("People", facts.population),
          detail("Language", facts.language),
          detail("Animal", `${facts.animalEmoji} ${facts.animal}`),
        ),
      h(
        "div",
        { className: "explore" },
        h(
          "ul",
          { className: "facts" },
          ...(facts?.facts ?? []).map((fact) => h("li", {}, fact)),
        ),
        canvas,
      ),
    ),
    mounted: () => {
      mountedAt = performance.now();
      fly(0);
    },
    layout: () => {
      if (mountedAt) fly(performance.now() - mountedAt);
    },
    dispose: () => stopFlight(),
  };
}

export function showcaseView(
  { year, moments }: Season,
  next: Moment,
  now: number,
  shapes: Shapes | undefined,
): View {
  const progress = progressByCountry(moments, now);
  const { celebrated, total } = tally(progress);
  const fill = (code: string) => COLOURS[progress.get(code) ?? "other"];

  const time = h("div", { className: "countdown" });
  const list = h(
    "ul",
    { className: "celebrants" },
    ...next.celebrants.map((celebrant) => {
      const row = celebrantRow(celebrant);
      row.dataset.code = celebrant.code;
      return row;
    }),
  );
  const world = h("canvas", { className: "world" });
  const later = moments
    .filter(({ at }) => at > next.at)
    .slice(0, LATER_MOMENTS_SHOWN);
  const panel = h("div", { className: "panel" });
  const slotBar = h("div", { className: "slot-bar" });

  let slot: Slot | undefined;
  let feature: View | undefined;

  return {
    element: h(
      "section",
      { className: "showcase" },
      h(
        "aside",
        {},
        h(
          "p",
          { className: "eyebrow" },
          `Next new year · ${formatTime(next.at)}`,
        ),
        time,
        list,
        h(
          "div",
          { className: "laters" },
          ...later.map(({ at, celebrants }) =>
            h(
              "p",
              {},
              h("b", {}, formatTime(at)),
              ` ${celebrants.map(nameWithPlace).join(", ")}`,
            ),
          ),
        ),
        world,
        h(
          "p",
          { className: "tally" },
          `🎉 ${celebrated} of ${total} countries have reached ${year}`,
        ),
      ),
      h("div", { className: "stage-right" }, panel, slotBar),
    ),
    update: (at) => {
      time.textContent = formatCountdown(next.at - at);
      const current = slotAt(moments, next, at);
      if (!current) return;
      slotBar.style.width = `${Math.min(100, ((at - current.startsAt) / (current.endsAt - current.startsAt)) * 100)}%`;
      if (current.index === slot?.index) return;
      slot = current;
      feature?.dispose?.();
      feature = featureView(current.featured, shapes, fill);
      panel.replaceChildren(feature.element);
      feature.mounted?.();
      for (const row of list.querySelectorAll("li")) {
        row.classList.toggle(
          "active",
          row.dataset.code === current.featured.code,
        );
      }
    },
    layout: () => {
      fitList(list);
      if (shapes) drawWorld(world, shapes, fill);
      feature?.layout?.();
    },
    dispose: () => feature?.dispose?.(),
  };
}
