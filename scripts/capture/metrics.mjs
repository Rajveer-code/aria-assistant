// Performance + accessibility metrics for the ARIA cognitive OS.
import { chromium } from 'playwright';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const URL = 'http://localhost:3000';

function fpsProbe() {
  return new Promise((res) => {
    const t = []; let last = performance.now(); let n = 0;
    const tick = () => {
      const now = performance.now(); t.push(now - last); last = now;
      if (++n < 120) requestAnimationFrame(tick);
      else { t.shift(); const avg = t.reduce((a, b) => a + b, 0) / t.length;
        res({ fps: +(1000 / avg).toFixed(1), avgMs: +avg.toFixed(2), maxMs: +Math.max(...t).toFixed(2) }); }
    };
    requestAnimationFrame(tick);
  });
}

const browser = await chromium.launch({ headless: false, args: ['--ignore-gpu-blocklist', '--use-angle=gl'] });
const out = {};

// ---- Performance (real GPU) ----
{
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.mind-layer canvas, .static-core', { timeout: 20000 });
  await sleep(3500);
  out.webgl = await page.evaluate(() => !!document.querySelector('.mind-layer canvas'));
  out.idle = await page.evaluate(fpsProbe);
  await page.evaluate(() => window.__aria?.demoRetrieval());
  await sleep(500);
  out.duringRetrieval = await page.evaluate(fpsProbe);
  await page.evaluate(() => window.__aria?.ask('What is scaled dot-product attention?'));
  await sleep(1500);
  out.duringQuery = await page.evaluate(fpsProbe);
  // contrast: body text vs void
  out.contrast = await page.evaluate(() => {
    const lum = (c) => { const [r, g, b] = c.match(/\d+/g).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return +(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05))).toFixed(2); };
    const body = getComputedStyle(document.body).backgroundColor;
    const ink1 = getComputedStyle(document.documentElement).getPropertyValue('--ink-1').trim();
    const probe = document.createElement('span'); probe.style.color = ink1; document.body.appendChild(probe);
    const inkRGB = getComputedStyle(probe).color; probe.remove();
    return { inkOnVoid: ratio(inkRGB, body), bg: body, ink: inkRGB };
  });
  await page.close();
}

// ---- Accessibility: reduced motion ----
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.shell', { timeout: 20000 });
  await sleep(1500);
  out.reducedMotion = await page.evaluate(() => ({
    canvasMounted: !!document.querySelector('.mind-layer canvas'),
    staticCore: !!document.querySelector('.static-core'),
    srLiveRegion: !!document.querySelector('[aria-live]'),
  }));
  // keyboard: open palette via Control+K (Windows), select with arrows/enter
  await page.keyboard.press('Control+K');
  await sleep(400);
  out.keyboard = await page.evaluate(() => ({ paletteOpen: !!document.querySelector('.palette'), items: document.querySelectorAll('.palette-item').length }));
  await page.keyboard.press('Escape');
  await page.close();
}

console.log(JSON.stringify(out, null, 2));
await browser.close();
