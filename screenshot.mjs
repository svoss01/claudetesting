import puppeteer from "puppeteer";
import fs from "node:fs";
import path from "node:path";

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3] || "";

const SCREENSHOT_DIR = path.join(path.dirname(new URL(import.meta.url).pathname), "temporary screenshots");

// Ensure screenshot directory exists
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

// Find next available screenshot number
function getNextNumber() {
  const files = fs.readdirSync(SCREENSHOT_DIR);
  let max = 0;
  for (const f of files) {
    const match = f.match(/^screenshot-(\d+)/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > max) max = n;
    }
  }
  return max + 1;
}

const num = getNextNumber();
const suffix = label ? `-${label}` : "";
const filename = `screenshot-${num}${suffix}.png`;
const filepath = path.join(SCREENSHOT_DIR, filename);

const browser = await puppeteer.launch({
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

// Wait a moment for any animations/fonts to settle
await new Promise((r) => setTimeout(r, 1000));

await page.screenshot({ path: filepath, fullPage: true });
await browser.close();

console.log(`Screenshot saved: ${filepath}`);
