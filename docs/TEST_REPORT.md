# Test report

## Second visual pass — 2026-12-18 (development sandbox + deployed site from GitHub Actions)
- `npm run validate` OK (22 places with their own licensed photo, 8 labelled illustrations, 33 with a light
  typographic tile, video badge where clips exist). `astro check` 0 errors, ESLint clean, 32 unit tests pass.
- Playwright: 177 tests pass on desktop, iPhone and Android profiles (new/changed: theme chips filter in place,
  old theme URLs forward to `?t=`, illustration label and tap-to-load TikTok player). axe: no serious violations
  (theme chips use `aria-current`).
- Every new photo and every 360° view was looked at; mobile and desktop screenshots of Discover, place pages,
  Your visit and the map were reviewed.
- Deployed-site performance (Android Chromium 4× CPU and iPhone WebKit): see PERFORMANCE.md "Deployed site".

## Visual and CX overhaul — 2026-12-18 (development sandbox, Node 22, Chrome via Playwright)
- `npm run validate` OK (20 built places with a licensed photo, 35 with the typographic tile; every photo has
  credit, licence, source page and ar/en alt). `astro check` 0 errors, ESLint clean, 32 unit tests pass.
- Playwright: 171 tests pass on desktop, iPhone and Android profiles (new: theme rows and pages, search with
  in-place save, card map/save buttons, year-round home, place page actions and folded sources, licensed photo
  with credit). axe: no serious violations on the audited pages.
- Every published photo was looked at to confirm it shows the named place (contact sheets from the image job).
- Not measured on real iPhone hardware; hero changes are length, a skip link and freeing WebGL on phones
  (the rendering code in `terrain*.ts` is unchanged, so the v3.1 numbers in PERFORMANCE.md still apply).

## Guide rebuild — 2026-12-16 (development sandbox, Node 22, Chrome via Playwright)
| Check | Result |
| --- | --- |
| `npm run validate` | ✅ data OK (85 records: 55 built, 30 draft or internal · 7 outings · 3 tastes · 7 collections · 1 season) |
| `npm run check` | ✅ 0 errors, 0 warnings |
| `npm run lint` | ✅ 0 problems |
| `npm test` | ✅ 32/32 (new `tests/unit/guide.test.ts`: guide references, validators, Discover types, date windows) |
| `astro build` | ✅ 184 pages |
| Playwright (desktop, iPhone 13, Pixel 7) | ✅ 162/162: page smoke tests, 8 old URLs forwarding, Discover search/chips/refinements/collections, outing route + copy to my outing, map type/distance/"suits now"/services/near UNS, saved, plans, axe on 12 pages × 3 profiles, hero tests and the new after-hero blocks |
| Hero benchmark | unchanged or better, see PERFORMANCE.md "After the guide rebuild" |
| Mobile overflow check (390 px) | no horizontal scroll on home, Discover, outing, Your visit, map, place |

## v3 immersive redesign — 2026-12-16 (development sandbox, Node 22, Chrome via Playwright)
| Check | Result |
| --- | --- |
| `npm run validate` | ✅ data OK (44 published places, 28 hidden drafts) |
| `npm run check` | ✅ 0 errors, 0 warnings |
| `npm run lint` | ✅ 0 problems |
| `npm test` | ✅ 24/24 |
| `astro build` | ✅ 135 pages |
| Playwright (desktop, iPhone 13, Pixel 7) | ✅ 132/132, including axe on 11 pages × 3 profiles and the new `tests/e2e/immersive.spec.ts` (7 × 3): one h1 + skip-to-map, native scroll drives `--p` (no hijack), reduced motion → still scene, no WebGL → still scene, 7 chapters linking to live place pages with straight-line labels, exploration opens the real map, journeys/closing links |

Performance (local `astro preview`, so no network latency; Chromium with SwiftShader WebGL):
| Profile | FCP | LCP | CLS | Terrain ready |
| --- | --- | --- | --- | --- |
| Desktop 1440×900, `/` | 216 ms | 216 ms | 0 | 0.7 s |
| Mobile 390×844, 4× CPU slowdown, `/` | 452 ms | 868 ms | 0 | 1.6 s |
| Mobile, 4× CPU, `/en/` | 372 ms | 372 ms | 0 | 1.5 s |

Sizes (gzip): home HTML 95 KB (inline road vignettes), initial JS < 10 KB, three.js terrain chunk 134 KB (lazy, after first paint, only with WebGL2 and no reduced motion), MapLibre 303 KB (lazy, when the map scene is near), terrain data 122 KB (DEM + relief), fonts ≈ 226 KB.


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
