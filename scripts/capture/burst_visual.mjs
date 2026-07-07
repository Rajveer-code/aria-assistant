// Visual smoke test of the retrieval renderer (no backend) — pushes sample
// sources into the store and samples the convergence frames.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/retrieval');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
page.on('console', (m) => { if (m.type() === 'error') console.log('  [err]', m.text().slice(0, 140)); });
await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.shell', { timeout: 20000 });
await sleep(3000);

console.log('demoRetrieval…');
await page.evaluate(() => window.__aria?.demoRetrieval());
for (let i = 0; i < 10; i++) {
  const motes = await page.evaluate(() => window.__ARIA_RETR?.()).catch(() => -1);
  await page.screenshot({ path: resolve(OUT, `v${String(i).padStart(2, '0')}.png`) });
  if (i === 0) console.log('motes=', motes);
  await sleep(400);
}
console.log('done');
await browser.close();
