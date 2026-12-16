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
  await page.goto('/visit/');
  await page.locator('[data-lang-switch]').click();
  await expect(page).toHaveURL(/\/en\/visit\/$/);
  await page.locator('[data-lang-switch]').click();
  await expect(page).toHaveURL(/\/visit\/$/);
  await expect(page).not.toHaveURL(/\/en\//);
});

test('development build is noindex and robots disallows crawling', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Disallow: /');
});

const pages = ['', 'en/', 'map/', 'discover/', 'en/discover/', 'visit/', 'en/visit/', 'visit/plan/one-day/', 'outings/quba-evening/', 'en/outings/mirbad-evening/', 'about/', 'places/quba-mosque/', 'places/al-hayy-mughaisilah/'];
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

// Pages from before the 2026-12 rebuild forward to their new home.
const moved: [string, RegExp][] = [
  ['restaurants/', /\/discover\/\?type=food$/],
  ['en/heritage/', /\/en\/discover\/\?type=landmark$/],
  ['around/', /\/map\/\?(near=uns|r=5)$/],
  ['essentials/', /\/visit\/#practical$/],
  ['en/saved/', /\/en\/visit\/#saved$/],
  ['plan/', /\/visit\/#plans$/],
  ['plan/two-days-classic/', /\/visit\/#plans$/],
  ['en/plan/one-day/', /\/en\/visit\/plan\/one-day\/$/],
];
for (const [from, to] of moved) {
  test(`old URL forwards: /${from}`, async ({ page }) => {
    await page.goto(`/${from}`);
    await expect(page).toHaveURL(to);
  });
}

test.describe('discover', () => {
  test('one search finds outings, tastes and places', async ({ page }) => {
    await page.goto('/en/discover/');
    const shown = page.locator('[data-entry]:not([hidden])');
    const all = await shown.count();
    await page.locator('[data-search]').fill('ajwa');
    await expect(page.locator('[data-entry="taste"]:not([hidden])').first()).toContainText('Ajwa and Madinah dates');
    await expect(page).toHaveURL(/q=ajwa/);
    expect(await shown.count()).toBeLessThan(all);
    // Services live on the map, not in Discover.
    await page.locator('[data-search]').fill('pharmacy');
    await expect.poll(() => page.locator('[data-entry="place"]:not([hidden])').count()).toBe(0);
    await page.locator('[data-clear]').click();
    await expect.poll(() => shown.count()).toBe(all);
  });

  test('type chips, refinements and collections filter the entries', async ({ page }) => {
    await page.goto('/en/discover/?type=outing');
    await expect(page.locator('[data-type-btn="outing"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-group="place"]')).toBeHidden();
    const outings = await page.locator('[data-entry="outing"]:not([hidden])').count();
    expect(outings).toBeGreaterThanOrEqual(5);
    await page.locator('[data-f="family"]').click();
    await expect.poll(() => page.locator('[data-entry="outing"]:not([hidden])').count()).toBeLessThan(outings);
    await page.goto('/en/discover/?c=first-evening');
    await expect(page.locator('[data-col="first-evening"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-entry]:not([hidden])')).toHaveCount(3);
  });
});

test('an outing opens the route from UNS and copies its stops into my outing', async ({ page }) => {
  await page.goto('/en/outings/quba-evening/');
  const route = await page.locator('a[href*="google.com/maps/dir"]').first().getAttribute('href');
  expect(route).toContain('waypoints=');
  const stops = await page.locator('.stop').count();
  expect(stops).toBe(3);
  await expect(page.locator('main')).toContainText(/straight line/i);
  await page.locator('[data-plan-all]').click();
  await page.goto('/en/visit/#my-outing');
  await expect(page.locator('[data-personal="plan"] .pl-item')).toHaveCount(stops);
});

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

  test('type, distance and "suits now" filters narrow results', async ({ page }) => {
    await page.goto('/en/map/');
    const count = async () => Number((await page.locator('[data-count]').textContent())!.replace(/\D/g, ''));
    const all = await count();
    await page.locator('[data-types] [data-type="food"]').click();
    await expect.poll(count).toBeLessThan(all);
    await expect(page).toHaveURL(/type=food/);
    const food = await count();
    await page.locator('[data-radii] [data-radius="3"]').click();
    await expect.poll(count).toBeLessThanOrEqual(food);
    await page.locator('[data-types] [data-type=""]').click();
    await page.locator('[data-toggle="now"]').click();
    await expect(page.locator('[data-now-note]')).toBeVisible();
    await expect(page).toHaveURL(/now=1/);
  });

  test('services are a separate layer, and ?near=uns starts within 5 km', async ({ page }) => {
    await page.goto('/en/map/?near=uns');
    await expect(page.locator('[data-radius="5"]')).toHaveAttribute('aria-pressed', 'true');
    await page.goto('/en/map/?type=service');
    await expect(page.locator('[data-types] [data-type="service"]')).toHaveAttribute('aria-pressed', 'true');
    if (isMobile(page)) await page.locator('[data-view-toggle]').click();
    await expect(page.locator('ol[data-list]')).toContainText(/Pharmacy|Hospital/i);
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
  await page.goto('/en/visit/#saved');
  const saved = page.locator('[data-personal="saved"]');
  await expect(saved.locator('[data-list]')).toContainText('Quba Mosque');
  await page.reload();
  await expect(saved.locator('[data-list]')).toContainText('Quba Mosque');
  await saved.locator('[data-remove="quba-mosque"]').click();
  await expect(saved.locator('[data-empty]')).toBeVisible();
});

test('a ready plan copies into my outing, which can be reordered and shared', async ({ page }) => {
  await page.goto('/en/visit/plan/one-day/');
  await page.locator('[data-plan-all]').click();
  await page.goto('/en/visit/#my-outing');
  const items = page.locator('[data-personal="plan"] .pl-item');
  await expect.poll(() => items.count()).toBeGreaterThan(2);
  const first = await items.nth(0).locator('a').textContent();
  const second = await items.nth(1).locator('a').textContent();
  await items.nth(1).locator('[data-move="-1"]').click();
  await expect(items.nth(0).locator('a')).toHaveText(second!);
  await expect(items.nth(1).locator('a')).toHaveText(first!);
  const route = await page.locator('[data-route]').getAttribute('href');
  expect(route).toContain('waypoints=');
  // A shared link offers to import its stops.
  await page.evaluate(() => localStorage.clear());
  await page.goto('/en/visit/?stops=quba-mosque,masjid-an-nabawi');
  await page.locator('[data-personal="plan"] [data-import-btn]').click();
  await expect(items).toHaveCount(2);
});

test('place page shows straight-line distance label and sources', async ({ page }) => {
  await page.goto('/en/places/masjid-an-nabawi/');
  await expect(page.locator('main')).toContainText(/straight line/i);
  await expect(page.locator('main')).toContainText(/Sources/i);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join('')).not.toMatch(/aggregateRating|review/i);
});
