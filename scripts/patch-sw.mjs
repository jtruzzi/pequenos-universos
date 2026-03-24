import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(__dirname, "..", "dist");
const swPath = resolve(distDir, "sw.js");

const images = readdirSync(distDir).filter(
  (f) => f.startsWith("jigsaw-") && f.endsWith(".jpg")
);

if (images.length === 0) {
  console.log("No jigsaw images found in dist/");
  process.exit(0);
}

const entries = images.map((name) => {
  const content = readFileSync(resolve(distDir, name));
  const hash = createHash("md5").update(content).digest("hex").slice(0, 8);
  return `{url:"${name}",revision:"${hash}"}`;
});

let sw = readFileSync(swPath, "utf-8");
sw = sw.replace(
  "e.precacheAndRoute([",
  `e.precacheAndRoute([${entries.join(",")},`
);

writeFileSync(swPath, sw);
console.log(`Patched SW with ${images.length} jigsaw images`);
