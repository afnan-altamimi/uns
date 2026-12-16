import { test, expect } from '@playwright/test';

// Behaviour of the immersive homepage (v3): scroll-linked scenes, terrain
// fallbacks, chapters and the embedded exploration map.
test.beforeEach(async ({ page }) => {
  await page.route(/tiles\.openfreemap\.org/, (r) => r.abort());
});

const readP = (page: import('@playwright/test').Page, sel: string) =>
  page.locator(sel).evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue('--p')) || 0);

test('arrival scene: one h1 with the tagline and a skip link straight to the map', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toContainText('للمدينة');
  const skip = page.locator('[data-journey] a.skip');
  await expect(skip).toHaveAttribute('href', /\/map\/$/);
  await page.goto('/en/');
  await expect(page.locator('h1')).toContainText('Madinah, with a warmth of its own');
});

test('scroll drives scene progress natively (no scroll hijacking)', async ({ page }) => {
  await page.goto('/');
  // --p is written to the scene layers (not the whole section) and eased toward the scroll position.
  expect(await readP(page, '.beat--1')).toBeLessThan(0.05);
  const h = await page.locator('[data-journey]').evaluate((el) => (el as HTMLElement).offsetHeight);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(h * 0.5));
  // The browser moved exactly where we asked: the page is not hijacked.
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(Math.round(h * 0.5));
  await expect.poll(() => readP(page, '.beat--1')).toBeGreaterThan(0.45);
});

test('reduced motion keeps the still terrain and skips WebGL', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('[data-journey]')).toHaveAttribute('data-terrain', 'still');
  await expect(page.locator('[data-journey]')).not.toHaveClass(/is-3d/);
  await ctx.close();
});

test('without WebGL the journey falls back to the still relief', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test override
    HTMLCanvasElement.prototype.getContext = function (type: string, ...a: unknown[]) {
      if (type === 'webgl' || type === 'webgl2') return null;
      return orig.call(this, type, ...a);
    };
  });
  await page.goto('/');
  await expect(page.locator('[data-journey]')).toHaveAttribute('data-terrain', 'still');
  await expect(page.locator('[data-journey] img, [data-journey] svg').first()).toBeAttached();
});

test('seven chapters with place vignettes that link to real place pages', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-chapter]')).toHaveCount(7);
  const links = page.locator('[data-chapter] .frame__name a');
  expect(await links.count()).toBeGreaterThan(15);
  const first = await links.first().getAttribute('href');
  expect(first).toMatch(/\/places\/[a-z0-9-]+\/$/);
  const res = await page.request.get(first!);
  expect(res.status()).toBe(200);
  // Every distance is labelled as straight-line.
  const metas = await page.locator('[data-chapter] .frame__meta').allTextContents();
  for (const m of metas) expect(m).toContain('بخط مستقيم');
});

test('exploration scene opens onto the real interactive map', async ({ page }) => {
  await page.goto('/');
  const explore = page.locator('.explore');
  await explore.scrollIntoViewIfNeeded();
  await expect(explore.locator('.explorer')).toBeVisible();
  await expect(explore.locator('a.explore__cta')).toHaveAttribute('href', /\/map\/$/);
  await expect.poll(() => readP(page, '.explore')).toBeGreaterThan(0);
  await expect(explore.locator('.explorer__panel input').first()).toBeVisible();
  await expect(explore.locator('[data-groups] .chip').first()).toBeVisible();
});

test('journeys and closing lead to plans, saved places, guide and map', async ({ page }) => {
  await page.goto('/en/');
  const journeys = page.locator('.journeys');
  expect(await journeys.locator('a[href*="/plan/"]').count()).toBeGreaterThan(0);
  const closing = page.locator('.closing');
  await expect(closing.locator('a[href$="/en/discover/"]')).toHaveCount(1);
  await expect(closing.locator('a[href$="/en/map/"]')).toHaveCount(1);
});

test('terrain renders only on demand and stops off screen', async ({ page }) => {
  // Count WebGL draw calls from inside the page.
  await page.addInitScript(() => {
    const w = window as unknown as { __draws: number };
    w.__draws = 0;
    const P = WebGL2RenderingContext.prototype;
    const de = P.drawElements, da = P.drawArrays;
    P.drawElements = function (...a: Parameters<typeof de>) { w.__draws++; return de.apply(this, a); };
    P.drawArrays = function (...a: Parameters<typeof da>) { w.__draws++; return da.apply(this, a); };
  });
  await page.goto('/');
  const state = await page.locator('[data-journey]').getAttribute('data-terrain', { timeout: 20_000 });
  await expect(page.locator('[data-journey]')).toHaveAttribute('data-terrain', /ready|still|failed/, { timeout: 20_000 });
  test.skip((await page.locator('[data-journey]').getAttribute('data-terrain')) !== 'ready', `no WebGL here (${state})`);
  const draws = () => page.evaluate(() => (window as unknown as { __draws: number }).__draws);
  // Idle on scene 03 (UNS, pulsing marker): the pulse is CSS, so no new frames.
  await page.evaluate(() => scrollTo(0, (document.querySelector<HTMLElement>('[data-journey]')!.offsetHeight - innerHeight) * 0.9));
  // Wait for the eased camera to arrive (slow software GL in CI needs longer), then expect no new frames.
  let a = -1;
  await expect.poll(async () => { const prev = a; a = await draws(); return a === prev; }, { intervals: [700], timeout: 15_000 }).toBe(true);
  await page.waitForTimeout(1500);
  expect(await draws()).toBe(a);
  await expect(page.locator('[data-terrain-pulse]')).toHaveAttribute('data-on', '');
  // Past the hero: nothing is drawn while the page scrolls elsewhere.
  await page.evaluate(() => scrollTo(0, document.querySelector<HTMLElement>('[data-journey]')!.offsetHeight + innerHeight * 2));
  await page.waitForTimeout(600);
  const b = await draws();
  await page.evaluate(() => scrollBy(0, 400));
  await page.waitForTimeout(600);
  expect(await draws()).toBe(b);
});
