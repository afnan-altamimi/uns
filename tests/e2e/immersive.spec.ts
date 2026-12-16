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
  expect(await readP(page, '[data-journey]')).toBeLessThan(0.05);
  const h = await page.locator('[data-journey]').evaluate((el) => (el as HTMLElement).offsetHeight);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(h * 0.5));
  // The browser moved exactly where we asked: the page is not hijacked.
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(Math.round(h * 0.5));
  await expect.poll(() => readP(page, '[data-journey]')).toBeGreaterThan(0.3);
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
