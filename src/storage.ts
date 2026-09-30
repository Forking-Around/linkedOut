import { DEFAULT_SETTINGS } from "./state/escalation";
import type { DailyUsage, Settings, StoredState } from "./shared/types";

const SETTINGS_KEY = "settings";
const USAGE_KEY = "dailyUsage";

export function localDate(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function emptyUsage(): DailyUsage {
  return { date: localDate(), activeSeconds: 0, encounters: 0 };
}

export async function getStoredState(): Promise<StoredState> {
  const result = await chrome.storage.local.get([SETTINGS_KEY, USAGE_KEY]);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...(result[SETTINGS_KEY] as Partial<Settings> | undefined) };
  const storedUsage = result[USAGE_KEY] as DailyUsage | undefined;
  const dailyUsage = storedUsage?.date === localDate() ? storedUsage : emptyUsage();

  if (!storedUsage || storedUsage.date !== dailyUsage.date) {
    await chrome.storage.local.set({ [USAGE_KEY]: dailyUsage });
  }

  return { settings, dailyUsage };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

export async function addUsage(activeSeconds: number, encounters = 0): Promise<DailyUsage> {
  const { dailyUsage } = await getStoredState();
  const updated: DailyUsage = {
    ...dailyUsage,
    activeSeconds: dailyUsage.activeSeconds + activeSeconds,
    encounters: dailyUsage.encounters + encounters
  };
  await chrome.storage.local.set({ [USAGE_KEY]: updated });
  return updated;
}
