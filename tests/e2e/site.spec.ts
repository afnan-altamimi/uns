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
  ['restaurants/', /\/discover\/\?t=restaurants$/],
  ['en/heritage/', /\/en\/discover\/\?t=landmarks$/],
  ['cafes/', /\/discover\/\?t=cafes$/],
  ['en/discover/coffee/', /\/en\/discover\/\?t=cafes$/],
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
  test('opens with photo rows by theme, filtered in place without a separate page', async ({ page }) => {
    await page.goto('/en/discover/');
    const rows = page.locator('[data-rows] .rail');
    expect(await rows.count()).toBeGreaterThanOrEqual(6);
    await expect(rows.first().locator('h2')).toHaveText('Places worth the trip');
    // No dated or seasonal collection is part of the permanent guide.
    await expect(page.locator('main')).not.toContainText(/winter/i);
    await page.locator('[data-rows] .rail a.rail__all').first().click();
    await expect(page).toHaveURL(/\/en\/discover\/\?t=destinations$/);
    await expect(page.locator('[data-rows]')).toBeHidden();
    expect(await page.locator('[data-grid] .hit').count()).toBeGreaterThan(3);
    await expect(page.locator('[data-chips] [aria-current="true"]')).toHaveCount(1);
    // A chip switches theme in place; "All" returns to the rows.
    await page.locator('[data-chips] a[data-theme="cafes"]').click();
    await expect(page).toHaveURL(/\?t=cafes$/);
    await page.locator('[data-chips] a[data-theme=""]').click();
    await expect(page.locator('[data-rows]')).toBeVisible();
  });

  test('one search finds experiences and places, and clears back to the rows', async ({ page }) => {
    await page.goto('/en/discover/');
    await page.locator('[data-search]').fill('quba');
    await expect(page.locator('[data-rows]')).toBeHidden();
    await expect(page.locator('[data-grid] .hit').first()).toBeVisible();
    await expect(page.locator('[data-grid]')).toContainText('Quba Mosque');
    await expect(page.locator('[data-grid]')).toContainText(/Experience/);
    await expect(page).toHaveURL(/q=quba/);
    // Saving from a result works in place.
    const save = page.locator('[data-grid] [data-save="quba-mosque"]');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    // Services live on the map, not in Discover.
    await page.locator('[data-search]').fill('pharmacy');
    await expect(page.locator('[data-none]')).toBeVisible();
    await page.locator('[data-clear]').click();
    await expect(page.locator('[data-rows]')).toBeVisible();
  });

  test('every card has save and show-on-map in place', async ({ page }) => {
    await page.goto('/en/discover/?t=cafes');
    const card = page.locator('[data-grid] .hit').first();
    await expect(card.locator('a[href*="/en/map/?place="]')).toHaveCount(1);
    await expect(card.locator('[data-save]')).toHaveCount(1);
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
    await page.locator('[data-types] [data-type="restaurants"]').click();
    await expect.poll(count).toBeLessThan(all);
    await expect(page).toHaveURL(/type=restaurants/);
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

test('place page: distance label, one-tap actions, sources kept in a details panel', async ({ page }) => {
  await page.goto('/en/places/masjid-an-nabawi/');
  await expect(page.locator('main')).toContainText(/straight line/i);
  await expect(page.locator('main a[href*="google.com/maps/dir"]').first()).toBeVisible();
  await expect(page.locator('main a[href$="/en/map/?place=masjid-an-nabawi"]')).toHaveCount(1);
  const src = page.locator('details#sources');
  await expect(src).not.toHaveAttribute('open', '');
  await src.locator('summary').click();
  await expect(src).toContainText(/Last verified/i);
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.join('')).not.toMatch(/aggregateRating|review/i);
});

test('main landmarks show a licensed photo with its credit', async ({ page }) => {
  await page.goto('/en/places/quba-mosque/');
  const img = page.locator('.place__hero picture img');
  await expect(img).toBeVisible();
  expect(await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  await expect(page.locator('.place__hero source[type="image/avif"]')).toHaveCount(1);
  await page.locator('details#sources summary').click();
  await expect(page.locator('details#sources')).toContainText(/CC BY/);
  await expect(page.locator('details#sources a[href*="commons.wikimedia.org"]').first()).toBeVisible();
});


test('a venue without its own photo shows no stand-in illustration, and its videos load only on tap', async ({ page }) => {
  await page.goto('/en/places/swiss-butter/');
  await expect(page.locator('.place__hero picture')).toHaveCount(0);
  await page.goto('/en/places/social-farm/');
  await expect(page.locator('.vid__poster').first()).toBeVisible();
  // Nothing is requested from TikTok until the visitor taps.
  await expect(page.locator('iframe[src*="tiktok.com"]')).toHaveCount(0);
  await page.route(/tiktok\.com/, (r) => r.abort());
  await page.locator('[data-vid-play]').first().click();
  await expect(page.locator('iframe[src*="tiktok.com/player/v1/"]')).toHaveCount(1);
});

test('a restaurant page says what to order, links its official account and Google Maps page', async ({ page }) => {
  await page.goto('/places/pino-mahzur/');
  await expect(page.locator('#try-h')).toHaveText('ماذا تطلب');
  await expect(page.locator('.try li').first()).toContainText('الترفل');
  await expect(page.locator('.place__actions a[href*="instagram.com/pino_ksa"]')).toBeVisible();
  await page.locator('details#sources summary').click();
  await expect(page.locator('details#sources a[href^="https://www.google.com/maps/search/"]').first()).toBeVisible();
  // Videos come first when there is no photo, and still load only on tap.
  await expect(page.locator('.place__body > .vids')).toHaveCount(1);
  await expect(page.locator('iframe[src*="tiktok.com"]')).toHaveCount(0);
});

test('Discover offers the new dining picks under their themes', async ({ page }) => {
  await page.goto('/en/discover/?t=cafes');
  await expect(page.locator('[data-grid] a[href*="/places/saweeg/"]').first()).toBeVisible();
  await page.goto('/en/discover/?t=restaurants');
  await expect(page.locator('[data-grid] a[href*="/places/redston/"]').first()).toBeVisible();
});
