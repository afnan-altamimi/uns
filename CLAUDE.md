# CLAUDE.md — working rules for this repository

UNS Residence (سكن الأنس) Madinah visitor guide. Read `docs/PROJECT_STATUS.md` first.

## Hard rules (from the owner)
- Work on `develop`. `main` is production (GitHub Pages, auto-deploy, owner-approved 2026-12-15); only push to `main` what the owner approved. The repo is public by owner choice.
- Phase One only: brand, guide, map. No booking, prices, apartment details or photos; never imply the property takes reservations.
- Never fabricate places, hours, prices, ratings, reviews, phone numbers or images. Unknown fields stay empty.
- Never claim UNS or its owner visited or tested a place. Do not copy descriptions from other sites.
- Approximate or straight-line distance is marked briefly next to the number ("نحو", "· بخط مستقيم"). Walking appears only from `walking.json` network routes.
- Visible copy is for guests: no methodology, source lists, verification dates, tech/data notes, disclaimers or seasonal content (owner 2026-12-20, DECISIONS 44). Licence credits: About → Credits, plus one photo credit line per place. Place copy: `scripts/authoring/editorial.py`.
- No secrets in the repo; public config via `PUBLIC_*` env vars. No paid services or subscriptions without approval.
- Builds are `noindex` unless `PUBLIC_ALLOW_INDEXING=true` (production, owner-approved).
- Owner communication in Arabic; code, docs and commits in English.

## Data
- One JSON file per place in `src/data/places/`, validated by `src/lib/schema.ts` + `validatePlaces()`.
- `id === slug`, at least one source with an `accessed` date, `lastVerified`, `verificationStatus`.
- Places were authored with `scripts/authoring/*.py`; `python scripts/authoring/run_all.py` regenerates all JSON. Edit the script, not only the JSON, or the next regeneration loses the change. New destinations live in `destinations.py`; layers, `when` tags, social links and status overrides for existing places in `curation.py`; the 3 plans in `plans.py`.
- Three sections only: Discover, Map, Your visit (`src/config/navigation.ts`). Place `layer`: discover (promoted), map (map + search), visit, internal (kept, not built). Services appear only on the map.
- Hand-authored guide content: `src/data/{outings,tastes,collections,seasons}/*.json`, validated by `src/lib/guide-core.ts` (`npm run validate`). Old itineraries are archived in `src/data/_archive/`.
- Walking routes: `python scripts/routing/walking_routes.py <overture-segments.parquet>`.
- Photos: real photos of the same place only: freely licensed photos, or a venue's own official marketing photos from its public website, menu platform or link page (owner decision 2026-12-19; see CONTENT_GUIDELINES "Photos"). Chosen in `src/data/images/selection.json`, built by `scripts/images/build.py` in Actions on the `image-jobs` branch (the sandbox cannot reach Wikimedia), served from `public/images/places/`, manifest `src/data/generated/images.json`. Places without a photo show a typographic tile.
- Home terrain (v3): `python scripts/terrain/build_terrain.py` (needs pillow + numpy) fetches SRTM Terrarium tiles from AWS and writes `public/terrain/*` and `src/data/terrain/*`. Home scenes live in `src/components/immersive/`; scroll progress in `src/scripts/immersive/scroll.ts`. After changing roads or the DEM run `python scripts/terrain/build_roads_bin.py` (writes `public/terrain/roads.bin`).
- Hero performance: read `docs/PERFORMANCE.md` before touching `terrain*.ts`; re-run `docs/perf/bench.cjs` against before/after builds and compare.

## Before committing
`npm run validate && npm run check && npm run lint && npm test && npx astro build && npx playwright test --trace off`

## Stack notes
- Astro 7 static, routes in `src/pages/[...lang]/` with `langPaths()`; Arabic at `/`, English at `/en/`; `trailingSlash: 'always'`.
- Home: no scroll hijacking; scenes read a CSS `--p` set from native scroll. three.js terrain loads only with WebGL2, no reduced motion and not on low-end devices; otherwise a still relief is shown.
- MapLibre GL 6 is lazy-loaded; worker set via `?url` import + `setWorkerUrl`. Arabic shaping is native (no RTL plugin).
- Basemap: OpenFreeMap (no key) with offline fallback `public/map/fallback-style.json` + Overture roads.
- Playwright uses system Chrome (`channel: 'chrome'`); tests block the tile host to exercise the fallback.
