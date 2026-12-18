/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Visitor-side measurements of the deployed site (runs in GitHub Actions; the sandbox cannot
 * reach github.io). Chromium as a mid-range Android phone (4x CPU slowdown, fast 4G) and WebKit
 * as an iPhone. Usage: node docs/perf/live.cjs https://afnan-altamimi.github.io/uns/ out.json
 */
const { chromium, webkit, devices } = require('playwright');
const base = (process.argv[2] || 'https://afnan-altamimi.github.io/uns/').replace(/\/?$/, '/');
const out = process.argv[3] || 'live.json';
const PAGES = { home: '', discover: 'discover/', map: 'map/', place: 'places/quba-mosque/', visit: 'visit/' };

const VITALS = () => {
  window.__v = { lcp: 0, cls: 0, longTasks: 0, longTaskMs: 0, events: [] };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__v.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__v.longTasks++; window.__v.longTaskMs += e.duration; } }).observe({ type: 'longtask', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__v.events.push({ name: e.name, dur: e.duration }); }).observe({ type: 'event', buffered: true, durationThreshold: 16 }); } catch {}
};

async function load(page, path) {
  const t0 = Date.now();
  await page.goto(base + path, { waitUntil: 'load', timeout: 60000 });
  const wall = Date.now() - t0;
  await page.waitForTimeout(2500);
  return page.evaluate((wall) => {
    const n = performance.getEntriesByType('navigation')[0] || {};
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    const res = performance.getEntriesByType('resource');
    const sum = (f) => Math.round(res.filter(f).reduce((a, r) => a + (r.transferSize || r.encodedBodySize || 0), 0) / 1024);
    const imgs = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.width > 40; });
    return {
      wallLoadMs: wall, ttfb: Math.round(n.responseStart || 0), domContentLoaded: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0),
      fcp: fcp ? Math.round(fcp.startTime) : null, lcp: Math.round(window.__v.lcp) || null, cls: +window.__v.cls.toFixed(3),
      longTasks: window.__v.longTasks, longTaskMs: Math.round(window.__v.longTaskMs),
      kbTotal: sum(() => true) + Math.round((n.transferSize || 0) / 1024), kbJs: sum((r) => /\.m?js(\?|$)/.test(r.name)), kbImg: sum((r) => r.initiatorType === 'img' || /\.(avif|webp|png|jpe?g|svg)(\?|$)/.test(r.name)),
      kbFont: sum((r) => /\.woff2?(\?|$)/.test(r.name)), requests: res.length + 1,
      imagesInView: imgs.length, imagesInViewLoaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
      heapMB: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null, domNodes: document.getElementsByTagName('*').length,
    };
  }, wall);
}

async function scrollJank(page, ms = 4000) {
  return page.evaluate(async (ms) => {
    const frames = [];
    let last = performance.now();
    const end = last + ms;
    const max = document.documentElement.scrollHeight - innerHeight;
    await new Promise((done) => {
      const step = (now) => {
        frames.push(now - last); last = now;
        window.scrollTo(0, Math.min(max, scrollY + 18));
        if (now < end && scrollY < max) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });
    frames.shift();
    const s = [...frames].sort((a, b) => a - b);
    return { frames: frames.length, fps: +(1000 / (frames.reduce((a, b) => a + b, 0) / frames.length)).toFixed(1), p95: +s[Math.floor(s.length * 0.95)].toFixed(1), over33: frames.filter((f) => f > 33.4).length };
  }, ms);
}

async function tapLatency(page, selector) {
  const el = page.locator(selector).first();
  if (!(await el.count())) return null;
  await el.scrollIntoViewIfNeeded().catch(() => {});
  await page.evaluate(() => {
    window.__tap = null;
    addEventListener('pointerdown', (e) => { const t = e.timeStamp; requestAnimationFrame(() => requestAnimationFrame(() => { window.__tap = performance.now() - t; })); }, { once: true, capture: true });
  });
  if (await el.tap({ timeout: 4000 }).then(() => false, () => true)) return null;
  await page.waitForTimeout(600);
  return page.evaluate(() => (window.__tap == null ? null : Math.round(window.__tap)));
}

async function navTimes(page) {
  // Section to section, as a visitor taps the tab bar (prefetch on hover/touch included).
  const steps = [['discover/', 'map/'], ['map/', 'visit/'], ['visit/', 'discover/']];
  const res = {};
  for (const [from, to] of steps) {
    await page.goto(base + from, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    const link = page.locator(`a[href$="/uns/${to}"]:visible`).first();
    const t0 = Date.now();
    if (await link.count()) await link.tap({ timeout: 5000 }).catch(() => link.click({ timeout: 5000 }).catch(() => page.goto(base + to)));
    else await page.goto(base + to);
    await page.waitForURL('**/' + to, { timeout: 30000 });
    await page.waitForLoadState('domcontentloaded');
    const dcl = Date.now() - t0;
    await page.waitForLoadState('load');
    res[`${from}→${to}`] = { domContentLoadedMs: dcl, loadMs: Date.now() - t0 };
  }
  return res;
}

(async () => {
  const report = { base, when: new Date().toISOString(), runs: {} };
  for (const [name, type, dev] of [['android-chromium', chromium, devices['Pixel 7']], ['iphone-webkit', webkit, devices['iPhone 14']]]) {
    const browser = await type.launch();
    const ctx = await browser.newContext({ ...dev });
    await ctx.addInitScript(VITALS);
    const page = await ctx.newPage();
    if (name.includes('chromium')) {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: (9 * 1024 * 1024) / 8, uploadThroughput: (3 * 1024 * 1024) / 8 });
    }
    const r = { pages: {}, cold: {} };
    const cdpHeap = name.includes('chromium') ? await ctx.newCDPSession(page) : null;
    if (cdpHeap) await cdpHeap.send('Performance.enable');
    const heap = async () => {
      if (!cdpHeap) return null;
      const m = (await cdpHeap.send('Performance.getMetrics')).metrics;
      const g = (k) => m.find((x) => x.name === k)?.value ?? 0;
      return { jsHeapMB: +(g('JSHeapUsedSize') / 1048576).toFixed(1), nodes: g('Nodes') };
    };
    // Cold first visit of the home page, then warm loads of every section.
    r.cold.home = await load(page, PAGES.home);
    for (const [k, p] of Object.entries(PAGES)) { r.pages[k] = await load(page, p); r.pages[k].cdp = await heap(); }
    await page.goto(base + 'discover/', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    r.scrollDiscover = await scrollJank(page);
    // Calibration: a plain text page shows what this runner's compositor manages at all.
    await page.goto(base + 'visit/', { waitUntil: 'load' });
    await page.waitForTimeout(1000);
    r.scrollPlain = await scrollJank(page);
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(2000);
    r.heroHeightScreens = await page.evaluate(() => { const j = document.querySelector('[data-journey]'); return j ? +(j.offsetHeight / innerHeight).toFixed(2) : null; });
    r.scrollHome = await scrollJank(page, 5000);
    r.heroMode = await page.evaluate(() => document.querySelector('[data-journey]')?.getAttribute('data-terrain') ?? null);
    r.heapAfterHomeScroll = await heap();
    await page.goto(base + 'discover/', { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    r.tap = { saveOnCard: await tapLatency(page, '[data-rows] [data-save]'), searchBox: await tapLatency(page, '[data-search]') };
    await page.goto(base + 'map/', { waitUntil: 'load' });
    await page.waitForTimeout(4000);
    r.tap.mapSearch = await tapLatency(page, '[data-q]');
    r.tap.mapChip = await tapLatency(page, '[data-type]');
    r.mapReady = await page.evaluate(() => !!document.querySelector('.maplibregl-canvas'));
    r.nav = await navTimes(page);
    report.runs[name] = r;
    await browser.close();
    console.log(name, JSON.stringify(r, null, 1));
  }
  require('fs').writeFileSync(out, JSON.stringify(report, null, 1));
})();
