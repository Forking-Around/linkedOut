// Run `npm run build:test` first: the timings here expect the 10-second pace.
// Loads dist/ as a real extension in a throwaway Chrome profile and waits for the tiger on a stand-in feed page.
// The page has a strict CSP with Trusted Types, as LinkedIn may. Nothing is requested from LinkedIn: every request is answered locally. Usage: node scripts/e2e.mjs <outDir> [ignore|escape|draft]
// With a mode, he starts at his last level and the tab must close (ignore) or survive (escape, draft).
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import puppeteer from "puppeteer-core";

const out = process.argv[2] ?? ".";
const mode = process.argv[3];
const html = (await readFile("demo/index.html", "utf8")).replace(/<script src.*<\/script>/, "")
  .replace('<main id="feed"></main>', `<main id="feed">${"<article><p>Agree?</p><div class='pic' style='background:#789'>🚀</div></article>".repeat(8)}</main>`);
const browser = await puppeteer.launch({
  headless: true, pipe: true, enableExtensions: [resolve("dist")],
  executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
});
try {
  if (mode) {
    const target = await browser.waitForTarget((t) => t.type() === "service_worker" && t.url().startsWith("chrome-extension://"));
    await (await target.worker()).evaluate(() => chrome.storage.local.set({ anger: { seconds: 59, at: Date.now() } }));
  }
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Applying inline style") && console.log("CONSOLE", m.text()));
  await page.setRequestInterception(true);
  page.on("request", (r) => r.respond(r.isNavigationRequest() ? { contentType: "text/html", headers: { "content-security-policy": "require-trusted-types-for 'script'; trusted-types none; img-src 'self'; style-src 'self'" }, body: html } : { status: 204 }));
  await page.goto("https://www.linkedin.com/feed/");
  await page.bringToFront();
  const baseline = await page.evaluate(() => document.documentElement.children.length);
  const start = Date.now();
  let arrived = false;
  while (!arrived && Date.now() - start < 25_000) {
    await page.mouse.wheel({ deltaY: 20 });
    await new Promise((r) => setTimeout(r, 500));
    arrived = await page.evaluate((n) => document.documentElement.children.length > n, baseline);
  }
  console.log(arrived ? `ARRIVED after ${((Date.now() - start) / 1000).toFixed(1)}s` : "NEVER ARRIVED",
    await page.evaluate(() => ({ focus: document.hasFocus(), hidden: document.hidden })));
  if (!mode) {
    await new Promise((r) => setTimeout(r, 5000));
    await page.screenshot({ path: join(out, "e2e.png") });
    process.exitCode = arrived ? 0 : 1;
  } else {
    if (mode === "draft") await page.evaluate(() => { const t = document.createElement("textarea"); t.value = "I am humbled to"; document.querySelector("main").prepend(t); });
    const from = Date.now();
    let escaped = false;
    while (!page.isClosed() && Date.now() - from < 40_000) {
      if (mode === "escape" && !escaped && Date.now() - from > 15_000) { escaped = true; await page.keyboard.press("Escape"); }
      await new Promise((r) => setTimeout(r, 250));
    }
    const ok = page.isClosed() === (mode === "ignore");
    console.log(ok ? "PASS" : "FAIL", mode, page.isClosed() ? `tab closed after ${((Date.now() - from) / 1000).toFixed(1)}s` : "tab still open after 40s");
    process.exitCode = ok && arrived ? 0 : 1;
  }
} finally {
  // close() can hang once the service worker has been attached to, so do not wait for it for long.
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]);
  browser.process()?.kill("SIGKILL");
  process.exit();
}
