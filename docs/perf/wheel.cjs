/* eslint-disable @typescript-eslint/no-require-imports -- standalone Node benchmark script */
// Camera continuity under mouse-wheel scrolling: per-frame change of scene progress.
const { chromium } = require('playwright');
const [, , port, label, query = ''] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const res = [];
  for (let r = 0; r < 3; r++) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    await p.route(/openfreemap/, (x) => x.abort());
    await p.goto(`http://localhost:${port}/${query}`, { waitUntil: 'networkidle' });
    await p.waitForSelector('[data-terrain="ready"]', { state: 'attached', timeout: 30000 });
    await p.waitForTimeout(3000);
    await p.mouse.move(640, 360);
    await p.evaluate(() => {
      window.__ps = []; const el = document.querySelector('.beat--1');
      const f = () => { window.__ps.push([performance.now(), parseFloat(getComputedStyle(el).getPropertyValue('--p')) || 0]); if (window.__ps.length < 100000) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    });
    for (let i = 0; i < 25; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(120); }
    await p.waitForTimeout(800);
    const ps = await p.evaluate(() => window.__ps);
    const d = []; for (let i = 1; i < ps.length; i++) d.push(Math.abs(ps[i][1] - ps[i - 1][1]));
    const moving = d.filter((x) => x > 1e-5);
    // Frames inside the motion window that show no movement = visible stutter.
    const first = d.findIndex((x) => x > 1e-5), last = d.length - 1 - [...d].reverse().findIndex((x) => x > 1e-5);
    const win = d.slice(first, last + 1);
    const s = [...moving].sort((a, c) => a - c);
    res.push({ frames: win.length, stalledFramesPct: +(100 * win.filter((x) => x <= 1e-5).length / win.length).toFixed(1), maxStep: +s[s.length - 1].toFixed(4), p95Step: +s[Math.floor(s.length * 0.95)].toFixed(4), meanStep: +(s.reduce((a, c) => a + c, 0) / s.length).toFixed(4) });
    await p.close();
  }
  await b.close();
  console.log(label, JSON.stringify(res));
})();
