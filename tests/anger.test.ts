import { describe, expect, it } from "vitest";
import { cooledSeconds, levelForVisit, visitAt } from "../src/state/anger";

describe("anger", () => {
  it("arrives at one minute and escalates every minute", () => {
    expect(visitAt(59, 60)).toBe(0);
    expect([60, 120, 180, 240, 300, 360].map((s) => levelForVisit(visitAt(s, 60)))).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("keeps visiting at level 6 forever", () => {
    expect(visitAt(600, 60)).toBe(10);
    expect(levelForVisit(10)).toBe(6);
  });
  it("holds a grudge for a minute, then cools", () => {
    expect(cooledSeconds({ seconds: 200, at: 0 }, 60_000)).toBe(200);
    expect(cooledSeconds({ seconds: 200, at: 0 }, 160_000)).toBe(100);
    expect(cooledSeconds({ seconds: 200, at: 0 }, 9_000_000)).toBe(0);
  });
});
