// Renders raster brand assets (Open Graph image, PWA icons) from the SVG logos.
// Usage: node scripts/brand/render_raster.mjs   (needs Playwright + Chrome)
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const root = new URL('../../public/brand/', import.meta.url);
const svg = (f) => readFileSync(new URL(f, root), 'utf8');
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ deviceScaleFactor: 1 });
async function shot(html, w, h, out) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<!doctype html><html><body style="margin:0">${html}</body></html>`);
  await p.screenshot({ path: new URL(out, root).pathname, omitBackground: false });
}
const og = `<div style="width:1200px;height:630px;background:#424C38;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:36px;position:relative;overflow:hidden">
  <div style="position:absolute;inset:auto -120px -260px auto;width:620px;height:620px;border-radius:310px 310px 0 0;border:3px solid rgba(203,185,159,.25)"></div>
  <div style="width:640px">${svg('logo-stacked-reverse.svg').replace('<svg', '<svg width="640"')}</div>
  <div style="font:500 30px/1.3 system-ui,sans-serif;color:#CBB99F;letter-spacing:.06em">MADINAH VISITOR GUIDE · دليل المدينة المنورة</div>
</div>`;
await shot(og, 1200, 630, 'og-default.png');
for (const s of [192, 512]) {
  await shot(`<div style="width:${s}px;height:${s}px;background:#F5F0E6;display:flex;align-items:center;justify-content:center">${svg('emblem.svg').replace('<svg', `<svg width="${Math.round(s * 0.72)}"`)}</div>`, s, s, `icon-${s}.png`);
}
await shot(`<div style="width:180px;height:180px;background:#F5F0E6;display:flex;align-items:center;justify-content:center">${svg('emblem.svg').replace('<svg', '<svg width="130"')}</div>`, 180, 180, 'apple-touch-icon.png');
await b.close();
console.log('rendered');
