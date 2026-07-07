// Capture the continuous reasoning narrative + stage-driven core recede (headed, real GPU).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/narrative');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });
page.on('console', (m) => { if (m.type() === 'error' && !/ws\/wake|REFUSED|favicon|503/.test(m.text())) console.log('[err]', m.text().slice(0, 140)); });
await page.goto('http://localhost:3000/?live', { waitUntil: 'domcontentloaded' });
await page.bringToFront();
await page.waitForSelector('.mind-layer canvas', { timeout: 20000 });
await sleep(3500);
const shot = async (n) => { await page.bringToFront(); await page.screenshot({ path: resolve(OUT, `${n}.png`) }); console.log('shot', n); };

await shot('idle-hero');
await page.evaluate(() => window.__aria?.demoTurn(false)); await sleep(4200); await shot('working-resolved');
await page.evaluate(() => window.__aria?.demoTurn(true)); await sleep(4200); await shot('working-flagged');
const stage = await page.evaluate(() => (window.__ARIA_COG ? +window.__ARIA_COG.stage.toFixed(2) : null));
console.log('stage', stage);
console.log('done');
await browser.close();
