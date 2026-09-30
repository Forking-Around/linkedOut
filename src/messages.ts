import type { TigerStage } from "./shared/types";

export const TIGER_MESSAGES: Record<Exclude<TigerStage, "NORMAL" | "PAWS">, readonly string[]> = {
  TIGER_LEVEL_1: [
    "Hi. Tiny question. Why are we still here?",
    "I walked through actual snow for this feed check.",
    "You said ‘two minutes.’ I have stripes, not amnesia.",
    "One more carousel and I start eating the bullet points.",
    "That was the fourth person who is ‘beyond excited.’"
  ],
  TIGER_LEVEL_2: [
    "I crossed Siberia. You crossed absolutely nothing. Close the tab.",
    "Someone just became CEO of a company with three employees.",
    "Breaking: a man in a blazer learned resilience at an airport.",
    "Your network will survive without your silent scrolling.",
    "Another promotion post won't promote you. I checked."
  ],
  TIGER_LEVEL_3: [
    "WE TALKED ABOUT THIS. I even brought my serious tiger.",
    "Congratulations! You have networked with zero humans.",
    "The next post is a PDF carousel. Save yourself.",
    "Someone woke up at 4 AM. You do not need the full timeline.",
    "I am one ‘thoughts?’ away from sitting on the router."
  ],
  TIGER_MAX: [
    "Everyone got promoted. Everyone raised $10M. Everyone is humbled. GO.",
    "I now live here. This feed belongs to the tiger.",
    "The algorithm called. Even it thinks this is getting weird.",
    "Your evening has filed a missing-person report.",
    "LinkedIn has begun showing posts you already ignored. We are in the endgame.",
    "Close the tab before somebody announces a podcast.",
    "This is no longer networking. This is digital birdwatching for job titles.",
    "You have unlocked LinkedIn Premium Regret. Benefits include regret."
  ]
};

const HEADLINES: Record<Exclude<TigerStage, "NORMAL" | "PAWS">, string[]> = {
  TIGER_LEVEL_1: ["🐯 BRO.", "A SMALL INTERVENTION."],
  TIGER_LEVEL_2: ["STILL HERE?", "THE TIGER IS CONCERNED."],
  TIGER_LEVEL_3: ["WE TALKED ABOUT THIS.", "ENOUGH THOUGHT LEADERSHIP."],
  TIGER_MAX: ["STOP.", "CLOSE LINKEDIN.", "THIS IS BETWEEN YOU AND THE TIGER."]
};

export function randomMessage(stage: Exclude<TigerStage, "NORMAL" | "PAWS">): string {
  const options = TIGER_MESSAGES[stage];
  return options[Math.floor(Math.random() * options.length)] ?? options[0] ?? "The tiger would like a word.";
}

export function randomHeadline(stage: Exclude<TigerStage, "NORMAL" | "PAWS">): string {
  const options = HEADLINES[stage];
  return options[Math.floor(Math.random() * options.length)] ?? options[0] ?? "THE TIGER HAS ARRIVED.";
}
