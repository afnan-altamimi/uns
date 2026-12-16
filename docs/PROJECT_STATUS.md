# Project status

_Last updated: 2026-12-16 · branch `develop` · Phase One_

## Done
- **Guide rebuild after the hero** (owner approval 2026-12-16, study in `docs/research/`): three sections only,
  **Discover** (`/discover/`: one search over outings, tastes and places; type chips; family / near UNS / near the
  Haram / free; time of day; collections), **Map** (`/map/`: Discover types + a separate services layer, near UNS
  (`?near=uns`) or near me (`?near=me`, asks only on tap), "suits now" from editorial `when` tags, add to my outing)
  and **Your visit** (`/visit/`: season programme, 3 ready plans, my outing, saved, practical info). 7 outings
  (`/outings/<id>/`, static route sketch, Google Maps route from UNS), 3 tastes, 7 collections, winter season.
  Home keeps the v3.1 hero and adds four short blocks (today's 3 picks by time of day, where to start, a static map
  preview, your visit). Old URLs forward (meta refresh). 12 new verified destinations; place pages show inside,
  part of outing, social links (credited, ads flagged), area-pin note, temporarily-closed badge. Restore point:
  branch `archive/v3.1-before-rebuild`. Hero benchmark unchanged (`docs/perf/rebuild-*.txt`).
- **Hero performance pass v3.1** (2026-12-16): same look, rendering only on demand, LOD terrain, worker build, adaptive quality; measured before/after in [PERFORMANCE.md](PERFORMANCE.md).
- **Immersive redesign v3** (owner brief 2026-12-16): scroll-driven home in seven scenes over real SRTM terrain (three.js, lazy), seven place chapters with data vignettes, aperture into the real map, itineraries, Uhud-skyline closing; Readex Pro type, text wordmark, location-mark icon. Still fallback for reduced motion, no WebGL or low-end devices. The v2 site is kept on branch `archive/v2-before-immersive`. See BRAND_GUIDELINES and DECISIONS #19–21.
- **Visual redesign v2** (owner brief 2026-12-15): editorial system, overlay header + full-screen menu, floating mobile tab bar, narrative home (hero → guide → explore mode → around UNS → highlights → table/coffee/experiences → plans → closing), refined section/place templates, premium map controls, markers, bottom sheet and place panel.
- Property coordinates verified from the owner's Google Maps link (24.429980, 39.642516, Al Ihn district).
- Brand identity: emblem, Arabic/English wordmarks (outlined), palette, type, icons, OG image, app icons.
- Bilingual site (ar default RTL, en LTR): Home, Discover, Map, Your visit, outings, plans, About, place pages, 404.
- Interactive map with clustering, search, filters, distance rings, list sync, URL state, directions, offline fallback basemap.
- Central place database: 85 records (55 built; the rest drafts or `layer: internal`, kept for reference) with sources and verification status; automatic validation.
- Walking-route estimates computed on the Overture road network.
- My plan (reorder, remove, share link, Google Maps multi-stop route) and saved places, stored locally.
- SEO: canonical, hreflang, OG, JSON-LD, sitemap; noindex + robots disallow on previews.
- Tests: unit, e2e on three device profiles, axe accessibility; GitHub Actions CI.
- Docs: this folder, README, CLAUDE.md.

## Planned / open (Phase One backlog)
See [ROADMAP.md](ROADMAP.md). Main items: licensed photos, field verification of 14 places, opening hours from
official sources, more places near UNS, contact channel.

28 places are hidden as drafts until a second source confirms their location (see `UNCONFIRMED` in `scripts/authoring/run_all.py`, decision #18). Overture business points proved unreliable; confirm new places against a Google-derived listing or OSM before publishing.

Production: https://afnan-altamimi.github.io/uns/ (GitHub Pages, auto-deploy from `main`, noindex). See DEPLOYMENT.md.

## Needs the owner
- Approval before a domain, indexing, or a paid map provider. Pushing to `main` deploys to production.
- Decision on a corrections/contact channel.
- Photos of Madinah the owner holds rights to (optional, would replace placeholders).

## How to continue
Read `CLAUDE.md`, run the checks listed there, and keep `TEST_REPORT.md` honest after each change.
