import type { Level } from "../shared/types";
import { buttons, line } from "../lines";
import { isTyping } from "./show-draft";
import { div } from "./show-fx";
import type { Voice } from "./scene-roam";
import type { Scope, Stage } from "./show-stage";
import { clamp } from "./show-stage";

export type Answer = "leave" | "stay";
type Side = "up" | "down" | "left" | "right";
const GAP = 20, EDGE = 12, NAG_MS = 8000;

/** The speech bubble: follows him about, holds the buttons, and hides the stay button from the cursor. */
export class Bubble implements Voice {
  readonly el = div("bubble");
  private readonly text = document.createElement("p");
  private readonly row = div("row");
  private readonly tail = div("tail");
  private readonly hint = document.createElement("p");
  private readonly leave = document.createElement("button");
  private readonly stay = document.createElement("button");
  private at = { x: 0, y: 0 };
  private goal = { x: 0, y: 0 };
  private side: Side = "up";
  private mouse = { x: -999, y: -999, t: 0 };
  private offset = { x: 0, y: 0 };
  private dodges: number;
  private dodging = false;
  private tabbed = false;
  private spokeAt = 0;
  /** When the buttons first appeared. */
  askedAt = 0;
  /** Once he is closing the tab the stay button is a safety control and stops being funny. */
  /** The countdown, when there is one, so the bubble keeps off it. */
  clock: Element | undefined;
  private closing = false;
  get serious(): boolean { return this.closing; }
  set serious(on: boolean) { this.closing = on; this.hint.textContent = on ? "Esc to stop him" : "Esc to shoo him"; }

  constructor(private readonly s: Scope, private readonly level: Level, private readonly onAnswer: (a: Answer) => void) {
    const { st } = s;
    this.dodges = st.reduced ? 0 : Math.max(0, Math.min(3, level - 2));
    this.el.hidden = true;
    this.text.className = "say";
    this.text.setAttribute("aria-live", "polite");
    const labels = buttons(level);
    this.leave.type = this.stay.type = "button";
    this.leave.className = "leave"; this.leave.textContent = labels.leave;
    this.stay.className = "stay"; this.stay.textContent = labels.stay;
    this.hint.className = "hint"; this.hint.textContent = "Esc to shoo him";
    this.row.append(this.leave, this.stay);
    this.row.hidden = this.hint.hidden = true;
    this.el.append(this.tail, this.text, this.row, this.hint);
    st.ui.append(this.el);
    this.leave.addEventListener("click", () => this.onAnswer("leave"));
    this.stay.addEventListener("click", (e) => { if (e.detail === 0 || !this.dodge()) this.onAnswer("stay"); });
    this.stay.addEventListener("pointerenter", (e) => { this.track(e); if (e.pointerType !== "touch") this.dodge(); });
    st.holdStill = () => this.wanted();
    const loop = (): void => { if (s.cancelled) return; this.frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  say(text: string): void {
    this.s.check();
    const fresh = this.el.hidden;
    this.el.hidden = false;
    this.text.textContent = text;
    this.spokeAt = performance.now();
    if (fresh) this.layout(true);
    if (!this.s.st.reduced) this.el.animate(fresh
      ? [{ scale: "0.2", opacity: 0 }, { scale: "1.08", opacity: 1, offset: 0.6 }, { scale: "1" }]
      : [{ scale: "1" }, { scale: "1.05" }, { scale: "1" }], { duration: fresh ? 280 : 200, easing: "ease-out" });
  }
  hush(): void { this.el.hidden = true; }
  ask(text: string): void {
    this.askedAt ||= performance.now();
    this.row.hidden = this.hint.hidden = false;
    this.el.classList.add("asking");
    this.say(text);
  }
  /** Takes the buttons away; he has his answer. */
  settle(): void {
    this.row.hidden = this.hint.hidden = true;
    this.el.classList.remove("asking");
  }
  nag(): void { if (this.askedAt && !this.serious && performance.now() - this.spokeAt > NAG_MS) this.say(line(this.level, "nag")); }
  poke(): void { if (performance.now() - this.spokeAt > 500 && !this.el.hidden) this.say(line(this.level, "poke")); }
  track(e: PointerEvent): void { this.mouse = { x: e.clientX, y: e.clientY, t: performance.now() }; }

  /** First Tab goes to his buttons, unless the user is typing. */
  tab(e: KeyboardEvent): void {
    if (this.tabbed || this.row.hidden || e.shiftKey || isTyping() || this.s.st.root.activeElement) return;
    this.tabbed = true;
    e.preventDefault();
    this.leave.focus();
  }

  /** The user is on the way to a button. A cursor merely lying in his path does not count. */
  private wanted(): boolean {
    if (this.row.hidden) return false;
    if (this.s.st.root.activeElement) return true;
    const { x, y, t } = this.mouse, age = performance.now() - t;
    const near = (el: Element, m: number): boolean => { const r = el.getBoundingClientRect(); return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; };
    return (age < 2500 && (near(this.el, 80) || near(this.stay, 60))) || (age < 6000 && near(this.el, 0));
  }

  /** Returns true if the button got away. */
  private dodge(): boolean {
    if (this.dodging) return true;
    if (this.dodges <= 0 || this.serious) return false;
    this.dodges--;
    this.dodging = true;
    const { st } = this.s;
    const b = this.stay.getBoundingClientRect(), keep = [this.leave.getBoundingClientRect(), this.text.getBoundingClientRect(), st.part("head")];
    const clear = (l: number, t: number): boolean => keep.every((k) => l + b.width < k.left - 6 || l > k.right + 6 || t + b.height < k.top - 6 || t > k.bottom + 6);
    let best = { l: b.left, t: b.top, score: -1 };
    for (let i = 0; i < 48; i++) {
      const a = (i / 24) * Math.PI * 2, d = i < 24 ? 190 : 300;
      const l = clamp(b.left + Math.cos(a) * d, EDGE, st.W - b.width - EDGE), t = clamp(b.top + Math.sin(a) * d, EDGE, st.H - b.height - EDGE);
      const away = Math.hypot(l + b.width / 2 - this.mouse.x, t + b.height / 2 - this.mouse.y);
      const score = Math.min(away, 220) + (clear(l, t) ? 200 : 0) + Math.random() * 40;
      if (score > best.score) best = { l, t, score };
    }
    const from = `${this.offset.x}px ${this.offset.y}px`;
    this.offset = { x: this.offset.x + best.l - b.left, y: this.offset.y + best.t - b.top };
    const to = `${this.offset.x}px ${this.offset.y}px`;
    this.stay.style.translate = to;
    this.stay.style.pointerEvents = "none";
    st.play("boing");
    this.stay.animate([{ translate: from, rotate: "0deg" }, { translate: to, rotate: "360deg" }], { duration: 260, easing: "cubic-bezier(.2,1.3,.4,1)" });
    window.setTimeout(() => { this.dodging = false; this.stay.style.pointerEvents = ""; if (this.dodges === 0) this.stay.classList.add("tired"); }, 270);
    this.say(line(this.level, "dodge"));
    return true;
  }

  private frame(): void {
    if (this.el.hidden || this.wanted()) return;
    this.layout(false);
  }

  private layout(snap: boolean): void {
    const { st } = this.s;
    this.at.x += st.strolled; this.goal.x += st.strolled; st.strolled = 0; // keeps step with him
    const t = st.fat.getBoundingClientRect(), f = st.part("head"), w = this.el.offsetWidth, h = this.el.offsetHeight;
    if (this.row.hidden && (t.right < 0 || t.left > st.W)) { this.hush(); return; } // he took his remark with him
    // He is large, so covering his body is fine; covering his face or the countdown is not.
    const cx = clamp((f.left + f.right) / 2, 0, st.W), my = f.top + f.height * 0.6;
    const cxl = clamp(cx - w / 2, EDGE, st.W - w - EDGE), beside = clamp(my - h * 0.6, EDGE, st.H - h - EDGE - 6);
    const keep = [f, this.clock?.getBoundingClientRect()];
    const covers = (x: number, y: number): number => keep.reduce((sum, k) => !k ? sum : sum
      + Math.max(0, Math.min(x + w, k.right) - Math.max(x, k.left)) * Math.max(0, Math.min(y + h, k.bottom) - Math.max(y, k.top)), 0);
    const spots: Record<Side, { x: number; y: number }> = {
      up: { x: cxl, y: f.top - h - GAP }, left: { x: f.left - w - GAP, y: beside },
      right: { x: f.right + GAP, y: beside }, down: { x: cxl, y: f.bottom + GAP }
    };
    const fits = (k: Side): boolean => {
      const { x, y } = spots[k];
      return x >= EDGE && y >= EDGE && x + w <= st.W - EDGE && y + h <= st.H - EDGE - 6 && covers(x, y) === 0;
    };
    const climbing = st.turn.style.rotate === "-90deg", front: Side = st.facing === "left" ? "left" : "right";
    // Prefer staying on the same side so it does not hop about.
    const side = ([climbing ? "left" : this.side, "up", front, "left", "right"] as Side[]).find(fits);
    let goal: { x: number; y: number };
    if (side) { goal = spots[side]; this.side = side; }
    else { // his face fills the screen: whichever edge spot hides least of it, favouring where it already is
      const xs = [EDGE, (st.W - w) / 2, st.W - w - EDGE], ys = [EDGE, st.H - h - EDGE - 10];
      goal = xs.flatMap((x) => ys.map((y) => ({ x, y }))).map((q) => ({ ...q, bad: covers(q.x, q.y) - (Math.hypot(q.x - this.goal.x, q.y - this.goal.y) < 4 ? 4000 : 0) })).sort((p, q) => p.bad - q.bad)[0]!;
    }
    this.tail.style.display = side ? "" : "none";
    if (snap || Math.hypot(goal.x - this.goal.x, goal.y - this.goal.y) > 14) {
      this.goal = { x: goal.x, y: goal.y };
      if (this.offset.x || this.offset.y) { // the button sneaks back while nobody is looking
        this.offset = { x: 0, y: 0 };
        this.stay.style.translate = "0px 0px";
      }
    }
    const k = snap || st.reduced ? 1 : covers(this.at.x, this.at.y) > 0 ? 0.5 : 0.2;
    this.at.x += (this.goal.x - this.at.x) * k;
    this.at.y += (this.goal.y - this.at.y) * k;
    this.at.x = clamp(this.at.x, EDGE, st.W - w - EDGE);
    this.at.y = clamp(this.at.y, EDGE, st.H - h - EDGE);
    this.el.style.translate = `${this.at.x.toFixed(1)}px ${this.at.y.toFixed(1)}px`;
    const { x, y } = this.at;
    const tail = this.tail.style;
    this.tail.className = `tail ${this.side === "up" ? "" : this.side === "down" ? "up" : this.side}`;
    if (this.side === "up" || this.side === "down") { tail.left = `${clamp(cx - x, 34, w - 34) - 4}px`; tail.top = this.side === "up" ? `${h - 6}px` : "-2px"; }
    else { tail.top = `${clamp(my - y, 34, h - 34) - 4}px`; tail.left = this.side === "left" ? `${w - 6}px` : "-2px"; }
    this.el.style.setProperty("--tx", this.side === "left" ? "100%" : this.side === "right" ? "0%" : `${clamp(cx - x, 0, w)}px`);
    this.el.style.setProperty("--ty", this.side === "up" ? "100%" : "0%");
  }
}
