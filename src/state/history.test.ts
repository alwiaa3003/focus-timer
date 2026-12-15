import { describe, expect, it } from "vitest";
import {
  addSession,
  bestStreak,
  currentStreak,
  monthCells,
  sanitizeHistory,
  shiftDay,
} from "./history";

const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime();

describe("current streak", () => {
  it("is zero without history", () => {
    expect(currentStreak({}, at(2026, 12, 16))).toBe(0);
  });

  it("counts days in a row up to today, across a year end", () => {
    const h = { "2026-12-30": 1, "2026-12-31": 4, "2027-01-01": 2 };
    expect(currentStreak(h, at(2027, 1, 1))).toBe(3);
  });

  it("stays alive until a full day is missed", () => {
    const h = { "2026-12-14": 1, "2026-12-15": 1 };
    expect(currentStreak(h, at(2026, 12, 16, 23))).toBe(2);
    expect(currentStreak(h, at(2026, 12, 17, 0))).toBe(0);
  });

  it("stops at a gap", () => {
    const h = { "2026-12-12": 1, "2026-12-13": 1, "2026-12-15": 1, "2026-12-16": 1 };
    expect(currentStreak(h, at(2026, 12, 16))).toBe(2);
  });

  it("grows only with the first session of a day", () => {
    let h = addSession({ "2026-12-15": 1 }, at(2026, 12, 16, 9));
    h = addSession(h, at(2026, 12, 16, 10));
    expect(h["2026-12-16"]).toBe(2);
    expect(currentStreak(h, at(2026, 12, 16))).toBe(2);
  });
});

describe("best streak", () => {
  it("finds the longest run, whatever the order on disk", () => {
    const h = { "2026-12-16": 1, "2026-03-01": 1, "2026-02-28": 2, "2026-02-27": 1 };
    expect(bestStreak(h)).toBe(3);
    expect(bestStreak({})).toBe(0);
  });
});

describe("calendar days", () => {
  it("moves over month ends and leap days", () => {
    expect(shiftDay("2028-02-28", 1)).toBe("2028-02-29");
    expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("lines the month up with its weekdays", () => {
    const sunday = monthCells(2026, 11, 0);
    expect(sunday.slice(0, 3)).toEqual([null, null, "2026-12-01"]);
    expect(sunday).toHaveLength(2 + 31);
    expect(monthCells(2026, 11, 1).indexOf("2026-12-01")).toBe(1);
  });
});

describe("saved history", () => {
  it("drops invalid entries", () => {
    expect(
      sanitizeHistory({ "2026-12-16": 3, "2026-02-31": 1, nope: 1, "2026-12-15": -1, "2026-12-14": "2" }),
    ).toEqual({ "2026-12-16": 3 });
    expect(sanitizeHistory(null)).toEqual({});
  });

  it("carries over the single day saved by version 0.1 without overwriting newer data", () => {
    const old = { date: "2026-12-16", count: 1 };
    expect(sanitizeHistory(undefined, old)).toEqual({ "2026-12-16": 1 });
    expect(sanitizeHistory({ "2026-12-16": 5 }, old)).toEqual({ "2026-12-16": 5 });
  });
});
