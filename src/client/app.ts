import { phaseAt, type Moment, type Phase, type Season } from "../schedule";
import {
  createClock,
  formatCountdown,
  formatTime,
  parseTimestamp,
} from "./clock";
import { celebrantRow, fitList, h } from "./dom";
import { startFireworks } from "./fireworks";
import { Sounds } from "./sounds";

const TICK_MS = 100;
/** A sound this late (after a sleep or a stalled tab) would only confuse people. */
const MAX_SOUND_LATENESS_MS = 3_000;
const REHEARSAL_LEAD_MS = 75_000;
const LATER_MOMENTS_SHOWN = 4;

const stage = document.querySelector<HTMLElement>("#stage");
if (!stage) throw new Error("#stage is missing from index.html");

const requestedTime = new URLSearchParams(location.search).get("now");
const startAt =
  requestedTime === null ? undefined : parseTimestamp(requestedTime);
const clock = createClock(startAt);
const sounds = new Sounds();

const phaseKey = (phase: Phase): string => {
  if (phase.kind === "done") return phase.kind;
  return `${phase.kind}:${phase.kind === "celebrate" ? phase.current.at : phase.next.at}`;
};

const celebrantList = (moment: Moment, className: string): HTMLElement =>
  h("ul", { className }, ...moment.celebrants.map(celebrantRow));

interface View {
  element: HTMLElement;
  update?: (now: number) => void;
  /** Runs once on screen and again whenever the window changes size. */
  layout?: () => void;
  mounted?: () => void;
  dispose?: () => void;
}

function showcaseView({ moments }: Season, next: Moment): View {
  const time = h("div", { className: "countdown" });
  const list = celebrantList(next, "celebrants");
  const later = moments
    .filter(({ at }) => at > next.at)
    .slice(0, LATER_MOMENTS_SHOWN);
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
        ...later.map(({ at, celebrants }) =>
          h(
            "p",
            { className: "later" },
            h("b", {}, formatTime(at)),
            ` ${celebrants.map(({ name }) => name).join(", ")}`,
          ),
        ),
      ),
      list,
    ),
    update: (now) => {
      time.textContent = formatCountdown(next.at - now);
    },
    layout: () => fitList(list),
  };
}

function countdownView(kind: "warning" | "final", next: Moment): View {
  const time = h("div", { className: "digits" });
  const list = celebrantList(next, "celebrants");
  const heading = kind === "warning" ? "Almost time!" : "Get ready to shout!";
  return {
    element: h(
      "section",
      { className: `big ${kind}` },
      h("header", {}, h("h1", {}, heading), time),
      list,
    ),
    update: (now) => {
      const seconds = String(Math.ceil((next.at - now) / 1_000));
      if (time.textContent === seconds) return;
      time.textContent = seconds;
      time.getAnimations().forEach((animation) => animation.cancel());
      time.animate([{ transform: "scale(1.35)" }, { transform: "scale(1)" }], {
        duration: 450,
        easing: "ease-out",
      });
    },
    layout: () => fitList(list),
  };
}

function celebrationView({ year }: Season, current: Moment): View {
  const canvas = h("canvas", { className: "fireworks" });
  const list = celebrantList(current, "celebrants");
  let stopFireworks = () => {};
  return {
    element: h(
      "section",
      { className: "big celebrate" },
      canvas,
      h(
        "header",
        {},
        h("h1", {}, "Happy New Year!"),
        h("div", { className: "year" }, `${year}`),
      ),
      list,
    ),
    layout: () => fitList(list),
    mounted: () => {
      stopFireworks = startFireworks(canvas);
    },
    dispose: () => stopFireworks(),
  };
}

function doneView({ year }: Season): View {
  const canvas = h("canvas", { className: "fireworks" });
  let stopFireworks = () => {};
  return {
    element: h(
      "section",
      { className: "message" },
      canvas,
      h("h1", {}, `The whole world is in ${year}!`),
      h("p", {}, "That's every country. See you next year!"),
    ),
    mounted: () => {
      stopFireworks = startFireworks(canvas);
    },
    dispose: () => stopFireworks(),
  };
}

function viewFor(season: Season, phase: Phase): View {
  switch (phase.kind) {
    case "showcase":
      return showcaseView(season, phase.next);
    case "warning":
    case "final":
      return countdownView(phase.kind, phase.next);
    case "celebrate":
      return celebrationView(season, phase.current);
    case "done":
      return doneView(season);
  }
}

function playCues(phase: Phase, previous: number, now: number): void {
  if (now - previous > MAX_SOUND_LATENESS_MS) return;
  if (phase.kind === "final") {
    const secondsLeft = Math.ceil((phase.next.at - now) / 1_000);
    if (secondsLeft !== Math.ceil((phase.next.at - previous) / 1_000))
      sounds.tick(secondsLeft);
  }
}

function run(season: Season): void {
  let view: View | undefined;
  let shownKey = "";
  let previous = clock.now();

  const tick = () => {
    const now = clock.now();
    const phase = phaseAt(season.moments, now);
    const key = phaseKey(phase);
    if (key !== shownKey) {
      const isFirst = shownKey === "";
      const isOnTime = !isFirst && now - previous <= MAX_SOUND_LATENESS_MS;
      shownKey = key;
      view?.dispose?.();
      view = viewFor(season, phase);
      view.update?.(now);
      stage?.replaceChildren(view.element);
      view.layout?.();
      view.mounted?.();
      if (isOnTime && phase.kind === "warning") sounds.alarm();
      if (isOnTime && phase.kind === "celebrate") sounds.fanfare();
    }
    view?.update?.(now);
    playCues(phase, previous, now);
    previous = now;
  };

  tick();
  setInterval(tick, TICK_MS);
  addEventListener("resize", () => view?.layout?.());
}

async function keepScreenAwake(): Promise<void> {
  try {
    await navigator.wakeLock.request("screen");
  } catch (error) {
    console.warn("Could not keep the screen awake", error);
  }
}

async function loadSeason(): Promise<Season> {
  const response = await fetch(`/api/season?at=${Math.floor(clock.now())}`);
  if (!response.ok)
    throw new Error(`The schedule request failed (${response.status})`);
  return response.json() as Promise<Season>;
}

function toggleFullscreen(): void {
  const change = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  change.catch((error: unknown) =>
    console.warn("Could not change full screen", error),
  );
}

function startScreen(season: Season): HTMLElement {
  const start = h("button", { className: "start" }, "Start the party 🎉");
  start.addEventListener("click", () => {
    void sounds.unlock();
    void keepScreenAwake();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") void keepScreenAwake();
    });
    run(season);
  });

  const test = h("button", {}, "Test the alarm 📣");
  test.addEventListener("click", async () => {
    await sounds.unlock();
    sounds.alarm();
  });

  const rehearsal = h(
    "select",
    {},
    h("option", { value: "" }, "Rehearse a new year…"),
    ...season.moments.map(({ at, celebrants }) =>
      h(
        "option",
        { value: String(Math.floor((at - REHEARSAL_LEAD_MS) / 1_000)) },
        `${formatTime(at)} — ${celebrants.map(({ name }) => name).join(", ")}`.slice(
          0,
          80,
        ),
      ),
    ),
  );
  rehearsal.addEventListener("change", () => {
    if (rehearsal.value) location.search = `?now=${rehearsal.value}`;
  });

  const invalidTime = requestedTime !== null && startAt === undefined;
  return h(
    "section",
    { className: "message" },
    h("h1", {}, `Around the World to ${season.year}`),
    invalidTime &&
      h(
        "p",
        { className: "problem" },
        `"${requestedTime}" isn't a unix timestamp; using the real time.`,
      ),
    clock.simulated &&
      h(
        "p",
        { className: "problem" },
        `Rehearsal: starting at ${new Date(clock.now()).toLocaleString()}`,
      ),
    start,
    h("p", {}, test, rehearsal),
    h("p", { className: "hint" }, "Press F for full screen."),
  );
}

document.addEventListener("keydown", (event) => {
  if (event.key === "f" && !event.metaKey && !event.ctrlKey) toggleFullscreen();
});

try {
  stage.replaceChildren(startScreen(await loadSeason()));
} catch (error) {
  stage.replaceChildren(
    h(
      "section",
      { className: "message" },
      h("h1", {}, "Couldn't load the schedule"),
      h(
        "p",
        {},
        `${error instanceof Error ? error.message : error}. Is the server running?`,
      ),
    ),
  );
}
