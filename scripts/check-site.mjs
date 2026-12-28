import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.CHECK_PORT || 4173);
const BASE = `http://127.0.0.1:${PORT}`;
const CANDIDATES = [
  process.env.CHROME_PATH,
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);

const { existsSync } = await import("node:fs");
const executablePath = CANDIDATES.find((candidate) => existsSync(candidate));
if (!executablePath) throw new Error("No Chrome/Edge executable found. Set CHROME_PATH to run the browser check.");

const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  cwd: ROOT,
  env: { ...process.env, PORT: String(PORT) },
  stdio: ["ignore", "pipe", "pipe"]
});

let serverOutput = "";
server.stdout.on("data", (chunk) => {
  serverOutput += chunk.toString();
});
server.stderr.on("data", (chunk) => {
  serverOutput += chunk.toString();
});

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${BASE}/data/news.json`);
      if (response.ok) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`Local server did not start. ${serverOutput}`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function inspectViewport(browser, name, viewport) {
  const context = await browser.newContext({ viewport, colorScheme: "light" });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto(BASE, { waitUntil: "networkidle", timeout: 30000 });
  await page.waitForSelector(".story-item", { timeout: 15000 });

  const result = await page.evaluate(() => ({
    title: document.querySelector("#lead-title")?.textContent?.trim(),
    leadLink: document.querySelector("#lead-link")?.getAttribute("href"),
    cards: document.querySelectorAll(".story-item").length,
    totalLabel: document.querySelector("#visible-count")?.textContent,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    fallbackCount: document.querySelectorAll(".media-frame.is-fallback").length,
    imageCount: document.querySelectorAll(".media-frame img").length,
    bodyWidth: document.body.getBoundingClientRect().width
  }));

  assert(result.title && result.title.length > 12, `${name}: lead story title is missing`);
  assert(result.leadLink?.startsWith("https://"), `${name}: lead story link is invalid`);
  assert(result.cards >= 10, `${name}: expected at least 10 story cards, got ${result.cards}`);
  assert(/^\d+ 条动态$/.test(result.totalLabel || ""), `${name}: total label is missing`);
  assert(result.overflow <= 1, `${name}: page overflows horizontally by ${result.overflow}px`);

  if (name === "desktop") {
    await page.locator('.filter-chip[data-category="inference"]').click();
    await page.waitForFunction(() => document.querySelector("#story-grid")?.children.length > 0);
    const activeFilter = await page.locator(".filter-chip[aria-pressed='true']").getAttribute("data-category");
    assert(activeFilter === "inference", "desktop: category filter did not activate");

    await page.locator("#story-search").fill("vLLM");
    await page.waitForTimeout(250);
    const searchCount = await page.locator(".story-item").count();
    assert(searchCount >= 1, "desktop: search did not return a result");

    const beforeTheme = await page.locator("html").getAttribute("data-theme");
    await page.locator("#theme-toggle").click();
    const afterTheme = await page.locator("html").getAttribute("data-theme");
    assert(beforeTheme !== afterTheme, "desktop: theme toggle did not change theme");
    await page.locator("#theme-toggle").click();
    await page.locator("#reset-filters").evaluate((button) => button.click());
    await page.waitForTimeout(150);
  }

  const screenshots = path.join(ROOT, "work", "screenshots");
  await mkdir(screenshots, { recursive: true });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: path.join(screenshots, `${name}.png`), fullPage: false });
  await page.locator(".news-desk__header .eyebrow").evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top, behavior: "instant" });
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshots, `${name}-news.png`), fullPage: false });

  assert(pageErrors.length === 0, `${name}: page errors: ${pageErrors.join("; ")}`);
  assert(consoleErrors.length === 0, `${name}: console errors: ${consoleErrors.join("; ")}`);

  console.log(
    `[check] ${name.padEnd(7)} ${result.cards} cards · ${result.imageCount} images · ${result.fallbackCount} fallbacks · overflow ${result.overflow}px`
  );
  await context.close();
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
  await inspectViewport(browser, "desktop", { width: 1440, height: 1000 });
  await inspectViewport(browser, "mobile", { width: 390, height: 844 });
  console.log(`[check] Browser checks passed with ${executablePath}`);
} finally {
  await browser?.close();
  server.kill();
}
