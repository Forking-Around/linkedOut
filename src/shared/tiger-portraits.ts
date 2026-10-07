import type { TigerMood } from "./types";

export interface TigerPortrait {
  filename: string;
  alt: string;
  position: string;
}

export const TIGER_PORTRAITS: Record<TigerMood, TigerPortrait> = {
  watching: {
    filename: "tiger-curious.png",
    alt: "A curious tiger looking nose-first into the camera",
    position: "50% 50%"
  },
  concerned: {
    filename: "tiger-snow.jpg",
    alt: "A round tiger in the snow checking in on you",
    position: "55% 25%"
  },
  annoyed: {
    filename: "tiger-boop.jpg",
    alt: "A cute tiger leaning close to the camera for a nose boop",
    position: "50% 50%"
  },
  angry: {
    filename: "tiger-aggressive.webp",
    alt: "A snarling tiger warning you to stop scrolling",
    position: "50% 50%"
  },
  done_with_you: {
    filename: "tiger-aggressive.webp",
    alt: "A snarling tiger guarding the feed",
    position: "50% 50%"
  }
};
