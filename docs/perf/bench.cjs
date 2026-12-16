/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node benchmark script */
// Same-conditions benchmark of the home hero (scenes 01–03).
// Usage: node bench.cjs <port> <label> [runs]
const { chromium } = require('playwright');
const [, , port = '5001', label = 'x', runsArg = '3', query = ''] = process.argv;
const RUNS = +runsArg;

const PROFILES = {
  'desktop-dpr2': { ctx: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }, cpu: 1 },
  'iphone-dpr3-cpu4x': { ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }, cpu: 4 },
};

// Counts WebGL work from inside the page, for any build.
const INSTRUMENT = () => {
  const s = (window.__gl = { draws: 0, verts: 0, bufBytes: 0, texBytes: 0, frames: [], longTasks: [] });
  for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!C) continue;
    const P = C.prototype;
    const de = P.drawElements, da = P.drawArrays, bd = P.bufferData, ti = P.texImage2D;
    P.drawElements = function (m, c, ...a) { s.draws++; s.verts += c; return de.call(this, m, c, ...a); };
    P.drawArrays = function (m, f, c) { s.draws++; s.verts += c; return da.call(this, m, f, c); };
    P.bufferData = function (t, d, ...a) { s.bufBytes += typeof d === 'number' ? d : d?.byteLength || 0; return bd.call(this, t, d, ...a); };
    P.texImage2D = function (...a) { const src = a[a.length - 1]; if (src && src.width) s.texBytes += src.width * src.height * 4; else if (typeof a[3] === 'number' && typeof a[4] === 'number') s.texBytes += a[3] * a[4] * 4; return ti.apply(this, a); };
  }
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) s.longTasks.push(e.duration); }).observe({ type: 'longtask', buffered: true }); } catch {}
};

async function metrics(cdp) {
  const { metrics } = await cdp.send('Performance.getMetrics');
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
}
const delta = (a, b, k) => +((b[k] - a[k]) * (k.endsWith('Duration') ? 1000 : 1)).toFixed(1);
const pct = (arr, q) => { const s = [...arr].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(q * s.length))] : 0; };

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const out = {};
  for (const [name, prof] of Object.entries(PROFILES)) {
    const runs = [];
    for (let r = 0; r < RUNS; r++) {
      const ctx = await b.newContext(prof.ctx);
      const page = await ctx.newPage();
      await page.route(/openfreemap/, (x) => x.abort());
      await page.addInitScript(INSTRUMENT);
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Performance.enable');
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: prof.cpu });
      const t0 = Date.now();
      await page.goto(`http://localhost:${port}/${query}`, { waitUntil: 'load' });
      await page.waitForSelector('[data-terrain="ready"],[data-terrain="still"],[data-terrain="failed"]', { timeout: 30000 });
      const readyMs = Date.now() - t0;
      await page.waitForTimeout(2500); // let the fade-in and any start-up work settle
      const load = await page.evaluate(() => ({ lt: window.__gl.longTasks, buf: window.__gl.bufBytes, tex: window.__gl.texBytes, terrain: document.querySelector('[data-journey]').dataset.terrain }));
      const heapLoad = (await metrics(cdp)).JSHeapUsedSize;

      // 1. Scroll through the whole hero in 8 s, one step per animation frame.
      const m0 = await metrics(cdp);
      const scroll = await page.evaluate(async () => {
        const g = window.__gl, root = document.querySelector('[data-journey]');
        const end = root.offsetHeight - innerHeight, D = 8000;
        const d0 = g.draws, v0 = g.verts, frames = []; let r3d = 0, lastDraws = g.draws;
        let last = performance.now(); const start = last;
        await new Promise((res) => {
          const step = (now) => {
            frames.push(now - last); last = now;
            if (g.draws !== lastDraws) { r3d++; lastDraws = g.draws; }
            const k = Math.min(1, (now - start) / D);
            scrollTo(0, k * end);
            if (k < 1) requestAnimationFrame(step); else res();
          };
          requestAnimationFrame(step);
        });
        return { frames: frames.slice(2), draws: g.draws - d0, verts: g.verts - v0, fps3d: (r3d * 1000) / (performance.now() - start) };
      });
      const m1 = await metrics(cdp);

      // 2. Sit still on scene 03 (UNS) for 4 s.
      await page.evaluate(() => scrollTo(0, (document.querySelector('[data-journey]').offsetHeight - innerHeight) * 0.9));
      await page.waitForTimeout(800);
      const i0 = await metrics(cdp); const id0 = await page.evaluate(() => window.__gl.draws);
      await page.waitForTimeout(4000);
      const i1 = await metrics(cdp); const id1 = await page.evaluate(() => window.__gl.draws);

      // 3. Scroll past the hero (into the chapters) and sit for 4 s.
      await page.evaluate(() => scrollTo(0, document.querySelector('[data-journey]').offsetHeight + innerHeight * 2));
      await page.waitForTimeout(1200);
      const o0 = await metrics(cdp); const od0 = await page.evaluate(() => window.__gl.draws);
      await page.waitForTimeout(4000);
      const o1 = await metrics(cdp); const od1 = await page.evaluate(() => window.__gl.draws);

      const f = scroll.frames;
      const mean = f.reduce((a, x) => a + x, 0) / f.length;
      runs.push({
        terrain: load.terrain,
        readyMs,
        loadLongTasks: load.lt.length, loadLongestMs: Math.round(Math.max(0, ...load.lt)), loadBlockingMs: Math.round(load.lt.reduce((a, x) => a + Math.max(0, x - 50), 0)),
        scrollFps: +(1000 / mean).toFixed(1), fps3d: +scroll.fps3d.toFixed(1), frameP50: +pct(f, 0.5).toFixed(1), frameP95: +pct(f, 0.95).toFixed(1), frameMax: +Math.max(...f).toFixed(1),
        jankPct: +((100 * f.filter((x) => x > 25).length) / f.length).toFixed(1),
        scrollFrames: f.length, glDrawsScroll: scroll.draws, vertsPerDraw: Math.round(scroll.verts / Math.max(1, scroll.draws)),
        scrollCpu: { task: delta(m0, m1, 'TaskDuration'), script: delta(m0, m1, 'ScriptDuration'), layout: delta(m0, m1, 'LayoutDuration'), style: delta(m0, m1, 'RecalcStyleDuration'), layouts: delta(m0, m1, 'LayoutCount'), styles: delta(m0, m1, 'RecalcStyleCount') },
        idleOnScene3: { glDrawsPerSec: +((id1 - id0) / 4).toFixed(1), cpuMsPerSec: +(delta(i0, i1, 'TaskDuration') / 4).toFixed(1) },
        pastHero: { glDrawsPerSec: +((od1 - od0) / 4).toFixed(1), cpuMsPerSec: +(delta(o0, o1, 'TaskDuration') / 4).toFixed(1) },
        heapMB: +(heapLoad / 1048576).toFixed(1), gpuUploadMB: +((load.buf + load.tex) / 1048576).toFixed(2),
      });
      await ctx.close();
    }
    out[name] = runs;
  }
  await b.close();
  require('node:fs').writeFileSync(`/tmp/bench/${label}.json`, JSON.stringify(out, null, 1));
  // Median summary
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  for (const [name, runs] of Object.entries(out)) {
    const keys = ['fps3d', 'readyMs', 'loadLongTasks', 'loadLongestMs', 'loadBlockingMs', 'scrollFps', 'frameP50', 'frameP95', 'frameMax', 'jankPct', 'glDrawsScroll', 'vertsPerDraw', 'heapMB', 'gpuUploadMB'];
    const s = Object.fromEntries(keys.map((k) => [k, med(runs.map((r) => r[k]))]));
    for (const g of ['scrollCpu', 'idleOnScene3', 'pastHero']) s[g] = Object.fromEntries(Object.keys(runs[0][g]).map((k) => [k, med(runs.map((r) => r[g][k]))]));
    s.terrain = runs.map((r) => r.terrain).join(',');
    console.log(label, name, JSON.stringify(s));
  }
})();
