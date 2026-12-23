import type { Level, Pose, SoundName, TigerRig, TigerSound } from "../shared/types";
import { getVisiblePosts } from "../posts";
import { RIG_CSS, WALK_GAIT, createTiger } from "./rig";
import { STAGE_CSS } from "./show-css";
import { div } from "./show-fx";

export class Cancelled extends Error {}
export type Props = Record<string, string>;
export interface Point { x: number; y: number; }
/** A page element he may play with, and where it was before he touched it. */
export interface Toy { el: HTMLElement; home: DOMRect; c: Point; }
export interface WalkOptions { rate?: number; quiet?: boolean; prints?: boolean; }

const EASE = "cubic-bezier(.35,0,.25,1)";
export const OUT = "cubic-bezier(.15,.8,.3,1)";
export const IN = "cubic-bezier(.6,0,.9,.4)";
export const BACK = "cubic-bezier(.3,1.7,.5,1)";
/** Where to find parts of him in whatever drawing is on stage, and where they roughly are if the artist renames them. */
const PARTS = {
  face: { find: '[data-anchor="head"], [class$="head"]', box: [0.28, 0.1, 0.44, 0.36] },
  mouth: { find: '[data-anchor="mouth"], .chompmouth, .mouths, .mouth', box: [0.42, 0.36, 0.16, 0.08] }
} as const;
/** Big animals have a slow stride. */
const CADENCE = 0.78;
/** Constant acceleration, as easings: falling, and its mirror image. */
export const FALL = "cubic-bezier(.333,0,.667,.333)";
export const RISE = "cubic-bezier(.333,.667,.667,1)";
/** px per ms squared. Low enough to read, high enough to feel heavy. */
const GRAVITY = 0.0027;
/** Something with mass that was knocked: overshoots, swings back, settles. */
function spring(damping: number, swings: number): string {
  const points = Array.from({ length: 33 }, (_, i) => { const t = i / 32; return i === 32 ? "1" : (1 - Math.exp(-damping * t) * Math.cos(swings * Math.PI * 2 * t)).toFixed(3); });
  return `linear(${points.join(",")})`;
}
export const SETTLE = spring(5, 1.6);
export const SWING = spring(4, 2.6);
export const rand = (a: number, b: number): number => a + Math.random() * (b - a);
export const clamp = (v: number, a: number, b: number): number => Math.min(Math.max(v, a), Math.max(a, b));

/** Everything that exists while he is on screen: his DOM, and a record of what he did to the page. */
export class Stage {
  readonly host = document.createElement("div");
  readonly root: ShadowRoot;
  readonly under = div("layer"); // behind him: footprints, shadow, props
  readonly actor = div("actor");
  readonly turn = div("turn");   // rotation (walking up walls)
  readonly hop = div("hop");     // jumps
  readonly body = div("body");   // squash, lean
  readonly fat = div("fat");     // how much he has eaten
  readonly over = div("layer");  // in front of him: lettering, crumbs, claw marks
  readonly ui = div("layer");
  readonly rig: TigerRig = createTiger();
  readonly toys: Toy[];
  readonly size: number;
  w: number;
  pos: Point = { x: 0, y: 0 };
  facing: "left" | "right" = "right";
  weight = 1;
  /** Ground covered on foot since the bubble last caught up. */
  strolled = 0;
  /** How fast he was falling when he last touched down, px per ms. */
  impact = 0.6;
  /** Set by the show: true while the user is reaching for a button, so he should stand still. */
  holdStill: () => boolean = () => false;
  private readonly pageAnims = new Set<Animation>();
  private readonly touched = new Map<Element, { origin: string; base: Props }>();
  private readonly minis: TigerRig[] = [];

  constructor(readonly level: Level, readonly sound: TigerSound, readonly reduced: boolean) {
    this.toys = getVisiblePosts().map((el) => toy(el));
    const k = clamp(Math.min(innerWidth / 1440, innerHeight / 900), 0.5, 1.3);
    this.size = this.w = [540, 590, 650, 730, 840, 800][level - 1]! * k;
    this.host.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
    this.root = this.host.attachShadow({ mode: "open" });
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(STAGE_CSS + RIG_CSS);
    this.root.adoptedStyleSheets = [sheet];
    this.fat.append(this.rig.el);
    this.body.append(this.fat); this.hop.append(this.body); this.turn.append(this.hop); this.actor.append(this.turn);
    this.root.append(this.under, this.actor, this.over, this.ui);
    this.rig.setLevel(level);
    if (!this.toys.length) this.addBoxes();
    this.place(innerWidth + this.w, this.ground);
    document.documentElement.append(this.host);
  }

  get W(): number { return innerWidth; }
  get H(): number { return innerHeight; }
  get ground(): number { return innerHeight - 6; }

  play(name: SoundName): void { try { this.sound.play(name); } catch { /* silent tiger */ } }

  place(x: number, y: number, w = this.w): void {
    this.pos = { x, y }; this.w = w;
    this.actor.style.width = `${w}px`;
    this.actor.style.translate = `${x - w / 2}px ${y - w}px`;
  }

  /** Measured from the drawing, so it follows every pose, lean and squash. */
  part(name: keyof typeof PARTS): DOMRect {
    const { find, box } = PARTS[name];
    let best: DOMRect | undefined;
    for (const el of this.rig.el.querySelectorAll(find)) {
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.height > 1 && (!best || r.width * r.height > best.width * best.height)) best = r;
    }
    if (best) return best;
    const b = this.fat.getBoundingClientRect(), x = this.facing === "left" ? 1 - box[0] - box[2] : box[0];
    return new DOMRect(b.left + b.width * x, b.top + b.height * box[1], b.width * box[2], b.height * box[3]);
  }
  /** Top of whatever is drawn right now, ignoring puffs and sweat. */
  artTop(): number {
    let top = Infinity;
    for (const el of this.rig.el.querySelectorAll("path, ellipse, circle, rect, polygon")) {
      if (el.closest(".fx, defs, clipPath, mask")) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 1 && r.height > 1) top = Math.min(top, r.top);
    }
    return Number.isFinite(top) ? top : this.pos.y - this.w;
  }

  /** A footfall is felt by whatever is near it. */
  shiver(): void {
    const p = [1, 1.2, 2.2, 2.8, 4, 4][this.level - 1]!;
    for (const t of [...this.toys, ...this.asides()]) {
      const near = 1 - Math.abs(t.c.x - this.pos.x) / (this.w * 1.1 + t.home.width / 2);
      if (near > 0) this.nudge(t.el, [{ translate: "0 0", rotate: "0deg" }, { translate: `0 ${p * near}px`, rotate: `${0.12 * p * near}deg`, offset: 0.25 }, { translate: `0 ${-p * near * 0.5}px`, rotate: `${-0.07 * p * near}deg`, offset: 0.6 }, { translate: "0 0", rotate: "0deg" }], { duration: 240, delay: 20 });
    }
  }

  /** Nothing on the page to play with: he brings his own cardboard boxes. */
  private addBoxes(): void {
    for (const [w, h, x, y] of [[420, 190, -230, 190], [260, 150, 40, 340]] as const) {
      const box = div("box", "SYNERGY");
      box.style.cssText = `width:${w}px;height:${h}px;left:${this.W / 2 + x}px;top:${this.H - y}px`;
      this.under.append(box);
      this.toys.push({ el: box, home: new DOMRect(this.W / 2 + x, this.H - y, w, h), c: { x: this.W / 2 + x + w / 2, y: this.H - y + h / 2 } });
    }
  }

  mini(level: Level): TigerRig {
    const rig = createTiger();
    rig.setLevel(level);
    this.minis.push(rig);
    return rig;
  }

  /** Big page regions, for shaking and tilting everything at once without breaking position:fixed children of body. */
  panels(): HTMLElement[] {
    const all = [...document.querySelectorAll<HTMLElement>("header, nav, main, aside, [role=main], [role=banner]")]
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < this.H; });
    const outer = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
    return outer.length ? outer : this.toys.map((t) => t.el);
  }

  asides(): Toy[] {
    return [...document.querySelectorAll<HTMLElement>("aside")].map((el) => toy(el)).filter((t) => t.home.width > 80 && t.home.bottom > 0 && t.home.top < this.H);
  }

  /** Moves a page element. Only animations, never inline styles, so cancelling restores it exactly. */
  page(el: HTMLElement, to: Props, options: KeyframeAnimationOptions): Animation {
    let info = this.touched.get(el);
    const now = getComputedStyle(el);
    if (!info) {
      const r = el.getBoundingClientRect();
      const x = r.width / 2, y = (clamp(r.top, 0, this.H) + clamp(r.bottom, 0, this.H)) / 2 - r.top;
      info = { origin: `${x}px ${y}px`, base: {} };
      this.touched.set(el, info);
    }
    const from: Props = { transformOrigin: info.origin };
    for (const key of Object.keys(to)) {
      from[key] = now[key as keyof CSSStyleDeclaration] as string;
      info.base[key] ??= from[key]!;
    }
    const a = el.animate([from, { ...to, transformOrigin: info.origin }], { easing: EASE, fill: "both", ...options });
    this.pageAnims.add(a);
    return a;
  }

  /** A shove that leaves no trace, added on top of whatever else the element is doing. */
  nudge(el: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions): void {
    if (this.reduced) return;
    const a = el.animate(frames, { composite: "add", ...options });
    this.pageAnims.add(a);
    a.onfinish = () => this.pageAnims.delete(a);
  }

  shake(power: number, ms = 450, vertical = false): void {
    if (this.reduced) return;
    const frames: Keyframe[] = [];
    const n = Math.max(4, Math.round(ms / 55));
    for (let i = 0; i <= n; i++) {
      const p = power * (1 - i / n) * (i % 2 ? 1 : -0.6);
      frames.push({ translate: i === n || i === 0 ? "0px 0px" : vertical ? `0px ${p}px` : `${p}px ${p * (i % 3 ? 0.6 : -0.6)}px` });
    }
    for (const el of this.panels()) this.nudge(el, frames, { duration: ms });
  }

  /** Puts the whole page back, politely. */
  async tidy(ms = 900): Promise<void> {
    const old = [...this.pageAnims];
    const back: Animation[] = [];
    let i = 0;
    for (const [el, info] of this.touched) {
      const now = getComputedStyle(el);
      const from: Props = { transformOrigin: info.origin };
      const to: Props = { transformOrigin: info.origin };
      for (const [key, value] of Object.entries(info.base)) if (key !== "clipPath") { from[key] = now[key as keyof CSSStyleDeclaration] as string; to[key] = value; }
      const a = el.animate([from, to], { duration: this.reduced ? 1 : ms, delay: this.reduced ? 0 : i++ * 60, easing: SETTLE, fill: "backwards" });
      this.pageAnims.add(a); back.push(a);
    }
    this.touched.clear();
    for (const a of old) { a.cancel(); this.pageAnims.delete(a); }
    await Promise.allSettled(back.map((a) => a.finished));
    for (const a of back) { a.cancel(); this.pageAnims.delete(a); }
  }

  destroy(): void {
    for (const a of this.pageAnims) a.cancel();
    this.pageAnims.clear(); this.touched.clear();
    for (const m of this.minis) m.destroy();
    this.rig.destroy();
    this.host.remove();
  }
}

function toy(el: HTMLElement): Toy {
  const home = el.getBoundingClientRect();
  return { el, home, c: { x: home.left + home.width / 2, y: (clamp(home.top, 0, innerHeight) + clamp(home.bottom, 0, innerHeight)) / 2 } };
}

/** Speeds up his looping animations (footfalls, chewing), leaving one-shot transitions alone. */
export function setTempo(rig: TigerRig, rate: number): void {
  for (const a of rig.el.getAnimations({ subtree: true })) {
    if (a.effect?.getTiming().iterations === Infinity && Math.abs(a.playbackRate - rate) > 0.02) a.playbackRate = rate;
  }
}

/** A cancellable stretch of performance. Every await inside a cancelled scope rejects with Cancelled. */
export class Scope {
  private readonly ctl = new AbortController();
  constructor(readonly st: Stage, parent?: Scope) {
    if (parent) {
      if (parent.ctl.signal.aborted) this.cancel();
      else parent.ctl.signal.addEventListener("abort", () => this.cancel(), { once: true });
    }
  }
  get cancelled(): boolean { return this.ctl.signal.aborted; }
  cancel(): void { this.ctl.abort(); }

  hold<T>(begin: (done: (value: T) => void) => () => void): Promise<T> {
    const { signal } = this.ctl;
    const promise = new Promise<T>((resolve, reject) => {
      if (signal.aborted) { reject(new Cancelled()); return; }
      let undo = (): void => {};
      const abort = (): void => { undo(); reject(new Cancelled()); };
      signal.addEventListener("abort", abort, { once: true });
      undo = begin((value) => { signal.removeEventListener("abort", abort); resolve(value); });
    });
    promise.catch(() => {}); // may be deliberately left un-awaited
    return promise;
  }
  /** Runs something alongside the scene. */
  bg(work: Promise<unknown>): void { work.catch((e) => { if (!(e instanceof Cancelled)) console.debug("[LinkedOut]", e); }); }
  check(): void { if (this.cancelled) throw new Cancelled(); }

  wait(ms: number): Promise<void> {
    return this.hold((done) => { const t = setTimeout(done, ms); return () => clearTimeout(t); });
  }
  /** One-shot flourish on his own DOM. */
  anim(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Promise<void> {
    return this.hold((done) => { const a = el.animate(frames, options); a.onfinish = () => done(); return () => a.cancel(); });
  }
  /** Moves his own DOM to a new resting style; frozen in place if cancelled. */
  tween(el: HTMLElement, to: Props, options: KeyframeAnimationOptions, started?: (a: Animation) => void): Promise<void> {
    return this.hold((done) => {
      const css = getComputedStyle(el);
      const from: Props = {};
      for (const key of Object.keys(to)) from[key] = css[key as keyof CSSStyleDeclaration] as string;
      const a = el.animate([from, to], { easing: EASE, ...options });
      Object.assign(el.style, to);
      started?.(a);
      a.onfinish = () => done();
      return () => {
        const now: Props = {};
        for (const key of Object.keys(to)) now[key] = css[key as keyof CSSStyleDeclaration] as string;
        Object.assign(el.style, now);
        a.cancel();
      };
    });
  }
  page(t: Toy | HTMLElement, to: Props, options: KeyframeAnimationOptions): Promise<void> {
    return this.hold((done) => {
      const a = this.st.page("el" in t ? t.el : t, to, options);
      a.onfinish = () => done();
      return () => a.pause();
    });
  }
  /** Temporary DOM that disappears when the work ends or is cancelled. */
  async temp(el: Element, layer: HTMLElement, work: () => Promise<unknown>): Promise<void> {
    this.check();
    layer.append(el);
    try { await work(); } finally { el.remove(); }
  }

  // ---- directing him ----
  pose(p: Pose, rate = 1): void {
    this.check();
    const { rig } = this.st;
    rig.setPose(p);
    setTempo(rig, rate);
  }
  face(d: "left" | "right"): void { this.check(); this.st.facing = d; this.st.rig.setFacing(d); }
  toward(x: number): void { this.face(x < this.st.pos.x ? "left" : "right"); }

  /** Carries him somewhere without his feet being involved. */
  async move(x: number, y: number, options: KeyframeAnimationOptions): Promise<void> {
    const { st } = this;
    st.pos = { x, y };
    try {
      await this.tween(st.actor, { translate: `${x - st.w / 2}px ${y - st.w}px` }, options);
    } catch (e) { // cancelled: work out where he stopped
      const [tx = "0", ty = "0"] = st.actor.style.translate.split(" ");
      st.pos = { x: parseFloat(tx) + st.w / 2, y: parseFloat(ty) + st.w };
      throw e;
    }
  }

  /**
   * Walks. His legs and his travel run off the same speed, so planted feet stay planted while he
   * looks where he is going, gets his weight moving, and brakes over the last step.
   */
  async walk(x: number, o: WalkOptions = {}): Promise<void> {
    const { st } = this;
    if (Math.abs(x - st.pos.x) < 4) return;
    const dir = x < st.pos.x ? -1 : 1, want = dir < 0 ? "left" : "right";
    const seen = st.pos.x > -st.w * 0.3 && st.pos.x < st.W + st.w * 0.3, leaving = x < -st.w * 0.4 || x > st.W + st.w * 0.4;
    if (st.facing !== want) { this.face(want); if (seen) await this.wait(rand(260, 380)); } else if (seen) await this.wait(rand(60, 160));

    const { stride, cycleMs } = WALK_GAIT[st.level];
    const girth = st.w * st.weight, natural = (stride * girth) / cycleMs; // px per ms with his legs at normal tempo
    const top = natural * (o.rate ?? 1.7) * CADENCE * rand(0.94, 1.06), step = (stride * girth) / 2;
    const accel = (top * top) / (2 * Math.min(step, Math.abs(x - st.pos.x) / 2));
    const phase = rand(0, 6), prints = o.prints !== false;
    let v = seen ? 0 : top, walked = 0, steps = 0, standing = false;
    this.pose("waddle", Math.max(0.1, v / natural));
    await this.hold<void>((done) => {
      let last = performance.now(), frame = 0;
      const tick = (now: number): void => {
        const dt = clamp(now - last, 0, 50); last = now;
        const left = Math.abs(x - st.pos.x), wait = st.holdStill();
        const cruise = top * (1 + 0.07 * Math.sin(phase + walked / 90)); // nobody walks like a metronome
        const goal = wait ? 0 : leaving ? cruise : Math.min(cruise, Math.sqrt(2 * accel * left) + natural * 0.12);
        v = goal > v ? Math.min(goal, v + accel * dt) : Math.max(goal, v - accel * 1.6 * dt);
        const by = Math.min(left, v * dt);
        walked += by;
        st.strolled += dir * by;
        st.place(st.pos.x + dir * by, st.pos.y);
        if (wait && v < natural * 0.1) { if (!standing) { standing = true; this.pose("sit"); } }
        else {
          if (standing) { standing = false; this.pose("waddle", 0.2); }
          setTempo(st.rig, Math.max(0.08, v / natural));
        }
        if (walked > (steps + 0.5) * step) {
          steps++;
          if (!o.quiet) st.play("waddle");
          st.shiver();
          if (prints) this.bg(this.print(steps));
        }
        if (left - by < 0.5) { done(); return; }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    });
    this.pose("sit");
  }
  private async print(i: number): Promise<void> {
    const { st } = this;
    const r = st.actor.getBoundingClientRect();
    const el = div("print");
    for (let k = 0; k < 4; k++) el.append(div(`toe t${k}`));
    el.style.cssText = `left:${r.left + r.width * (st.facing === "left" ? 0.62 : 0.38)}px;top:${r.bottom - 14 - (i % 2) * 9}px;rotate:${st.facing === "left" ? -80 : 80}deg`;
    const s = new Scope(st);
    // Footprints outlive the walk, but not the show.
    st.under.append(el);
    await s.anim(el, [{ opacity: 0.55 }, { opacity: 0.45, offset: 0.6 }, { opacity: 0 }], { duration: 2600 });
    el.remove();
  }

  /** Jumps `rise` px above where he stands (or above the target, if that is higher) and comes down on a true arc. */
  async leap(x: number, y: number, rise: number): Promise<void> {
    const { st } = this, g = GRAVITY;
    const up = Math.max(rise, st.pos.y - y + rise, 1), down = up + (y - st.pos.y);
    const fall = Math.sqrt((2 * down) / g), duration = Math.sqrt((2 * up) / g) + fall;
    const arc = (g * duration * duration) / 8;
    st.impact = g * fall;
    this.bg(this.anim(st.hop, [{ translate: "0 0", easing: RISE }, { translate: `0 ${-arc}px`, easing: FALL }, { translate: "0 0" }], { duration }));
    this.bg((async () => { // stretches on the way up, gathers himself on the way down
      await this.tween(st.body, { scale: ".93 1.08" }, { duration: duration * 0.3, easing: OUT });
      await this.tween(st.body, { scale: "1 1" }, { duration: duration * 0.6 });
    })());
    await this.move(x, y, { duration, easing: "linear" });
  }
  /** Hits the ground: deeper and longer the faster he arrived, then one small bounce. */
  async squash(k = 1 - clamp(this.st.impact * 0.17, 0.07, 0.36), ms = 380 + (1 - k) * 700): Promise<void> {
    const { st } = this, d = 1 - k;
    st.rig.jiggle();
    st.body.style.scale = "1 1";
    if (d > 0.12) this.bg(this.anim(st.hop, [{ translate: "0 0", easing: RISE }, { translate: `0 ${-d * 40}px`, easing: FALL }, { translate: "0 0" }], { duration: 2 * Math.sqrt((2 * d * 40) / GRAVITY), delay: ms * 0.3 }));
    await this.anim(st.body, [
      { scale: "1 1", easing: OUT }, { scale: `${1 + d} ${k}`, offset: 0.14, easing: "ease-in-out" }, { scale: `${1 - d * 0.35} ${1 + d * 0.4}`, offset: 0.42, easing: "ease-in-out" },
      { scale: `${1 + d * 0.25} ${1 - d * 0.25}`, offset: 0.68, easing: "ease-in-out" }, { scale: "1 1" }
    ], { duration: ms });
  }
  /** Gathers himself before a jump; stays down until leap() or release(). */
  crouch(ms = 260): Promise<void> { return this.tween(this.st.body, { scale: "1.11 .84" }, { duration: ms }); }
  release(ms = 220): Promise<void> { return this.tween(this.st.body, { scale: "1 1" }, { duration: ms, easing: BACK }); }
  lean(deg: number, ms = 300): Promise<void> { return this.tween(this.st.body, { rotate: `${deg}deg` }, { duration: ms }); }
  async land(power = 8 * clamp(this.st.impact, 0.5, 2)): Promise<void> {
    this.st.play("thud");
    this.st.shake(power, 420, true);
    await this.squash();
  }
}
