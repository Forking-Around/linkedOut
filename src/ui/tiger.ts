import type { EscalationSnapshot } from "../state/escalation";
import type { TigerMood } from "../shared/types";

const STYLES = `
  :host { all: initial; color-scheme: light; }
  * { box-sizing: border-box; }
  .veil { position: fixed; inset: 0; z-index: 2147483646; pointer-events: none; background: rgba(8,18,12,var(--dim,0)); backdrop-filter: blur(var(--blur,0)); transition: .3s ease; }
  .paws { position: fixed; z-index: 2147483647; right: -260px; bottom: 12%; display: flex; gap: 42px; font-size: 28px; filter: drop-shadow(0 3px 5px #0004); animation: paw-walk 2.4s ease-in-out forwards; pointer-events:none; }
  .paws span:nth-child(even) { transform: translateY(-18px) rotate(-12deg); }
  .card { --orange:#f48a22; position:fixed; z-index:2147483647; right:24px; bottom:24px; width:min(390px,calc(100vw - 32px)); border:3px solid #171b18; border-radius:28px; padding:24px 22px 20px; color:#172019; background:linear-gradient(145deg,#fffaf0,#ffe7b5); box-shadow:0 22px 65px #07140b55,8px 8px 0 #171b18; font:500 15px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; pointer-events:auto; transform-origin:80% 100%; animation:tiger-enter .55s cubic-bezier(.18,.89,.32,1.28); }
  .card.level-2 { width:min(430px,calc(100vw - 32px)); }
  .card.level-3 { width:min(480px,calc(100vw - 32px)); }
  .card.max { right:50%; bottom:50%; width:min(570px,calc(100vw - 32px)); transform:translate(50%,50%); padding:30px; animation:max-enter .55s cubic-bezier(.18,.89,.32,1.18),judgment 1.8s .7s ease-in-out infinite; }
  .tiger-wrap { position:absolute; width:126px; height:126px; right:16px; top:-90px; filter:drop-shadow(0 10px 10px #44200035); }
  .level-2 .tiger-wrap { width:150px; height:150px; top:-110px; }
  .level-3 .tiger-wrap,.max .tiger-wrap { width:180px; height:180px; top:-135px; }
  .eyebrow { color:#93520e; text-transform:uppercase; letter-spacing:.16em; font-size:11px; font-weight:850; }
  h2 { margin:5px 105px 7px 0; font-size:28px; line-height:1; letter-spacing:-.04em; }
  .max h2 { font-size:38px; }
  p { margin:0 80px 20px 0; font-size:16px; }
  .max p { font-size:19px; }
  .actions { display:flex; flex-wrap:wrap; gap:10px; }
  button { appearance:none; border:2px solid #171b18; border-radius:999px; padding:10px 16px; font:750 14px system-ui,sans-serif; cursor:pointer; transition:transform .15s ease,box-shadow .15s ease; }
  button:hover { transform:translateY(-2px); box-shadow:0 4px 0 #171b18; }
  button:focus-visible { outline:3px solid #0a66c2; outline-offset:3px; }
  .leave { color:white; background:#172019; }
  .cook { color:#172019; background:transparent; }
  .tiny { margin-top:14px; color:#735e42; font-size:11px; }
  @keyframes paw-walk { 0%{right:-260px;opacity:0} 12%{opacity:.75} 80%{opacity:.75} 100%{right:105vw;opacity:0} }
  @keyframes tiger-enter { from{transform:translateX(130%) rotate(5deg)} to{transform:none} }
  @keyframes max-enter { from{transform:translate(160%,50%) rotate(4deg)} to{transform:translate(50%,50%)} }
  @keyframes judgment { 0%,100%{margin-left:0} 45%{margin-left:-4px} 55%{margin-left:4px} }
  @media (prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.001ms!important; animation-iteration-count:1!important; transition-duration:.001ms!important; } }
`;

function tigerSvg(mood: TigerMood): string {
  const angry = mood === "angry" || mood === "done_with_you";
  const done = mood === "done_with_you";
  const brow = angry
    ? '<path d="M31 48 48 53M89 48 72 53" stroke="#24180d" stroke-width="5" stroke-linecap="round"/>'
    : '<path d="M32 51q9-7 17 0M71 51q9-7 17 0" stroke="#24180d" stroke-width="4" fill="none" stroke-linecap="round"/>';
  const mouth = done
    ? '<path d="M48 83h24" stroke="#24180d" stroke-width="5" stroke-linecap="round"/>'
    : '<path d="M48 80q12 12 24 0" stroke="#24180d" stroke-width="4" fill="none" stroke-linecap="round"/>';

  return `<svg viewBox="0 0 120 120" role="img" aria-label="A ${mood.replaceAll("_", " ")} cartoon tiger">
    <path d="M24 35 14 8q24 4 31 19M96 35l10-27Q82 12 75 27" fill="#f48a22" stroke="#24180d" stroke-width="5" stroke-linejoin="round"/>
    <path d="m23 23-4-9 11 5m67 4 4-9-11 5" stroke="#ffe4ad" stroke-width="5" stroke-linecap="round"/>
    <path d="M60 18c29 0 47 20 44 51-2 27-19 42-44 42S18 96 16 69C13 38 31 18 60 18Z" fill="#f48a22" stroke="#24180d" stroke-width="5"/>
    <path d="M42 23 33 38m45-15 9 15M59 20v18M23 52l17 5m57-5-17 5" stroke="#24180d" stroke-width="5" stroke-linecap="round"/>
    ${brow}
    <circle cx="42" cy="60" r="5" fill="#24180d"/><circle cx="78" cy="60" r="5" fill="#24180d"/>
    <path d="M38 78q22-17 44 0v13q-22 22-44 0Z" fill="#fff1d3"/>
    <path d="m54 76 6 6 6-6Z" fill="#24180d" stroke="#24180d" stroke-width="3" stroke-linejoin="round"/>
    ${mouth}
    <path d="M32 76 7 71m26 13L8 88m80-12 25-5M87 84l25 4" stroke="#24180d" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

export class TigerUI {
  readonly host = document.createElement("div");
  private readonly root: ShadowRoot;
  private veil?: HTMLElement;

  constructor(private readonly onLeave: () => void) {
    this.host.id = "linkedout-tiger-root";
    this.root = this.host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = STYLES;
    this.root.append(style);
    document.documentElement.append(this.host);
  }

  showPaws(): void {
    const paws = document.createElement("div");
    paws.className = "paws";
    paws.setAttribute("aria-hidden", "true");
    paws.innerHTML = "<span>🐾</span><span>🐾</span><span>🐾</span><span>🐾</span>";
    this.root.append(paws);
    paws.addEventListener("animationend", () => paws.remove(), { once: true });
    window.setTimeout(() => paws.remove(), 3000);
  }

  showTiger(snapshot: EscalationSnapshot, headline: string, message: string): void {
    this.dismiss();
    this.veil = document.createElement("div");
    this.veil.className = "veil";
    this.veil.style.setProperty("--dim", String(Math.max(0, (snapshot.intensity - 0.45) * 0.24)));
    this.veil.style.setProperty("--blur", snapshot.stage === "TIGER_MAX" ? "2px" : "0px");

    const card = document.createElement("section");
    const className = snapshot.stage === "TIGER_MAX" ? "max" : `level-${Math.min(3, snapshot.triggerIndex - 1)}`;
    card.className = `card ${className}`;
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-live", "assertive");
    card.setAttribute("aria-label", "LinkedOut tiger intervention");
    card.innerHTML = `
      <div class="tiger-wrap">${tigerSvg(snapshot.mood)}</div>
      <div class="eyebrow">LinkedOut intervention</div>
      <h2>${headline}</h2>
      <p>${message}</p>
      <div class="actions">
        <button class="leave" type="button">I'm Leaving 🫡</button>
        <button class="cook" type="button">Let Me Cook</button>
      </div>
      <div class="tiny">No posts were harmed. Your attention span may recover.</div>`;
    card.querySelector(".leave")?.addEventListener("click", this.onLeave);
    card.querySelector(".cook")?.addEventListener("click", () => this.dismiss());
    this.root.append(this.veil, card);
    window.setTimeout(() => (card.querySelector(".leave") as HTMLButtonElement | null)?.focus(), 30);
  }

  dismiss(): void {
    this.root.querySelector(".card")?.remove();
    this.veil?.remove();
    this.veil = undefined;
  }

  destroy(): void {
    this.host.remove();
  }
}
