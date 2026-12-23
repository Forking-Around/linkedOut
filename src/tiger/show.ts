import type { Level, Pose, TigerSound } from "../shared/types";
import { line } from "../lines";
import type { Exit } from "./scene-acts";
import { actFor } from "./scene-acts";
import type { Ending } from "./scene-finale";
import { finale, respectDraft } from "./scene-finale";
import { roam } from "./scene-roam";
import type { Answer } from "./show-bubble";
import { Bubble } from "./show-bubble";
import { bits, sfx } from "./show-fx";
import { Cancelled, FALL, Scope, Stage, clamp } from "./show-stage";

export interface ShowDeps { sound: TigerSound; onLeave: () => void; }

const PATIENCE_MS = 35_000;
const STILL_POSE: Record<Level, Pose> = { 1: "wave", 2: "flop", 3: "tap", 4: "chomp", 5: "roar", 6: "squish" };

interface Running { stage: Stage; scope: Scope; stop: AbortController; }

export class TigerShow {
  private now: Running | undefined;
  constructor(private readonly deps: ShowDeps) {}

  /** True from entrance until fully gone. */
  get active(): boolean { return this.now !== undefined; }

  play(level: Level, visit: number): void {
    this.dismiss();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stage = new Stage(level, this.deps.sound, reduced);
    const run: Running = { stage, scope: new Scope(stage), stop: new AbortController() };
    this.now = run;
    this.perform(run, level, visit).catch((e) => {
      if (!(e instanceof Cancelled)) console.debug("[LinkedOut]", e);
    }).finally(() => { if (this.now === run) this.dismiss(); });
  }

  /** Remove everything at once and restore the page. Idempotent. */
  dismiss(): void {
    const run = this.now;
    if (!run) return;
    this.now = undefined;
    run.stop.abort();
    run.scope.cancel();
    run.stage.destroy();
  }

  private async perform(run: Running, level: Level, visit: number): Promise<void> {
    const { stage: st, scope: s } = run;
    const act = new Scope(st, s);
    const plan = actFor(level, visit);

    let answered: (a: Answer) => void = () => {};
    const answer = new Promise<Answer>((resolve) => { answered = resolve; });
    // Cancelling here, not after the promise settles, means a click can never lose a race with the last tug.
    const bubble = new Bubble(s, level, (a) => { act.cancel(); answered(a); });
    this.listen(run, bubble);

    const performance_ = (async (): Promise<Ending> => {
      if (st.reduced) await this.pose(act, bubble, level); else await plan.scene(act, bubble);
      if (!bubble.askedAt) bubble.ask(line(level, "arrive"));
      if (level === 6) {
        if (st.reduced) await act.wait(5000);
        return finale(act, bubble);
      }
      const wandering = new Scope(st, act);
      if (!st.reduced) wandering.bg(roam(wandering, bubble, plan.beats));
      await act.wait(Math.max(0, bubble.askedAt + PATIENCE_MS - performance.now()));
      wandering.cancel();
      return "huff";
    })();
    performance_.catch(() => {});
    s.bg((async () => { for (;;) { await act.wait(500); bubble.nag(); } })());

    // A cancelled act rejects; if that was because of an answer, the answer wins.
    const ending = await Promise.race([answer, performance_.catch((e) => { if (e instanceof Cancelled && !s.cancelled) return answer; throw e; })]);
    act.cancel();
    s.check();
    if (ending === "close") return this.leave(s);
    if (ending === "leave") { await this.celebrate(s, bubble, level); return this.leave(s); }
    if (typeof ending === "object") {
      s.bg(st.tidy());
      await respectDraft(s, bubble, ending.draft);
      return this.exit(s, bubble, "walk");
    }
    bubble.settle();
    bubble.say(line(level, "stay"));
    await this.exit(s, bubble, plan.exit);
  }

  private listen(run: Running, bubble: Bubble): void {
    const { stage: st, scope: s } = run, { signal } = run.stop;
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.dismiss();
      else if (e.key === "Tab") bubble.tab(e);
    }, { capture: true, signal });
    window.addEventListener("pointermove", (e) => bubble.track(e), { capture: true, passive: true, signal });
    // He does not close tabs, or perform, for an empty room.
    document.addEventListener("visibilitychange", () => { if (document.hidden && bubble.serious) this.dismiss(); }, { signal });
    let height = innerHeight;
    window.addEventListener("resize", () => {
      const by = innerHeight - height; height = innerHeight;
      st.place(Math.min(st.pos.x, innerWidth - st.w * 0.3), st.pos.y + by);
    }, { signal });
    st.rig.el.addEventListener("click", () => {
      if (s.cancelled) return;
      st.rig.jiggle(); st.play("boing"); bubble.poke();
    });
    // Nothing done to him is any of the page's business.
    for (const type of ["click", "pointerdown", "pointerup", "mousedown", "mouseup", "keydown", "keyup", "keypress"]) st.root.addEventListener(type, (e) => e.stopPropagation());
  }

  private async pose(s: Scope, bubble: Bubble, level: Level): Promise<void> {
    const { st } = s;
    st.place(st.W / 2, st.ground);
    s.pose(STILL_POSE[level]);
    bubble.ask(line(level, "arrive"));
    await s.anim(st.actor, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  }

  private async celebrate(s: Scope, bubble: Bubble, level: Level): Promise<void> {
    const { st } = s;
    bubble.settle();
    bubble.say(line(level, "leave"));
    st.body.style.rotate = st.turn.style.rotate = "0deg"; st.body.style.scale = "1 1"; st.turn.style.scale = "1"; st.turn.style.translate = "0px 0px"; st.shadow(true);
    st.play("tada");
    s.bg(st.tidy());
    s.pose("dance");
    if (st.reduced) return s.wait(1500);
    if (st.pos.y < st.w || Math.abs(st.pos.y - st.ground) > 4 || st.pos.x > st.W - st.w * 0.4) {
      const big = st.w > st.size * 1.3;
      if (big) { st.place(st.W / 2, st.H + st.size, st.size); }
      await s.leap(Math.min(st.pos.x, st.W - st.w * 0.55), st.ground, st.w * 0.05);
    }
    s.bg(sfx(s, "TA-DA!", st.pos.x + (st.pos.x > st.W / 2 ? -1 : 1) * st.w * 0.95, st.H * 0.72, 90));
    for (let i = 0; i < 3; i++) {
      bits(s, { x: st.pos.x, y: st.pos.y - st.w * 0.7 }, 16, { colors: ["#ff9d2e", "#ffd23f", "#4fc3ff", "#ff6b9a", "#7bd66b"], spread: 520, up: 330, size: 16 });
      await s.leap(st.pos.x, st.pos.y, st.w * 0.17);
      s.bg(s.squash(0.86, 260));
      await s.wait(130);
    }
  }

  private async leave(s: Scope): Promise<void> {
    this.deps.onLeave();
    // Only reached if the tab survived.
    await s.wait(500);
    if (!s.st.reduced) { s.bg(s.st.tidy(400)); }
    await s.anim(s.st.host, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
  }

  private async exit(s: Scope, bubble: Bubble, kind: Exit): Promise<void> {
    const { st } = s;
    if (st.reduced) { await s.wait(1600); await s.anim(st.host, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" }); return; }
    // Stopped mid-air, upside down or enormous: get back to being a tiger on the floor.
    s.bg(s.tween(st.turn, { rotate: "0deg", scale: "1", translate: "0px 0px" }, { duration: 200 })); s.bg(s.lean(0, 200)); s.bg(s.release());
    if (st.w > st.size * 1.3) {
      st.play("squeak");
      await s.move(st.pos.x, st.H + st.w, { duration: 500, easing: "ease-in" });
      st.place(st.W / 2, st.H + st.size * 1.1, st.size);
      s.pose("sit");
      await s.leap(st.W / 2, st.ground, st.size * 0.2);
      await s.land();
    } else if (Math.abs(st.pos.y - st.ground) > 4) { s.pose("sit"); await s.move(st.pos.x, st.ground, { duration: 320, easing: FALL }); await s.land(); }
    s.pose("sit");
    await s.wait(kind === "sulk" ? 1300 : 900);
    const tidy = st.tidy();
    s.bg(tidy);
    const right = st.pos.x > st.W / 2, out = right ? st.W + st.w * st.weight : -st.w * st.weight;
    if (kind === "roll") { // legs are no longer in contact with the ground
      s.toward(out);
      await s.crouch(300);
      s.bg(s.release());
      st.play("boing");
      s.pose("sleep"); // curls up first
      st.shadow(false);
      await s.wait(420);
      const ball = st.rig.el.querySelector(".j-ball")?.getBoundingClientRect(), box = st.fat.getBoundingClientRect();
      const mid = ball && ball.height > 1 ? clamp(((ball.top + ball.bottom) / 2 - box.top) / box.height, 0.3, 0.9) : 0.7;
      st.fat.style.transformOrigin = "50% 97%";
      st.body.style.transformOrigin = `50% ${(mid * 100).toFixed(1)}%`;
      const turns = Math.max(1, Math.round(Math.abs(out - st.pos.x) / (st.w * 2.4)));
      s.bg(s.anim(st.body, [{ rotate: "0deg" }, { rotate: `${(right ? 1 : -1) * 360 * turns}deg` }], { duration: 1900, easing: "cubic-bezier(.5,0,.8,.7)" }));
      await s.move(out, st.ground, { duration: 1900, easing: "cubic-bezier(.5,0,.8,.7)" });
    } else {
      if (kind === "sulk") s.bg(s.lean(right ? 8 : -8, 500));
      await s.walk(out, { rate: kind === "sulk" ? 1.3 : 2.1 });
    }
    bubble.hush();
    await tidy;
  }
}
