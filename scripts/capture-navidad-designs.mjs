/**
 * Captura hero + sección Navidad por variante (requiere `npm run dev` en :3000).
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.PREVIEW_BASE_URL || "http://127.0.0.1:3000";
const OUT = process.env.ARTIFACT_DIR || "/opt/cursor/artifacts/navidad-designs";

const variants = ["a", "b", "c"];
const viewports = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

async function main() {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ deviceScaleFactor: 1 });

  for (const variant of variants) {
    for (const vp of viewports) {
      const page = await context.newPage();
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const url = `${BASE}/?navidadDiseno=${variant}`;
      await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
      await page.waitForTimeout(800);

      const hero = page.locator("#hero-inicio");
      if (await hero.count()) {
        await hero.screenshot({
          path: path.join(OUT, `opcion-${variant}-hero-${vp.name}.png`),
          type: "png",
        });
        console.log(
          "saved",
          path.join(OUT, `opcion-${variant}-hero-${vp.name}.png`)
        );
      }

      const navidad = page.locator("#navidad-section");
      await navidad.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      if (await navidad.count()) {
        await navidad.screenshot({
          path: path.join(
            OUT,
            `opcion-${variant}-navidad-${vp.name}.png`
          ),
          type: "png",
        });
      }

      await page.close();
    }
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});