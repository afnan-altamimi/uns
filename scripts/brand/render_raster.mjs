// Renders raster brand assets (v3): Open Graph image and PWA / touch icons.
// Usage: node scripts/brand/render_raster.mjs   (needs Playwright; PW_CHANNEL=chrome to use system Chrome)
// The OG image uses the real-terrain relief (public/terrain/relief.jpg, from
// scripts/terrain/build_terrain.py) and the Readex Pro wordmark; icons use favicon.svg.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const root = new URL('../../public/brand/', import.meta.url);
const pub = new URL('../../public/', import.meta.url);
const mod = new URL('../../node_modules/@fontsource-variable/readex-pro/files/', import.meta.url);
const b64 = (u) => readFileSync(u).toString('base64');
const font = (f) => `url(data:font/woff2;base64,${b64(new URL(f, mod))}) format('woff2')`;
const css = `@font-face{font-family:R;src:${font('readex-pro-arabic-full-normal.woff2')};unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:R;src:${font('readex-pro-latin-full-normal.woff2')};unicode-range:U+0000-00FF,U+2000-206F}`;
const channel = process.env.PW_CHANNEL;
const b = await chromium.launch(channel ? { channel } : {});
const p = await b.newPage({ deviceScaleFactor: 1 });
async function shot(html, w, h, out) {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${html}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: new URL(out, root).pathname });
}
const relief = `data:image/jpeg;base64,${b64(new URL('terrain/relief.jpg', pub))}`;
const og = `<div style="width:1200px;height:630px;position:relative;overflow:hidden;background:#161913;font-family:R;color:#F5F0E6">
  <img src="${relief}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.9;filter:brightness(1.5)">
  <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(22,25,19,.1),rgba(22,25,19,.75))"></div>
  <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;text-align:center">
    <div style="font-size:30px;font-weight:500;direction:rtl">سكن الأنس <span style="color:#CBB99F;opacity:.6">|</span> <span style="letter-spacing:.22em;color:#CBB99F;font-variation-settings:'HEXP' 60">UNS</span></div>
    <div style="font-size:112px;font-weight:300;line-height:1.6;margin-top:-10px;direction:rtl">للمدينة أُنسٌ آخر</div>
    <div style="font-size:30px;font-weight:300;color:#CBB99F">Madinah, with a warmth of its own</div>
  </div>
</div>`;
await shot(og, 1200, 630, 'og-default.png');
const icon = readFileSync(new URL('favicon.svg', root), 'utf8');
for (const [s, out] of [[192, 'icon-192.png'], [512, 'icon-512.png'], [180, 'apple-touch-icon.png']]) {
  await shot(`<div style="width:${s}px;height:${s}px">${icon.replace('<svg', `<svg width="${s}" height="${s}"`)}</div>`, s, s, out);
}
await b.close();
console.log('rendered');
