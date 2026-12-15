import { test, expect, type Page } from '@playwright/test';

// Keep tests deterministic and offline: block the external tile host so the
// map always uses the bundled fallback basemap.
test.beforeEach(async ({ page }) => {
  await page.route(/tiles\.openfreemap\.org/, (r) => r.abort());
});

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < 960;

test('Arabic home is RTL and English home is LTR', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('h1')).toBeVisible();
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('language switch keeps the same page', async ({ page }) => {
  await page.goto('/essentials/');
  await page.locator('[data-lang-switch]').click();
  await expect(page).toHaveURL(/\/en\/essentials\/$/);
  await page.locator('[data-lang-switch]').click();
  await expect(page).toHaveURL(/\/essentials\/$/);
  await expect(page).not.toHaveURL(/\/en\//);
});

test('development build is noindex and robots disallows crawling', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /');
});

const pages = ['', 'map/', 'around/', 'discover/', 'restaurants/', 'cafes/', 'heritage/', 'experiences/', 'shopping/', 'plan/', 'plan/two-days-classic/', 'essentials/', 'saved/', 'about/', 'places/quba-mosque/'];
for (const p of pages) {
  test(`page renders without errors: /${p}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await page.goto(`/${p}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

test('unknown pages return the 404 page', async ({ request }) => {
  const res = await request.get('/no-such-page/');
  expect(res.status()).toBe(404);
});

test.describe('interactive map', () => {
  test('loads the fallback basemap with markers and the UNS pin', async ({ page }) => {
    await page.goto('/map/');
    await expect(page.locator('[data-map] canvas')).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('.uns-marker')).toHaveCount(1);
    await expect(page.locator('[data-map-status]')).toContainText(/مبسطة|simplified|احتياطية/i);
  });

  test('search filters the list and updates the URL', async ({ page }) => {
    await page.goto('/en/map/');
    if (isMobile(page)) await page.locator('[data-view-toggle]').click();
    const before = await page.locator('ol[data-list] [data-select]').count();
    await page.locator('[data-q]').fill('quba');
    await expect.poll(async () => page.locator('ol[data-list] [data-select]').count()).toBeLessThan(before);
    await expect(page.locator('ol[data-list]')).toContainText('Quba Mosque');
    await expect(page).toHaveURL(/q=quba/);
  });

  test('category and distance filters narrow results', async ({ page }) => {
    await page.goto('/en/map/');
    const count = async () => Number((await page.locator('[data-count]').textContent())!.replace(/\D/g, ''));
    const all = await count();
    await page.locator('[data-groups] [data-group="coffee"]').click();
    await expect.poll(count).toBeLessThan(all);
    await expect(page).toHaveURL(/g=coffee/);
    const coffee = await count();
    await page.locator('[data-radii] [data-radius="1"]').click();
    await expect.poll(count).toBeLessThanOrEqual(coffee);
  });

  test('selecting a place opens its card and is shareable by URL', async ({ page }) => {
    await page.goto('/en/map/?place=quba-mosque');
    await expect(page.locator('[data-detail]')).toContainText('Quba Mosque');
    await expect(page.locator('[data-detail] a[href*="google.com/maps/dir"]').first()).toBeVisible();
  });
});

test('saved places persist across reloads', async ({ page }) => {
  await page.goto('/en/places/quba-mosque/');
  const btn = page.locator('main [data-save="quba-mosque"]').first();
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/en/saved/');
  await expect(page.locator('[data-list]')).toContainText('Quba Mosque');
  await page.reload();
  await expect(page.locator('[data-list]')).toContainText('Quba Mosque');
  await page.locator('[data-remove="quba-mosque"]').click();
  await expect(page.locator('[data-empty]')).toBeVisible();
});

test('itinerary copies into my plan, which can be reordered and shared', async ({ page }) => {
  await page.goto('/en/plan/relaxed-day/');
  await page.locator('[data-copy-itin]').click();
  await page.goto('/en/plan/#my-plan');
  const items = page.locator('[data-personal="plan"] .pl-item');
  await expect(items).toHaveCount(6);
  const first = await items.nth(0).locator('a').textContent();
  const second = await items.nth(1).locator('a').textContent();
  await items.nth(1).locator('[data-move="-1"]').click();
  await expect(items.nth(0).locator('a')).toHaveText(second!);
  await expect(items.nth(1).locator('a')).toHaveText(first!);
  const route = await page.locator('[data-route]').getAttribute('href');
  expect(route).toContain('waypoints=');
  // A shared link offers to import its stops.
  await page.evaluate(() => localStorage.clear());
  await page.goto('/en/plan/?stops=quba-mosque,masjid-an-nabawi');
  await page.locator('[data-import-btn]').click();
  await expect(items).toHaveCount(2);
});

test('place page shows straight-line distance label and sources', async ({ page }) => {
  await page.goto('/en/places/masjid-an-nabawi/');
  await expect(page.locator('main')).toContainText(/straight line/i);
  await expect(page.locator('main')).toContainText(/Sources/i);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join('')).not.toMatch(/aggregateRating|review/i);
});
