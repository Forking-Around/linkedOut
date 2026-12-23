// Fake feed for developing the tiger without LinkedIn. Not shipped in the extension.
import type { Level } from "./shared/types";
import { createSound } from "./sound";
import { TigerShow } from "./tiger/show";

const POSTS = [
  ["Chad Growthman", "Fired myself today. Here's what it taught me about leadership."],
  ["Priya Synergy", "My toddler said 'no' at breakfast. B2B sales is no different."],
  ["Brock Pipeline", "I'm humbled. Truly humbled. Nobody has ever been this humbled."],
  ["Dana Disrupt", "I wake up at 3:15 AM. My alarm wakes up at 4."],
  ["Todd Thoughtleader", "Agree?"],
  ["Mira Mindset", "A stranger returned my wallet. I offered him a VP role."]
];
document.getElementById("feed")!.innerHTML = [...POSTS, ...POSTS].map(([who, text], i) => `<article>
  <div class="who"><div class="av" style="background:hsl(${i * 67} 60% 60%)"></div><div><strong>${who}</strong><small>Visionary | Ex-Everything | 2h</small></div></div>
  <p>${text}</p><div class="pic" style="background:linear-gradient(120deg,hsl(${i * 67} 60% 45%),hsl(${i * 67 + 60} 60% 60%))">${["📈", "🚀", "🙏"][i % 3]}</div>
  <div class="act"><span>Like</span><span>Comment</span><span>Repost</span><span>Send</span></div></article>`).join("");

const sound = createSound();
sound.setEnabled(true);
sound.setVolume(0.4);
const show = new TigerShow({ sound, onLeave: () => { document.title = "LEFT"; } });
let visit = 0;
const play = (level: Level): void => { sound.arm(); show.dismiss(); visit = Math.max(level, visit + 1); show.play(level, visit); };
const controls = document.getElementById("controls")!;
for (const level of [1, 2, 3, 4, 5, 6] as const) {
  const button = document.createElement("button");
  button.textContent = `Minute ${level}`;
  button.onclick = () => play(level);
  controls.append(button);
}
Object.assign(window, { play, show });
const initial = Number(new URLSearchParams(location.search).get("level"));
if (initial >= 1 && initial <= 6) play(initial as Level);
