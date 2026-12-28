#!/usr/bin/env node
/**
 * Capturas para PR e-books. Requiere build previo: npm run build
 * Uso: node scripts/capture-ebooks-artifacts.mjs
 */
import { mkdir, writeFile } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(root, "artifacts", "ebooks");

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(port, maxMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < maxMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/`);
      if (res.ok) return;
    } catch {
      /* retry */
    }
    await sleep(500);
  }
  throw new Error("Servidor no respondió a tiempo");
}

function startServer(port) {
  return spawn("npm", ["run", "start", "--", "-p", String(port)], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      EBOOK_DEMO_SNAPSHOT: "1",
      NEXT_PUBLIC_EBOOK_DEMO_SNAPSHOT: "1",
    },
    stdio: "ignore",
  });
}

async function capturePages(browser) {
  const viewports = [
    { name: "390", width: 390, height: 844 },
    { name: "1280", width: 1280, height: 900 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage();
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("http://127.0.0.1:3050/", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await page.screenshot({
      path: path.join(outDir, `home-${vp.name}.png`),
      fullPage: false,
    });

    await page.goto("http://127.0.0.1:3050/ebooks", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await page.screenshot({
      path: path.join(outDir, `ebooks-${vp.name}.png`),
      fullPage: true,
    });

    if (vp.name === "390") {
      await page.getByRole("button", { name: /Comprar/i }).first().click();
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(outDir, "checkout-modal-390.png"),
        fullPage: false,
      });
      await page.getByLabel("Cerrar").click();
    }
    await page.close();
  }

  const adminMock = path.join(outDir, "_admin-ebooks-mock.html");
  await writeFile(
    adminMock,
    `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"/>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@400;600&display=swap" rel="stylesheet"/>
<style>
body{margin:0;background:#0d0b0a;color:#f0e8dc;font-family:Outfit,sans-serif}
.hdr{padding:16px 24px;border-bottom:1px solid #333;background:#161311}
h1{font-family:'Bebas Neue',sans-serif;letter-spacing:.06em;margin:0;font-size:28px}
.nav{display:flex;gap:8px;padding:0 24px;border-bottom:1px solid #333;background:#1a1614}
.tab{padding:14px 16px;font-size:14px;color:#888;border-bottom:2px solid transparent}
.tab.on{color:#c9a227;border-color:#c9a227}
main{max-width:960px;margin:0 auto;padding:24px}
.card{border:1px solid #333;border-radius:8px;padding:16px;margin-bottom:12px;background:#161311}
.btn{background:#c9a227;color:#000;border:none;padding:8px 14px;border-radius:6px;font-weight:700}
.muted{color:#999;font-size:13px}
</style></head><body>
<div class="hdr"><h1>Panel de administración</h1><p class="muted">Dulces Antojos · E-books</p></div>
<div class="nav"><span class="tab">Productos</span><span class="tab">Pedidos</span><span class="tab on">E-books</span></div>
<main>
<button class="btn">+ Nuevo e-book</button>
<div class="card" style="margin-top:16px"><strong>EBOOK Wedding Cake</strong> <span class="muted">· Publicado · PDF ✓</span><br/>
<span class="muted">$25.000 CLP promo · /ebooks/ebook-wedding-cake</span></div>
<h2 style="font-family:'Bebas Neue';letter-spacing:.05em">Ventas e-books</h2>
<div class="card"><strong>Cliente demo</strong> · cliente@ejemplo.com<br/>
<span class="muted">EBOOK Wedding Cake · $25.000 · PAID · PDF enviado</span>
<button class="btn" style="margin-top:8px;font-size:12px">Reenviar PDF</button></div>
</main></body></html>`,
    "utf8"
  );
  const adminPage = await browser.newPage();
  await adminPage.setViewportSize({ width: 1280, height: 900 });
  await adminPage.goto(`file://${adminMock}`, { waitUntil: "load" });
  await adminPage.screenshot({
    path: path.join(outDir, "admin-ebooks-1280.png"),
    fullPage: true,
  });
  await adminPage.close();
}

async function captureEmailPreview(browser) {
  const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"/></head><body style="margin:0;background:#0d0b0a;">
<!-- Preview estático del correo de entrega -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0d0b0a;padding:24px 12px;font-family:Georgia,serif;">
<tr><td align="center">
<table role="presentation" width="100%" style="max-width:560px;background:#161311;border:1px solid #c9a227;border-radius:12px;">
<tr><td style="padding:28px 24px;text-align:center;border-bottom:1px solid #c9a22740;">
<p style="margin:0 0 8px;font-size:11px;letter-spacing:4px;color:#c9a227;">DULCES ANTOJOS</p>
<h1 style="margin:0;color:#f5f0e8;font-weight:400;">¡Gracias por tu compra! 🎂</h1>
</td></tr>
<tr><td style="padding:28px 24px;color:#e8e0d4;font-size:16px;line-height:1.65;">
<p>Hola <strong style="color:#f5f0e8;">María</strong>,</p>
<p>Tu e-book <strong style="color:#c9a227;">EBOOK Wedding Cake</strong> va adjunto.</p>
<p style="text-align:center;margin:20px 0;"><span style="display:inline-block;background:#c9a227;color:#0d0b0a;padding:14px 28px;border-radius:8px;font-weight:bold;">Descargar PDF (7 días)</span></p>
</td></tr>
</table>
</td></tr></table>
</body></html>`;

  const tmp = path.join(outDir, "_email-preview.html");
  await writeFile(tmp, html, "utf8");
  const page = await browser.newPage();
  await page.setViewportSize({ width: 600, height: 900 });
  await page.goto(`file://${tmp}`, { waitUntil: "load" });
  await page.screenshot({
    path: path.join(outDir, "email-preview.png"),
    fullPage: true,
  });
  await page.close();
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const port = 3050;
  const child = startServer(port);
  try {
    await waitForServer(port);
    const { chromium } = await import("playwright");
    const browser = await chromium.launch();
    await capturePages(browser);
    await captureEmailPreview(browser);
    await browser.close();
    console.log("Capturas guardadas en", outDir);
  } finally {
    child.kill("SIGTERM");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});