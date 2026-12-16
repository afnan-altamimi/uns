import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.route(/tiles\.openfreemap\.org/, (r) => r.abort());
});

const pages = ['', 'en/', 'map/', 'discover/', 'en/discover/', 'visit/', 'en/visit/', 'visit/plan/three-days/', 'outings/haram-between-prayers/', 'en/places/quba-mosque/', 'places/al-mirbad-farm/', 'about/'];
for (const p of pages) {
  test(`no serious accessibility violations: /${p}`, async ({ page }) => {
    await page.goto(`/${p}`);
    await page.waitForLoadState('networkidle');
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).exclude('.maplibregl-canvas').analyze();
    const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target}`)).toEqual([]);
  });
}
