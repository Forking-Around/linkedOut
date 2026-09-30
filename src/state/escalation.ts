import type { Settings, TigerMood, TigerStage } from "../shared/types";

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  firstWarningSeconds: 2 * 60,
  tigerArrivalSeconds: 3 * 60,
  escalationSeconds: 2 * 60,
  roarEnabled: false,
  roarVolume: 0.2
};

export interface EscalationSnapshot {
  stage: TigerStage;
  mood: TigerMood;
  intensity: number;
  triggerIndex: number;
}

export function getEscalationSnapshot(
  activeSeconds: number,
  settings: Settings = DEFAULT_SETTINGS
): EscalationSnapshot {
  if (!settings.enabled || activeSeconds < settings.firstWarningSeconds) {
    return { stage: "NORMAL", mood: "watching", intensity: 0, triggerIndex: 0 };
  }

  if (activeSeconds < settings.tigerArrivalSeconds) {
    return { stage: "PAWS", mood: "concerned", intensity: 0.2, triggerIndex: 1 };
  }

  const elapsedSinceArrival = activeSeconds - settings.tigerArrivalSeconds;
  const level = Math.floor(elapsedSinceArrival / settings.escalationSeconds) + 1;

  if (level === 1) return { stage: "TIGER_LEVEL_1", mood: "concerned", intensity: 0.35, triggerIndex: 2 };
  if (level === 2) return { stage: "TIGER_LEVEL_2", mood: "annoyed", intensity: 0.55, triggerIndex: 3 };
  if (level === 3) return { stage: "TIGER_LEVEL_3", mood: "angry", intensity: 0.75, triggerIndex: 4 };

  return {
    stage: "TIGER_MAX",
    mood: "done_with_you",
    intensity: 1,
    triggerIndex: level + 1
  };
}

export function shouldTrigger(previous: EscalationSnapshot, current: EscalationSnapshot): boolean {
  return current.stage !== "NORMAL" && current.triggerIndex > previous.triggerIndex;
}
