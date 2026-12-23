import type { Level, Pose, TigerRig } from "../shared/types";
import { tigerSvg } from "./rig-art";
import { GAIT, RIG_CSS } from "./rig-css";

export { RIG_CSS };

/** Distance walked per cycle as a fraction of the tiger's width, so planted feet do not slide. */
export const WALK_STRIDE = GAIT[1].stride;
export const WALK_CYCLE_MS = GAIT[1].cycleMs;
/** He stomps from level 3 and charges from level 5, so stride and cycle depend on the level. */
export const WALK_GAIT: Readonly<Record<Level, { stride: number; cycleMs: number }>> = GAIT;

let instances = 0;

const WOBBLE: Keyframe[] = [
  { transform: "scale(1, 1)" },
  { transform: "scale(1.14, .84)", offset: 0.14 },
  { transform: "scale(.9, 1.12)", offset: 0.32 },
  { transform: "scale(1.08, .92)", offset: 0.5 },
  { transform: "scale(.96, 1.04)", offset: 0.68 },
  { transform: "scale(1.02, .98)", offset: 0.84 },
  { transform: "scale(1, 1)" },
];
const BELLY_WOBBLE: Keyframe[] = [
  { transform: "none" },
  { transform: "translate(7px, 5px) rotate(-5deg) scale(1.1, .9)", offset: 0.2 },
  { transform: "translate(-7px, -3px) rotate(5deg) scale(.93, 1.08)", offset: 0.4 },
  { transform: "translate(5px, 2px) rotate(-3deg) scale(1.05, .95)", offset: 0.6 },
  { transform: "translate(-3px, 0) rotate(2deg) scale(.98, 1.02)", offset: 0.8 },
  { transform: "none" },
];

export function createTiger(): TigerRig {
  const el = document.createElement("div");
  el.className = "lo-rig";
  // Ids stay unique even when several copies of the bundle share a document.
  el.innerHTML = tigerSvg(`lo${(instances++).toString(36)}${Math.random().toString(36).slice(2, 7)}`);
  el.dataset.pose = "sit";
  el.dataset.level = "1";
  el.dataset.facing = "right";
  const body = el.querySelector(".jig");
  const bellies = [...el.querySelectorAll(".belly, .wbelly, .qbelly")];
  let wobbles: Animation[] = [];
  const settle = () => { for (const w of wobbles) w.cancel(); wobbles = []; };

  return {
    el,
    setPose(pose: Pose) { if (el.dataset.pose !== pose) el.dataset.pose = pose; },
    setLevel(level) { el.dataset.level = String(level); },
    setFacing(direction) { el.dataset.facing = direction; },
    jiggle() {
      settle();
      if (!body?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      wobbles = [body.animate(WOBBLE, { duration: 720, easing: "ease-out" }),
        ...bellies.map((b) => b.animate(BELLY_WOBBLE, { duration: 900, delay: 50, easing: "ease-out" }))];
    },
    destroy() { settle(); el.remove(); },
  };
}
