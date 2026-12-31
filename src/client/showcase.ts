import { COUNTRY_BY_CODE } from "../data/countries";
import { FACTS, factsOnVisit } from "../data/facts";
import { progressByCountry, tally } from "../progress";
import type { Request, Requests } from "../requests";
import type { Featured, Showing, Slot } from "../rotation";
import type { Celebrant, Crossing, Moment, Season } from "../schedule";
import { formatCountdown, formatTime } from "./clock";
import { celebrantRow, fitList, flag, h } from "./dom";
import { drawWorld, flyTo, type Shapes } from "./map";
import { listenForPicks } from "./picking";
import type { Sounds } from "./sounds";
import { quizView } from "./quiz-view";
import type { View } from "./view";

const LATER_MOMENTS_SHOWN = 3;
const LONG_NAME = 18;
const REQUESTS_SHOWN = 2;
const CROWDED_CROSSINGS = 8;
const COLOURS = {
  waiting: "#5560a8",
  partly: "#b98f3e",
  done: "#ffd166",
  other: "#474f86",
  featured: "#ff5d8f",
};

/** Territories that use another country's anthem on official occasions. */
const ANTHEM_SHARED_WITH: Record<string, string> = {
  AS: "US",
  BM: "GB",
  HK: "CN",
  NC: "FR",
  PF: "FR",
};

const nameWithPlace = ({ name, place }: Celebrant): string =>
  place ? `${name} (${place})` : name;

function laterName(celebrant: Celebrant): HTMLElement {
  const name = h("span", {}, nameWithPlace(celebrant));
  name.dataset.code = celebrant.code;
  return name;
}

/** Keeps a quiz country secret, so whoever asked for it can test everyone else. */
const requestLabel = ({ code, quiz }: Request): HTMLElement => {
  const name = COUNTRY_BY_CODE.get(code)?.name ?? code;
  return quiz
    ? h("span", {}, "❓ Quiz")
    : h("span", {}, flag(code, name), ` ${name}`);
};

const detail = (label: string, value: string): HTMLElement =>
  h("div", {}, h("dt", {}, label), h("dd", {}, value));

const crossingStrip = (crossings: Crossing[], now: number): HTMLElement =>
  h(
    "ol",
    {
      className:
        crossings.length > CROWDED_CROSSINGS
          ? "crossings crowded"
          : "crossings",
    },
    ...crossings.map(({ at, places }) =>
      h(
        "li",
        { className: at <= now ? "crossed" : "" },
        h("b", {}, formatTime(at).replace(":00", "")),
        h("span", {}, places.join(", ")),
      ),
    ),
  );

function headingFor(
  { place, at }: Featured,
  crossings: Crossing[] | undefined,
  now: number,
): string {
  if (at > now)
    return `New year at ${formatTime(at)}${place ? ` · ${place}` : ""}`;
  const next = crossings?.find((crossing) => crossing.at > now);
  if (!crossings) return "Already in the new year!";
  if (!next) return "All the way across!";
  return `Still crossing! Next at ${formatTime(next.at)} · ${next.places.join(", ")}`;
}

function featureView(
  featured: Showing,
  crossings: Crossing[] | undefined,
  now: number,
  shapes: Shapes | undefined,
  fill: (code: string) => string,
  sounds: Sounds,
  elapsed: number,
): View {
  const { code, name } = featured;
  const facts = FACTS.get(code);
  const heading = headingFor(featured, crossings, now);
  const nowPlaying = h(
    "span",
    { className: "now-playing", hidden: true },
    "🎵 National anthem",
  );
  const canvas = h("canvas", { className: "locator" });
  let stopFlight = () => {};
  let mountedAt = 0;
  const fly = (flightTime: number) => {
    if (!shapes) return;
    stopFlight();
    stopFlight = flyTo(
      canvas,
      shapes,
      code,
      (other) => (other === code ? COLOURS.featured : fill(other)),
      COLOURS.featured,
      flightTime,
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
          h("p", { className: "eyebrow" }, heading),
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
      crossings && crossingStrip(crossings, now),
      h(
        "div",
        { className: "explore" },
        h(
          "ul",
          { className: "facts" },
          ...(facts ? factsOnVisit(facts, featured.visit) : []).map((fact) =>
            h("li", {}, fact),
          ),
        ),
        h("div", { className: "map-frame" }, canvas, nowPlaying),
      ),
    ),
    mounted: () => {
      mountedAt = performance.now();
      void sounds
        .playMusic(ANTHEM_SHARED_WITH[code] ?? code, elapsed / 1_000)
        .then((playing) => {
          nowPlaying.hidden = !playing;
        });
      fly(0);
    },
    layout: () => {
      if (mountedAt) fly(performance.now() - mountedAt);
    },
    dispose: () => {
      stopFlight();
      sounds.stopMusic();
    },
  };
}

export function showcaseView(
  season: Season,
  next: Moment,
  now: number,
  shapes: Shapes | undefined,
  sounds: Sounds,
  requests: Requests,
): View {
  const { year, moments, crossings } = season;
  let progress = progressByCountry(season, now);
  const { celebrated, total } = tally(season, now);
  const fill = (code: string) => COLOURS[progress.get(code) ?? "other"];

  const time = h("div", { className: "countdown" });
  const list = h(
    "ul",
    { className: "celebrants" },
    ...next.celebrants.map(celebrantRow),
  );
  const world = h("canvas", { className: "world" });
  const later = moments
    .filter(({ at }) => at > next.at)
    .slice(0, LATER_MOMENTS_SHOWN);
  const panel = h("div", { className: "panel" });
  const slotBar = h("div", { className: "slot-bar" });

  let slot: Slot | undefined;
  let feature: View | undefined;

  const tallyLine = h(
    "p",
    { className: "tally" },
    `🎉 ${celebrated} of ${total} countries have reached ${year}`,
  );
  const upNext = h("p", { className: "up-next", hidden: true });
  const showQueue = () => {
    const { queue } = requests;
    tallyLine.hidden = queue.length > 0;
    upNext.hidden = queue.length === 0;
    upNext.replaceChildren(
      "Up next: ",
      ...queue.slice(0, REQUESTS_SHOWN).map(requestLabel),
      queue.length > REQUESTS_SHOWN ? `+${queue.length - REQUESTS_SHOWN}` : "",
    );
  };
  showQueue();

  const element = h(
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
            " ",
            ...celebrants.flatMap((celebrant, i) => [
              i > 0 && ", ",
              laterName(celebrant),
            ]),
          ),
        ),
      ),
      world,
      tallyLine,
      upNext,
    ),
    h("div", { className: "stage-right" }, panel, slotBar),
  );
  listenForPicks(element, shapes, (code, quiz) => {
    requests.add(code, quiz);
    showQueue();
  });

  return {
    element,
    update: (at) => {
      time.textContent = formatCountdown(next.at - at);
      const current = requests.slotAt(season, next, at);
      if (!current) return;
      slotBar.style.width = `${Math.min(100, ((at - current.startsAt) / (current.endsAt - current.startsAt)) * 100)}%`;
      if (current.startsAt === slot?.startsAt) {
        feature?.update?.(at);
        return;
      }
      slot = current;
      showQueue();
      progress = progressByCountry(season, at);
      if (shapes && world.isConnected) drawWorld(world, shapes, fill);
      feature?.dispose?.();
      feature =
        (current.quizOn && quizView(current, current.quizOn, shapes, sounds)) ??
        featureView(
          current.featured,
          crossings[current.featured.code],
          at,
          shapes,
          fill,
          sounds,
          at - current.startsAt,
        );
      panel.replaceChildren(feature.element);
      feature.mounted?.();
      for (const row of list.querySelectorAll("li")) {
        const isShown =
          !current.quizOn && row.dataset.code === current.featured.code;
        row.classList.toggle("active", isShown);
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
