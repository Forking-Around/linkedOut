import { line } from "../lines";
import { findDraft } from "./show-draft";
import type { Bubble } from "./show-bubble";
import { burst, bits, div, sfx } from "./show-fx";
import { FALL, IN, OUT, SETTLE, Scope, clamp } from "./show-stage";
import { look, sideX, trip, watch } from "./scene-roam";

export type Ending = "close" | "huff" | { draft: Element };
const COUNT_FROM = 10;

/** Rotates the whole page about its top-left corner, like a poster losing a pin. */
function tiltPage(s: Scope, deg: number, slip: number, ms: number, easing: string): Promise<unknown> {
  const { st } = s, a = (deg * Math.PI) / 180;
  if (st.reduced) return Promise.resolve();
  const all = Promise.all(st.panels().map((el) => {
    // Rotating each panel about its own centre needs a push to look like one sheet.
    const key = tiltHomes.get(el) ?? centre(el, st.H);
    tiltHomes.set(el, key);
    const x = key.x * Math.cos(a) - key.y * Math.sin(a) - key.x, y = key.x * Math.sin(a) + key.y * Math.cos(a) - key.y;
    return s.page(el, { translate: `${x}px ${y + slip}px`, rotate: `${deg}deg` }, { duration: ms, easing });
  }));
  s.bg(all);
  return all;
}
let tiltHomes = new Map<Element, { x: number; y: number }>();
function centre(el: Element, H: number): { x: number; y: number } {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: (clamp(r.top, 0, H) + clamp(r.bottom, 0, H)) / 2 };
}

/** Keeps the front paws on the top edge of the window whatever the rest of him is doing. */
async function hang(s: Scope): Promise<never> {
  const { st } = s;
  let y = 0;
  for (;;) {
    await s.hold<number>((done) => { const f = requestAnimationFrame(done); return () => cancelAnimationFrame(f); });
    y -= (st.part("paw").top + 5) * 0.35;
    st.turn.style.translate = `0px ${y.toFixed(1)}px`;
  }
}

/** He closes the tab. Resolves with "close" only if nothing would be lost. */
export async function finale(s: Scope, v: Bubble): Promise<Ending> {
  const { st } = s;
  tiltHomes = new Map();
  let draft = findDraft(st.host);
  if (draft) return { draft };

  v.serious = true;
  v.ask(line(st.level, "countdown"));
  const pacing = new Scope(st, s);
  if (!st.reduced) pacing.bg((async () => {
    for (let i = 0; ; i++) {
      await pacing.walk(sideX(s, st.pos.x < st.W / 2 ? "right" : "left"), { rate: 1.7 });
      await [watch, trip, look][i % 3]!(pacing, v);
    }
  })());

  const clock = v.clock = div("count"), digit = document.createElement("b");
  clock.setAttribute("role", "timer");
  clock.append(burst(), digit);
  try {
    await s.temp(clock, st.ui, async () => {
      st.ui.prepend(clock);
      for (let n = COUNT_FROM; n > 0; n--) {
        // Keeps to the side his face is not on.
        clock.style.left = st.part("head").right > st.W * 0.62 ? "20%" : "80%";
        digit.textContent = String(n);
        st.play(n > 3 ? "tap" : "thud");
        if (n === 5) v.ask(line(st.level, "countdown"));
        if (!st.reduced) {
          s.bg(s.anim(clock, [{ scale: "1.25", rotate: n % 2 ? "8deg" : "-8deg" }, { scale: "1", rotate: "0deg" }], { duration: 380, easing: OUT }));
          if (n <= 3) st.shake(5, 250, true);
        }
        await s.wait(1000);
      }
    });
  } finally { pacing.cancel(); v.clock = undefined; }

  const w = st.w, grip = { x: st.W - w * 0.62, y: w };
  const hold = new Scope(st, s); // his paws stay on the edge of the window while this lasts
  if (st.reduced) {
    st.place(grip.x, grip.y);
    s.face("right"); s.pose("pull");
    await s.wait(60);
    st.place(grip.x, grip.y -= st.part("paw").top);
    await s.wait(1500);
  } else {
    st.body.style.rotate = "0deg";
    // Up the side of the window, because that is where the top is.
    await s.walk(st.W - w * 0.55, { rate: 2 });
    s.face("right"); s.pose("waddle", 1.5); st.shadow(false);
    s.bg(s.tween(st.turn, { rotate: "-90deg" }, { duration: 300 }));
    await s.move(st.W - 2, st.H - w * 0.3, { duration: 420 });
    for (let i = 0; i < 6; i++) s.bg((async () => { await s.wait(i * 210); st.play("waddle"); })());
    await s.move(st.W - 2, w * 0.5, { duration: 1300, easing: "linear" });
    s.bg(s.tween(st.turn, { rotate: "0deg", scale: "1", translate: "0px 0px" }, { duration: 340 }));
    s.pose("pull");
    await s.leap(grip.x, grip.y, 24);
    st.play("boing"); st.rig.jiggle();
    await s.wait(300);
    s.bg(hang(hold));
    await s.wait(200);
    // One. Two.
    for (const [deg, slip, word] of [[1.6, 6, "HNNG"], [3.6, 20, "HNNNNG"]] as const) {
      await s.lean(7, 330);
      await s.wait(160);
      st.play("grumble");
      s.bg(s.lean(-11, 150));
      s.bg(s.move(grip.x - 14, grip.y + slip * 0.6, { duration: 170, easing: OUT }));
      s.bg(sfx(s, word, st.part("head").left - 60, st.part("head").bottom + 70, 84, "#fff", 800));
      await s.wait(50); // the page is heavy
      await tiltPage(s, deg, slip, 210, OUT);
      st.play("squeak"); st.shake(5, 300);
      await s.wait(280);
      await tiltPage(s, deg * 0.72, slip * 0.8, 700, SETTLE); // it slips back a bit
      await s.wait(180);
    }
    await s.lean(13, 600); // the big one
  }

  // Last chance to notice he is about to destroy someone's work.
  if (document.hidden) return "huff";
  draft = findDraft(st.host);
  if (draft) return { draft };
  if (!st.reduced) {
    s.pose("pull", 1.5);
    await s.wait(300);
    hold.cancel();
    st.play("grumble");
    s.bg(s.lean(-24, 200));
    s.bg(s.move(grip.x - 40, grip.y + w * 0.35, { duration: 420, easing: IN }));
    s.bg(sfx(s, "YOINK", st.W * 0.45, st.H * 0.4, 200, "#ff9d2e", 1400));
    bits(s, { x: st.W - w * 0.4, y: 20 }, 12, { up: 40, dir: -1 });
    await tiltPage(s, 14, st.H * 0.35, 480, IN);
    st.play("thud");
  }
  hold.cancel();
  if (document.hidden) return "huff";
  draft = findDraft(st.host);
  return draft ? { draft } : "close";
}

/** He spots half-written text, and has standards. */
export async function respectDraft(s: Scope, v: Bubble, field: Element): Promise<void> {
  const { st } = s;
  v.settle(); v.hush();
  const r = field.getBoundingClientRect(), x = clamp(r.left + r.width / 2, st.w * 0.55, st.W - st.w * 0.55);
  if (st.reduced) { s.pose("sit"); v.say(line(st.level, "draft")); await s.wait(4000); return; }
  s.bg(s.tween(st.turn, { rotate: "0deg", scale: "1", translate: "0px 0px" }, { duration: 200 })); s.bg(s.lean(0, 200));
  if (st.pos.y < st.ground - 4) { await s.move(st.pos.x, st.ground, { duration: 480, easing: FALL }); st.impact = 1.4; s.pose("sit"); await s.land(); }
  s.bg(sfx(s, "!", st.pos.x, st.pos.y - st.w * 1.08, 90, "#fff", 600));
  await s.wait(500);
  if (r.width > 0) { // stops short of it, to read
    const side = st.pos.x < x ? -1 : 1;
    await s.walk(clamp(x + side * st.w * 0.7, st.w * 0.55, st.W - st.w * 0.55), { rate: 1.7 });
    s.toward(x);
    await s.lean(-side * 8, 300);
  }
  st.play("grumble");
  v.say(line(st.level, "draft"));
  await s.wait(3200);
  await s.lean(0, 250);
}
