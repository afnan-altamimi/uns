# Decision log

| # | Date | Decision | Why |
| --- | --- | --- | --- |
| 1 | 2026-12-15 | Astro static site, TypeScript, zod | Fast, SEO-friendly, no server costs; build fails on bad data |
| 2 | 2026-12-15 | Arabic default at `/`, English at `/en/` | Primary audience; brief requires Arabic-first RTL |
| 3 | 2026-12-15 | MapLibre GL + OpenFreeMap | Open source, no API key, no cost; swappable via env var |
| 4 | 2026-12-15 | Bundled offline fallback basemap (Overture roads) | Map still works if the free tile host is down or blocked |
| 5 | 2026-12-15 | One JSON file per place, authored by scripts | Reviewable diffs, reproducible data, automatic validation |
| 6 | 2026-12-15 | Straight-line by default; walking only from network routes ≤ 1.5 km | Brief forbids presenting straight-line as road distance |
| 7 | 2026-12-15 | No driving times; link to Google Maps directions | We cannot verify traffic-dependent times |
| 8 | 2026-12-15 | localStorage for saved places and plan; share via `?stops=` | No accounts, no personal data collection |
| 9 | 2026-12-15 | No photos until licensed; brand placeholders | Legal imagery only |
| 10 | 2026-12-15 | `noindex` unless `PUBLIC_ALLOW_INDEXING=true` | Previews must not be indexed; production needs owner approval |
| 11 | 2026-12-15 | Self-hosted fonts (Fontsource) | Privacy and performance; no Google Fonts requests |
| 12 | 2026-12-15 | `aliat-al-madinah-dates` kept as draft | Coordinates look like a generic geocode |
| 13 | 2026-12-15 | Quba Walkway pinned at computed midpoint (`derived`) | No reliable entrance coordinate; explained on the page |
| 14 | 2026-12-15 | Playwright with system Chrome; tests block tile host | No browser download; deterministic offline tests |
| 15 | 2026-12-15 | Visual redesign v2: editorial/cinematic direction, Alexandria display type, new tagline للمدينة أُنسٌ آخر | Owner's new creative direction; scope, data and features unchanged |
| 16 | 2026-12-15 | Generative place artwork instead of flat placeholders | Elevated look without unlicensed photos |
| 17 | 2026-12-15 | Production on GitHub Pages at /uns/, repo made public by the owner, deploy from `gh-pages` via CI | Owner wanted the same setup as the personal site; free plan has no Pages for private repos |
| 18 | 2026-12-16 | Hide 28 Overture-only places whose location no second source confirmed; fix Swiss Butter, Bahrya, As-Safiyyah from Google-derived listings | Owner reported wrong map positions; owner chose hide-until-confirmed. List in `scripts/authoring/run_all.py` (UNCONFIRMED) |
| 19 | 2026-12-16 | Immersive v3 home: native-scroll scenes (`--p`), three.js terrain from SRTM (AWS Terrain Tiles), no GSAP | Owner's immersive redesign brief; scroll is never hijacked, one less dependency, three.js lazy-loaded only with WebGL2 and no reduced-motion |
| 20 | 2026-12-16 | Readex Pro replaces Alexandria/Reem Kufi; text wordmark + location-mark icon replace the arch emblem | Brief: new contemporary type and wordmark, no decorative arches; Readex covers Arabic and Latin with a width axis for motion |
| 21 | 2026-12-16 | Data vignettes instead of photos in the chapters | No licensed photos; brief forbids fabricated imagery. Vignettes are drawn from real roads and true bearing to UNS |
| 22 | 2026-12-16 | Hero performance pass (v3.1): on-demand rendering, CSS ground pulse, screen-space-error LOD tiles, worker-built geometry, pre-draped roads.bin, adaptive resolution / 30 fps / still fallback, eased scroll progress | Owner kept the v3 look but found it slow; see PERFORMANCE.md for the measured before/after |
| 23 | 2026-12-16 | Rebuild after the hero: three sections (Discover, Map, Your visit), outings as one way to discover (not the only one), one search over everything, services only on the map | Owner approved the research study (`docs/research/`) and delegated execution; old pages forward to the new ones |
| 24 | 2026-12-16 | Place `layer` (discover / map / visit / internal) instead of deleting records; `internal` is kept but not built | Owner asked to keep old data internally; the DB evaluation decides each layer (`scripts/authoring/curation.py`) |
| 25 | 2026-12-16 | "Suits now" uses editorial `when` tags, labelled as such, never opening hours | Hours are not verified for most places; never fabricate |
| 26 | 2026-12-16 | Static SVG route sketches (major Overture roads) instead of a map on home and outing pages | Keeps the hero fast (no MapLibre on home) while still showing where things are |
| 27 | 2026-12-18 | Real photos from Wikimedia Commons only, self-hosted as AVIF/WebP; each one checked to show the same place; no social-media or stock substitutes | Owner wants real photos of each place; Commons gives a clear reuse licence and attribution, social posts do not. Places without a verified photo show a typographic tile |
| 28 | 2026-12-18 | Image search and download run in GitHub Actions (`image-jobs` branch → `image-candidates` / `image-assets`) | The sandbox cannot reach Wikimedia; owner approved running the job |
| 29 | 2026-12-18 | Discover as photo rows by theme (theme pages replaced by #35), search draws results on the client | Brief: visual, simple, no jargon; keeps the page light (~20 KB gzip) |
| 30 | 2026-12-18 | Year-round guide: seasons and events only as a dated, auto-hidden block on Your visit | Brief: the guide must stay true all year |
| 31 | 2026-12-18 | Hero 420→300svh (phones 250svh); phones dispose WebGL after 20 s off screen; prefetch on hover | Brief: the opening must not delay the content; iPhone memory |
| 32 | 2026-12-18 | Wider licensed sources: Commons text + geo search, Openverse, and flat views cut from CC BY-SA 360° street-level panoramas (`equirect` in `selection.json`) | Owner: don't stop at Commons. 360° Mapillary uploads on Commons were the only licensed photos of As-Safiyyah; venue/social photos are not reusable without permission |
| 33 | 2026-12-18 | Labelled illustrations (`dish-*`, `farm-*`): a real CC photo of what a venue serves, shown only where the venue has no photo, always marked "صورة توضيحية" with a caption | Owner did not want dark name tiles to dominate; never presented as the venue itself |
| 34 | 2026-12-18 | Creators' TikTok clips on place pages through TikTok's official Embed Player, loaded only on tap | Real visuals of venues without reusable photos; embedding is what TikTok offers for reuse; no third-party request until the visitor asks |
| 35 | 2026-12-18 | Themes are filters inside Discover (`/discover/?t=<theme>`); `/discover/<theme>/` forwards there | Owner: no separate page per theme, keep three sections |
| 36 | 2026-12-18 | Season/events folded into a closed "extra" item at the end of Your visit | Owner: no prominent winter/season presence |
| 37 | 2026-12-18 | Performance is measured on the deployed site by `docs/perf/live.cjs` in Actions (Android Chromium with 4× CPU + iPhone WebKit), not only by tests | Owner: passing tests do not mean fast |
| 38 | 2026-12-19 | Illustrations (`dish-*`, `farm-*`) removed; decision 33 reversed | Owner: no generic images; every image must show the place |
| 39 | 2026-12-19 | Dining picks need a Google-derived pin plus at least two independent signals; ratings kept in research notes, not published | Owner: no invented ratings or prices; quality over count |
| 40 | 2026-12-19 | Venues without a licensed photo lead their page with official/creator TikTok embeds (tap to load) and link their Google Maps page and official account | Copying Google/Instagram photos is not allowed; embedding is the platforms' reuse route |
| 41 | 2026-12-19 | Restaurants and cafés may use the venue's own official marketing photos from its public website, menu platform or link page, credited and with the source kept; removed on request. Not photos by private individuals, nothing behind a login | Owner: Saudi market and local context; image policy must not block the guide; TikTok oEmbed no longer returns thumbnails |
| 42 | 2026-12-19 | The owner's final list of 83 places is the only Discover content, in six groups (`src/data/curated.json`, generated by `scripts/authoring/curated.py`); everything else stays on the map or internal. Home shows the 8 «مختارات الأنس», then the six groups; four plans (first visit, one day, three days, family) use approved places only | Owner brief "Final Curated City Guide" |
| 43 | 2026-12-19 | Official tourism photos (Visit Madinah, Visit Saudi) of the place itself may be used, credited, source kept; places get 2–4 extra photos as `<id>--gN` in `selection.json`, shown as a gallery on the place page | Owner: real photos from official and marketing sources, cover plus gallery |
| 44 | 2026-12-20 | Editorial refinement: visible copy is written for guests only. No methodology, sources lists, verification dates, data-source or terrain notes, disclaimers ("we haven't tried it") or seasonal/event content anywhere visible. Licence attribution lives once on About ("Credits") and as one muted photo credit line per place page. Distances are marked briefly ("نحو" / "· بخط مستقيم"). Copy for the 78 published places lives in `scripts/authoring/editorial.py`, applied last by `run_all.py`. Group titles: وجهات، معالم، تجارب مختلفة، تسوق، مطاعم، قهوة وحلى. Logo, product and signpost photos dropped. Supersedes #30 and #36 | Owner brief 2026-12-20 "Editorial & Luxury UX Refinement" (full authority) |
