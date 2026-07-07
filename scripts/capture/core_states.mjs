// Capture the redesigned Aperture Core across its states (no backend needed).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/core');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }).then((c) => c)).newPage();
page.on('console', (m) => { if (m.type() === 'error' && !/ws\/wake|REFUSED|favicon|503/.test(m.text())) console.log('[err]', m.text().slice(0, 140)); });
await page.goto('http://localhost:3000/?live', { waitUntil: 'domcontentloaded' });
await page.bringToFront();
await page.waitForSelector('.mind-layer canvas', { timeout: 20000 });
await sleep(3500);
const shot = async (n) => { await page.bringToFront(); await page.screenshot({ path: resolve(OUT, `${n}.png`) }); console.log('shot', n); };

await shot('idle');
await page.evaluate(() => window.__aria?.wake()); await sleep(550); await shot('awakening'); await sleep(1200);
await page.evaluate(() => window.__aria?.demoRetrieval()); await sleep(1600); await shot('reasoning');
await page.evaluate(() => window.__aria?.demoState('auditing', false)); await sleep(1200); await shot('auditing');
await page.evaluate(() => window.__aria?.demoState('resolved', false)); await sleep(1400); await shot('resolved');
await page.evaluate(() => window.__aria?.demoState('flagged', true)); await sleep(1400); await shot('flagged');
console.log('done');
await browser.close();
