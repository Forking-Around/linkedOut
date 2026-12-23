import type { AngerState, Settings } from "./shared/types";
import { createSound } from "./sound";
import { cooledSeconds, levelForVisit, visitAt } from "./state/anger";
import { getStoredState, onSettingsChanged, saveAnger } from "./storage";
import { TigerShow } from "./tiger/show";

/** Long enough that reading a post or watching a video still counts as scrolling. */
const INTERACTION_GRACE_MS = 45_000;
const SAVE_EVERY_SECONDS = 5;

async function start(): Promise<void> {
  const stored = await getStoredState();
  let settings: Settings = stored.settings;
  let anger = cooledSeconds(stored.anger, Date.now());
  let lastActiveAt = Date.now();
  let lastInteractionAt = Date.now();
  let unsaved = 0;
  let show: TigerShow | undefined;

  const sound = createSound();
  const applySettings = (next: Settings): void => {
    // Keep his mood when the pace changes; otherwise a faster pace jumps straight to the last level.
    anger = Math.floor((anger / settings.secondsPerLevel) * next.secondsPerLevel);
    settings = next;
    sound.setEnabled(next.soundEnabled);
    sound.setVolume(next.volume);
    if (!next.enabled) show?.dismiss();
  };
  applySettings(settings);
  onSettingsChanged(applySettings);
  // The popup's steak resets his anger; open tabs keep their own copy.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || (changes.anger?.newValue as AngerState | undefined)?.seconds !== 0) return;
    anger = 0;
    lastActiveAt = Date.now();
    show?.dismiss();
  });

  const send = (message: object): void => {
    // Throws or rejects once the extension has been reloaded under an open tab; nothing useful to do then.
    try { void chrome.runtime.sendMessage(message).catch(() => undefined); } catch { /* orphaned */ }
  };
  const onFeed = (): boolean => /^\/feed(\/|$)/.test(location.pathname) || location.pathname === "/";
  const save = (encounters = 0): void => {
    if (unsaved === 0 && encounters === 0) return;
    send({ type: "USAGE_DELTA", seconds: unsaved, encounters });
    unsaved = 0;
    try { void saveAnger({ seconds: anger, at: lastActiveAt }).catch(() => undefined); } catch { /* orphaned */ }
  };

  for (const event of ["wheel", "scroll", "pointerdown", "pointermove", "touchstart", "keydown"]) {
    window.addEventListener(event, () => { lastInteractionAt = Date.now(); }, { passive: true, capture: true });
  }
  for (const event of ["pointerdown", "keydown"]) {
    window.addEventListener(event, () => { if (settings.soundEnabled) sound.arm(); }, { passive: true, capture: true });
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

  window.setInterval(() => {
    if (!onFeed()) { show?.dismiss(); return; }
    const now = Date.now();
    const watching = settings.enabled && !document.hidden && document.hasFocus() && now - lastInteractionAt <= INTERACTION_GRACE_MS;
    // The clock waits while he is performing, so a scene is never cut off by the next one.
    if (!watching || show?.active) return;

    anger = cooledSeconds({ seconds: anger, at: lastActiveAt }, now);
    lastActiveAt = now;
    const before = visitAt(anger, settings.secondsPerLevel);
    anger += 1;
    unsaved += 1;
    const visit = visitAt(anger, settings.secondsPerLevel);
    const level = levelForVisit(visit);
    if (visit > before && level > 0) {
      show ??= new TigerShow({ sound, onLeave: () => { save(); send({ type: "LEAVE_LINKEDIN" }); } });
      show.play(level as Exclude<typeof level, 0>, visit);
      save(1);
    } else if (unsaved >= SAVE_EVERY_SECONDS) save();
  }, 1000);
}

void start();
