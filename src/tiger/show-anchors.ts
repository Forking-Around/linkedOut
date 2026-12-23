import type { Pose } from "../shared/types";
import { div } from "./show-fx";

/**
 * Where things are on him, as fractions of his box while he faces right. Every contact point in the
 * show (bites, swats, taps, his grip on the tab, where the bubble must not go) comes from here.
 * If the drawing carries data-anchor="head|mouth|paw" elements, those win.
 */
export type PartName = "head" | "mouth" | "paw";
type At = readonly [x: number, y: number];

const HEADS: Record<Pose, At> = {
  waddle: [0.72, 0.4], sit: [0.51, 0.33], wave: [0.51, 0.33], flop: [0.68, 0.78], tap: [0.51, 0.28], swipe: [0.48, 0.28],
  chomp: [0.51, 0.28], roar: [0.51, 0.3], squish: [0.5, 0.26], sleep: [0.6, 0.77], dance: [0.51, 0.28], pull: [0.31, 0.31]
};
const MOUTHS: Partial<Record<Pose, At>> = { chomp: [0.53, 0.38], roar: [0.52, 0.37] };
const PAWS: Partial<Record<Pose, At>> = { wave: [1, 0.5], swipe: [1.1, 0.55], tap: [0.38, 0.67], pull: [0.94, 0.08] };
/** Width and height, ears and cheeks included. */
const SIZE: Record<PartName, At> = { head: [0.66, 0.52], mouth: [0.16, 0.08], paw: [0.16, 0.12] };

export function anchorAt(part: PartName, pose: Pose): At {
  const head = HEADS[pose];
  if (part === "head") return head;
  return (part === "mouth" ? MOUTHS : PAWS)[pose] ?? (part === "mouth" ? [head[0], head[1] + 0.1] : [0.5, 0.92]);
}

/** Invisible markers riding on his body, so leans, squashes, flips and zooms carry them along. */
export class Anchors {
  private readonly marks = new Map<PartName, HTMLElement>();
  constructor(private readonly on: HTMLElement, private readonly rig: HTMLElement) {}

  rect(part: PartName, pose: Pose, facing: "left" | "right"): DOMRect {
    let best: DOMRect | undefined;
    for (const el of this.rig.querySelectorAll(`[data-anchor="${part}"]`)) {
      const r = el.getBoundingClientRect();
      if (r.width > 1 && (!best || r.width * r.height > best.width * best.height)) best = r;
    }
    if (best) return best;
    let mark = this.marks.get(part);
    if (!mark) { mark = div("mark"); this.marks.set(part, mark); this.on.append(mark); }
    const [x, y] = anchorAt(part, pose), [w, h] = SIZE[part];
    mark.style.cssText = `left:${((facing === "left" ? 1 - x : x) - w / 2) * 100}%;top:${(y - h / 2) * 100}%;width:${w * 100}%;height:${h * 100}%`;
    return mark.getBoundingClientRect();
  }
}
