// Render each Aperture Core silhouette variant (idle hero) for an identity choice.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/variants');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const page = await browser.newPage();
await page.setViewportSize({ width: 1000, height: 1000 });
await page.bringToFront();

for (const v of ['iris', 'leaf', 'blade']) {
  await page.goto(`http://localhost:3000/?live&core=${v}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.mind-layer canvas', { timeout: 20000 });
  await sleep(3000);
  // tight square crop around the idle core (upper-centre)
  await page.screenshot({ path: resolve(OUT, `${v}.png`), clip: { x: 250, y: 230, width: 500, height: 500 } });
  console.log('shot', v);
}
console.log('done');
await browser.close();
