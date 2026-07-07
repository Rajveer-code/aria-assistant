// Full UI end-to-end check against the real backend: idle → ask → retrieval →
// answer + verdict, captured at desktop (1440) and mobile (375). Console errors
// and page errors are collected and printed; exit code 1 if any.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures/e2e');
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const QUERY = 'What is multi-head attention and why does it help?';
const errors = [];

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });

async function run(viewport, tag) {
  const page = await (await browser.newContext({ viewport })).newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${tag}] console: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${tag}] pageerror: ${e.message}`));
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.shell, #root > *', { timeout: 20000 });
  await sleep(4000);
  await page.screenshot({ path: resolve(OUT, `${tag}-01-idle.png`) });

  await page.evaluate((q) => window.__aria?.ask(q), QUERY);
  await sleep(2500);
  await page.screenshot({ path: resolve(OUT, `${tag}-02-thinking.png`) });

  // wait for the turn to resolve: verdict chip or answer text present, up to 4 min
  const t0 = Date.now();
  let resolved = false;
  while (Date.now() - t0 < 240000) {
    const done = await page.evaluate(() =>
      !!document.querySelector('.verdict, .verdict-chip, [data-verdict]') ||
      [...document.querySelectorAll('*')].some((el) => el.className?.toString?.().includes('answer') && el.textContent.length > 200)
    ).catch(() => false);
    if (done) { resolved = true; break; }
    await sleep(1500);
  }
  await sleep(2500);
  await page.screenshot({ path: resolve(OUT, `${tag}-03-resolved.png`), fullPage: viewport.width < 500 });
  console.log(`${tag}: resolved=${resolved} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  return resolved;
}

const okDesktop = await run({ width: 1440, height: 900 }, 'desktop');
const okMobile = await run({ width: 375, height: 812 }, 'mobile');

console.log('console/page errors:', errors.length);
for (const e of errors.slice(0, 12)) console.log('  ', e.slice(0, 200));
await browser.close();
process.exit(okDesktop && okMobile && errors.length === 0 ? 0 : 1);
