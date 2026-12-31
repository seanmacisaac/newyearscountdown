import { describe, expect, test } from "bun:test";
import { COUNTRIES } from "../src/data/countries";
import { FACTS } from "../src/data/facts";
import { progressByCountry, tally } from "../src/progress";
import { featuredPool, slotAt, SLOT_MS } from "../src/rotation";
import { buildSeason, type Moment } from "../src/schedule";

const season = buildSeason(2027);
const { moments } = season;
const momentAt = (iso: string): Moment => {
  const moment = moments.find(({ at }) => at === Date.parse(iso));
  if (!moment) throw new Error(`No new year at ${iso}`);
  return moment;
};
const nepal = momentAt("2026-12-31T18:15:00Z");
const europe = momentAt("2026-12-31T23:00:00Z");

describe("featuredPool", () => {
  test("puts the next countries first and tops up from later ones", () => {
    const pool = featuredPool(season, nepal);
    expect(pool.slice(0, 3).map(({ code }) => code)).toEqual([
      "NP",
      "IN",
      "LK",
    ]);
    expect(pool.length).toBeGreaterThanOrEqual(24);
    expect(new Set(pool.map(({ code }) => code)).size).toBe(pool.length);
  });

  test("adds only half-crossed countries when plenty are next", () => {
    const codes = featuredPool(season, europe).map(({ code }) => code);
    expect(codes.slice(0, europe.celebrants.length)).toEqual(
      europe.celebrants.map(({ code }) => code),
    );
    expect(codes.slice(europe.celebrants.length)).toEqual(["CD"]);
  });

  test("keeps countries on tour until their last time zone has crossed", () => {
    const has = (code: string, iso: string) =>
      featuredPool(season, momentAt(iso)).some(
        (country) => country.code === code,
      );
    expect(has("MX", "2027-01-01T09:00:00Z")).toBe(true);
    expect(has("MX", "2027-01-01T10:00:00Z")).toBe(false);
    expect(has("US", "2027-01-01T10:00:00Z")).toBe(true);
    expect(has("US", "2027-01-01T11:00:00Z")).toBe(false);
  });
});

describe("slotAt", () => {
  test("starts with the first of the next countries once the celebration is over", () => {
    const justAfterPrevious = Date.parse("2026-12-31T18:01:30Z");
    const slot = slotAt(season, nepal, justAfterPrevious);
    expect(slot).toMatchObject({ index: 0, featured: { code: "NP" } });
  });

  test("changes country every 30 seconds and finishes a slot exactly at the warning", () => {
    const warning = nepal.at - 60_000;
    const last = slotAt(season, nepal, warning - 1);
    const beforeLast = slotAt(season, nepal, warning - SLOT_MS - 1);
    expect(last?.endsAt).toBe(warning);
    expect(beforeLast?.endsAt).toBe(warning - SLOT_MS);
    expect(last?.index).toBe((beforeLast?.index ?? 0) + 1);
    expect(last?.featured.code).not.toBe(beforeLast?.featured.code);
  });

  test("still has something to show months ahead", () => {
    const first = moments[0];
    if (!first) throw new Error("empty season");
    expect(
      slotAt(season, first, Date.parse("2026-03-01T00:00:00Z"))?.featured,
    ).toBeDefined();
  });
});

describe("progress", () => {
  test("shows countries crossing over in pieces", () => {
    const at = (iso: string) =>
      progressByCountry(season, Date.parse(iso)).get("US");
    expect(at("2027-01-01T04:59:59Z")).toBe("waiting");
    expect(at("2027-01-01T05:00:00Z")).toBe("partly");
    expect(at("2027-01-01T10:00:00Z")).toBe("done");
  });

  test("tallies countries once we shout for them, but not territories", () => {
    expect(tally(season, 0)).toEqual({ celebrated: 0, total: 197 });
    expect(tally(season, Date.parse("2027-01-01T05:59:59Z")).celebrated).toBe(
      191,
    );
    expect(tally(season, Date.parse("2027-01-01T06:00:00Z")).celebrated).toBe(
      197,
    );
  });
});

test("every country has two facts and a shape on the map", async () => {
  const shapes = await Bun.file(`${import.meta.dir}/../public/map.json`).json();
  const incomplete = COUNTRIES.filter(
    ({ code }) => FACTS.get(code)?.facts.length !== 2 || !shapes[code]?.length,
  );
  expect(incomplete).toEqual([]);
});
