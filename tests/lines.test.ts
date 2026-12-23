import { describe, expect, it } from "vitest";
import { buttons, line, type Moment } from "../src/lines";
import type { Level } from "../src/shared/types";

const LEVELS: Level[] = [1, 2, 3, 4, 5, 6];
/** Fewest distinct lines: [levels 1-5, level 6, which repeats every minute]. */
const MINIMUM: Record<Moment, [number, number]> = {
  arrive: [8, 14], nag: [8, 14], poke: [8, 14],
  leave: [4, 4], stay: [4, 4], dodge: [4, 4], idle: [4, 4],
  countdown: [3, 14], draft: [3, 6],
};

describe("lines", () => {
  const seenAnywhere = new Set<string>();
  for (const level of LEVELS) {
    for (const moment of Object.keys(MINIMUM) as Moment[]) {
      it(`level ${level} ${moment}: enough short lines, no immediate repeats`, () => {
        const seen = new Set<string>();
        let previous = "";
        for (let i = 0; i < 200; i++) {
          const text = line(level, moment);
          expect(text.trim()).not.toBe("");
          expect(text.length, text).toBeLessThanOrEqual(90);
          expect(text).not.toBe(previous);
          previous = text;
          seen.add(text);
        }
        expect(seen.size).toBeGreaterThanOrEqual(MINIMUM[moment][level === 6 ? 1 : 0]);
        for (const text of seen) {
          expect(seenAnywhere.has(text), `reused elsewhere: ${text}`).toBe(false);
          seenAnywhere.add(text);
        }
      });
    }

    it(`level ${level} buttons fit and say which is which`, () => {
      const { leave, stay } = buttons(level);
      expect(leave).toMatch(/^leave/i);
      expect(stay).toMatch(/^stay/i);
      expect(leave.length).toBeLessThanOrEqual(22);
      expect(stay.length).toBeLessThanOrEqual(22);
    });
  }
});
