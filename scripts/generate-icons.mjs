// Renders assets/icons/icon.svg to the PNG sizes Chrome wants. CHROME overrides the browser path.
import { readFile, writeFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const svg = await readFile("assets/icons/icon.svg", "utf8");
// At 16px the stripes and mouth blur into mud, so that size gets fewer, bigger marks.
const TINY = ".fine{display:none}.tiny{display:inline}.eye{r:10px;cy:60px}";
const browser = await puppeteer.launch({ headless: true, executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
try {
  const page = await browser.newPage();
  for (const size of [16, 32, 48, 128]) {
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}${size === 16 ? TINY : ""}</style>${svg}`);
    await writeFile(`assets/icons/icon-${size}.png`, await page.screenshot({ omitBackground: true }));
  }
} finally { await browser.close(); }
