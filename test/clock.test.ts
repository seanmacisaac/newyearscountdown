import { describe, expect, test } from "bun:test";
import {
  createClock,
  formatCountdown,
  parseTimestamp,
} from "../src/client/clock";

describe("parseTimestamp", () => {
  test.each([
    ["1798740825", 1_798_740_825_000],
    ["1798740825000", 1_798_740_825_000],
    ["", undefined],
    ["tomorrow", undefined],
    ["-5", undefined],
  ])("%p", (value, expected) => {
    expect(parseTimestamp(value)).toBe(expected);
  });
});

test("a simulated clock starts where it is told and keeps ticking", () => {
  let real = 5_000;
  const clock = createClock(1_000_000, () => real);
  expect(clock.now()).toBe(1_000_000);
  real += 250;
  expect(clock.now()).toBe(1_000_250);
});

test.each([
  [59_001, "01:00"],
  [1, "00:01"],
  [-10, "00:00"],
  [3_600_000, "1:00:00"],
  [90_061_000, "1d 01:01:01"],
])("formatCountdown(%i)", (ms, expected) => {
  expect(formatCountdown(ms)).toBe(expected);
});
