// Hand-drawn vector parts. Convention: every moving part is <g transform="translate(joint)"><g class="part">…,
// so its joint sits at the local origin and CSS never needs a transform-origin.
const INK = "#3b1c12";
const ORANGE = "#fb9a2f", DEEP = "#e97a1a", LIGHT = "#ffbd5c";
const CREAM = "#fff2d9", CREAM_DEEP = "#f6d8ab";
const PINK = "#ff8fa3", MOUTH = "#7d1428", TONGUE = "#ff6f85", WHITE = "#fffdf8";

const at = (x: number, y: number, inner: string, extra = "") => `<g transform="translate(${x} ${y})${extra}">${inner}</g>`;
const part = (cls: string, x: number, y: number, inner: string) => at(x, y, `<g class="${cls}">${inner}</g>`);
const line = (d: string, w = 6, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shape = (d: string, fill: string, w = 7) => `<path d="${d}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"` : ""}/>`;
const oval = (x: number, y: number, rx: number, ry: number, fill: string, w = 0) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ""}/>`;
const clipped = (id: string, inner: string) => `<g clip-path="url(#${id})">${inner}</g>`;

/** Tapered stripe: wide at (x1,y1), pointed at (x2,y2), bowed sideways by `bend`. */
function stripe(x1: number, y1: number, x2: number, y2: number, w: number, bend = 0): string {
  const len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const mx = (x1 + x2) / 2 + nx * bend, my = (y1 + y2) / 2 + ny * bend, h = w / 2;
  const n = (v: number) => v.toFixed(1);
  return `<path d="M${n(x1 + nx * h)} ${n(y1 + ny * h)}Q${n(mx + nx * h)} ${n(my + ny * h)} ${n(x2)} ${n(y2)}Q${n(mx - nx * h)} ${n(my - ny * h)} ${n(x1 - nx * h)} ${n(y1 - ny * h)}Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}

/** Spiky fur halo that sits behind a shape when he is furious. Tucked in underneath so it never pokes through the floor. */
function halo(cx: number, cy: number, rx: number, ry: number, count: number, spike: number): string {
  let d = "";
  for (let i = 0; i < count * 2; i++) {
    const a = (i / count) * Math.PI - Math.PI / 2, k = Math.sin(a) > 0.72 ? -spike : i % 2 ? spike * (i % 4 === 1 ? 1 : 0.65) : 0;
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * (rx + k)).toFixed(1)} ${(cy + Math.sin(a) * (ry + k)).toFixed(1)}`;
  }
  return `<g class="puff">${shape(d + "Z", DEEP)}</g>`;
}

/** A fat tube: ink underneath, fur on top, stripes as dashes along the same path. */
function tube(d: string, w: number, dash = ""): string {
  const p = (color: string, width: number, extra: string) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
  return p(INK, w + 13, `stroke-linecap="round"`) + p(ORANGE, w, `stroke-linecap="round"`) + (dash ? p(INK, w + 1, `stroke-dasharray="${dash}"`) : "");
}

const claws = `<g class="claws">${[-15, 0, 15].map((x) => shape(`M${x - 6} 16L${x} ${38 - Math.abs(x) / 4}L${x + 6} 16Z`, WHITE, 4)).join("")}</g>`;

/** Stubby arm hanging down from the shoulder at 0,0. The fur overlaps the shoulder so no outline cuts it off. */
function arm(len = 52): string {
  return `<path d="M0 0V${len}" stroke="${INK}" stroke-width="55"/>${at(0, len, claws)}<circle cy="${len}" r="31.5" fill="${INK}"/>
<path d="M0 -6V${len}" stroke="${ORANGE}" stroke-width="41" stroke-linecap="round"/><circle cy="${len}" r="25" fill="${ORANGE}"/>
${stripe(-21, len * 0.12, 3, len * 0.2, 11, 2)}${stripe(21, len * 0.38, -2, len * 0.46, 11, -2)}
${line(`M-8 ${len + 11}V${len + 21}M8 ${len + 11}V${len + 21}`, 5)}`;
}

/** Sole of a foot, toe beans up. */
const sole = (scale = 1) => `<g transform="scale(${scale})">${oval(0, 0, 37, 41, ORANGE, 7)}${oval(0, 12, 19, 15, PINK)}${oval(-22, -7, 7, 8.5, PINK)}${oval(-8, -21, 7, 9, PINK)}${oval(9, -21, 7, 9, PINK)}${oval(23, -7, 7, 8.5, PINK)}</g>`;

const foot = shape("M-38 20C-46 2 -34 -20 -6 -22L16 -22C38 -20 52 0 44 20Q42 24 34 24H-30Q-36 24 -38 20Z", ORANGE) + line("M6 23V11M23 23V12", 5);

// ─────────────────────────────── head ───────────────────────────────

const HEAD = "M0 -92C48 -92 84 -74 97 -36C126 -24 142 8 133 38C123 70 78 86 0 86C-78 86 -123 70 -133 38C-142 8 -126 -24 -97 -36C-84 -74 -48 -92 0 -92Z";
const ROAR = "M-84 -14C-62 -40 78 -40 100 -14C122 40 98 102 8 104C-82 102 -106 40 -84 -14Z";
const SNARL = "M-52 40C-30 28 46 28 68 40C76 72 50 84 8 84C-34 84 -60 72 -52 40Z";
const BROW = "M-27 5C-18 -9 10 -11 27 -3C30 2 27 7 21 6C6 2 -9 4 -20 11C-26 12 -29 9 -27 5Z";

const ear = (cls: string, x: number, y: number) => part(cls, x, y, oval(0, -14, 27, 27, ORANGE, 7) + oval(0, -11, 14, 14, PINK));
const brows = (lx: number, rx: number, y: number) => part("browL", lx, y, shape(BROW, INK, 0)) + part("browR", rx, y, `<path transform="scale(-1 1)" d="${BROW}" fill="${INK}"/>`);

function eye(side: "L" | "R", x: number, y: number, id: string): string {
  return part(`eye eye${side}`, x, y, `<ellipse rx="28" ry="32" fill="${WHITE}"/>${clipped(`${id}-eye`, `
<g class="blood">${line("M-27 4L-15 1L-11 6M26 -8L15 -5M22 16L13 11M-20 -18L-13 -11", 2.5, "#f0443e")}</g>
<g class="pupil"><ellipse rx="23" ry="27" fill="#24100b"/><path d="M-19 9A23 27 0 0 0 19 9A21 16 0 0 1 -19 9Z" fill="#8a4a22"/><circle cx="8" cy="-10" r="9" fill="#fff"/><circle cx="-8" cy="9" r="4.5" fill="#fff"/></g>
<g class="lid"><path d="M-60 -150H60V-32H-60Z" fill="${DEEP}" stroke="${INK}" stroke-width="7"/>${line("M-23 -58Q0 -40 23 -58", 6)}</g>`)}
<ellipse rx="28" ry="32" fill="none" stroke="${INK}" stroke-width="6"/>`);
}

const tooth = (x: number, y: number, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-6 -2L1 13L8 -2Z" fill="${WHITE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;

const MOUTHS = [
  // 1: cat smile
  tooth(23, 49, 1.15) + line("M8 27V36C6 52 -16 52 -20 37M8 36C10 52 32 52 36 37"),
  // 2: small worried "um, hello?"
  shape("M-7 48C-7 38 23 38 23 48C23 66 -7 66 -7 48Z", MOUTH, 5) + oval(8, 57, 9, 5, TONGUE) + line("M8 27V36C6 47 -14 47 -19 39M8 36C10 47 30 47 35 39"),
  // 3: flat, unimpressed
  tooth(27, 45) + line("M8 27V34M-22 46C-8 40 14 41 40 47"),
  // 4: proper frown
  tooth(33, 44, 1.15) + line("M8 27V33M-28 58C-16 34 32 32 46 57M-4 66Q9 61 22 66"),
  // 5: gritted teeth
  shape("M-42 48C-40 32 56 32 58 48C62 70 44 74 8 74C-28 74 -46 70 -42 48Z", WHITE, 6) + line("M-41 54Q8 50 58 54M-24 37V73M-7 35V74M9 34V74M25 35V74M41 37V73", 4),
  // 6: snarl
  shape(SNARL, MOUTH, 6) + oval(8, 76, 30, 7, TONGUE)
    + shape("M-50 40L-42 64L-31 37L-22 50L-12 35L-3 47L8 34L18 47L28 35L37 50L47 37L58 64L66 40C46 28 -30 28 -50 40Z", WHITE, 4)
    + shape("M-34 78L-27 62L-18 81ZM34 81L43 62L50 78Z", WHITE, 4) + shape(SNARL, "none", 6),
];

const HAPPY_MOUTH = shape("M-34 36C-14 46 30 46 50 36C54 70 34 84 8 84C-18 84 -38 70 -34 36Z", MOUTH, 6) + `<path d="M-14 74C-6 60 24 60 31 74C18 83 0 83 -14 74Z" fill="${TONGUE}"/>` + tooth(30, 45, 1.2);

const roarMouth = (id: string) => `<g class="roarjaw">${shape("M-98 -24C-114 40 -92 116 8 118C108 116 130 40 114 -24Z", CREAM)}</g>${shape(ROAR, MOUTH)}
${clipped(`${id}-roar`, `<path d="M-60 -40H76V22Q8 58 -60 22Z" fill="#5a0a1c"/>
<path d="M-62 108C-66 56 -14 48 8 64C30 48 82 56 78 108Z" fill="${TONGUE}" stroke="${INK}" stroke-width="5"/>${line("M8 74V100", 5, "#d94c66")}
${part("uvula", 8, -26, `<path d="M-6 0C-6 16 -13 22 -13 33A13 13 0 0 0 13 33C13 22 6 16 6 0Z" fill="${PINK}" stroke="${INK}" stroke-width="5"/>`)}
${shape("M-80 -26L-58 26L-38 -26ZM54 -26L74 26L96 -26Z", WHITE, 5)}${shape("M-30 -34V-18Q-20 -10 -12 -20V-34ZM28 -34V-20Q36 -10 46 -18V-34Z", WHITE, 4)}
${shape("M-70 100L-52 58L-36 106ZM52 106L68 58L86 100Z", WHITE, 5)}`)}${shape(ROAR, "none")}`;

const CHOMP_MOUTH = `<g class="chompopen">${shape("M-60 4C-40 -14 56 -14 76 4C92 50 72 86 8 88C-56 86 -76 50 -60 4Z", MOUTH)}
<path d="M-40 74C-34 48 50 48 56 74C38 86 -22 86 -40 74Z" fill="${TONGUE}"/>
${shape("M-57 6L-46 34L-32 -5ZM48 -5L62 34L73 6Z", WHITE, 5)}${shape("M-28 -4V8Q-18 15 -9 8V-7ZM-5 -7V9Q7 16 18 9V-7ZM22 -7V8Q34 15 44 7V-4Z", WHITE, 4)}</g>
<g class="chompshut">${tooth(27, 40)}${line("M8 22V32M-24 44Q-12 30 8 40Q28 30 42 44")}</g>`;

const VEIN = `<g class="vein">${line("M-5 -17Q-4 -5 -17 -5M5 -17Q4 -5 17 -5M-5 17Q-4 5 -17 5M5 17Q4 5 17 5", 6.5, "#e0252e")}</g>`;
const puffball = (cls: string, x: number, y: number, dir: number) => part(cls, x, y, oval(0, 0, 15, 13, "#fff", 5) + oval(20 * dir, -14, 10, 9, "#fff", 5));

/** Head centred on 0,0; about 270 wide and 180 tall. Pass `sleepMouth` for the eyes-shut version. */
function head(id: string, sleepMouth = ""): string {
  const face = sleepMouth
    ? line("M-62 -10Q-38 12 -14 -10M30 -10Q54 12 78 -10", 8)
    : `<g class="open">${eye("L", -38, -16, id)}${eye("R", 54, -16, id)}</g><g class="happy">${line("M-62 -4Q-38 -36 -14 -4M30 -4Q54 -36 78 -4", 8)}</g><g class="scrunch">${line("M-62 -32L-22 -14L-60 2M78 -32L38 -14L76 2", 9)}</g>`;
  return `${halo(0, -4, 124, 84, 22, 30)}
<g class="steam fx">${puffball("steamL", -112, -70, -1)}${puffball("steamR", 112, -70, 1)}</g>
${ear("earL", -72, -68)}${ear("earR", 76, -66)}
${shape("M-20 -86C-26 -102 -20 -112 -12 -116C-12 -108 -8 -104 -4 -102C-4 -114 6 -124 16 -124C10 -114 14 -108 14 -102C20 -106 26 -106 30 -104C22 -100 22 -92 20 -86Z", ORANGE)}
<path d="${HEAD}" fill="${ORANGE}"/>
${clipped(`${id}-head`, `<path d="M-140 40C-120 8 -88 30 -60 20C-40 -2 56 -2 76 20C100 30 124 6 142 34V100H-140Z" fill="${CREAM}"/>
<path d="M-136 46C-110 80 -60 78 0 78C60 78 116 78 136 46V100H-136Z" fill="${CREAM_DEEP}"/>
<path d="M30 -90C66 -86 82 -68 90 -44C74 -62 54 -76 30 -90Z" fill="${LIGHT}"/>
<path class="rage" d="${HEAD}" fill="#f02a1d"/>
${stripe(4, -96, 5, -48, 19)}${stripe(-32, -94, -23, -58, 14, 3)}${stripe(40, -94, 33, -58, 14, -3)}
${stripe(-142, -4, -92, 2, 17, 5)}${stripe(-142, 28, -96, 24, 15, 3)}${stripe(142, -4, 100, 2, 17, -5)}${stripe(142, 28, 104, 24, 15, -3)}`)}
<g class="blush">${oval(-80, 34, 22, 14, "#ff7f8e")}${oval(94, 34, 20, 14, "#ff7f8e")}</g>
${shape(HEAD, "none")}
${line("M-104 46L-150 42M-102 58L-146 64M120 46L160 42M118 58L156 64", 4)}
${part("cheekL", -86, 44, oval(0, 0, 44, 38, CREAM, 7) + oval(-6, 6, 20, 13, "#ff9aa5"))}${part("cheekR", 98, 44, oval(0, 0, 42, 38, CREAM, 7) + oval(6, 6, 20, 13, "#ff9aa5"))}
<g class="face"><g class="features">${face}${brows(-40, 56, -60)}</g>
${sleepMouth || `<g class="mouths">${MOUTHS.map((m, i) => `<g class="m m${i + 1}">${m}</g>`).join("")}</g><g class="grin">${HAPPY_MOUTH}</g><g class="chompmouth">${CHOMP_MOUTH}</g><g class="roarface">${roarMouth(id)}</g>`}
${part("nose", 8, 18, shape("M-15 -7C-10 -12 10 -12 15 -7C17 2 6 10 0 10C-6 10 -17 2 -15 -7Z", PINK, 5) + line("M-6 -5Q-2 -7 2 -6", 3, "#ffd3da"))}</g>
${at(74, -66, VEIN)}`;
}

const doubleChin = shape("M-92 -12C-104 30 -50 46 0 46C50 46 104 30 92 -12Z", CREAM) + line("M-40 34Q0 42 40 34", 4, CREAM_DEEP);

// ─────────────────────────────── upright body ───────────────────────────────

const BODY = "M205 142C272 142 318 172 344 222C378 286 376 338 326 360C292 374 250 376 205 376C160 376 118 374 84 360C34 338 32 286 66 222C92 172 138 142 205 142Z";
const BELLY_LOW = "C146 118 104 176 0 176C-104 176 -146 118 -114 56";

const belly = `<path d="M-114 56C-84 -26 84 -26 114 56${BELLY_LOW}Z" fill="${CREAM}"/>
<path d="M-126 100C-118 150 -70 176 0 176C70 176 118 150 126 100C108 138 66 152 0 152C-66 152 -108 138 -126 100Z" fill="${CREAM_DEEP}"/>
${line(`M114 56${BELLY_LOW}`, 7)}
${oval(4, 96, 7, 9, "#c98a5a")}${line("M-9 86Q4 76 17 86", 4.5, "#c98a5a")}`;

/** `behind` is drawn between the body and the belly, so raised arms tuck in behind the blubber. */
const torso = (id: string, behind = "") => `<path d="${BODY}" fill="${ORANGE}"/>
${clipped(`${id}-body`, `<path d="M60 220C36 290 60 350 130 380H20V200Z" fill="${DEEP}"/>
${stripe(30, 252, 94, 258, 20, 6)}${stripe(24, 294, 82, 294, 20, 4)}${stripe(30, 336, 88, 326, 18, 3)}
${stripe(382, 252, 332, 258, 20, -6)}${stripe(388, 294, 342, 294, 20, -4)}${stripe(382, 336, 338, 326, 18, -3)}`)}${shape(BODY, "none")}${behind}
${part("belly", 212, 204, belly)}`;

const watchArms = `${part("taparmL", 92, 232, `<path d="M0 0Q34 40 92 32" fill="none" stroke="${INK}" stroke-width="53"/><circle cx="96" cy="31" r="30" fill="${INK}"/><path d="M-6 -6Q34 40 92 32" fill="none" stroke="${ORANGE}" stroke-width="40" stroke-linecap="round"/><circle cx="96" cy="31" r="24" fill="${ORANGE}"/>${line("M108 24H118M108 37H118", 5)}
<path d="M58 9L64 63" stroke="${INK}" stroke-width="22"/><path d="M58 14L64 58" stroke="#3f7fe0" stroke-width="11"/><circle cx="61" cy="35" r="18" fill="${WHITE}" stroke="${INK}" stroke-width="6"/>${line("M61 25V35L68 39", 4)}`)}
${part("taparmR", 322, 222, `<path d="M0 0Q-46 -30 -108 14" fill="none" stroke="${INK}" stroke-width="51"/><circle cx="-110" cy="16" r="29" fill="${INK}"/><path d="M8 4Q-46 -30 -108 14" fill="none" stroke="${ORANGE}" stroke-width="38" stroke-linecap="round"/><circle cx="-110" cy="16" r="23" fill="${ORANGE}"/>${line("M-124 22L-130 29M-113 28L-116 36", 5)}`)}`;

const SWOOSH = "M-66 -166Q56 -160 108 -70M-36 -128Q36 -124 74 -58";
const bigPaw = `<g class="swoosh fx">${line(SWOOSH, 14, "#fff")}${line(SWOOSH, 6)}</g>
<path d="M0 0Q44 -34 84 -14" fill="none" stroke="${INK}" stroke-width="61"/>${[[122, -52, -38], [146, -24, -12], [146, 8, 14], [124, 34, 40]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${shape("M-3 -11Q26 -8 34 6Q14 10 -3 11Z", WHITE, 5)}</g>`).join("")}
<path d="M-8 4Q44 -34 84 -14" fill="none" stroke="${ORANGE}" stroke-width="47" stroke-linecap="round"/>
${stripe(24, -42, 32, -8, 12, 2)}${stripe(52, 12, 50, -16, 12, 2)}
${oval(104, -8, 50, 53, ORANGE, 7)}${oval(100, 4, 24, 20, PINK)}${oval(74, -24, 9, 11, PINK)}${oval(94, -38, 9, 11, PINK)}${oval(118, -36, 9, 11, PINK)}${oval(136, -16, 9, 11, PINK)}`;

function upright(id: string): string {
  const armL = part("armL", 102, 224, arm()), armR = part("armR", 308, 224, arm());
  return `<g class="main">
${part("footL", 138, 372, foot)}${part("footR", 262, 372, foot)}
${part("bod", 205, 380, at(-205, -380, `
${part("tailb", 78, 330, tube("M0 0C-44 18 -78 -10 -66 -52C-58 -80 -28 -78 -26 -100", 25, "0 24 11 17 11 17 11 17 11 14 60"))}
${halo(205, 262, 148, 106, 30, 34)}${torso(id, `<g class="backL">${armL}</g><g class="backR">${armR}</g>`)}
<g class="soles">${part("soleL", 92, 336, sole())}${part("soleR", 326, 336, sole())}</g>
<g class="frontL">${armL}</g><g class="frontR">${armR}</g>
<g class="watch">${watchArms}</g>
${part("head", 205, 178, part("chin", 6, -6, doubleChin) + at(0, -72, head(id), " scale(.9)"))}
<g class="munch">${part("munchL", 98, 234, arm(48))}${part("munchR", 320, 234, arm(48))}</g>
<g class="pawbig">${part("swat", 332, 226, bigPaw)}</g>`))}</g>`;
}

// ─────────────────────────────── walk: side-on, belly first ───────────────────────────────

const WALK_BODY = "M56 180C92 108 214 96 274 136C336 176 350 250 330 308C314 356 250 372 175 372C88 372 24 350 14 286C8 244 32 214 56 180Z";
const WALK_BELLY = "C126 62 66 96 -4 96C-78 96 -134 66 -122 14";

/** Origin is the sole on the ground, so the foot can be pinned while the shin leans. */
function leg(cls: string, x: number, far: boolean): string {
  const fur = far ? DEEP : ORANGE;
  return part(`leg ${cls}`, x, 394, `<g class="shin"><path d="M0 -76V-16" stroke="${INK}" stroke-width="65"/><path d="M0 -92V-16" stroke="${fur}" stroke-width="51"/></g>
<g class="paw">${at(12, 0, claws, " rotate(-90) translate(16 6) scale(.8)")}${shape("M-32 -6C-36 -30 -18 -40 6 -38C32 -38 48 -22 44 -6Q42 0 34 0H-24Q-31 0 -32 -6Z", fur)}<path d="M-25 -26Q0 -48 26 -28L24 -18H-24Z" fill="${fur}"/>${line("M16 -3V-14M30 -4V-14", 5)}</g>`);
}

/** Round fur patch that hides where a near leg meets the body. */
const haunch = (cls: string, x: number, y: number, size: number) => part(cls, x, y, `<circle r="${size}" fill="${ORANGE}"/>${line(`M${-size * 0.96} ${size * 0.3}A${size} ${size} 0 1 1 ${size * 0.96} ${size * 0.3}`, 6)}${stripe(-size * 0.9, -size * 0.3, -size * 0.1, -size * 0.05, 15, 4)}${stripe(-size * 0.95, size * 0.25, -size * 0.25, size * 0.35, 13, 3)}`);

function walk(id: string): string {
  return `<g class="walk">
<g class="dust fx">${puffball("dust1", 48, 380, -1)}${puffball("dust2", 90, 384, -1)}</g>
${leg("lfh", 128, true)}${leg("lff", 286, true)}
${part("wbod", 175, 384, at(-175, -384, `
${part("wtail", 40, 236, tube("M0 0C-34 -4 -46 -44 -26 -72C-10 -96 -16 -116 -38 -116", 25, "0 26 11 16 11 16 11 16 11 12 60"))}
${halo(172, 238, 160, 134, 30, 32)}<path d="${WALK_BODY}" fill="${ORANGE}"/>
${clipped(`${id}-walk`, `<path d="M40 210C10 290 50 350 120 376H0V200Z" fill="${DEEP}"/>
${stripe(54, 158, 84, 236, 24, 8)}${stripe(98, 114, 118, 222, 26, 8)}${stripe(150, 96, 156, 206, 26, 5)}${stripe(-2, 240, 50, 258, 20, 6)}`)}${shape(WALK_BODY, "none")}
${part("wbelly", 186, 284, `<path d="M-122 14C-60 -6 50 -6 116 14${WALK_BELLY}Z" fill="${CREAM}"/><path d="M-124 34C-108 76 -60 96 -4 96C56 96 104 76 118 34C92 66 50 76 -4 76C-60 76 -100 64 -124 34Z" fill="${CREAM_DEEP}"/>${line(`M116 14${WALK_BELLY}`, 7)}`)}`))}
${leg("lnh", 84, false)}${haunch("wthigh", 90, 306, 54)}
${leg("lnf", 246, false)}${haunch("wshoulder", 252, 314, 42)}
${part("whead", 280, 226, part("chin", 2, -6, `<g transform="scale(.92)">${doubleChin}</g>`) + at(8, -66, head(id), " scale(.82)"))}</g>`;
}

// ─────────────────────────────── pull: tug of war with a tab ───────────────────────────────

function pullArm(cls: string, x: number, y: number, dx: number, dy: number): string {
  const d = `M0 0Q${dx * 0.5} ${dy * 0.28} ${dx} ${dy}`;
  return part(cls, x, y, `<path d="${d}" fill="none" stroke="${INK}" stroke-width="47"/><path d="M${-dx * 0.08} ${-dy * 0.04}L0 0Q${dx * 0.5} ${dy * 0.28} ${dx} ${dy}" fill="none" stroke="${ORANGE}" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="35" stroke-dasharray="0 66 12 22 12 22 12 400"/>
${oval(dx, dy, 28, 27, ORANGE, 7)}${line(`M${dx + 4} ${dy - 25}Q${dx + 13} ${dy - 14} ${dx + 6} ${dy - 5}M${dx + 16} ${dy - 20}Q${dx + 24} ${dy - 8} ${dx + 15} ${dy + 1}`, 5)}`);
}

function pull(id: string): string {
  const legOut = (x: number, fur: string) => part("heel", x, 390, `${tube("M-86 -40L-6 -24", 42).replaceAll(ORANGE, fur)}<g transform="translate(6 -38) rotate(14)">${oval(0, 0, 25, 40, fur, 7)}${line("M-6 -37V-24M9 -36V-24", 5)}</g>`);
  return `<g class="pull">
<g class="dust fx">${puffball("dust1", 372, 380, 1)}${puffball("dust2", 336, 386, 1)}</g>
${legOut(330, DEEP)}
${part("pbod", 200, 373, `${pullArm("parmR", -20, -168, 194, -174)}<g transform="rotate(-20) scale(.86 .84) translate(-205 -374)">
${part("tailb", 66, 296, tube("M0 0C-30 22 -58 0 -58 -34C-58 -66 -40 -70 -44 -96", 25, "0 24 11 17 11 17 11 17 11 14 60"))}
${halo(205, 262, 148, 106, 30, 34)}${torso(id)}</g>
${pullArm("parmL", -52, -138, 206, -170)}
${part("phead", -72, -190, `${part("chin", 4, 0, `<g transform="scale(.9)">${doubleChin}</g>`)}${at(-6, -58, head(id), " rotate(-12) scale(.8)")}
<g class="fx">${[[-96, -118, -40], [92, -126, 30], [-122, -62, -70]].map(([x, y, r], i) => part(`sweat s${i}`, x!, y!, `<path transform="rotate(${r})" d="M0 -16C8 -4 10 0 10 5A10 10 0 0 1 -10 5C-10 0 -8 -4 0 -16Z" fill="#bfe6ff" stroke="${INK}" stroke-width="4"/>`)).join("")}</g>`)}`)}
${legOut(290, ORANGE)}</g>`;
}

// ─────────────────────────────── flop: a melted loaf ───────────────────────────────

const MOUND = "M22 392C-14 350 10 262 88 236C168 210 262 232 306 292C336 332 372 360 366 392Z";

function flop(id: string): string {
  return `<g class="flop">
${part("ftail", 34, 318, tube("M0 0C-30 -10 -42 -52 -14 -72C6 -86 26 -74 22 -56", 24, "0 18 11 16 11 16 11 16 60"))}
${part("fbody", 190, 396, at(-190, -396, `${halo(180, 338, 160, 92, 26, 30)}<path d="${MOUND}" fill="${ORANGE}"/>
${clipped(`${id}-mound`, `<path d="M0 396C0 352 60 344 120 352C180 344 300 344 330 396Z" fill="${CREAM}"/>
${stripe(84, 226, 98, 292, 22, 6)}${stripe(134, 212, 142, 296, 24, 5)}${stripe(188, 212, 186, 290, 22, -4)}${stripe(40, 254, 62, 306, 18, 6)}`)}${shape(MOUND, "none")}`))}
${part("ffoot", 58, 358, `<g transform="rotate(-28)">${sole(0.82)}</g>`)}
${part("farm", 176, 356, `<g transform="rotate(66)">${arm(44)}</g>`)}
${part("fhead", 272, 396, `${part("chin", 0, -26, shape("M-104 -20C-128 26 -60 24 0 24C60 24 128 26 104 -20Z", CREAM))}${at(0, -84, head(id), " rotate(5) scale(.86 .8)")}
${part("blep", 14, -40, shape("M-13 0H13V12C13 28 -13 28 -13 12Z", TONGUE, 5) + line("M0 2V12", 3, "#d94c66"))}`)}</g>`;
}

// ─────────────────────────────── sleep: a snoring ball ───────────────────────────────

const BALL = "M200 176C306 176 380 226 380 296C380 362 330 392 200 392C70 392 20 362 20 296C20 226 94 176 200 176Z";
const Z = "M0 0H18L0 22H18";

function sleep(id: string): string {
  const mouth = `<g class="snore">${shape("M-6 44C-6 34 24 34 24 44C24 64 -6 64 -6 44Z", MOUTH, 5)}${oval(9, 54, 8, 5, TONGUE)}</g>${line("M8 27V34M-16 38Q-6 44 0 38M18 38Q26 44 34 38", 5)}`;
  return `<g class="sleep">
${part("sbody", 200, 396, at(-200, -396, `${halo(200, 286, 168, 100, 28, 26)}<path d="${BALL}" fill="${ORANGE}"/>
${clipped(`${id}-ball`, `${stripe(70, 200, 104, 262, 22, 8)}${stripe(118, 174, 142, 250, 24, 8)}${stripe(172, 164, 184, 234, 24, 4)}${stripe(228, 164, 230, 220, 22, -2)}${stripe(284, 172, 278, 224, 20, -4)}${stripe(12, 262, 62, 286, 20, 4)}`)}${shape(BALL, "none")}${line("M60 344C42 288 96 262 134 290", 6)}`))}
${part("shead", 238, 372, at(0, -66, head(id, mouth), " rotate(-5) scale(.8 .76)"))}
${part("stail", 200, 390, at(-200, -390, tube("M42 322C48 372 110 372 170 372C240 374 300 376 352 362", 34, "0 40 13 26 13 26 13 26 13 26 13 26 13 26 13 26 90")))}
${part("bubble fx", 252, 316, `<circle cx="19" cy="17" r="22" fill="#d9f1ff" fill-opacity=".85" stroke="${INK}" stroke-width="4"/>${line("M10 8Q13 2 20 2", 4, "#fff")}`)}
<g class="fx">${[0, 1, 2].map((i) => part(`z z${i}`, 318 + i * 22, 190 - i * 48, `<g transform="scale(${1 + i * 0.45})">${line(Z, 10, "#fff")}${line(Z, 5)}</g>`)).join("")}</g></g>`;
}

// ─────────────────────────────── squish: meets the glass ───────────────────────────────

const SLAB = "M200 96C296 96 372 142 390 236C404 320 392 392 320 392H80C8 392 -4 320 10 236C28 142 104 96 200 96Z";
const FLAT_FACE = "M200 14C262 14 304 32 318 66C362 78 378 118 362 150C344 184 280 194 200 194C120 194 56 184 38 150C22 118 38 78 82 66C96 32 138 14 200 14Z";

function palm(rot: number): string {
  const toes = [[-34, -18, -40], [-13, -38, -12], [13, -38, 12], [34, -18, 40]];
  const toe = (rx: number, ry: number, fill: string, w = 0) => toes.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${oval(0, 0, rx, ry, fill, w)}</g>`).join("");
  return `<g transform="rotate(${rot})">${toe(17, 20, ORANGE, 7)}${oval(0, 4, 41, 36, ORANGE, 7)}${toe(13, 16, ORANGE)}${toe(9, 11, PINK)}${oval(0, 8, 26, 21, PINK)}${oval(-6, 2, 9, 5, "#ffc0ca")}</g>`;
}

const flatCheek = (x: number) => oval(x, 146, 50, 36, "#ffd9cf", 6) + oval(x, 146, 33, 22, "#ffa9ae") + line(`M${x - 24} 134Q${x - 16} 124 ${x - 2} 124`, 6, "#fff");

function squish(id: string): string {
  return `<g class="squish">${part("qall", 200, 396, at(-200, -396, `${halo(200, 210, 184, 182, 34, 22)}
<path d="${SLAB}" fill="${ORANGE}"/>${clipped(`${id}-slab`, `${stripe(-4, 236, 62, 246, 22, 5)}${stripe(-6, 282, 48, 284, 22, 3)}${stripe(404, 236, 338, 246, 22, -5)}${stripe(406, 282, 352, 284, 22, -3)}`)}${shape(SLAB, "none")}
${part("qbelly", 200, 290, `${shape("M0 -104C104 -104 154 -62 154 -4C154 62 104 98 0 98C-104 98 -154 62 -154 -4C-154 -62 -104 -104 0 -104Z", CREAM_DEEP)}<path d="M0 -86C88 -86 134 -52 134 -4C134 50 88 80 0 80C-88 80 -134 50 -134 -4C-134 -52 -88 -86 0 -86Z" fill="${CREAM}"/>${line("M-104 -34Q-92 -58 -62 -66M-112 -10V-6", 8, "#fff")}${oval(0, 18, 12, 8, "#c98a5a")}${line("M-17 6Q0 -5 17 6", 5, "#c98a5a")}`)}
${at(66, 350, palm(-24))}${at(334, 350, palm(24))}
${part("qface", 200, 190, at(-200, -190, `${ear("earL", 112, 42)}${ear("earR", 288, 42)}
<path d="${FLAT_FACE}" fill="${ORANGE}"/>${clipped(`${id}-qface`, `<path d="M20 130C70 92 130 108 200 104C270 108 330 92 380 130V200H20Z" fill="${CREAM}"/><path class="rage" d="${FLAT_FACE}" fill="#f02a1d"/>
${stripe(200, 8, 200, 54, 20)}${stripe(164, 8, 172, 44, 14, 3)}${stripe(236, 8, 228, 44, 14, -3)}${stripe(24, 100, 74, 104, 16, 4)}${stripe(376, 100, 326, 104, 16, -4)}`)}${shape(FLAT_FACE, "none")}
${flatCheek(96)}${flatCheek(304)}
${eye("L", 138, 82, id)}${eye("R", 262, 82, id)}${brows(134, 266, 42)}
${shape("M146 146C150 126 184 136 200 128C216 136 250 126 254 146C260 176 232 184 200 180C168 184 140 176 146 146Z", MOUTH, 6)}
${shape("M168 178C160 150 240 150 232 178C236 206 226 214 200 214C174 214 164 206 168 178Z", TONGUE, 6)}${line("M200 168V192", 4, "#d94c66")}
${shape("M156 138L166 158L177 134ZM223 134L234 158L244 138Z", WHITE, 4)}
${oval(200, 116, 26, 14, PINK, 6)}${line("M186 113Q190 108 198 108", 4, "#ffd3da")}${at(306, 34, VEIN)}`))}
${part("qhand", 38, 214, palm(-16))}${part("qhand", 362, 214, palm(16))}`))}</g>`;
}

export function tigerSvg(id: string): string {
  const clips = Object.entries({ head: HEAD, body: BODY, roar: ROAR, walk: WALK_BODY, mound: MOUND, ball: BALL, slab: SLAB, qface: FLAT_FACE });
  return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>
<clipPath id="${id}-eye"><ellipse rx="28" ry="32"/></clipPath>${clips.map(([k, d]) => `<clipPath id="${id}-${k}"><path d="${d}"/></clipPath>`).join("")}
</defs><g class="flip"><g class="tiger-body">${part("jig", 200, 396, at(-200, -396, upright(id) + walk(id) + pull(id) + flop(id) + sleep(id) + squish(id)))}</g></g></svg>`;
}
