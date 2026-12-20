# Project status

_Last updated: 2026-12-20 · branch `develop` · Phase One_

## Done
- 2026-12-20 Editorial & luxury refinement (DECISIONS 44): all guest-facing copy rewritten AR/EN (`scripts/authoring/editorial.py` for the 78 places; UI, home, visit, essentials, outings, plans, about, 404); technical, sources, verification, disclaimer and seasonal content removed; lean footer; group titles shortened; home group mosaic with a large lead tile; first card of each rail featured larger on desktop; weak photos (logos, product bags, signposts) dropped. Restore point: branch `archive/v5.1-before-editorial`.
- 2026-12-19 Final curated city guide: Discover = owner's 83-place list in six groups (78 published, 5 unresolved and kept out: Zaman Sitti, Yasmin Al-Jabal, Al-Mihrab dates market, Sense, Najd). 27 places added in `scripts/authoring/curated.py`. Home: hero, 8 UNS picks, six group tiles, map entry. Map: six group filters + "other" + services. Four plans. Photos for 55 places (+25 gallery photos) incl. Visit Madinah / Visit Saudi official photos. Restore point: branch `archive/v5.0-before-curated`.
- **Venue official photos** (owner decision 2026-12-19, DECISIONS 41): photo policy now allows a venue's own
  marketing photos from its website, menu platform or link page, credited on the place page. First 7 venues:
  Redston, Zaitoon Taiba, Chopper, Kiffa (Quba and Ring Road), Tyam, The View. Candidates come from the
  `venue-candidates` job on `image-jobs` (`scripts/venues/`). TikTok oEmbed no longer gives thumbnails (route
  dropped); delivery apps (HungerStation) refuse automated access; no private or login-gated APIs.
- **Dining study** (owner message 2026-12-19, full authority): about 130 restaurants, cafés, bakeries and sweet
  shops studied (`docs/research/dining-2026-12.md`); 26 new picks + 3 map-only venues in `scripts/authoring/dining.py`,
  each with a Google-derived pin, what to order, best time, vibe, Google Maps link, official account and creator
  videos (tap to load, shown first when there is no photo). New `order` field. Illustrations removed. The coffee
  theme now covers sweets.
- **Second visual pass** (owner message 2026-12-18 11:02Z, full authority): Discover is one page whose themes are
  filter chips (`/discover/?t=<theme>`, old `/discover/<theme>/` forwards); wider licensed photo search (Commons
  text/geo, Openverse, views cut from CC BY-SA 360° panoramas: As-Safiyyah facade, Wadi al-Jinn); labelled
  illustrations (`dish-*`, `farm-*`) for venues with no photo of their own; creators' TikTok clips on place pages
  through TikTok's official player, loaded only on tap; light typographic tiles instead of dark ones; season block
  folded into a closed "extra" item; first Discover rows load eagerly; per-card backdrop blur removed (WebKit
  scrolling). Deployed-site performance measured in Actions (`docs/perf/live.cjs`, results on branch
  `perf-results`, summary in PERFORMANCE.md).
- **Visual content and customer-experience overhaul** (owner brief 2026-12-18, full authority): real licensed
  photos (Wikimedia Commons, each checked by eye to show the right place; source, author and licence in
  `src/data/generated/images.json` and on each place page) for the main landmarks; Discover reorganised as photo
  rows by theme (not to miss, experiences, restaurants, coffee and breakfast, families, nature and views, shopping,
  historic and sacred) and one search; photo-first cards with save and
  "on the map" in place; place pages lead with the photo, sources folded into "Details and sources"; outings are
  called experiences and show stop photos; "my outing" is "my plan"; map list and card show photos and one
  Directions button; home after the hero is three photo blocks with no dates; year-round content (winter wording and
  the winter collection removed; the season block on Your visit is last and date-gated). Hero shortened (300svh,
  phones 250svh), "Start with the places" link, phones release WebGL after 20 s off screen, hover prefetch.
  Restore point: branch `archive/v4.0-before-visual`. Image pipeline: see CONTENT_GUIDELINES "Photos".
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
See [ROADMAP.md](ROADMAP.md). Main items: own photos for venues that still only have an illustration or videos (restaurants, cafés, markets, Maqsad Quba, Al-Hayy, Social Farm, Jabal Ayr), field verification of 14 places, opening hours from
official sources, more places near UNS, contact channel.

28 places are hidden as drafts until a second source confirms their location (see `UNCONFIRMED` in `scripts/authoring/run_all.py`, decision #18). Overture business points proved unreliable; confirm new places against a Google-derived listing or OSM before publishing.

Production: https://afnan-altamimi.github.io/uns/ (GitHub Pages, auto-deploy from `main`, noindex). See DEPLOYMENT.md.

## Needs the owner
- Approval before a domain, indexing, or a paid map provider. Pushing to `main` deploys to production.
- Decision on a corrections/contact channel.
- Photos for the venues whose own public pages show none (the owner can send any she has).

## How to continue
Read `CLAUDE.md`, run the checks listed there, and keep `TEST_REPORT.md` honest after each change.
