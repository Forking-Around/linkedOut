import { DEFAULT_SETTINGS } from "./state/anger";
import type { AngerState, DailyUsage, Settings, StoredState } from "./shared/types";

const SETTINGS_KEY = "settingsV2";
const USAGE_KEY = "dailyUsage";
const ANGER_KEY = "anger";

export function localDate(): string {
  return new Date().toLocaleDateString("en-CA");
}

export function mergeSettings(value: unknown): Settings {
  return { ...DEFAULT_SETTINGS, ...(value as Partial<Settings> | undefined) };
}

export async function getStoredState(): Promise<StoredState> {
  const result = await chrome.storage.local.get([SETTINGS_KEY, USAGE_KEY, ANGER_KEY]);
  const usage = result[USAGE_KEY] as DailyUsage | undefined;
  return {
    settings: mergeSettings(result[SETTINGS_KEY]),
    dailyUsage: usage?.date === localDate() ? usage : { date: localDate(), activeSeconds: 0, encounters: 0 },
    anger: (result[ANGER_KEY] as AngerState | undefined) ?? { seconds: 0, at: Date.now() }
  };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings });
}

export async function saveAnger(anger: AngerState): Promise<void> {
  await chrome.storage.local.set({ [ANGER_KEY]: anger });
}

export async function addUsage(activeSeconds: number, encounters: number): Promise<void> {
  const { dailyUsage } = await getStoredState();
  await chrome.storage.local.set({
    [USAGE_KEY]: {
      ...dailyUsage,
      activeSeconds: dailyUsage.activeSeconds + activeSeconds,
      encounters: dailyUsage.encounters + encounters
    }
  });
}

export function onSettingsChanged(listener: (settings: Settings) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[SETTINGS_KEY]) listener(mergeSettings(changes[SETTINGS_KEY].newValue));
  });
}
