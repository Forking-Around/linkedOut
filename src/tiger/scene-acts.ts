import type { Level } from "../shared/types";
import { line } from "../lines";
import type { Point, Scope, Toy } from "./show-stage";
import { BACK, FALL, IN, OUT, RISE, SETTLE, SWING, clamp, rand, setTempo } from "./show-stage";
import { bits, claw, div, rings, sfx } from "./show-fx";
import type { Beat, Voice } from "./scene-roam";
import { chaseTail, closeup, greet, growl, ledge, look, melt, sniff, stomp, tightrope, trip, watch } from "./scene-roam";

export type Exit = "walk" | "sulk" | "roll";
export interface Act { scene: Beat; beats: Beat[]; exit: Exit; }

const arrive = (s: Scope): string => line(s.st.level, "arrive");
const spread = (s: Scope): Toy[] => [...s.st.toys].sort((a, b) => a.c.y - b.c.y);
/** Next to a post, on the right, looking at it. */
const beside = (s: Scope, t: Toy, gap = 0.3): number => clamp(t.home.right + s.st.w * gap, s.st.w * 0.5, s.st.W - s.st.w * 0.5);

const adorable: Beat = async (s, v) => {
  const { st } = s;
  // A head comes round the edge of the screen.
  s.face("left");
  st.place(st.W + st.w * 0.55, st.ground);
  await s.walk(st.W + st.w * 0.2, { rate: 1.6, freeze: true });
  st.play("meow");
  await s.wait(500); // is this LinkedIn?
  await s.walk(st.W - st.w * 0.5, { rate: 1.7 });
  await s.wait(300);
  s.pose("wave"); st.play("purr");
  v.ask(arrive(s));
  await s.wait(2600);
  // Sets off with great dignity.
  await s.walk(st.W * 0.6, { rate: 1.6 });
  await trip(s, v);
  await closeup(s, v);
  await s.walk(st.w * 0.5, { rate: 1.5 });
  s.face("right");
  for (const d of [4, -4, 4, -4, 0]) await s.lean(d, 110); // parking
  await s.crouch(320);
  await s.leap(st.pos.x, st.ground, st.w * 0.22);
  s.pose("sit");
  st.toys.forEach((t, i) => st.nudge(t.el, [{ translate: "0 0" }, { translate: "0 -9px" }, { translate: "0 0" }], { duration: 280, delay: 40 + i * 60, easing: "ease-out" }));
  await s.land();
  await s.wait(900);
};

const needy: Beat = async (s, v) => {
  const { st } = s;
  const t = ledge(s) ?? spread(s).at(-1)!;
  const r = t.el.getBoundingClientRect();
  const perch = r.top + 8, top = clamp(perch + 24, st.w * 0.98, st.H * 0.8), sag = top - perch - 8; // the post gives way until he fits
  st.place(st.W + st.w * 0.5, st.ground);
  await s.walk(beside(s, t, 0.42), { rate: 2 });
  v.ask(arrive(s));
  await s.wait(2300);
  await s.crouch(320);
  // First attempt.
  await s.leap(r.right + st.w * 0.2, st.ground - st.w * 0.2, 4);
  st.play("boing");
  s.bg(sfx(s, "BONK", r.right, st.part("head").top, 76));
  st.nudge(t.el, [{ translate: "0 0" }, { translate: "-14px 0" }, { translate: "0 0" }], { duration: 340, delay: 40 });
  await s.leap(r.right + st.w * 0.46, st.ground, 6);
  await s.land();
  await s.wait(650); // that was a practice one
  await s.crouch(420);
  // Second attempt. Technically a success.
  const x = t.c.x + r.width * 0.2;
  await s.leap(x, perch, st.w * 0.14);
  st.play("thud");
  s.pose("sit");
  s.bg(s.page(t, { translate: `0px ${sag}px`, rotate: "3deg", scale: "1.02 0.94" }, { duration: 800, easing: SETTLE }));
  s.bg(s.move(x, top, { duration: 800, easing: SETTLE }));
  await s.squash();
  await s.wait(700); // so far so good
  st.play("squeak");
  const deg = 15, rad = Math.sin((deg * Math.PI) / 180);
  const dx = x - t.c.x;
  s.bg(s.page(t, { translate: `0px ${sag}px`, rotate: `${deg}deg` }, { duration: 750, easing: "cubic-bezier(.5,0,.6,1)" }));
  s.bg(s.lean(deg, 750));
  await s.move(x, top + dx * rad, { duration: 750, easing: "cubic-bezier(.5,0,.6,1)" });
  s.pose("flop");
  await s.move(r.right + st.w * 0.12, top + (r.right + st.w * 0.12 - t.c.x) * rad, { duration: 620, easing: FALL });
  s.bg(s.lean(0, 300));
  await s.leap(clamp(r.right + st.w * 0.55, 0, st.W - st.w * 0.5), st.ground, 1);
  s.bg(s.page(t, { translate: "0px 0px", rotate: "0deg", scale: "1 1" }, { duration: 1500, easing: SWING }));
  s.bg(sfx(s, "SPLAT", st.pos.x, st.ground - st.w * 0.6, 110));
  await s.land();
  await s.wait(1300);
  // Too sad for legs: inches across the feed like a melted loaf.
  s.face("left");
  const goal = Math.max(st.w * 0.6, r.left - st.w * 0.1), lurches = Math.ceil((st.pos.x - goal) / (st.w * 0.38));
  const step = (st.pos.x - goal) / lurches;
  for (let i = 0; i < lurches; i++) {
    st.play(i % 2 ? "grumble" : "squeak");
    s.bg(s.anim(st.body, [{ scale: "1 1" }, { scale: ".86 1.1", offset: 0.4 }, { scale: "1.14 .88", offset: 0.75 }, { scale: "1 1" }], { duration: 620 }));
    await s.move(st.pos.x - step, st.ground, { duration: 560, easing: "cubic-bezier(.7,0,.2,1)" });
    await s.wait(rand(180, 520));
  }
  await s.wait(1300);
};

/** One lazy swat: anticipation, whack, and the post hangs there crooked. */
async function swat(s: Scope, t: Toy, away = false): Promise<void> {
  const { st } = s;
  await s.lean(12, 380);
  await s.wait(180);
  s.pose("swipe", 1.4); st.play("swipe");
  s.bg(s.lean(-10, 120));
  await s.wait(140);
  st.play("thud"); st.shake(6, 260);
  const paw = st.part("paw");
  s.bg(sfx(s, "SWAT", paw.left - 110, paw.bottom + 60, 120));
  const drop = Math.min(26, st.H - t.home.top);
  s.bg((async () => {
    if (away) { await s.page(t, { translate: `${-st.W}px ${-st.H * 0.3}px`, rotate: "-420deg" }, { duration: 900, easing: "cubic-bezier(.2,.6,.6,1)" }); return; }
    await s.page(t, { translate: `-56px ${drop}px`, rotate: "-10deg" }, { duration: 1700, delay: 40, easing: SWING });
  })());
  await s.wait(420);
  s.bg(s.lean(0, 260)); s.pose("sit");
  await s.wait(500);
}

/** The glass, the edge of the table, and the eye contact. */
async function slowPush(s: Scope, t: Toy): Promise<void> {
  const { st } = s;
  let x = parseFloat(getComputedStyle(t.el).translate) || 0;
  const y = getComputedStyle(t.el).translate.split(" ")[1] ?? "0px";
  for (const [by, stare] of [[-22, 900], [-30, 1000], [-46, 1300]] as const) {
    s.pose("tap"); await s.wait(160);
    st.play("tap"); x += by;
    s.bg(s.anim(st.body, [{ rotate: "0deg" }, { rotate: "-5deg" }, { rotate: "0deg" }], { duration: 420 }));
    await s.page(t, { translate: `${x}px ${y}` }, { duration: 420, delay: 60, easing: "cubic-bezier(.3,.9,.4,1)" });
    s.pose("sit"); // stares at you
    await s.wait(stare);
  }
  s.pose("swipe"); st.play("swipe");
  await s.page(t, { translate: `${x - 90}px ${y}`, rotate: "-16deg" }, { duration: 330, delay: 60, easing: IN });
  s.pose("sit");
  await s.page(t, { translate: `${x - 230}px ${st.H * 1.1}px`, rotate: "-64deg" }, { duration: 700, easing: FALL });
  await s.wait(420);
  st.play("thud"); st.shake(11, 420, true);
  s.bg(sfx(s, "crash", Math.max(120, t.home.left - 60), st.H - 60, 66, "#fff"));
  await s.wait(1300); // yes. he did that.
}

const unimpressed: Beat = async (s, v) => {
  const { st } = s, [first, ...rest] = spread(s);
  st.place(st.W + st.w * 0.5, st.ground);
  await s.walk(beside(s, first!), { rate: 2 });
  await s.wait(250);
  s.pose("tap");
  for (let i = 0; i < 3; i++) { st.play("tap"); await s.wait(330); }
  v.ask(arrive(s));
  await s.wait(1700);
  s.face("left");
  await swat(s, first!);
  await s.wait(700);
  await slowPush(s, rest.at(-1) ?? first!);
};

/** What is left of a post (clip-path) after n of 3 bites from its right side. */
function bitten(w: number, h: number, n: number): string {
  const R = Math.min(w, h);
  const holes = [
    [{ x: w, y: h * 0.46, r: R * 0.36 }],
    [{ x: w * 0.98, y: h * 0.06, r: R * 0.4 }, { x: w * 0.96, y: h * 0.9, r: R * 0.44 }, { x: w * 0.74, y: h * 0.4, r: R * 0.3 }],
    [0.05, 0.3, 0.55, 0.8, 1].map((k) => ({ x: w * 0.62, y: h * k, r: Math.max(R * 0.34, h * 0.16) }))
  ].slice(0, n).flat();
  const pts = ["0px 0px"];
  for (let i = 0; i <= 90; i++) {
    const y = (h * i) / 90;
    let x = w;
    for (const o of holes) {
      const d = Math.abs(y - o.y) / o.r;
      if (d < 1) x = Math.min(x, o.x - o.r * Math.sqrt(1 - d * d) * (0.92 + 0.1 * Math.abs(Math.sin(d * 9)))); // tooth marks
    }
    pts.push(`${Math.max(4, x).toFixed(1)}px ${y.toFixed(1)}px`);
  }
  pts.push(`0px ${h.toFixed(1)}px`);
  return `polygon(${pts.join(",")})`;
}

/** Where his mouth is, or will be once it is open. */
const mouth = (s: Scope, pose: "chomp" | "roar" = "chomp"): Point => {
  const r = s.st.part("mouth", pose);
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

async function eat(s: Scope, t: Toy, quick = false): Promise<void> {
  const { st } = s, { width: w, height: h } = t.home;
  s.toward(t.c.x);
  const dir = -1, m = mouth(s), reach = st.part("head").width * 0.42;
  const k = Math.min(0.66, (st.w * 0.62) / h), oy = t.c.y - t.home.top;
  const at = (right: number): string => `${m.x - reach - t.c.x - (right - w / 2) * k}px ${m.y - t.c.y - (h / 2 - oy) * k}px`;
  await s.crouch(quick ? 160 : 300);
  s.pose("swipe", 1.5); s.bg(s.release()); st.play("swipe");
  await s.page(t, { translate: at(w), scale: `${k}`, rotate: "-5deg" }, { duration: 420, delay: 70, easing: BACK });
  s.pose("chomp", 1.3);
  const rights = [w, w * 0.72, w * 0.4];
  for (let i = 1; i <= (quick ? 1 : 3); i++) {
    s.bg(s.anim(st.body, [{ rotate: "0deg" }, { rotate: `${dir * 9}deg` }, { rotate: "0deg" }], { duration: 260 }));
    await s.wait(110);
    st.play("chomp");
    s.bg(s.page(t, { clipPath: bitten(w, h, i) }, { duration: 1 }));
    s.bg(sfx(s, ["CHOMP", "NOM", "NOM"][i - 1]!, m.x - reach * rand(2.2, 2.7), m.y + reach * 1.25, 92, "#ffd23f", 480));
    bits(s, { x: m.x - reach * 0.8, y: m.y + 10 }, 10, { dir: -0.9, up: 36 });
    await s.wait(330);
    if (i < 3 && !quick) await s.page(t, { translate: at(rights[i]!), rotate: `${i % 2 ? 4 : -5}deg` }, { duration: 170 });
  }
  await s.page(t, { translate: `${m.x - t.c.x + w * 0.35 * 0.05}px ${m.y - t.c.y}px`, scale: "0.02", rotate: "40deg" }, { duration: 210, easing: IN });
  s.bg(s.page(t, { opacity: "0" }, { duration: 1 }));
  // It goes down. You can see where.
  st.weight = Math.min(1.42, st.weight + 0.17);
  st.play("boing"); st.rig.jiggle();
  s.bg(s.tween(st.fat, { scale: `${st.weight} ${Math.min(1 + (st.weight - 1) * 0.3, (st.H * 0.98) / st.w)}` }, { duration: 520, easing: "cubic-bezier(.3,2.6,.5,1)" }));
  await s.wait(quick ? 250 : 480);
  s.pose("sit");
}

const burp: Beat = async (s) => {
  const { st } = s;
  if (Math.abs(st.pos.x - st.W / 2) > 60) s.toward(st.W / 2);
  await s.crouch(550);
  await s.wait(260);
  s.pose("roar"); s.bg(s.release(120)); st.play("burp"); st.shake(7, 500);
  const m = mouth(s, "roar"), dir = st.facing === "left" ? -1 : 1;
  s.bg(sfx(s, "BUUURP", m.x + dir * st.part("head").width * 0.9, m.y + st.w * 0.3, 130, "#b7e36a", 1200));
  bits(s, m, 12, { glyphs: ["Agree?", "#hustle", "👍", "💡", "humbled", "👏"], dir: dir * 1.4, size: 30, spread: 300, up: 170 });
  for (const t of st.asides()) st.nudge(t.el, [{ rotate: "0deg" }, { rotate: `${dir * 3}deg` }, { rotate: "0deg" }], { duration: 700 });
  await s.wait(650);
  s.pose("sit");
  await s.wait(700); // excuse me
};

const snack: Beat = async (s, v) => {
  const { st } = s, [first, ...rest] = spread(s);
  st.place(st.W + st.w * 0.5, st.ground);
  await s.walk(beside(s, first!, 0.34), { rate: 2.2 });
  await s.wait(120);
  bits(s, mouth(s), 3, { colors: ["#bfe6ff"], up: 10, spread: 20, size: 12 }); // drool
  await eat(s, first!);
  v.ask(arrive(s));
  await s.wait(1900);
  for (const t of rest.slice(0, 3)) { s.face("left"); await eat(s, t); await s.wait(500); }
  await burp(s, v);
};

const rage: Beat = async (s, v) => {
  const { st } = s, toys = spread(s);
  // You hear him first.
  for (let i = 1; i <= 3; i++) {
    st.play("thud"); st.shake(4 + i * 4, 260, true);
    s.bg(sfx(s, "boom", st.W - 130 - (3 - i) * 20, st.H * (0.35 + i * 0.13), 34 + i * 18, "#fff", 380));
    await s.wait(270);
  }
  st.place(st.W + st.w * 0.4, st.ground);
  const x = clamp(st.W * 0.74, st.w * 0.5, st.W - st.w * 0.55);
  s.face("left"); s.pose("waddle", 2.4);
  for (let i = 0; i < 2; i++) { await s.leap(st.pos.x + (x - st.pos.x) / (2 - i), st.ground, st.w * 0.1); s.bg(s.land(13)); await s.wait(170); }
  s.pose("sit"); await s.wait(260);
  // The breath in. The posts lean toward him.
  const m = mouth(s, "roar");
  s.bg(s.tween(st.fat, { scale: "1.22 1.12" }, { duration: 750, easing: "cubic-bezier(.3,0,.3,1)" }));
  s.bg(s.lean(9, 700));
  for (const t of toys) s.bg(s.page(t, { translate: "46px 0px", rotate: "2deg" }, { duration: 700 }));
  await s.wait(850);
  s.pose("roar"); st.play("roar");
  s.bg(s.tween(st.fat, { scale: "1 1" }, { duration: 160, easing: OUT })); s.bg(s.lean(-7, 120));
  st.shake(20, 1300);
  rings(s, m, 6);
  s.bg(sfx(s, "RAAAAAWR", st.W * 0.3, st.H * 0.2, 150, "#ff5a36", 1500));
  bits(s, m, 14, { colors: ["#cdeeff", "#fff"], dir: -2.4, spread: 260, up: 90, size: 13 });
  toys.forEach((t, i) => s.bg(s.page(t, { translate: `${-st.W * 1.1}px ${-140 + i * 210}px`, rotate: `${-150 - i * 50}deg` }, { duration: 1100, delay: 120 + i * 150, easing: "cubic-bezier(.5,0,.7,.6)" })));
  st.asides().forEach((t, i) => s.bg(s.page(t, { rotate: `${i % 2 ? 5 : -7}deg`, translate: `${i % 2 ? -10 : -30}px 16px` }, { duration: 500, delay: 250, easing: BACK })));
  await s.wait(1300);
  for (const flip of [true, false]) {
    s.pose("swipe", 1.4); st.play("swipe"); s.bg(s.lean(flip ? -12 : 10, 140));
    await s.wait(120);
    s.bg(claw(s, flip)); st.shake(12, 300);
    await s.wait(430);
  }
  s.pose("sit"); s.bg(s.lean(0, 250));
  v.ask(arrive(s));
  await s.wait(2600);
};

const sit: Beat = async (s, v) => {
  const { st } = s, { W, H } = st;
  const normal = st.w, giant = Math.max(W * 1.12, H * 1.65);
  const shade = div("shadow");
  shade.style.cssText = `left:${W / 2}px;top:${H * 0.55}px;width:${W * 0.95}px;height:${H * 0.8}px`;
  st.place(W / 2, -giant * 0.12, giant);
  s.face("right"); s.pose("squish");
  await s.temp(shade, st.under, async () => {
    s.bg(s.anim(shade, [{ scale: "0.04", opacity: 0.5 }, { scale: "0.35", opacity: 0.8, offset: 0.7 }, { scale: "1.35", opacity: 1 }], { duration: 1650, fill: "both" }));
    await s.wait(450);
    s.bg(sfx(s, "?", W / 2, H * 0.4, 90, "#fff", 700));
    await s.wait(1050);
    await s.move(W / 2, H + giant * 0.16, { duration: 150, easing: IN });
  });
  st.play("thud"); st.shake(26, 700, true); st.rig.jiggle();
  for (const t of st.toys) s.bg(s.page(t, { scale: "1.06 0.7" }, { duration: 90, easing: OUT }));
  s.bg(sfx(s, "FLUMP", W / 2, H * 0.22, 190));
  await s.anim(st.body, [{ scale: "1.12 .84" }, { scale: ".97 1.05", offset: 0.4 }, { scale: "1.02 .98", offset: 0.7 }, { scale: "1 1" }], { duration: 520 });
  await s.wait(650);
  v.ask(arrive(s));
  await s.wait(900);
  // Glass is not very grippy.
  for (const [d, ms, rest] of [[0.05, 380, 260], [0.08, 420, 220], [0.28, 1150, 0]] as const) {
    st.play("squeak");
    await s.move(W / 2, st.pos.y + giant * d, { duration: ms, easing: "cubic-bezier(.3,0,.5,1)" });
    await s.wait(rest);
  }
  await s.wait(700);
  // Peels himself off and is a normal amount of enormous again.
  st.play("squeak");
  await s.move(W / 2, H + giant, { duration: 420, easing: IN });
  st.place(W / 2, H + normal * 1.05, normal);
  s.pose("sit"); s.face("left");
  await s.wait(250);
  st.play("boing");
  await s.leap(W / 2, st.ground, normal * 0.3);
  await s.land();
  for (const t of st.toys) s.bg(s.page(t, { scale: "1 1" }, { duration: 1000, easing: SWING }));
  await s.wait(300);
};

/** He brought his nephews. */
const army: Beat = async (s, v) => {
  const { st } = s, { W } = st, size = st.w * 0.2, n = clamp(Math.floor(W / (size * 1.25)), 6, 11);
  const t = spread(s).at(-1)!;
  const minis = Array.from({ length: n }, (_, i) => {
    const rig = st.mini(((i % 3) * 2 + 2) as Level);
    const el = div("mini"); el.style.width = `${size}px`; el.append(rig.el);
    el.style.translate = `${W + 40 + i * size * 1.02}px ${st.ground - size}px`;
    rig.setFacing("left"); rig.setPose("waddle");
    st.over.append(el);
    setTempo(rig, rand(1.4, 1.8));
    return { rig, el, i };
  });
  const each = (f: (m: (typeof minis)[number]) => Promise<unknown>): Promise<unknown> => { const p = Promise.all(minis.map(f)); s.bg(p); return p; };
  const spot = (i: number): number => t.home.left + ((i + 0.5) / n) * Math.max(t.home.width, n * size * 0.6) - size / 2;
  st.place(W + st.w * 0.5 + 40, st.ground);
  s.bg(s.walk(Math.max(st.w * 0.55, t.home.right + st.w * 0.45) > W - st.w * 0.5 ? W - st.w * 0.5 : t.home.right + st.w * 0.45, { rate: 1.6 }));
  for (let i = 0; i < 6; i++) s.bg((async () => { await s.wait(i * 330); st.play("waddle"); })());
  await each((m) => s.tween(m.el, { translate: `${spot(m.i)}px ${st.ground - size}px` }, { duration: 2300 + m.i * 50, easing: "linear" }));
  s.face("left"); s.pose("tap");
  each(async (m) => { m.rig.setPose("sit"); });
  await s.wait(300);
  for (let k = 0; k < 2; k++) {
    await each((m) => s.anim(m.el, [{ translate: `${spot(m.i)}px ${st.ground - size}px`, easing: RISE }, { translate: `${spot(m.i)}px ${st.ground - size * 1.6}px`, easing: FALL }, { translate: `${spot(m.i)}px ${st.ground - size}px` }], { duration: 420, delay: rand(0, 60) }));
    st.play("thud"); st.shake(9, 240, true);
    await s.wait(140);
  }
  v.ask(arrive(s));
  await s.wait(1700);
  // They pick up a post and leave with it.
  const lift = st.ground - size * 0.92 - t.home.bottom;
  each(async (m) => { m.rig.setPose("waddle"); });
  await s.page(t, { translate: `0px ${lift}px`, rotate: "-1.5deg" }, { duration: 520, easing: BACK });
  const away = t.home.right + size * 2;
  for (let i = 0; i < 9; i++) s.bg((async () => { await s.wait(i * 330); st.play("waddle"); })());
  for (let i = 0; i < 9; i++) st.nudge(t.el, [{ translate: "0 0", rotate: "0deg" }, { translate: "0 -8px", rotate: i % 2 ? "1.5deg" : "-1.5deg" }, { translate: "0 0", rotate: "0deg" }], { duration: 360, delay: i * 360 });
  s.bg(s.page(t, { translate: `${-away}px ${lift}px` }, { duration: 3300, easing: "cubic-bezier(.3,0,.8,.8)" }));
  await each((m) => s.tween(m.el, { translate: `${spot(m.i) - away}px ${st.ground - size}px` }, { duration: 3300, easing: "cubic-bezier(.3,0,.8,.8)" }));
  for (const m of minis) m.el.remove();
  s.pose("sit"); s.bg(s.squash(0.88));
  await s.wait(500);
};

/** Makes himself comfortable on your feed. */
const nap: Beat = async (s, v) => {
  const { st } = s;
  st.place(st.W + st.w * 0.5, st.ground);
  await s.walk(st.W * 0.5, { rate: 1.4 });
  await chaseTail(s, v);
  st.weight = 1.25; s.bg(s.tween(st.fat, { scale: "1.25 1.12" }, { duration: 500 }));
  s.pose("sleep"); await s.land(8);
  v.ask(arrive(s));
  for (let i = 0; i < 3; i++) {
    const k = 1 + i * 0.6;
    st.play("snore");
    for (const t of st.toys) s.bg(s.page(t, { scale: `${1 - 0.05 * k}`, translate: `0px ${10 * k}px` }, { duration: 900 }));
    await s.anim(st.body, [{ scale: "1 1" }, { scale: `${1 + 0.06 * k} ${1 + 0.1 * k}` }], { duration: 900, fill: "none" });
    bits(s, { x: st.pos.x - st.w * 0.3, y: st.pos.y - st.w * 0.5 }, 3, { glyphs: ["z", "Z", "z"], size: 40, up: 220, spread: 120 });
    for (const t of st.toys) s.bg(s.page(t, { scale: `${1 + 0.04 * k}`, translate: `0px ${-12 * k}px`, rotate: `${(i % 2 ? -1 : 1) * 1.6 * k}deg` }, { duration: 260, easing: BACK }));
    await s.anim(st.body, [{ scale: `${1 + 0.06 * k} ${1 + 0.1 * k}` }, { scale: "1 1" }], { duration: 420 });
    await s.wait(450);
  }
  s.pose("sit"); s.bg(sfx(s, "!", st.pos.x, st.pos.y - st.w * 1.1, 90, "#fff", 500));
  await s.leap(st.pos.x, st.ground, st.w * 0.2);
  await s.land();
  for (const t of st.toys) s.bg(s.page(t, { scale: "1", translate: "0px 0px", rotate: "0deg" }, { duration: 900, easing: SETTLE }));
};

/** Greatest hits, louder. */
const medley: Beat = async (s, v) => {
  const { st } = s, [first, ...rest] = spread(s);
  st.place(st.W + st.w * 0.7, st.ground, st.w * 1.06);
  await s.walk(beside(s, first!, 0.34), { rate: 1.6 });
  s.face("left");
  await swat(s, first!, true);
  await eat(s, rest[0] ?? first!, true);
  v.ask(arrive(s));
  await s.wait(1500);
  for (const t of st.asides()) { s.toward(t.c.x); await eat(s, t, true); }
  await burp(s, v);
  await trip(s, v);
};

const ACTS: Record<Level, Act> = {
  1: { scene: adorable, beats: [sniff, tightrope, chaseTail, greet, trip, closeup], exit: "sulk" },
  2: { scene: needy, beats: [melt, closeup, sniff, trip, chaseTail], exit: "sulk" },
  3: { scene: unimpressed, beats: [closeup, watch, tightrope, sniff, trip], exit: "walk" },
  4: { scene: snack, beats: [burp, look, trip, watch], exit: "roll" },
  5: { scene: rage, beats: [closeup, growl, stomp, trip, watch], exit: "walk" },
  6: { scene: sit, beats: [], exit: "walk" }
};

export function actFor(level: Level, visit: number): Act {
  if (level < 6 || visit <= 6) return ACTS[level];
  return { ...ACTS[6], scene: [army, nap, medley, sit][(visit - 7) % 4]! };
}
