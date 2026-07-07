// ARIA signature-moment capture harness.
// Drives the real UI (http://localhost:3000) against the real backend, captures
// PNG stills of each moment + a webm recording.
//   node capture.mjs            (headed — real GPU, real 3D core; default)
//   ARIA_HEADLESS=1 node ...    (headless fallback → static core)
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dir = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dir, '../../docs/captures');
mkdirSync(OUT, { recursive: true });

const URL = process.env.ARIA_URL || 'http://localhost:3000';
const PROMPT = process.env.ARIA_PROMPT || 'What is multi-head attention and why does it help?';
const HEADLESS = process.env.ARIA_HEADLESS === '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({
  headless: HEADLESS,
  args: ['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-webgl', '--use-angle=gl'],
});
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  recordVideo: { dir: OUT, size: { width: 1440, height: 900 } },
});
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') console.log('  [page error]', m.text().slice(0, 160)); });

const shot = async (name) => {
  try { await page.screenshot({ path: resolve(OUT, `${name}.png`) }); console.log('  shot', name); }
  catch (e) { console.log('  shot FAIL', name, e.message); }
};
const phase = () => page.evaluate(() => document.querySelector('.phase-chip')?.textContent?.trim()).catch(() => null);

try {
  console.log('→ loading', URL, HEADLESS ? '(headless)' : '(headed)');
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.shell', { timeout: 20000 });
  await sleep(3500); // settle into the idle breath
  await shot('01-idle-core');

  console.log('→ awakening');
  await page.evaluate(() => window.__aria?.wake());
  await sleep(500);
  await shot('02-awakening');
  await sleep(1400);

  console.log('→ asking:', PROMPT);
  await page.evaluate((p) => window.__aria?.ask(p), PROMPT);

  // timed retrieval-window frames (the Reasoning phase can be brief)
  await sleep(2600); await shot('03-retrieval-convergence');
  await sleep(2200); await shot('03b-retrieval-docked');

  const wanted = { Reasoning: '03-retrieval-convergence', Auditing: '04-conscience', Resolved: '05-trust-resolved', Flagged: '05-flagged' };
  const seen = {};
  const start = Date.now();
  while (Date.now() - start < 220000) {
    const ph = await phase();
    if (ph && wanted[ph] && !seen[ph]) {
      seen[ph] = true;
      await sleep(ph === 'Reasoning' ? 900 : 300);
      await shot(wanted[ph]);
    }
    if (ph === 'Present' && (seen.Resolved || seen.Flagged)) break;
    await sleep(150);
  }
  await sleep(700);
  await shot('06-answer-final');

  // ToolRing — capture ignition early (before the slow audit)
  console.log('→ tool query (arxiv)');
  await page.evaluate(() => window.__aria?.ask('search arxiv for sparse attention transformers'));
  await sleep(2600);
  await shot('07-toolring');

  // Command palette
  await page.evaluate(() => window.__aria?.palette(true));
  await sleep(600);
  await shot('08-command-palette');
  await page.keyboard.press('Escape').catch(() => {});

  const summary = await page.evaluate(() => {
    const aria = [...document.querySelectorAll('.turn.aria')].pop();
    return {
      hasCanvas: !!document.querySelector('.mind-layer canvas'),
      staticFallback: !!document.querySelector('.static-core'),
      turns: document.querySelectorAll('.turn').length,
      verdict: [...(aria?.querySelectorAll('.verdict .chip') || [])].map((c) => c.textContent.replace(/\s+/g, ' ').trim()),
      composite: aria?.querySelector('.verdict .composite')?.textContent?.replace(/\s+/g, ' ').trim(),
      flagged: aria?.classList.contains('flagged'),
    };
  }).catch(() => ({}));
  console.log('SUMMARY', JSON.stringify(summary));
} catch (e) {
  console.log('CAPTURE ERROR', e.message);
} finally {
  await sleep(800);
  await ctx.close(); // finalize the video
  await browser.close();
  console.log('✓ captures in', OUT);
}
