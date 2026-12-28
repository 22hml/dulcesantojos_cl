#!/usr/bin/env node
/**
 * Verifica scroll horizontal en viewports móviles (/, /ebooks).
 * Uso: npm run build && npx next start -p 3456 & node scripts/check-mobile-overflow.mjs
 */
import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3456";
const WIDTHS = [375, 390, 440];
const PATHS = ["/", "/ebooks"];

async function checkPage(page, path, width) {
  await page.setViewportSize({ width, height: 800 });
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  const ok = overflow.scrollWidth <= overflow.innerWidth;
  return { path, width, ok, ...overflow };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const results = [];
  for (const path of PATHS) {
    for (const width of WIDTHS) {
      results.push(await checkPage(page, path, width));
    }
  }
  await browser.close();

  let failed = false;
  for (const r of results) {
    const status = r.ok ? "OK" : "FAIL";
    console.log(
      `${status} ${r.path} @${r.width}px — scrollWidth=${r.scrollWidth} innerWidth=${r.innerWidth}`
    );
    if (!r.ok) failed = true;
  }
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});