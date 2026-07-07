import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/panels');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const PANELS = ['conscience', 'papers', 'memory', 'knowledge', 'email', 'calendar', 'github', 'vision', 'flashcards', 'utilities', 'eval', 'settings'];

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !/ws\/wake|CONNECTION_REFUSED|favicon/.test(m.text())) errors.push(m.text().slice(0, 120)); });
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message.slice(0, 120)));

await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
await page.waitForSelector('.shell', { timeout: 20000 });
await sleep(2500);

const results = {};
for (const key of PANELS) {
  await page.evaluate((k) => window.__aria?.summon(k), key);
  await sleep(1400);
  const info = await page.evaluate(() => {
    const p = document.querySelector('.summon-panel');
    return p ? { title: p.querySelector('.title')?.textContent, body: p.querySelector('.summon-body')?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 90) } : null;
  }).catch(() => null);
  results[key] = info;
  await page.screenshot({ path: resolve(OUT, `panel-${key}.png`) });
  await page.evaluate(() => window.__aria?.summon(null));
  await sleep(300);
}

console.log('PANELS', JSON.stringify(results, null, 2));
console.log('ERRORS', errors.length ? JSON.stringify([...new Set(errors)], null, 2) : 'none');
await browser.close();
