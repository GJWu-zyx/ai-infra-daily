import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.resolve(ROOT, "dist");
if (!DIST.startsWith(`${ROOT}${path.sep}`)) throw new Error("Refusing to build outside the project directory.");

const entries = [
  "index.html",
  "404.html",
  "robots.txt",
  "site.webmanifest",
  "feed.xml",
  "sitemap.xml",
  ".nojekyll",
  "assets",
  path.join("data", "news.json")
];

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });

for (const entry of entries) {
  const source = path.join(ROOT, entry);
  const target = path.join(DIST, entry);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(source, target, { recursive: true });
}

console.log(`[build] Wrote GitHub Pages artifact to ${DIST}`);
