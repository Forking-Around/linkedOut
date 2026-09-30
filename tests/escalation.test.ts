import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, getEscalationSnapshot, shouldTrigger } from "../src/state/escalation";

describe("tiger escalation engine", () => {
  it.each([
    [0, "NORMAL"],
    [119, "NORMAL"],
    [120, "PAWS"],
    [179, "PAWS"],
    [180, "TIGER_LEVEL_1"],
    [299, "TIGER_LEVEL_1"],
    [300, "TIGER_LEVEL_2"],
    [420, "TIGER_LEVEL_3"],
    [540, "TIGER_MAX"],
    [660, "TIGER_MAX"]
  ])("maps %i active seconds to %s", (seconds, expected) => {
    expect(getEscalationSnapshot(seconds).stage).toBe(expected);
  });

  it("re-triggers max mode every escalation interval", () => {
    const before = getEscalationSnapshot(659);
    const after = getEscalationSnapshot(660);
    expect(before.stage).toBe("TIGER_MAX");
    expect(after.stage).toBe("TIGER_MAX");
    expect(shouldTrigger(before, after)).toBe(true);
  });

  it("stays normal when protection is disabled", () => {
    expect(getEscalationSnapshot(9999, { ...DEFAULT_SETTINGS, enabled: false }).stage).toBe("NORMAL");
  });

  it("respects custom warning and escalation timings", () => {
    const settings = { ...DEFAULT_SETTINGS, firstWarningSeconds: 10, tigerArrivalSeconds: 20, escalationSeconds: 5 };
    expect(getEscalationSnapshot(10, settings).stage).toBe("PAWS");
    expect(getEscalationSnapshot(20, settings).stage).toBe("TIGER_LEVEL_1");
    expect(getEscalationSnapshot(35, settings).stage).toBe("TIGER_MAX");
  });
});
