// Dense burst-capture of the retrieval-convergence window (Moment 2).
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
await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.shell', { timeout: 20000 });
await sleep(3000);

// expose retrieval count from the store via a tiny probe added to window
await page.evaluate(() => { window.__motes = () => (window.__ARIA_RETR ? window.__ARIA_RETR() : -1); });

console.log('asking…');
await page.evaluate(() => window.__aria?.ask('What is multi-head attention and why does it help?'));

let shotN = 0;
const t0 = Date.now();
let lastMotes = -1;
while (Date.now() - t0 < 16000) {
  const info = await page.evaluate(() => ({
    phase: document.querySelector('.phase-chip')?.textContent?.trim(),
    motes: window.__motes ? window.__motes() : -1,
  })).catch(() => ({}));
  await page.screenshot({ path: resolve(OUT, `r${String(shotN).padStart(2, '0')}-${info.phase || 'x'}.png`) });
  if (info.motes !== lastMotes) { console.log(`${Date.now() - t0}ms phase=${info.phase} motes=${info.motes}`); lastMotes = info.motes; }
  shotN++;
  await sleep(450);
}
console.log('done', shotN, 'frames');
await browser.close();
