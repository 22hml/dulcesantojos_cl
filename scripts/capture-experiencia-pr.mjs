import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import path from "path";

const base = process.env.CAPTURE_BASE || "http://127.0.0.1:3010";
const outDir =
  process.env.CAPTURE_OUT ||
  path.join(process.cwd(), "artifacts/experiencia-etapas-1-3");

const shots = [
  { name: "01-home", url: "/" },
  { name: "02-config-tamano", url: "/experiencia-wow/arma-tu-torta?seed=1&paso=tamano" },
  { name: "03-config-resumen", url: "/experiencia-wow/arma-tu-torta?seed=1&paso=resumen" },
  { name: "04-checkout-resumen", url: "/experiencia-wow/arma-tu-torta?seed=1&paso=resumen" },
  { name: "05-zona-cajas", url: "/experiencia-wow/zona-cajas?v=producto" },
  { name: "06-impresion-preview", url: "/experiencia-wow/impresion?v=preview" },
  { name: "07-mayorista-panel", url: "/experiencia-wow/mayorista?v=panel" },
];

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
});

for (const shot of shots) {
  await page.goto(`${base}${shot.url}`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(outDir, `${shot.name}.png`),
    fullPage: true,
  });
  console.log("saved", shot.name);
}

await browser.close();