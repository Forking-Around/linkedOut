import type { TigerStage } from "./shared/types";

export const TIGER_MESSAGES = [
  "Another promotion post won't fix your career.",
  "Your network will survive without you.",
  "Someone just became a CEO at 21. You really don't need the details.",
  "You have exceeded your recommended dose of ‘I'm humbled.’",
  "Breaking news: someone is thrilled to announce something.",
  "You don't need another productivity carousel.",
  "Congratulations! You've networked with absolutely nobody.",
  "The tiger reviewed your screen time. The findings are concerning.",
  "LinkedIn isn't going anywhere. Your evening is.",
  "A founder just reinvented email. You may safely look away.",
  "Plot twist: the secret to success was closing this tab.",
  "That ‘quick feed check’ has developed a business strategy.",
  "Your next opportunity is probably not under another selfie.",
  "Someone used ‘synergy’ unironically. Save yourself.",
  "The algorithm has nothing new. It just changed the headshot.",
  "No one has ever found inner peace in the comments section.",
  "You came here for one message. Remember that message?",
  "This feed is 40% promotions and 60% people thanking their mentors."
] as const;

const HEADLINES: Record<Exclude<TigerStage, "NORMAL" | "PAWS">, string[]> = {
  TIGER_LEVEL_1: ["🐯 BRO.", "A SMALL INTERVENTION."],
  TIGER_LEVEL_2: ["STILL HERE?", "THE TIGER IS CONCERNED."],
  TIGER_LEVEL_3: ["WE TALKED ABOUT THIS.", "ENOUGH THOUGHT LEADERSHIP."],
  TIGER_MAX: ["STOP.", "CLOSE LINKEDIN.", "THIS IS BETWEEN YOU AND THE TIGER."]
};

export function randomMessage(): string {
  return TIGER_MESSAGES[Math.floor(Math.random() * TIGER_MESSAGES.length)] ?? TIGER_MESSAGES[0];
}

export function randomHeadline(stage: Exclude<TigerStage, "NORMAL" | "PAWS">): string {
  const options = HEADLINES[stage];
  return options[Math.floor(Math.random() * options.length)] ?? options[0] ?? "THE TIGER HAS ARRIVED.";
}
