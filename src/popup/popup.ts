import { getEscalationSnapshot } from "../state/escalation";
import { getStoredState, saveSettings } from "../storage";
import type { TigerStage } from "../shared/types";
import { TIGER_PORTRAITS } from "../shared/tiger-portraits";

const STATUS: Record<TigerStage, [string, string]> = {
  NORMAL: ["😴 Sleeping", "The jungle is suspiciously quiet."],
  PAWS: ["🐾 Approaching", "You may have attracted attention."],
  TIGER_LEVEL_1: ["👀 Watching", "He's trying to be reasonable."],
  TIGER_LEVEL_2: ["🐯 Annoyed", "Reasonable did not work."],
  TIGER_LEVEL_3: ["🐯 Very annoyed", "The feed is now contested territory."],
  TIGER_MAX: ["💀 You should probably leave", "No further comment from the tiger."]
};

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing popup element: ${id}`);
  return element as T;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}m ${remainder}s`;
}

function render(state: Awaited<ReturnType<typeof getStoredState>>): void {
  const snapshot = getEscalationSnapshot(state.dailyUsage.activeSeconds, state.settings);
  const [label, detail] = STATUS[snapshot.stage];
  const enabled = byId<HTMLInputElement>("enabled");
  const roar = byId<HTMLInputElement>("roar");
  const portrait = TIGER_PORTRAITS[snapshot.mood];
  const image = byId<HTMLImageElement>("tiger-portrait");
  image.src = chrome.runtime.getURL(`tigers/${portrait.filename}`);
  image.alt = portrait.alt;
  image.style.objectPosition = portrait.position;

  byId("status").textContent = state.settings.enabled ? label : "😴 Off duty";
  byId("status-detail").textContent = state.settings.enabled ? detail : "Union-mandated tiger break.";
  byId("time").textContent = formatTime(state.dailyUsage.activeSeconds);
  byId("encounters").textContent = String(state.dailyUsage.encounters);
  byId("protection").textContent = state.settings.enabled ? "ON" : "OFF";
  enabled.checked = state.settings.enabled;
  roar.checked = state.settings.roarEnabled;
}

async function start(): Promise<void> {
  const state = await getStoredState();
  const enabled = byId<HTMLInputElement>("enabled");
  const roar = byId<HTMLInputElement>("roar");
  render(state);

  enabled.addEventListener("change", async () => {
    state.settings.enabled = enabled.checked;
    await saveSettings(state.settings);
    render(state);
  });

  roar.addEventListener("change", async () => {
    state.settings.roarEnabled = roar.checked;
    await saveSettings(state.settings);
    render(state);
  });
}

void start();
