import { build } from "esbuild";
import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await Promise.all([
  mkdir("dist/icons", { recursive: true }),
  mkdir("dist/tigers", { recursive: true })
]);

await build({
  entryPoints: {
    background: "src/background.ts",
    content: "src/content.ts",
    popup: "src/popup/popup.ts"
  },
  bundle: true,
  format: "esm",
  outdir: "dist",
  target: "chrome120",
  sourcemap: true,
  logLevel: "info"
});

await Promise.all([
  cp("manifest.json", "dist/manifest.json"),
  cp("src/popup/popup.html", "dist/popup.html"),
  cp("src/popup/popup.css", "dist/popup.css"),
  cp("assets/icons", "dist/icons", { recursive: true }),
  cp("assets/tigers", "dist/tigers", { recursive: true })
]);
