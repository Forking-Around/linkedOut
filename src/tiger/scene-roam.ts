import { line } from "../lines";
import type { Scope, Toy } from "./show-stage";
import { OUT, SETTLE, clamp, rand } from "./show-stage";
import { bits, div, sfx } from "./show-fx";

/** What a scene may ask of the speech bubble. */
export interface Voice {
  say(text: string): void;
  hush(): void;
  /** Says something and offers the two buttons. */
  ask(text: string): void;
}
export type Beat = (s: Scope, v: Voice) => Promise<void>;

/** Part of a post he could stand on, with room for him above it. */
export function ledge(s: Scope): Toy | undefined {
  const { st } = s;
  return st.toys.filter((t) => {
    const r = t.el.getBoundingClientRect();
    return r.width > 200 && r.top > st.w * 0.8 && r.top < st.H - 70;
  }).sort((a, b) => a.home.top - b.home.top)[0];
}
export const sideX = (s: Scope, side: "left" | "right"): number => side === "left" ? s.st.w * s.st.weight * 0.46 : s.st.W - s.st.w * s.st.weight * 0.46;
export const nearSide = (s: Scope): "left" | "right" => s.st.pos.x < s.st.W / 2 ? "left" : "right";
const farSide = (s: Scope): "left" | "right" => nearSide(s) === "left" ? "right" : "left";

export const look: Beat = async (s) => { s.pose("sit"); await s.wait(rand(700, 1700)); };

export const trip: Beat = async (s) => {
  const { st } = s, dir = st.facing === "left" ? -1 : 1;
  s.pose("waddle", 2.4);
  s.bg(sfx(s, "oop", st.pos.x + dir * st.w * 0.4, st.pos.y - st.w * 0.95, 48, "#fff", 500));
  s.bg(s.lean(dir * 38, 320));
  await s.leap(clamp(st.pos.x + dir * st.w * 0.45, st.w * 0.5, st.W - st.w * 0.5), st.pos.y, st.w * 0.1);
  s.pose("flop");
  st.body.style.rotate = "0deg";
  bits(s, { x: st.pos.x, y: st.pos.y - 14 }, 7, { colors: ["#d9cfc0", "#fff"], up: 60, size: 16 });
  await s.land(7);
  await s.wait(rand(750, 1200)); // lies there, considering his life
  s.pose("sit"); s.bg(s.squash(0.88));
  await s.wait(700); // nobody saw that
};

export const sniff: Beat = async (s) => {
  const { st } = s;
  const t = st.toys.find((x) => { const r = x.el.getBoundingClientRect(); return r.bottom > st.H * 0.45 && r.top < st.H * 0.85; });
  if (!t) return look(s, { say() {}, hush() {}, ask() {} });
  const dir = st.pos.x < t.c.x ? 1 : -1;
  await s.walk(clamp(t.c.x - dir * (t.home.width / 2 + st.w * 0.15), st.w * 0.5, st.W - st.w * 0.5));
  s.toward(t.c.x);
  await s.lean(dir * 9, 260);
  for (let i = 0; i < 3; i++) {
    s.bg(sfx(s, "snf", st.pos.x + dir * st.w * 0.5, st.pos.y - st.w * (0.7 + i * 0.09), 30, "#fff", 420));
    await s.anim(st.body, [{ scale: "1 1" }, { scale: "1.03 .96" }, { scale: "1 1" }], { duration: 230 });
  }
  await s.wait(400);
  await s.lean(-dir * 5, 160); // he does not care for it
  st.nudge(t.el, [{ rotate: "0deg" }, { rotate: `${dir * 1.4}deg` }, { rotate: "0deg" }], { duration: 420, delay: 70 });
  await s.wait(600);
  await s.lean(0, 200);
};

/** Gets up on a post, strolls along the top edge, and falls off the end. */
export const tightrope: Beat = async (s) => {
  const { st } = s, t = ledge(s);
  if (!t) return trip(s, { say() {}, hush() {}, ask() {} });
  const r = t.el.getBoundingClientRect(), dir = st.pos.x < t.c.x ? 1 : -1;
  const start = t.c.x - dir * r.width * 0.42, end = t.c.x + dir * r.width * 0.42;
  await s.walk(clamp(start - dir * st.w * 0.35, st.w * 0.5, st.W - st.w * 0.5));
  s.toward(t.c.x);
  await s.crouch();
  await s.leap(start, r.top + 10, st.w * 0.12);
  st.play("boing");
  s.bg(s.page(t, { translate: "0px 16px", scale: "1.015 0.95", rotate: `${-dir * 2}deg` }, { duration: 700, easing: SETTLE }));
  await s.squash();
  await s.wait(rand(250, 500));
  s.bg(s.page(t, { rotate: `${dir * 3}deg` }, { duration: 1600 })); // it follows his weight
  await s.walk(end, { rate: 1.5, prints: false });
  s.toward(end + dir * 100);
  await s.wait(500);
  s.pose("waddle", 3.5); // run out of post
  await s.wait(420);
  await s.leap(clamp(end + dir * st.w * 0.55, st.w * 0.5, st.W - st.w * 0.5), st.ground, st.w * 0.08);
  s.bg(s.page(t, { translate: "0px 0px", scale: "1 1", rotate: "0deg" }, { duration: 900, easing: SETTLE }));
  s.pose("sit");
  await s.land();
  await s.wait(400);
};

export const chaseTail: Beat = async (s) => {
  const { st } = s;
  s.pose("waddle", 2.6);
  for (let i = 0; i < 5; i++) { s.face(st.facing === "left" ? "right" : "left"); await s.wait(330 - i * 14); }
  s.pose("sit");
  for (const d of [9, -8, 6, -4, 0]) await s.lean(d, 170); // dizzy
  await s.wait(400);
};

/** Comes right up to the glass and has a look at you. */
export const closeup: Beat = async (s) => {
  const { st } = s, home = { ...st.pos };
  s.pose("sit");
  await s.wait(300);
  const f = st.part("head"), zoom = clamp((st.H * 0.8) / f.height, 1.15, 2.1), above = st.pos.y - (f.top + f.height / 2);
  const over = (f.left + f.right) / 2 - st.pos.x;
  s.bg(s.tween(st.turn, { scale: `${zoom}` }, { duration: 1100 }));
  await s.move(clamp(st.pos.x, st.W * 0.4, st.W * 0.6) - over * zoom, st.H * 0.54 + above * zoom, { duration: 1100 });
  await s.wait(650);
  const near = st.part("mouth"), fog = div("fog");
  fog.style.cssText = `left:${near.left + near.width / 2}px;top:${near.top}px;width:${st.w * 0.7}px;height:${st.w * 0.42}px`;
  st.play("grumble");
  s.bg(s.temp(fog, st.over, () => s.anim(fog, [{ scale: "0.2", opacity: 0 }, { scale: "1", opacity: 1, offset: 0.25 }, { scale: "1.06", opacity: 0 }], { duration: 2400, fill: "both" })));
  await s.lean(5, 420); // hm
  await s.wait(700);
  await s.lean(0, 300);
  s.bg(s.tween(st.turn, { scale: "1" }, { duration: 800 }));
  await s.move(home.x, st.ground, { duration: 800 });
  await s.wait(300);
};

export const greet: Beat = async (s) => { s.pose("wave"); s.st.play("meow"); await s.wait(1900); s.pose("sit"); };
export const melt: Beat = async (s) => { s.pose("flop"); s.st.play("grumble"); await s.wait(2600); s.pose("sit"); s.bg(s.squash(0.85)); await s.wait(300); };
export const watch: Beat = async (s) => { s.pose("tap"); for (let i = 0; i < 4; i++) { s.st.play("tap"); await s.wait(420); } s.pose("sit"); };
export const growl: Beat = async (s) => {
  s.st.play("grumble"); await s.crouch(400);
  s.pose("roar"); s.bg(s.release(140)); s.st.shake(9, 700); await s.wait(1100); s.pose("sit"); await s.wait(500);
};
export const stomp: Beat = async (s) => {
  for (let i = 0; i < 3; i++) { await s.crouch(200); await s.leap(s.st.pos.x, s.st.pos.y, s.st.w * rand(0.12, 0.24)); await s.land(); await s.wait(rand(80, 260)); }
};

/** Crosses the screen, stopping on the way for some business. Never the same way twice, until somebody answers him. */
export async function roam(s: Scope, v: Voice, beats: Beat[]): Promise<never> {
  const { st } = s;
  let deck: Beat[] = [];
  for (let i = 0; ; i++) {
    if (!deck.length) deck = [...beats].sort(() => Math.random() - 0.5);
    const to = sideX(s, farSide(s)), rate = rand(1.1, 1.9);
    await s.walk(st.pos.x + (to - st.pos.x) * rand(0.3, 0.65), { rate });
    if (i % 2) v.say(line(st.level, "idle"));
    await deck.pop()!(s, v);
    // Sometimes forgets where he was going.
    if (Math.random() < 0.3) { await s.walk(st.pos.x + (st.pos.x < st.W / 2 ? 1 : -1) * st.w * rand(0.4, 0.8), { rate: rand(0.9, 1.3) }); await look(s, v); }
    await s.walk(sideX(s, farSide(s)), { rate: rand(1.1, 2.1) });
    await look(s, v);
  }
}
