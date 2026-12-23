// Screenshots of the demo: node scripts/shoot.mjs <outDir> <level> <ms,ms,...> [WxH] [--reduced]
// Bundles src/demo.ts itself, so it never races another build.
import { build } from "esbuild";
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import puppeteer from "puppeteer-core";

const [out, level, times, size = "1440x900"] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const dir = await mkdtemp(join(tmpdir(), "linkedout-"));
await build({ entryPoints: ["src/demo.ts"], outfile: join(dir, "demo.js"), bundle: true, logLevel: "error" });
await writeFile(join(dir, "index.html"), (await readFile("demo/index.html", "utf8")).replace("../dist/demo.js", "demo.js"));
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
try {
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  page.on("console", (m) => m.type() === "error" && console.log("CONSOLE", m.text()));
  await page.setViewport({ width, height });
  if (process.argv.includes("--reduced")) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.goto(`file://${dir}/index.html`);
  await page.evaluate((l) => window.play(l), Number(level));
  const start = Date.now();
  for (const t of times.split(",").map(Number)) {
    await new Promise((r) => setTimeout(r, Math.max(0, t - (Date.now() - start))));
    const file = join(out, `L${level}-${String(t).padStart(5, "0")}.png`);
    await page.screenshot({ path: file });
    console.log(file, `at ${Date.now() - start}ms`);
  }
} finally { await browser.close(); }
