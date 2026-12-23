import type { Level, Pose } from "../shared/types";

// Resting pose = `transform`; motion = the separate translate/rotate/scale properties layered on top.
// So prefers-reduced-motion only has to drop the animations and every pose still reads.
type Rules = Record<string, string>;
const css = (selectors: string[], rules: Rules) =>
  Object.entries(rules).map(([cls, body]) => `${selectors.map((s) => `.lo-rig${s} .${cls}`).join(",")}{${body}}`).join("\n");
const pose = (names: Pose | Pose[], rules: Rules) => css([names].flat().map((p) => `[data-pose=${p}]`), rules);
const level = (levels: Level[], rules: Rules) => css(levels.map((l) => `[data-level="${l}"]`), rules);

const SHOW = "display:inline", HIDE = "display:none";

// ── walk cycle ──
// A foot on the ground must travel backwards exactly as fast as the scene moves him forwards:
// stride = (2 * reach / duty) / 400, where reach is viewBox units and duty is the share of the cycle spent on the ground.
interface Gait { cycleMs: number; reach: number; duty: number; lift: number; phases: [nearHind: number, nearFront: number, farHind: number, farFront: number]; }
const STROLL: Gait = { cycleMs: 880, reach: 34, duty: 0.62, lift: 22, phases: [0, 0.25, 0.5, 0.75] };
const STOMP: Gait = { cycleMs: 760, reach: 38, duty: 0.6, lift: 38, phases: [0, 0.5, 0.5, 0] };
const CHARGE: Gait = { cycleMs: 400, reach: 54, duty: 0.42, lift: 30, phases: [0, 0.5, 0.12, 0.62] };
const pace = (g: Gait) => ({ stride: g.reach * 2 / g.duty / 400, cycleMs: g.cycleMs });
export const GAIT: Record<Level, { stride: number; cycleMs: number }> = {
  1: pace(STROLL), 2: pace(STROLL), 3: pace(STOMP), 4: pace(STOMP), 5: pace(CHARGE), 6: pace(CHARGE),
};

function gaitCss(name: string, levels: Level[], { cycleMs, reach, duty, lift, phases }: Gait): string {
  const off = duty * 100, at = (k: number) => (off + (100 - off) * k).toFixed(1);
  const lean = Math.atan2(reach, 74) * 180 / Math.PI;
  const loop = (key: string, phase: number, ease = "linear") => `animation:lo-${name}-${key} ${cycleMs}ms ${ease} ${-Math.round(((1 - phase) % 1) * cycleMs)}ms infinite`;
  const legs = ["lnh", "lnf", "lfh", "lff"].map((cls, i) => css(levels.map((l) => `[data-pose=waddle][data-level="${l}"]`), {
    [cls]: loop("foot", phases[i]!), [`${cls} .shin`]: loop("shin", phases[i]!), [`${cls} .paw`]: loop("paw", phases[i]!),
  })).join("\n");
  return `@keyframes lo-${name}-foot{0%{translate:${reach}px 0}${off}%{translate:${-reach}px 0;animation-timing-function:ease-in}${at(0.3)}%{translate:${-reach * 0.6}px ${-lift * 0.8}px}${at(0.62)}%{translate:${reach * 0.45}px ${-lift}px;animation-timing-function:ease-in}100%{translate:${reach}px 0}}
@keyframes lo-${name}-shin{0%,100%{rotate:${-lean}deg}${off}%{rotate:${lean}deg}}
@keyframes lo-${name}-paw{0%{rotate:-12deg;translate:0 -6px}8%,${off - 12}%{rotate:0deg;translate:0 0}${off}%{rotate:12deg;translate:0 -8px}${at(0.35)}%{rotate:30deg}${at(0.8)}%{rotate:-18deg}100%{rotate:-12deg;translate:0 -6px}}
${legs}
${css(levels.map((l) => `[data-pose=waddle][data-level="${l}"]`), {
    wbod: loop("body", 0, "ease-in-out"), whead: loop("head", 0.94, "ease-in-out"), wbelly: loop("belly", 0.9, "ease-in-out"),
    wtail: loop("tail", 0.86, "ease-in-out"), wthigh: loop("thigh", phases[0]), wshoulder: loop("thigh", phases[1]), "whead .earL": loop("ears", 0.9, "ease-in-out"), "whead .earR": loop("ears", 0.84, "ease-in-out"), "whead .chin": loop("chin", 0.86, "ease-in-out"),
  })}`;
}

export const RIG_CSS = `
.lo-rig{position:relative;width:100%;aspect-ratio:1/1;pointer-events:none;user-select:none;-webkit-user-select:none}
.lo-rig svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
.lo-rig .tiger-body{pointer-events:auto;cursor:pointer}
.lo-rig .fx{pointer-events:none}
.lo-rig[data-facing=left] .flip{transform:translate(400px,0) scale(-1,1)}
.lo-rig g{transform-box:view-box;transform-origin:0 0}
.lo-rig :is(.bod,.head,.belly,.armL,.armR,.tailb,.browL,.browR,.pupil,.lid,.eye){transition:transform .28s cubic-bezier(.3,1.5,.5,1)}
.lo-rig .mouths{transform:translate(0,3px)}

/* which drawing is on stage */
.lo-rig :is(.walk,.pull,.flop,.sleep,.squish,.soles,.watch,.pawbig,.munch,.backL,.backR,.happy,.scrunch,.grin,.chompmouth,.roarface,.cheekL,.cheekR,.m,.puff,.steam,.vein,.blood,.claws,.blep,.dust){display:none}
${pose(["waddle", "pull", "flop", "sleep", "squish"], { main: HIDE })}
${pose("waddle", { walk: SHOW })}
${pose("pull", { pull: SHOW, scrunch: SHOW, open: HIDE, dust: SHOW })}
${pose("flop", { flop: SHOW, blep: SHOW })}
${pose("sleep", { sleep: SHOW })}
${pose("squish", { squish: SHOW })}
${pose(["sit", "wave", "chomp"], { soles: SHOW, footL: HIDE, footR: HIDE, bod: "transform:translate(0,18px)" })}
${pose("tap", { watch: SHOW, frontL: HIDE, frontR: HIDE })}
${pose("swipe", { pawbig: SHOW, frontR: HIDE, claws: SHOW })}
${pose("chomp", { chompmouth: SHOW, mouths: HIDE, cheekL: SHOW, cheekR: SHOW, blush: HIDE, munch: SHOW, frontL: HIDE, frontR: HIDE })}
${pose("roar", { roarface: SHOW, mouths: HIDE, scrunch: SHOW, open: HIDE, blush: HIDE, claws: SHOW, browL: HIDE, browR: HIDE })}
${pose("dance", { grin: SHOW, mouths: HIDE, happy: SHOW, open: HIDE })}

${pose(["dance", "roar", "swipe"], { frontL: HIDE, backL: SHOW })}
${pose(["dance", "roar", "wave"], { frontR: HIDE, backR: SHOW })}

/* anger */
.lo-rig .rage{opacity:0;transition:opacity .4s}
.lo-rig .blush{opacity:.8}
.lo-rig .lid{transform:translate(0,-12px)}
${([1, 2, 3, 4, 5, 6] as Level[]).map((l) => level([l], { [`m${l}`]: SHOW })).join("\n")}
${level([1], { eye: "transform:scale(1.1)", browL: "transform:translate(0,-6px) rotate(-16deg) scale(.7)", browR: "transform:translate(0,-6px) rotate(16deg) scale(.7)" })}
${level([2], { pupil: "transform:scale(.86)", browL: "transform:translate(0,-2px) rotate(-10deg) scale(.8)", browR: "transform:translate(0,-12px) rotate(6deg) scale(.8)" })}
${level([3], { pupil: "transform:translate(3px,4px) scale(.68)", lid: "transform:translate(0,27px)", browL: "transform:translate(0,12px) rotate(2deg)", browR: "transform:translate(0,-6px) rotate(8deg)", rage: "opacity:.06", blush: "opacity:.45" })}
${level([4], { pupil: "transform:translate(3px,5px) scale(.55)", browL: "transform:translate(4px,18px) rotate(20deg) scale(1.1)", browR: "transform:translate(-4px,18px) rotate(-20deg) scale(1.1)", rage: "opacity:.22" })}
${level([4, 5, 6], { "eyeL .lid": "transform:translate(0,17px) rotate(20deg)", "eyeR .lid": "transform:translate(0,17px) rotate(-20deg)", blush: "opacity:.35", vein: SHOW })}
${level([5], { pupil: "transform:translate(2px,4px) scale(.36)", browL: "transform:translate(6px,18px) rotate(26deg) scale(1.2)", browR: "transform:translate(-6px,18px) rotate(-26deg) scale(1.2)", rage: "opacity:.42" })}
${level([6], { pupil: "transform:translate(2px,5px) scale(.2)", eyeL: "transform:scale(1.2)", eyeR: "transform:scale(1.02)", browL: "transform:translate(8px,14px) rotate(30deg) scale(1.3)", browR: "transform:translate(-8px,16px) rotate(-30deg) scale(1.3)", rage: "opacity:.62", steam: SHOW, blood: SHOW })}
${level([5, 6], { blush: HIDE, puff: SHOW, claws: SHOW, blep: HIDE, "walk .dust": SHOW })}

/* resting poses */
.lo-rig .armL{transform:rotate(-38deg)}
.lo-rig .armR{transform:rotate(38deg)}
.lo-rig .walk .face{transform:translate(14px,0)}
.lo-rig .lnf{transform:translate(18px,-14px) rotate(-10deg)}
.lo-rig .lfh{transform:translate(20px,0)}
.lo-rig .lnh{transform:translate(-10px,0)}
${pose("wave", { armR: "transform:translate(20px,4px) rotate(-140deg) scale(1.4)", head: "transform:rotate(-7deg)" })}
${pose("tap", { bod: "transform:rotate(-3deg)", head: "transform:rotate(7deg) translate(0,3px)", footR: "transform:rotate(-16deg)", pupil: "transform:translate(-6px,12px) scale(.6)" })}
${pose("swipe", { bod: "transform:translate(-22px,0) rotate(9deg)", swat: "transform:scale(.88)", armL: "transform:translate(-14px,0) rotate(98deg) scale(1.2)", footL: "transform:translate(-14px,-14px) rotate(16deg)", head: "transform:rotate(-4deg) translate(-12px,0)", tailb: "transform:rotate(-16deg)" })}
${pose("chomp", { head: "transform:translate(0,4px) scale(1.12)", munchL: "transform:rotate(-164deg)", munchR: "transform:rotate(164deg)", nose: "transform:translate(0,-24px)", chompshut: "opacity:0", features: "transform:translate(0,-14px)" })}
${pose("roar", { head: "transform:translate(0,14px) rotate(-5deg) scale(1.22)", armL: "transform:translate(-18px,4px) rotate(118deg) scale(1.35)", armR: "transform:translate(20px,4px) rotate(-118deg) scale(1.35)", features: "transform:translate(0,-26px) scale(1,.72)", nose: "transform:translate(0,-46px)", footL: "transform:translate(-20px,0)", footR: "transform:translate(20px,0)" })}
${pose("pull", { browL: "transform:translate(8px,2px) rotate(26deg) scale(1.2)", browR: "transform:translate(-8px,2px) rotate(-26deg) scale(1.2)" })}
${pose("pull", { m: HIDE, m5: SHOW, rage: "opacity:.3" })}
${pose("dance", { bod: "transform:rotate(7deg)", belly: "transform:translate(-8px,0) rotate(6deg)", head: "transform:rotate(-12deg)", armL: "transform:translate(-18px,4px) rotate(134deg) scale(1.3)", armR: "transform:translate(20px,4px) rotate(-128deg) scale(1.3)", footL: "transform:translate(-10px,-16px) rotate(14deg)", browL: "transform:translate(0,-12px) rotate(-8deg) scale(.8)", browR: "transform:translate(0,-12px) rotate(8deg) scale(.8)" })}
${pose("flop", { lid: "transform:translate(0,30px)" })}

/* idle motion */
@keyframes lo-blink{0%,93%,100%{translate:0 0}95.5%,97%{translate:0 70px}}
@keyframes lo-breathe{0%,100%{scale:1 1}50%{scale:1.025 .975}}
@keyframes lo-belly{0%,100%{scale:1 1}50%{scale:1.05 1.035}}
@keyframes lo-nod{0%,100%{translate:0 0;rotate:-1.5deg}50%{translate:0 5px;rotate:1.5deg}}
@keyframes lo-flick{0%,55%,100%{rotate:0deg}65%{rotate:18deg}75%{rotate:-10deg}85%{rotate:8deg}}
@keyframes lo-ear{0%,80%,100%{rotate:0deg}84%{rotate:-20deg}88%{rotate:8deg}92%{rotate:-10deg}}
@keyframes lo-glance{0%,40%,100%{translate:0 0}45%,60%{translate:-5px 0}65%,80%{translate:5px 1px}}
@keyframes lo-throb{0%,100%{scale:1}50%{scale:1.3}}
@keyframes lo-puff{0%{translate:0 0;scale:.5;opacity:0}25%{opacity:1}100%{translate:var(--x) var(--y,-44px);scale:1.5;opacity:0}}
@keyframes lo-bristle{0%,100%{scale:1}50%{scale:1.02}}
@keyframes lo-tremble{0%,100%{translate:-1.5px 0}50%{translate:1.5px 1px}}
@keyframes lo-wag{0%,100%{rotate:-14deg}50%{rotate:14deg}}
.lo-rig .open .lid{animation:lo-blink 4.3s infinite}
.lo-rig .open .pupil{animation:lo-glance 6.1s ease-in-out infinite}
.lo-rig .bod{animation:lo-breathe 2.6s ease-in-out infinite}
.lo-rig .belly{animation:lo-belly 2.6s ease-in-out .18s infinite}
.lo-rig .head{animation:lo-nod 2.6s ease-in-out .1s infinite}
.lo-rig .tailb{animation:lo-flick 3.4s ease-in-out infinite}
.lo-rig .earR{animation:lo-ear 5.3s ease-in-out infinite}
.lo-rig .vein{animation:lo-throb .7s ease-in-out infinite}
.lo-rig .steamL{--x:-30px;animation:lo-puff .9s ease-out infinite}
.lo-rig .steamR{--x:30px;animation:lo-puff .9s ease-out .45s infinite backwards}
.lo-rig .dust{--y:-16px;--x:-46px}
.lo-rig .pull .dust{--x:40px}
.lo-rig .dust1{animation:lo-puff .5s ease-out infinite}
.lo-rig .dust2{animation:lo-puff .5s ease-out .25s infinite backwards}
.lo-rig .flip .puff{animation:lo-bristle .3s ease-in-out infinite}
.lo-rig[data-level="6"] .flip{animation:lo-tremble .11s linear infinite}

/* stroll: rolling, bum wiggling, belly half a beat behind */
@keyframes lo-stroll-body{0%,50%,100%{translate:0 3px;scale:1.02 .97}25%{translate:-2px -6px;scale:.985 1.03;rotate:-2.6deg}75%{translate:2px -6px;scale:.985 1.03;rotate:2.6deg}}
@keyframes lo-stroll-head{0%,50%,100%{translate:0 5px;scale:1.03 .96}25%{translate:2px -6px;scale:.98 1.02;rotate:3deg}75%{translate:-3px -6px;scale:.98 1.02;rotate:-4deg}}
@keyframes lo-stroll-belly{0%,50%,100%{translate:0 -2px;scale:1.04 1.07}25%{translate:-9px 0;scale:.98 .96;rotate:3deg}75%{translate:9px 0;scale:.98 .96;rotate:-3deg}}
@keyframes lo-stroll-tail{0%,100%{rotate:-10deg}50%{rotate:16deg}}
@keyframes lo-stroll-thigh{0%,100%{translate:11px 0;rotate:4deg}62%{translate:-11px 0;rotate:-3deg}80%{translate:0 -9px;rotate:0deg}}
@keyframes lo-stroll-ears{0%,50%,100%{rotate:-10deg;scale:1.04 .9}25%,75%{rotate:9deg;scale:.97 1.08}}
@keyframes lo-stroll-chin{0%,50%,100%{scale:1.05 1.16}25%,75%{scale:.98 .88}}
${gaitCss("stroll", [1, 2], STROLL)}

/* stomp: two heavy slams a cycle, everything lands late */
@keyframes lo-stomp-body{0%,50%,100%{translate:0 9px;scale:1.06 .91}14%,64%{translate:0 0;scale:.98 1.02}36%{translate:0 -13px;scale:.96 1.06;rotate:-4deg}86%{translate:0 -13px;scale:.96 1.06;rotate:3deg}}
@keyframes lo-stomp-head{0%,50%,100%{translate:4px 17px;scale:1.07 .9;rotate:4deg}16%,66%{translate:4px 4px;scale:.98 1.03;rotate:3deg}36%,86%{translate:0 -10px;scale:.97 1.05;rotate:-3deg}}
@keyframes lo-stomp-belly{0%,50%,100%{translate:0 0;scale:1.09 1.05}18%,68%{scale:.96 1.05}36%{translate:-6px 2px;scale:1 .95}86%{translate:6px 2px;scale:1 .95}}
@keyframes lo-stomp-tail{0%,50%,100%{rotate:-18deg}30%,80%{rotate:14deg}}
@keyframes lo-stomp-thigh{0%,100%{translate:12px 0;rotate:5deg}60%{translate:-12px 0;rotate:-4deg}80%{translate:0 -16px;rotate:0deg}}
@keyframes lo-stomp-ears{0%,50%,100%{rotate:-16deg;scale:1.08 .8}30%,80%{rotate:10deg;scale:.96 1.1}}
@keyframes lo-stomp-chin{0%,50%,100%{scale:1.1 1.25}30%,80%{scale:.96 .84}}
${gaitCss("stomp", [3, 4], STOMP)}

/* charge: a bowling ball at a gallop */
@keyframes lo-charge-body{0%,100%{rotate:10deg;translate:4px -6px;scale:1.04 .95}25%{rotate:2deg;translate:8px -34px;scale:1.12 .92}50%{rotate:-9deg;translate:0 0;scale:.94 1.05}75%{rotate:0deg;translate:-8px -20px;scale:.9 1.08}}
@keyframes lo-charge-head{0%,100%{translate:20px 34px;rotate:12deg}25%{translate:28px -20px;rotate:4deg}50%{translate:6px 2px;rotate:-7deg}75%{translate:0 2px;rotate:3deg}}
@keyframes lo-charge-belly{0%,100%{translate:-8px -4px;scale:1.02 1.08}25%{translate:-10px 0;scale:1.06 .96}50%{translate:8px 0;scale:1.02 1.06}75%{translate:8px -4px;scale:.96 1.02}}
@keyframes lo-charge-tail{0%,100%{rotate:-52deg}50%{rotate:-26deg}}
@keyframes lo-charge-thigh{0%,100%{translate:22px -4px;rotate:8deg}42%{translate:-20px -4px;rotate:-8deg}72%{translate:0 -24px;rotate:0deg}}
@keyframes lo-charge-ears{0%,100%{rotate:-34deg;scale:1 .86}50%{rotate:-18deg;scale:1 .96}}
@keyframes lo-charge-chin{0%,100%{scale:1.04 1.2}50%{scale:1 .86}}
${gaitCss("charge", [5, 6], CHARGE)}

@keyframes lo-hello{0%,100%{rotate:-16deg}50%{rotate:20deg}}
@keyframes lo-tilt{0%,100%{rotate:-2deg;translate:0 0}50%{rotate:5deg;translate:2px 3px}}
${pose("wave", { armR: "animation:lo-hello .46s ease-in-out infinite", head: "animation:lo-tilt .92s ease-in-out infinite", belly: "animation:lo-belly .46s ease-in-out .08s infinite", tailb: "animation:lo-wag .92s ease-in-out infinite" })}

@keyframes lo-foottap{0%,45%,100%{rotate:0deg}20%,65%{rotate:16deg}}
@keyframes lo-pawtap{0%,30%,60%,100%{rotate:0deg}15%,45%{rotate:14deg}}
@keyframes lo-huff{0%,70%,100%{rotate:0deg}80%,92%{rotate:-6deg}}
${pose("tap", { footR: "animation:lo-foottap .7s ease-in infinite", taparmR: "animation:lo-pawtap .9s ease-in infinite", head: "animation:lo-huff 2.8s ease-in-out infinite" })}

@keyframes lo-swat{0%{rotate:-104deg;scale:.86;animation-timing-function:ease-in-out}30%{rotate:-122deg;scale:.9;animation-timing-function:cubic-bezier(.7,0,.9,.6)}45%{rotate:24deg;scale:1.16;animation-timing-function:ease-out}60%{rotate:10deg;scale:1.02}78%{rotate:4deg;scale:1}100%{rotate:-104deg;scale:.86}}
@keyframes lo-lunge{0%,100%{rotate:-15deg;scale:1 1}30%{rotate:-20deg;scale:1.05 .94}45%{rotate:6deg;scale:.97 1.05}60%,78%{rotate:0deg;scale:1.02 .98}}
@keyframes lo-lag{0%,100%{rotate:0deg}38%{rotate:9deg}52%{rotate:-14deg}66%{rotate:6deg}80%{rotate:-2deg}}
@keyframes lo-swoosh{0%,38%{opacity:0}45%,60%{opacity:1}78%,100%{opacity:0}}
/* Starts coiled: the scenes expect contact about 0.15s after setPose("swipe"). */
${pose("swipe", { swat: "animation:lo-swat 1.1s -.33s infinite", bod: "animation:lo-lunge 1.1s ease-in-out -.33s infinite", belly: "animation:lo-lag 1.1s ease-in-out -.33s infinite", swoosh: "animation:lo-swoosh 1.1s -.33s infinite" })}

@keyframes lo-jaw{0%,30%{translate:0 0;scale:1 1;opacity:1}40%{translate:0 32px;scale:.9 .14;opacity:1}41%,95%{translate:0 32px;scale:.9 .14;opacity:0}96%{translate:0 32px;scale:.9 .14;opacity:1}100%{translate:0 0;scale:1 1;opacity:1}}
@keyframes lo-shut{0%,40%{opacity:0;scale:1 1}41%,95%{opacity:1}50%,70%{scale:1.2 .8}60%,80%{scale:.8 1.15}96%,100%{opacity:0}}
@keyframes lo-cheek{0%,35%,100%{scale:.82}46%{scale:1.16}58%{scale:1.02}68%{scale:1.2}80%{scale:1.04}}
@keyframes lo-munch{0%,28%{translate:0 -7px;scale:.98 1.05}42%{translate:0 9px;scale:1.07 .92}56%{translate:0 0;scale:.99 1.02}68%{translate:0 6px;scale:1.05 .95}80%,100%{translate:0 -3px;scale:1 1}}
@keyframes lo-stuffL{0%,28%,100%{rotate:14deg}42%,80%{rotate:-6deg}}
@keyframes lo-stuffR{0%,28%,100%{rotate:-14deg}42%,80%{rotate:6deg}}
${pose("chomp", {
  chompopen: "animation:lo-jaw 1s infinite", chompshut: "animation:lo-shut 1s infinite", cheekL: "animation:lo-cheek 1s ease-in-out infinite", cheekR: "animation:lo-cheek 1s ease-in-out .06s infinite",
  head: "animation:lo-munch 1s ease-in-out infinite", munchL: "animation:lo-stuffL 1s ease-in-out infinite", munchR: "animation:lo-stuffR 1s ease-in-out infinite", belly: "animation:lo-belly 1s ease-in-out .1s infinite",
})}

@keyframes lo-quake{0%,100%{translate:-3px 0;rotate:-1.2deg}25%{translate:3px -2px;rotate:1deg}50%{translate:-2px 1px;rotate:.6deg}75%{translate:4px 0;rotate:-.6deg}}
@keyframes lo-bellow{0%,100%{scale:1 1;rotate:-2deg}50%{scale:1.05 1.07;rotate:2deg}}
@keyframes lo-uvula{0%,100%{rotate:-24deg}50%{rotate:24deg}}
@keyframes lo-quiver{0%,100%{scale:1 1;rotate:-2deg}50%{scale:1.06 .97;rotate:2deg}}
@keyframes lo-flap{0%,100%{rotate:-12deg}50%{rotate:12deg}}
${pose("roar", { bod: "animation:lo-quake .16s linear infinite", head: "animation:lo-bellow .52s ease-in-out infinite", uvula: "animation:lo-uvula .24s ease-in-out infinite", belly: "animation:lo-quiver .2s ease-in-out infinite", armL: "animation:lo-flap .26s ease-in-out infinite", armR: "animation:lo-flap .26s ease-in-out infinite reverse", tailb: "animation:lo-wag .3s ease-in-out infinite" })}

@keyframes lo-press{0%,100%{scale:1 1;translate:0 0}50%{scale:1.025 .965;translate:0 1px}}
@keyframes lo-ooze{0%,100%{scale:1 1}50%{scale:1.05 1.02}}
@keyframes lo-squeak{0%,60%,100%{translate:0 0}80%{translate:0 9px}}
.lo-rig .qall{animation:lo-press 2.2s ease-in-out infinite}
.lo-rig .qbelly{animation:lo-ooze 2.2s ease-in-out .2s infinite}
.lo-rig .qface{animation:lo-squeak 2.8s ease-in-out infinite}
.lo-rig .qhand{animation:lo-squeak 2.8s ease-in-out .2s infinite}
.lo-rig .squish .pupil{animation:lo-glance 3s ease-in-out infinite}
.lo-rig .squish .lid{animation:lo-blink 3.1s infinite}

@keyframes lo-sigh{0%,100%{scale:1 1}45%{scale:1.02 1.07}60%{scale:1.03 .97}}
@keyframes lo-loll{0%,100%{rotate:0deg;scale:1 1}45%{rotate:-2deg;scale:.99 1.02}60%{rotate:1deg;scale:1.03 .97}}
@keyframes lo-thump{0%,50%,100%{rotate:0deg}60%{rotate:26deg}70%{rotate:-8deg}80%{rotate:16deg}90%{rotate:0deg}}
.lo-rig .fbody{animation:lo-sigh 3.2s ease-in-out infinite}
.lo-rig .fhead{animation:lo-loll 3.2s ease-in-out .15s infinite}
.lo-rig .ftail{animation:lo-thump 2.6s ease-in-out infinite}

@keyframes lo-snore{0%,100%{scale:1 1}45%{scale:1.03 1.1}}
@keyframes lo-snorehead{0%,100%{translate:0 0;rotate:0deg}45%{translate:0 -7px;rotate:-3deg}}
@keyframes lo-bubble{0%,100%{scale:.25}45%{scale:.35}90%{scale:1.25}95%{scale:1.3}}
@keyframes lo-zzz{0%{translate:-10px 24px;opacity:0;rotate:-10deg}25%,70%{opacity:1}100%{translate:8px -22px;opacity:0;rotate:12deg}}
.lo-rig .sbody{animation:lo-snore 3.4s ease-in-out infinite}
.lo-rig .shead{animation:lo-snorehead 3.4s ease-in-out .15s infinite}
.lo-rig .bubble{animation:lo-bubble 3.4s ease-in-out infinite}
.lo-rig .z{animation:lo-zzz 3.4s ease-in-out infinite backwards}
.lo-rig .z1{animation-delay:.5s}
.lo-rig .z2{animation-delay:1s}

@keyframes lo-boogie{0%,100%{rotate:0deg;translate:10px 0;scale:1.04 .95}25%,75%{scale:.97 1.05}50%{rotate:-14deg;translate:-10px 0;scale:1.04 .95}}
@keyframes lo-hula{0%,100%{translate:0 0;rotate:0deg}25%{translate:8px 7px;rotate:-6deg}50%{translate:16px 0;rotate:-12deg}75%{translate:8px -7px;rotate:-6deg}}
@keyframes lo-bop{0%,100%{rotate:0deg;translate:0 0}25%,75%{translate:0 -5px}50%{rotate:24deg}}
@keyframes lo-poly{0%,100%{rotate:0deg}50%{rotate:-26deg}}
@keyframes lo-kickL{0%,100%{translate:0 0;rotate:0deg}40%,60%{translate:10px 16px;rotate:-14deg}}
@keyframes lo-kickR{0%,100%{translate:0 0;rotate:0deg}50%{translate:10px -16px;rotate:-14deg}}
${pose("dance", { bod: "animation:lo-boogie .72s ease-in-out infinite", belly: "animation:lo-hula .72s ease-in-out .08s infinite", head: "animation:lo-bop .72s ease-in-out .05s infinite", armL: "animation:lo-poly .72s ease-in-out infinite", armR: "animation:lo-poly .72s ease-in-out infinite", footL: "animation:lo-kickL .72s ease-in-out infinite", footR: "animation:lo-kickR .72s ease-in-out infinite", tailb: "animation:lo-wag .36s ease-in-out infinite" })}

/* pull: heave, slip, heave. The grip stays put because pbod only stretches the arms' far end a little */
@keyframes lo-heave{0%,100%{rotate:0deg}40%{rotate:-3.5deg}55%{rotate:-3deg}62%{rotate:-4deg}70%{rotate:-3deg}}
@keyframes lo-strain{0%,100%{rotate:4deg;translate:0 0}40%{rotate:-7deg;translate:-4px 2px}50%,60%{translate:-2px 0}55%,65%{translate:-6px 2px}}
@keyframes lo-skid{0%,100%{translate:0 0}40%{translate:6px 0;rotate:-5deg}70%{translate:9px 0;rotate:-2deg}}
@keyframes lo-sweat{0%{scale:.4;opacity:0}30%{opacity:1}100%{translate:var(--x) -26px;scale:1.1;opacity:0}}
${pose("pull", { pbod: "animation:lo-heave .9s ease-in-out infinite", phead: "animation:lo-strain .9s ease-in-out infinite", heel: "animation:lo-skid .9s ease-in-out infinite", belly: "animation:lo-lag .9s ease-in-out infinite", tailb: "animation:lo-wag .45s ease-in-out infinite" })}
.lo-rig .sweat{--x:-22px;animation:lo-sweat .7s ease-out infinite}
.lo-rig .s1{--x:22px;animation-delay:.2s}
.lo-rig .s2{animation-delay:.4s}

@media (prefers-reduced-motion:reduce){.lo-rig *{animation:none!important;transition:none!important}}
`;
