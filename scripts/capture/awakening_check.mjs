// Capture the voice-awakening presence response across its ~1s arc (headed, real GPU).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/awakening');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto('http://localhost:3000/?live', { waitUntil: 'domcontentloaded' });
await page.bringToFront();
await page.waitForSelector('.mind-layer canvas', { timeout: 20000 });
await sleep(3500);
const shot = async (n) => { await page.screenshot({ path: resolve(OUT, `${n}.png`) }); console.log('shot', n); };

await shot('00-rest');
await page.evaluate(() => window.__aria?.wake());
await sleep(120); await shot('01-surge');     // pupil dilation peak
await sleep(280); await shot('02-ripple');    // ~400ms: ripple expanding
await sleep(400); await shot('03-settle');    // ~800ms: settling toward listening
await sleep(700); await shot('04-listening');
console.log('done');
await browser.close();
