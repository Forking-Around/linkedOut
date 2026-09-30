export type TigerStage =
  | "NORMAL"
  | "PAWS"
  | "TIGER_LEVEL_1"
  | "TIGER_LEVEL_2"
  | "TIGER_LEVEL_3"
  | "TIGER_MAX";

export type TigerMood = "watching" | "concerned" | "annoyed" | "angry" | "done_with_you";

export interface Settings {
  enabled: boolean;
  firstWarningSeconds: number;
  tigerArrivalSeconds: number;
  escalationSeconds: number;
  roarEnabled: boolean;
  roarVolume: number;
}

export interface DailyUsage {
  date: string;
  activeSeconds: number;
  encounters: number;
}

export interface StoredState {
  settings: Settings;
  dailyUsage: DailyUsage;
}
