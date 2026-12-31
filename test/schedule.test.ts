import { describe, expect, test } from "bun:test";
import { COUNTRIES } from "../src/data/countries";
import { buildSeason, newYearIn, phaseAt, seasonAt } from "../src/schedule";

const season = buildSeason(2027);
const utc = (iso: string) => Date.parse(iso);
const momentFor = (code: string) =>
  season.moments.find(({ celebrants }) =>
    celebrants.some((entry) => entry.code === code),
  );

describe("countries", () => {
  test("covers the 193 UN members plus Palestine, Vatican City, Kosovo and Taiwan", () => {
    expect(COUNTRIES.filter(({ territory }) => !territory)).toHaveLength(197);
    expect(new Set(COUNTRIES.map(({ code }) => code)).size).toBe(
      COUNTRIES.length,
    );
  });

  test("every country has a flag", async () => {
    const missing = [];
    for (const { code } of COUNTRIES) {
      const file = Bun.file(`${import.meta.dir}/../public/flags/${code}.png`);
      if (!(await file.exists())) missing.push(code);
    }
    expect(missing).toEqual([]);
  });
});

describe("newYearIn", () => {
  test.each([
    ["Pacific/Kiritimati", "2026-12-31T10:00:00Z"],
    ["Pacific/Chatham", "2026-12-31T10:15:00Z"],
    ["Asia/Kathmandu", "2026-12-31T18:15:00Z"],
    ["Asia/Kolkata", "2026-12-31T18:30:00Z"],
    ["America/St_Johns", "2027-01-01T03:30:00Z"],
    ["America/New_York", "2027-01-01T05:00:00Z"],
    ["Pacific/Pago_Pago", "2027-01-01T11:00:00Z"],
  ])("%s", (tz, expected) => {
    expect(new Date(newYearIn(tz, 2027))).toEqual(new Date(expected));
  });

  test.each([
    ["Africa/Casablanca", "2027-01-01T00:00:00Z"],
    ["America/Havana", "2027-01-01T04:00:00Z"],
    ["America/Winnipeg", "2027-01-01T05:00:00Z"],
    ["America/Edmonton", "2027-01-01T06:00:00Z"],
    ["America/Vancouver", "2027-01-01T07:00:00Z"],
    ["America/Asuncion", "2027-01-01T03:00:00Z"],
  ])("uses the 2025-2026 rule change for %s", (tz, expected) => {
    expect(new Date(newYearIn(tz, 2027))).toEqual(new Date(expected));
  });
});

describe("buildSeason", () => {
  test("runs from Kiribati to American Samoa in order", () => {
    expect(season.moments[0]?.celebrants).toEqual([
      { code: "KI", name: "Kiribati", place: "Kiritimati" },
    ]);
    expect(season.moments.at(-1)?.celebrants.map(({ code }) => code)).toEqual([
      "AS",
      "NU",
    ]);
    const times = season.moments.map(({ at }) => at);
    expect(times).toEqual(times.toSorted((a, b) => a - b));
  });

  test("lists countries' first midnight first, except New Zealand", () => {
    const outOfOrder = Object.entries(season.crossings).filter(
      ([code, crossings]) => momentFor(code)?.at !== crossings[0]?.at,
    );
    expect(outOfOrder.map(([code]) => code)).toEqual(["NZ"]);
  });

  test("keeps every crossing of a country with several time zones", () => {
    expect(season.crossings.RU).toHaveLength(11);
    expect(season.crossings.FR).toBeUndefined();
    expect(season.crossings.CA?.map(({ places }) => places)).toEqual([
      ["Newfoundland"],
      ["Atlantic Canada"],
      ["Ontario & Quebec", "Manitoba"],
      ["Saskatchewan", "Alberta"],
      ["British Columbia", "Yukon"],
    ]);
  });

  test("celebrates every country exactly once", () => {
    const codes = season.moments.flatMap(({ celebrants }) =>
      celebrants.map(({ code }) => code),
    );
    expect(codes.toSorted()).toEqual(
      COUNTRIES.map(({ code }) => code).toSorted(),
    );
  });

  test.each([
    ["RU", "2026-12-31T12:00:00Z"],
    ["AU", "2026-12-31T13:00:00Z"],
    ["NZ", "2026-12-31T11:00:00Z"],
    ["PT", "2027-01-01T00:00:00Z"],
    ["BR", "2027-01-01T02:00:00Z"],
    ["CA", "2027-01-01T03:30:00Z"],
    ["MX", "2027-01-01T05:00:00Z"],
    ["US", "2027-01-01T05:00:00Z"],
  ])("celebrates %s at its first midnight", (code, expected) => {
    expect(momentFor(code)?.at).toBe(utc(expected));
  });
});

describe("seasonAt", () => {
  test.each([
    ["2026-07-01T00:00:00Z", 2027],
    ["2026-12-31T10:00:00Z", 2027],
    ["2027-01-01T11:00:00Z", 2027],
    ["2027-01-01T22:59:59Z", 2027],
    ["2027-01-01T23:00:00Z", 2028],
  ])("%s belongs to %i", (iso, year) => {
    expect(seasonAt(utc(iso)).year).toBe(year);
  });
});

describe("phaseAt", () => {
  const nepal = utc("2026-12-31T18:15:00Z");
  test.each([
    [-60_001, "showcase"],
    [-60_000, "warning"],
    [-10_001, "warning"],
    [-10_000, "final"],
    [-1, "final"],
    [0, "celebrate"],
    [89_999, "celebrate"],
    [90_000, "showcase"],
  ])("%i ms from Nepal's midnight is %s", (offset, kind) => {
    expect(phaseAt(season.moments, nepal + offset).kind).toBe(
      kind as "showcase",
    );
  });

  test("moves on to India after celebrating Nepal", () => {
    const phase = phaseAt(season.moments, nepal + 90_000);
    expect(phase).toEqual({ kind: "showcase", next: momentFor("IN")! });
  });

  test("is done once the last celebration ends", () => {
    const last = season.moments.at(-1)?.at ?? 0;
    expect(phaseAt(season.moments, last + 90_000).kind).toBe("done");
  });
});
