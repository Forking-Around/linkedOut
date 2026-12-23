import type { AngerState, Level, Settings } from "../shared/types";

/** TODO before publishing: change to 60. 10 is for testing in the browser. */
const SECONDS_PER_LEVEL = 10;

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  secondsPerLevel: SECONDS_PER_LEVEL,
  soundEnabled: false,
  volume: 0.4
};

/** Breaks shorter than this do not calm him down at all. */
const FORGIVENESS_SECONDS = 60;

/** How many visits he has made after this many seconds. Keeps growing past level 6. */
export function visitAt(seconds: number, secondsPerLevel: number): number {
  return Math.floor(seconds / Math.max(5, secondsPerLevel));
}

export function levelForVisit(visit: number): Level | 0 {
  return Math.max(0, Math.min(6, visit)) as Level | 0;
}

/** He calms down one second for every second away, after a one-minute grudge. */
export function cooledSeconds(anger: AngerState, now: number): number {
  const away = Math.max(0, (now - anger.at) / 1000);
  return away <= FORGIVENESS_SECONDS ? anger.seconds : Math.max(0, Math.floor(anger.seconds - (away - FORGIVENESS_SECONDS)));
}
