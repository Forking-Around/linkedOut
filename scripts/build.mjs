import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

const demo = process.argv.includes("--demo");
const secondsPerLevel = process.argv.includes("--fast") ? 10 : 60;
await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

await build({
  entryPoints: demo
    ? { demo: "src/demo.ts" }
    : { background: "src/background.ts", content: "src/content.ts", popup: "src/popup/popup.ts" },
  bundle: true,
  format: "iife",
  outdir: "dist",
  target: "chrome120",
  define: { __SECONDS_PER_LEVEL__: String(secondsPerLevel) },
  logLevel: "info"
});

if (!demo) {
  await Promise.all([
    cp("manifest.json", "dist/manifest.json"),
    cp("src/popup/popup.html", "dist/popup.html"),
    cp("src/popup/popup.css", "dist/popup.css"),
    cp("assets/icons", "dist/icons", { recursive: true, filter: (path) => !path.endsWith(".svg") })
  ]);
}
