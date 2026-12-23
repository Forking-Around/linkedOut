import type { Level, Pose, StoredState } from "../shared/types";
import { createSound } from "../sound";
import { cooledSeconds, levelForVisit, visitAt } from "../state/anger";
import { getStoredState, saveAnger, saveSettings } from "../storage";
import { RIG_CSS, createTiger } from "../tiger/rig";

const MOODS: Record<Level | 0, readonly [mood: string, line: string, pose: Pose]> = {
  0: ["Asleep", "The feed is unsupervised. So is he.", "sleep"],
  1: ["Concerned", "He'd just like a quick word.", "wave"],
  2: ["Disappointed", "That was the polite visit.", "sit"],
  3: ["Fed up", "He has cleared his calendar for this.", "tap"],
  4: ["Cross", "He has notes on your personal brand.", "swipe"],
  5: ["Furious", "He ate a thought leader. Still hungry.", "chomp"],
  6: ["Feral", "HR has been informed. He is HR.", "roar"]
};
const FEED_MS = 550;
const CHEW_MS = 1500;

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing popup element: ${id}`);
  return element as T;
}

/** Skips no-op writes so the live region only speaks when something changed. */
function setText(id: string, text: string): void {
  const element = byId(id);
  if (element.textContent !== text) element.textContent = text;
}

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes === 0) return `${total}s`;
  return total % 60 === 0 ? `${minutes}m` : `${minutes}m ${total % 60}s`;
}

const wait = (ms: number): Promise<void> => new Promise((resolve) => window.setTimeout(resolve, ms));

async function start(): Promise<void> {
  let state: StoredState = await getStoredState();
  let feeding = false;
  let shownPose: Pose | undefined;
  let shownLevel: Level | undefined;

  const style = document.createElement("style");
  style.textContent = RIG_CSS;
  document.head.append(style);
  const tiger = createTiger();
  byId("tiger").append(tiger.el);

  const sound = createSound();
  const enabled = byId<HTMLInputElement>("enabled");
  const soundOn = byId<HTMLInputElement>("sound");
  const volume = byId<HTMLInputElement>("volume");
  const feed = byId<HTMLButtonElement>("feed");
  const stage = byId("stage");
  const meter = byId("meter");
  const paces = [...document.querySelectorAll<HTMLInputElement>('input[name="pace"]')];

  const pose = (next: Pose, level: Level): void => {
    if (next !== shownPose) tiger.setPose(next);
    if (level !== shownLevel) tiger.setLevel(level);
    shownPose = next;
    shownLevel = level;
  };

  const showRage = (level: Level | 0): void => {
    stage.dataset.level = String(level);
    meter.setAttribute("aria-valuenow", String(level));
    meter.setAttribute("aria-valuetext", `${level} of 6, ${MOODS[level][0]}`);
    [...meter.children].forEach((bar, index) => bar.classList.toggle("on", index < level));
  };

  const render = (): void => {
    const { settings, dailyUsage } = state;
    const seconds = cooledSeconds(state.anger, Date.now());
    const level = settings.enabled ? levelForVisit(visitAt(seconds, settings.secondsPerLevel)) : 0;

    sound.setEnabled(settings.soundEnabled);
    sound.setVolume(settings.volume);
    enabled.checked = settings.enabled;
    soundOn.checked = settings.soundEnabled;
    volume.disabled = !settings.soundEnabled;
    if (document.activeElement !== volume) volume.value = String(Math.round(settings.volume * 100));
    for (const pace of paces) pace.checked = Number(pace.value) === settings.secondsPerLevel;
    setText("enabled-label", settings.enabled ? "On duty" : "Off duty");
    setText("time", formatTime(dailyUsage.activeSeconds));
    setText("visits", String(dailyUsage.encounters));
    if (feeding) return;

    const [mood, line, nextPose] = MOODS[level];
    pose(nextPose, level || 1);
    showRage(level);
    setText("mood", settings.enabled ? mood : "Off duty");
    setText("line", settings.enabled ? line : "Scroll freely. He'll remember this.");
    setText("next", settings.enabled
      ? `Next visit in ${formatTime(settings.secondsPerLevel - (seconds % settings.secondsPerLevel))} of feed`
      : "On holiday");
    const hungry = settings.enabled && seconds > 0;
    feed.setAttribute("aria-disabled", String(!hungry));
    setText("feed", hungry ? "Throw him a steak" : settings.enabled ? "He's not hungry yet" : "He packed his own lunch");
  };

  const update = (change: Partial<StoredState["settings"]>): void => {
    state.settings = { ...state.settings, ...change };
    render();
    void saveSettings(state.settings);
  };

  enabled.addEventListener("change", () => update({ enabled: enabled.checked }));
  soundOn.addEventListener("change", () => {
    update({ soundEnabled: soundOn.checked });
    if (soundOn.checked) { sound.arm(); sound.play("meow"); }
  });
  volume.addEventListener("input", () => sound.setVolume(Number(volume.value) / 100));
  volume.addEventListener("change", () => {
    update({ volume: Number(volume.value) / 100 });
    sound.arm();
    sound.play("meow");
  });
  for (const pace of paces) pace.addEventListener("change", () => update({ secondsPerLevel: Number(pace.value) }));

  byId("tiger").addEventListener("click", () => {
    tiger.jiggle();
    sound.arm();
    sound.play("boing");
  });

  feed.addEventListener("click", async () => {
    if (feeding || feed.getAttribute("aria-disabled") === "true") return;
    feeding = true;
    feed.setAttribute("aria-disabled", "true");
    setText("feed", "Do not touch him while he eats");
    state.anger = { seconds: 0, at: Date.now() };
    void saveAnger(state.anger);
    sound.arm();
    stage.classList.add("fed");
    await wait(FEED_MS);
    pose("chomp", 1);
    showRage(1);
    setText("next", "Chewing");
    setText("mood", "Bribed");
    setText("line", "Medium rare. He'll allow it.");
    sound.play("chomp");
    await wait(CHEW_MS);
    tiger.jiggle();
    sound.play("burp");
    await wait(700);
    stage.classList.remove("fed");
    feeding = false;
    render();
  });

  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") void getStoredState().then((next) => { state = next; render(); });
  });
  window.setInterval(render, 1000);
  render();
}

void start();
