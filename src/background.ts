import { addUsage } from "./storage";

// Writes are chained so two LinkedIn tabs cannot overwrite each other's totals.
let queue: Promise<void> = Promise.resolve();

chrome.runtime.onMessage.addListener((message: unknown, sender) => {
  const typed = message as { type?: string; seconds?: number; encounters?: number } | undefined;
  if (typed?.type === "USAGE_DELTA") {
    queue = queue.then(() => addUsage(Math.max(0, typed.seconds ?? 0), Math.max(0, typed.encounters ?? 0))).catch(() => undefined);
  }
  if (typed?.type === "LEAVE_LINKEDIN" && sender.tab?.id !== undefined) void chrome.tabs.remove(sender.tab.id);
  return false;
});
