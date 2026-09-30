import { addUsage, getStoredState } from "./storage";

chrome.runtime.onInstalled.addListener(() => {
  void getStoredState();
});

chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse) => {
  if (!message || typeof message !== "object") return false;
  const typed = message as { type?: string; seconds?: number; encounters?: number };

  if (typed.type === "USAGE_DELTA") {
    void addUsage(Math.max(0, typed.seconds ?? 0), Math.max(0, typed.encounters ?? 0)).then(sendResponse);
    return true;
  }

  if (typed.type === "LEAVE_LINKEDIN" && sender.tab?.id !== undefined) {
    void chrome.tabs.remove(sender.tab.id);
  }

  return false;
});
