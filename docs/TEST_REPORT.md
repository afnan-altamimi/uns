# Test report

Re-run after the v2 redesign on 2026-12-15 in the development sandbox: all checks below still pass (Playwright 111/111 across desktop, iPhone and Android, including axe).

Original run on 2026-12-15 in the development sandbox (Node 22, Google Chrome via Playwright `channel: 'chrome'`).

| Check | Command | Result |
| --- | --- | --- |
| Data validation | `npm run validate` | ✅ 73 places (72 published, 1 draft), 10 itineraries, 0 errors |
| Type check | `npm run check` (astro check) | ✅ 0 errors, 0 warnings |
| Lint | `npm run lint` | ✅ 0 problems |
| Unit tests | `npm test` (Vitest) | ✅ 24/24 — geo, search, data validation, storage |
| Build | `astro build` | ✅ 190 HTML pages + 404, sitemap, robots |
| E2E desktop | `playwright --project=desktop` | ✅ 26/26 |
| E2E iPhone 13 profile | `--project=iphone` | ✅ 26/26 |
| E2E Pixel 7 profile | `--project=android` | ✅ 26/26 |
| Accessibility (axe, WCAG 2.1 AA, serious+critical) | `tests/e2e/a11y.spec.ts` | ✅ 11 pages on desktop and iPhone |

E2E coverage: RTL/LTR and lang, language switch, noindex + robots, 15 key pages load with no JS errors, 404,
map renders with fallback basemap and UNS marker, search + URL sync, group and distance filters, place
selection via URL with Google directions, saved places persist across reload, itinerary → my plan,
reorder, route link with waypoints, shared-plan import, straight-line labels and no rating markup.

## Not tested / limitations
- **Live basemap tiles**: the sandbox blocks `tiles.openfreemap.org`; tests deliberately use the fallback. The live style has not been seen in this environment.
- **Real devices**: mobile results use Chrome device emulation, not physical iOS Safari or Android phones.
- **Geolocation**: permission flow not automated.
- **Performance**: no Lighthouse run. Measured sizes: MapLibre 305 KB gz + worker 151 KB gz (loaded only with a map); page HTML 11–24 KB gz.
- **Screen readers**: no manual VoiceOver/TalkBack pass.
- **GitHub Actions**: run 49513152216 on commit 9421c38 passed both jobs (checks + Playwright on GitHub-hosted Ubuntu).
- `npm audit`: 4 moderate advisories in `css-what` (build-time dependency, not shipped to browsers).
