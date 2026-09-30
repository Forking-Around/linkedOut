import type { EscalationSnapshot } from "../state/escalation";
import type { TigerMood } from "../shared/types";

const STYLES = `
  :host { all: initial; color-scheme: light; }
  * { box-sizing: border-box; }
  .veil { position: fixed; inset: 0; z-index: 2147483644; pointer-events: none; background: rgba(8,18,12,var(--dim,0)); backdrop-filter: blur(var(--blur,0)); transition: .3s ease; }
  .paws { position: fixed; z-index: 2147483647; right: -260px; bottom: 12%; display: flex; gap: 42px; font-size: 28px; filter: drop-shadow(0 3px 5px #0004); animation: paw-walk 2.4s ease-in-out forwards; pointer-events:none; }
  .paws span:nth-child(even) { transform: translateY(-18px) rotate(-12deg); }
  .card { --orange:#f48a22; position:fixed; z-index:2147483647; right:24px; bottom:24px; width:min(390px,calc(100vw - 32px)); border:3px solid #171b18; border-radius:28px; padding:24px 22px 20px; color:#172019; background:linear-gradient(145deg,#fffaf0,#ffe7b5); box-shadow:0 22px 65px #07140b55,8px 8px 0 #171b18; font:500 15px/1.45 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; pointer-events:auto; transform-origin:80% 100%; animation:tiger-enter .55s cubic-bezier(.18,.89,.32,1.28); }
  .card.level-2 { width:min(430px,calc(100vw - 32px)); }
  .card.level-3 { width:min(480px,calc(100vw - 32px)); }
  .card.max { right:50%; bottom:50%; width:min(570px,calc(100vw - 32px)); transform:translate(50%,50%); padding:30px; animation:max-enter .55s cubic-bezier(.18,.89,.32,1.18),judgment 1.8s .7s ease-in-out infinite; }
  .tiger-wrap { position:absolute; overflow:hidden; width:126px; height:126px; right:16px; top:-90px; border:4px solid #171b18; border-radius:50%; background:#172019; box-shadow:0 10px 24px #0005; }
  .tiger-wrap img { width:100%; height:100%; object-fit:cover; object-position:center; transform:scale(1.15); }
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
  .roamer { position:fixed; z-index:2147483645; width:250px; pointer-events:none; filter:drop-shadow(0 18px 18px #0008); }
  .roamer img { display:block; width:100%; aspect-ratio:3/2; object-fit:cover; border:5px solid #fff7df; border-radius:48% 52% 45% 55% / 52% 44% 56% 48%; box-shadow:0 0 0 4px #171b18; }
  .roamer::after { content:attr(data-quippy); position:absolute; right:-18px; top:-18px; max-width:190px; padding:8px 12px; border:3px solid #171b18; border-radius:16px 16px 16px 4px; color:#171b18; background:#fffaf0; box-shadow:4px 4px 0 #171b18; font:850 13px/1.15 system-ui,sans-serif; transform:rotate(3deg); }
  .roamer.level-1 { left:-165px; bottom:4%; animation:cute-peek 4.2s ease-in-out infinite; }
  .roamer.level-2 { left:-275px; bottom:9%; width:275px; animation:stalk-feed 8s linear infinite; }
  .roamer.level-3 { right:3%; top:16%; width:310px; animation:guard-feed 2.8s ease-in-out infinite alternate; }
  .roamer.max { left:50%; top:5%; width:min(520px,70vw); animation:pounce-feed .75s cubic-bezier(.18,.89,.32,1.25),max-guard 2.2s .8s ease-in-out infinite alternate; }
  .roamer.level-3::after,.roamer.max::after { font-size:15px; }
  @keyframes paw-walk { 0%{right:-260px;opacity:0} 12%{opacity:.75} 80%{opacity:.75} 100%{right:105vw;opacity:0} }
  @keyframes tiger-enter { from{transform:translateX(130%) rotate(5deg)} to{transform:none} }
  @keyframes max-enter { from{transform:translate(160%,50%) rotate(4deg)} to{transform:translate(50%,50%)} }
  @keyframes judgment { 0%,100%{margin-left:0} 45%{margin-left:-4px} 55%{margin-left:4px} }
  @keyframes cute-peek { 0%,100%{transform:translateX(0) rotate(-7deg)} 45%,65%{transform:translateX(125px) rotate(4deg)} }
  @keyframes stalk-feed { 0%{transform:translateX(0) scaleX(1)} 48%{transform:translateX(calc(100vw + 275px)) scaleX(1)} 50%{transform:translateX(calc(100vw + 275px)) scaleX(-1)} 98%,100%{transform:translateX(0) scaleX(-1)} }
  @keyframes guard-feed { from{transform:translateY(-18px) rotate(-2deg)} to{transform:translateY(28px) rotate(3deg)} }
  @keyframes pounce-feed { from{transform:translate(-50%,-120%) scale(.5)} to{transform:translate(-50%,0) scale(1)} }
  @keyframes max-guard { from{transform:translate(-50%,0) rotate(-2deg) scale(1)} to{transform:translate(-50%,8px) rotate(2deg) scale(1.04)} }
  @media (prefers-reduced-motion:reduce) { *,*::before,*::after { animation-duration:.001ms!important; animation-iteration-count:1!important; transition-duration:.001ms!important; } }
`;

function tigerAsset(mood: TigerMood): string {
  const filename: Record<TigerMood, string> = {
    watching: "siberian-cute.webp",
    concerned: "siberian-cute.webp",
    annoyed: "tiger-aggressive.webp",
    angry: "tiger-aggressive.webp",
    done_with_you: "tiger-aggressive.webp"
  };
  return chrome.runtime.getURL(`tigers/${filename[mood]}`);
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
    const roamer = document.createElement("div");
    roamer.className = `roamer ${className}`;
    roamer.setAttribute("aria-hidden", "true");
    roamer.dataset.quippy = {
      "level-1": "Just checking in.",
      "level-2": "Oh. We're still doing this?",
      "level-3": "Scroll. I dare you.",
      max: "I cleared my afternoon."
    }[className] ?? "Bro.";
    roamer.innerHTML = `<img src="${tigerAsset(snapshot.mood)}" alt="" />`;
    card.innerHTML = `
      <div class="tiger-wrap"><img src="${tigerAsset(snapshot.mood)}" alt="A photorealistic ${snapshot.mood.replaceAll("_", " ")} tiger" /></div>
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
    this.root.append(this.veil, roamer, card);
    window.setTimeout(() => (card.querySelector(".leave") as HTMLButtonElement | null)?.focus(), 30);
  }

  dismiss(): void {
    this.root.querySelector(".card")?.remove();
    this.root.querySelector(".roamer")?.remove();
    this.veil?.remove();
    this.veil = undefined;
  }

  destroy(): void {
    this.host.remove();
  }
}
