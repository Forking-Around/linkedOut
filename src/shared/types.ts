/** Anger level. 0 = no tiger. 1 arrives after one minute; +1 every minute; 6 is the final boss and repeats. */
export type Level = 1 | 2 | 3 | 4 | 5 | 6;

export type Pose =
  | "waddle" // walking on the spot, belly swinging (the scene moves the container)
  | "sit"    // idle: breathing belly, blinking, tail flicks
  | "wave"   // sitting, waving one stubby paw
  | "flop"   // lying on his belly/side like a melted loaf
  | "tap"    // tapping an imaginary watch / drumming a paw, unimpressed
  | "swipe"  // one big paw swat with claws
  | "chomp"  // big open/close chewing, cheeks full
  | "roar"   // mouth enormous, head back, whole body shaking
  | "squish" // front view pressed against the glass: belly, cheeks and paws flattened
  | "sleep"  // curled up snoring
  | "dance"  // victory belly dance
  | "pull";  // leaning back, both paws gripping something at the top right of his box, heels skidding

export interface TigerRig {
  /** Root element. Scales to the width of its parent; intrinsic aspect ratio 1:1. Feet at the bottom edge. */
  readonly el: HTMLElement;
  setPose(pose: Pose): void;
  /** Expression/redness/fur-puff, 1 = adorable, 6 = feral. Always still fat. */
  setLevel(level: Level): void;
  /** Default faces right. */
  setFacing(direction: "left" | "right"): void;
  /** One-shot belly jiggle (poke, landing). */
  jiggle(): void;
  destroy(): void;
}

export type SoundName =
  | "waddle" | "boing" | "thud" | "purr" | "meow" | "tap" | "swipe" | "chomp"
  | "burp" | "grumble" | "roar" | "squeak" | "tada" | "snore";

export interface TigerSound {
  /** Call from a user gesture to unlock audio. */
  arm(): void;
  play(name: SoundName): void;
  setEnabled(enabled: boolean): void;
  setVolume(volume: number): void;
}

export interface Settings {
  enabled: boolean;
  secondsPerLevel: number;
  soundEnabled: boolean;
  volume: number;
}

export interface DailyUsage { date: string; activeSeconds: number; encounters: number; }

/** Anger survives reloads, and cools while you are away. */
export interface AngerState { seconds: number; at: number; }

export interface StoredState { settings: Settings; dailyUsage: DailyUsage; anger: AngerState; }
