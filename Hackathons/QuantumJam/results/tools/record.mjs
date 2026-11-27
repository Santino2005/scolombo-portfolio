// Records the demo video of results/index.html and exports PNGs of the main charts.
// Usage: node record.mjs <scratchpad>
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire('/home/elchurro274/node_modules/');
const { chromium } = require('playwright');
const S = process.argv[2];
const url = 'file://' + S + '/site/results/index.html?motion=1';
const outDir = S + '/media';
fs.mkdirSync(outDir + '/raw', { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: outDir + '/raw', size: { width: 1280, height: 800 } },
  reducedMotion: 'no-preference', colorScheme: 'light',
});
const page = await ctx.newPage();
const t0 = Date.now();
await page.goto(url);
await page.evaluate(() => document.fonts.ready);

// eased scroll so the pace is readable and constant between runs
async function scrollTo(target, ms) {
  await page.evaluate(([target, ms]) => new Promise(res => {
    const y0 = window.scrollY;
    let y1 = typeof target === 'number' ? target : document.querySelector(target).getBoundingClientRect().top + window.scrollY - 24;
    y1 = Math.max(0, Math.min(y1, document.documentElement.scrollHeight - window.innerHeight));
    const t0 = performance.now();
    function step(t) {
      const k = Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      window.scrollTo(0, y0 + (y1 - y0) * e);
      if (k < 1) requestAnimationFrame(step); else res();
    }
    requestAnimationFrame(step);
  }), [target, ms]);
}
const wait = ms => page.waitForTimeout(ms);

await wait(2200);                                   // headline + lede
await scrollTo('#fig-curve', 1600);                 // curve comes into view and draws itself in
await wait(4200);
for (let i = 0; i < 19; i++) {                      // scrub along the curve: the H4 chain stretches
  await page.evaluate(i => window.QJdemo.focusCurve(i), i);
  await wait(i >= 12 ? 420 : 260);
}
await wait(900);
await page.evaluate(() => document.getElementById('chart-curve').blur());
await page.mouse.move(5, 5);
await page.evaluate(() => { document.getElementById('tip-curve').classList.remove('on'); });
await scrollTo('#verdict', 1500);
await wait(4000);
await scrollTo('#error', 1500);
await wait(2000);
await scrollTo('#chart-error', 1200);
await wait(1200);
for (const i of [12, 13, 14, 15, 16, 17, 18]) {
  await page.evaluate(i => window.QJdemo.focusError(i), i);
  await wait(520);
}
await page.evaluate(() => { document.getElementById('tip-error').classList.remove('on'); });
await wait(600);
await scrollTo('#tabla', 1500);
await wait(1800);
const tableEnd = await page.evaluate(() => document.querySelector('#table').getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 40);
await scrollTo(tableEnd, 3200);
await wait(1500);
await scrollTo('#hardware', 1600);
await wait(3600);
await scrollTo('#chart-hw', 1400);
await wait(4400);
await scrollTo('#table-scan', 1400);
await wait(2800);
await scrollTo('#decisiones', 1600);
await wait(4000);
await scrollTo('#equipo', 1600);
await wait(3200);
const video = page.video();
await ctx.close();
const raw = await video.path();
console.log('raw video', raw, 'seconds', (Date.now() - t0) / 1000);

// ---- chart PNGs at 1440 px wide (static render, no motion) ----
const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
const p2 = await ctx2.newPage();
await p2.goto('file://' + S + '/site/results/index.html');
await p2.evaluate(() => document.fonts.ready);
const w = await p2.evaluate(() => document.querySelector('#fig-curve').getBoundingClientRect().width);
await ctx2.close();
const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1440 / w, reducedMotion: 'reduce' });
const p3 = await ctx3.newPage();
await p3.goto('file://' + S + '/site/results/index.html');
await p3.evaluate(() => document.fonts.ready);
await p3.addStyleTag({ content: 'figure.fig.shot{padding:24px;background:var(--paper);margin:0}' });
for (const [sel, name] of [['#fig-curve', 'curva-energia'], ['#chart-error', 'error-vs-fci'], ['#chart-hw', 'ibm-marrakesh']]) {
  const fig = await p3.evaluateHandle(sel => { const f = document.querySelector(sel).closest('figure'); f.classList.add('shot'); return f; }, sel);
  await p3.waitForTimeout(300);
  await fig.screenshot({ path: `${outDir}/quantumjam-${name}.png` });
  await p3.evaluate(sel => document.querySelector(sel).closest('figure').classList.remove('shot'), sel);
}
await ctx3.close();
await browser.close();
