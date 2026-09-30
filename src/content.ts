import { randomHeadline, randomMessage } from "./messages";
import { GentleRoar } from "./roar";
import { getEscalationSnapshot, shouldTrigger } from "./state/escalation";
import { getStoredState, localDate } from "./storage";
import type { Settings } from "./shared/types";
import { TigerUI } from "./ui/tiger";

const INTERACTION_GRACE_MS = 15_000;
const SAVE_INTERVAL_SECONDS = 10;

let activeSeconds = 0;
let unsavedSeconds = 0;
let lastInteractionAt = 0;
let usageDate = localDate();
let settings: Settings;
let ui: TigerUI | undefined;
const roar = new GentleRoar();

function isFeedRoute(): boolean {
  return location.pathname === "/feed" || location.pathname.startsWith("/feed/");
}

function isActivelyConsuming(): boolean {
  return Boolean(
    settings?.enabled &&
      isFeedRoute() &&
      document.visibilityState === "visible" &&
      document.hasFocus() &&
      Date.now() - lastInteractionAt <= INTERACTION_GRACE_MS
  );
}

function recordInteraction(): void {
  if (!isFeedRoute()) return;
  lastInteractionAt = Date.now();
  if (settings?.roarEnabled) roar.arm();
}

async function flushUsage(encounters = 0): Promise<void> {
  const seconds = unsavedSeconds;
  unsavedSeconds = 0;
  if (seconds === 0 && encounters === 0) return;
  try {
    await chrome.runtime.sendMessage({ type: "USAGE_DELTA", seconds, encounters });
  } catch {
    unsavedSeconds += seconds;
  }
}

function ensureUI(): TigerUI {
  ui ??= new TigerUI(() => void chrome.runtime.sendMessage({ type: "LEAVE_LINKEDIN" }));
  return ui;
}

async function tick(): Promise<void> {
  const today = localDate();
  if (today !== usageDate) {
    usageDate = today;
    activeSeconds = 0;
    unsavedSeconds = 0;
    ui?.dismiss();
  }

  if (!isActivelyConsuming()) return;
  const previous = getEscalationSnapshot(activeSeconds, settings);
  activeSeconds += 1;
  unsavedSeconds += 1;
  const current = getEscalationSnapshot(activeSeconds, settings);

  if (shouldTrigger(previous, current)) {
    if (current.stage === "PAWS") {
      ensureUI().showPaws();
    } else if (current.stage !== "NORMAL") {
      ensureUI().showTiger(current, randomHeadline(current.stage), randomMessage(current.stage));
      if (settings.roarEnabled) roar.play(current.intensity, settings.roarVolume);
      await flushUsage(1);
    }
  }

  if (unsavedSeconds >= SAVE_INTERVAL_SECONDS) await flushUsage();
}

function handleNavigation(): void {
  if (!isFeedRoute()) {
    ui?.destroy();
    ui = undefined;
    lastInteractionAt = 0;
  }
}

async function start(): Promise<void> {
  const stored = await getStoredState();
  settings = stored.settings;
  usageDate = stored.dailyUsage.date;
  activeSeconds = stored.dailyUsage.activeSeconds;
  const interactionEvents: Array<keyof WindowEventMap> = ["wheel", "scroll", "pointerdown", "touchstart", "keydown"];
  interactionEvents.forEach((event) => window.addEventListener(event, recordInteraction, { passive: true }));

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.settings?.newValue) return;
    settings = changes.settings.newValue as Settings;
    if (!settings.enabled) ui?.dismiss();
  });

  window.addEventListener("popstate", handleNavigation);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") void flushUsage();
  });

  const originalPushState = history.pushState.bind(history);
  const originalReplaceState = history.replaceState.bind(history);
  history.pushState = (...args) => { originalPushState(...args); handleNavigation(); };
  history.replaceState = (...args) => { originalReplaceState(...args); handleNavigation(); };
  window.setInterval(() => void tick(), 1000);
  window.setInterval(handleNavigation, 5000);
}

void start();
