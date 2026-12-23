import type { Point, Scope } from "./show-stage";

export function div(cls: string, text = ""): HTMLDivElement {
  const el = document.createElement("div");
  el.className = cls;
  if (text) el.textContent = text;
  return el;
}
const NS = "http://www.w3.org/2000/svg";
function svg(viewBox: string, cls: string, paths: Record<string, string>[]): SVGSVGElement {
  const el = document.createElementNS(NS, "svg");
  el.setAttribute("viewBox", viewBox); el.setAttribute("class", cls); el.setAttribute("aria-hidden", "true");
  for (const attrs of paths) {
    const p = document.createElementNS(NS, "path");
    for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v);
    el.append(p);
  }
  return el;
}
const r = (a: number, b: number): number => a + Math.random() * (b - a);

/** Comic-book lettering. */
export async function sfx(s: Scope, text: string, x: number, y: number, size = 80, color = "#ffd23f", ms = 750): Promise<void> {
  if (s.st.reduced) return;
  const el = div("sfx", text);
  const px = Math.min(size, (s.st.W * 0.9) / (text.length * 0.62));
  const half = text.length * px * 0.31;
  el.style.cssText = `left:${Math.min(Math.max(x, half + 12), s.st.W - half - 12)}px;top:${Math.min(Math.max(y, px * 0.7), s.st.H - px * 0.7)}px;font-size:${px}px;color:${color}`;
  el.setAttribute("aria-hidden", "true");
  const tilt = r(-12, 12);
  await s.temp(el, s.st.over, () => s.anim(el, [
    { scale: "0.2", rotate: `${tilt - 20}deg`, opacity: 0 }, { scale: "1.25", rotate: `${tilt}deg`, opacity: 1, offset: 0.16 },
    { scale: "1", rotate: `${tilt}deg`, offset: 0.28 }, { scale: "1.03", rotate: `${tilt}deg`, opacity: 1, offset: 0.8 }, { scale: "1.2", rotate: `${tilt}deg`, opacity: 0 }
  ], { duration: ms, fill: "both" }));
}

export function bits(s: Scope, at: Point, n: number, o: { colors?: string[]; glyphs?: string[]; dir?: number; spread?: number; size?: number; up?: number } = {}): void {
  if (s.st.reduced) return;
  const { colors = ["#fff", "#dfe7ee", "#0a66c2", "#c9b79a"], dir = 0, spread = 170, size = 14, up = 130 } = o;
  for (let i = 0; i < n; i++) {
    const el = div(o.glyphs ? "bit glyph" : "bit", o.glyphs?.[i % o.glyphs.length]);
    const d = r(size * 0.5, size * 1.4);
    el.style.cssText = `left:${at.x}px;top:${at.y}px;` + (o.glyphs ? `font-size:${d}px` : `width:${d}px;height:${d * r(0.5, 1)}px;background:${colors[i % colors.length]}`);
    const dx = dir * spread * r(0.4, 1.3) + r(-0.5, 0.5) * spread, peak = -r(0.3, 1) * up;
    s.bg(s.temp(el, s.st.over, () => s.anim(el, [
      { translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.2,.7,.5,1)" },
      { translate: `${dx * 0.5}px ${peak}px`, rotate: `${r(-200, 200)}deg`, offset: 0.4, easing: "cubic-bezier(.5,0,.8,.4)" },
      { translate: `${dx}px ${r(140, 300)}px`, rotate: `${r(-500, 500)}deg`, opacity: 0 }
    ], { duration: r(700, 1200), fill: "both" })));
  }
}

export function rings(s: Scope, at: Point, n: number, gap = 130): void {
  for (let i = 0; i < n; i++) {
    const el = div("ring");
    el.style.cssText = `left:${at.x}px;top:${at.y}px`;
    s.bg(s.temp(el, s.st.over, () => s.anim(el, [{ scale: "0.1", opacity: 0.9 }, { scale: "9", opacity: 0 }], { duration: 850, delay: i * gap, easing: "cubic-bezier(.2,.6,.5,1)", fill: "both" })));
  }
}

/** Three torn gashes ripped across the whole window. They stay until the page is tidied. */
export function claw(s: Scope, flip: boolean): Promise<unknown> {
  const { W, H, under } = s.st;
  const paths: Record<string, string>[] = [];
  for (let i = 0; i < 3; i++) {
    const y0 = H * (0.08 + i * 0.2), y1 = y0 + H * 0.36, n = 13;
    const top: string[] = [], bottom: string[] = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = W * (0.03 + 0.94 * t) + i * 14, y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * 46;
      const fat = Math.sin(t * Math.PI) ** 0.7 * H * 0.034, jag = k % 2 ? 7 : -4;
      top.push(`${x.toFixed(1)} ${(y - fat + (k % n ? jag : 0)).toFixed(1)}`);
      bottom.unshift(`${(x + 9).toFixed(1)} ${(y + fat + (k % n ? jag : 0)).toFixed(1)}`);
    }
    paths.push({ d: `M${top.join("L")}L${bottom.join("L")}Z`, fill: "#241019", stroke: "#fffdf8", "stroke-width": "7", "stroke-linejoin": "round" });
  }
  const el = svg(`0 0 ${W} ${H}`, "claw", paths);
  if (flip) el.style.scale = "-1 1";
  s.check();
  under.append(el);
  return s.anim(el, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 190, easing: "cubic-bezier(.4,0,.6,1)" });
}

export function burst(): SVGSVGElement {
  const pts: string[] = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, d = i % 2 ? 76 : 97 - (i % 3) * 4;
    pts.push(`${(100 + Math.cos(a) * d).toFixed(1)} ${(100 + Math.sin(a) * d).toFixed(1)}`);
  }
  return svg("0 0 200 200", "burst", [{ d: `M${pts.join("L")}Z`, fill: "#ffd23f", stroke: "#2a1610", "stroke-width": "6", "stroke-linejoin": "round" }]);
}
