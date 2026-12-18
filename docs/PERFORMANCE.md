# Home hero performance (scenes 01–03)

Owner request 2026-12-16: keep the v3 hero exactly as it looks, make it fast and smooth (60 fps where the
device can), with fallbacks for weaker devices. Only the hero was changed; the sections below it were not.

## What was slow (measured on v3.0, commit d20ee45)
1. **It never stopped drawing on scene 03.** The UNS ground pulse was animated in WebGL, so once the camera
   reached UNS the whole terrain was redrawn every frame while the visitor read: ~1 s of CPU per second in the
   test browser, and constant GPU/battery use on phones.
2. **Pixel cost.** Full-screen shader at up to 2× (desktop) / 1.5× (phone) resolution with no adaptation; the
   fragment shader computed six screen-space derivatives per pixel.
3. **Main-thread start-up work.** 1.2 MB of road GeoJSON fetched and parsed, 23k heights sampled, the mesh and
   normals built on the main thread: 4–8 long tasks (up to ~320 ms) right while the tagline animates.
4. **Style work while scrolling.** `--p` was written on the whole section (every descendant restyled each
   frame), position reads and writes were interleaved across 11 tracked sections, and the sky glow was a
   full-screen gradient repainted on every scroll frame.
5. **Stepped camera.** The camera jumped with each mouse-wheel notch: ~74 % of frames during wheel scrolling
   showed no movement, followed by a jump.

## What changed (v3.1)
- **Render on demand only.** One `requestAnimationFrame` loop eases scroll progress; the 3D scene renders only
  when that value changes. The ground pulse is now a CSS animation positioned from the 3D projection, so an idle
  scene costs no WebGL frames. Rendering stops when the hero is off screen or the tab is hidden.
- **Terrain LOD.** The grid is split into tiles that share one vertex buffer; each tile has 3 levels (full, ½, ¼)
  chosen by **screen-space error** (a coarser level is used only when its worst height error projects below
  0.6 px), so ridgelines such as Uhud keep full detail. Tiles outside the view are frustum-culled and drawn
  front-to-back. Edge skirts prevent cracks between levels. Phones use 16 larger tiles (fewer draw calls).
- **Off-main-thread build.** A Web Worker decodes the DEM (OffscreenCanvas) and builds positions, normals (same
  area-weighted method as three.js) and indices; the main thread only uploads. Roads are pre-draped into
  `public/terrain/roads.bin` (136 KB, int16 metres) by `scripts/terrain/build_roads_bin.py` instead of parsing
  GeoJSON in the browser. Shaders compile in parallel where `KHR_parallel_shader_compile` exists.
- **Adaptive quality.** The v3.0 resolution is the ceiling. Frame time is measured on consecutive rendered
  frames; if it stays above ~21 ms the resolution steps down (to 0.75× at least), then the 3D layer switches to
  a steady 30 fps; only if even that fails does the page fade to the still relief. Known weak GPUs start at 1×.
- **Cheaper shader, same output.** One derivative for the contours and one for the rings (same line widths);
  ring maths skipped until the rings are revealed.
- **Scroll path.** `--p` goes only to the layers that use it; scroll reads are batched before writes; the sky
  glow is a separate layer whose opacity changes on the compositor; the hidden still image is removed from
  rendering once the 3D view is in; the scroll cue animation pauses once it has faded.
- **Memory.** CPU copies of GPU buffers are released after upload; the DEM canvas and worker are dropped; all
  GPU resources are disposed on page hide and on fallback; WebGL context loss falls back to the still image.

## Before / after (same machine, same browser, same scripts)
Headless Chromium with **SwiftShader** (software WebGL: no GPU in the sandbox), median of 3 runs.
`docs/perf/bench.cjs` scrolls the whole hero in 8 s (one step per frame), then sits on scene 03 for 4 s,
then sits below the hero for 4 s. Raw data: `docs/perf/hero-*.json`.

| Metric | Desktop 1440×900 @2× before | after | Phone 390×844 @3×, CPU 4× slower, before | after |
| --- | --- | --- | --- | --- |
| Page frame rate while scrolling | 4.6 fps | 28 fps | 28.6 fps | **55.2 fps** |
| 3D frames rendered per second while scrolling | 4.6 | 17 | 28.5 | 41.2 |
| Frames slower than 25 ms | 97 % | 63 % | 86 % | **8 %** |
| Median / p95 frame time | 217 / 250 ms | 33 / 67 ms | 33 / 50 ms | 17 / 33 ms |
| WebGL draws per second, idle on scene 03 | 78 | **0** | 357 | **0** |
| CPU per second, idle on scene 03 | 1026 ms | **0.9 ms** | 950 ms | **1.4 ms** |
| CPU per second, below the hero | 15.5 ms | 0.1 ms | 77 ms | 0.5 ms |
| Main-thread blocking during load (long tasks > 50 ms) | 567 ms | **89 ms** | 617 ms | 501 ms |
| Longest task during load | 294 ms | 95 ms | 284 ms | 382 ms* |
| Time until the 3D scene is ready | 0.99 s | 0.79 s | 1.72 s | 1.66 s |
| JS heap after load | 7.9 MB | 3.9 MB | 6.5 MB | 4.3 MB |
| Data uploaded to the GPU | 3.07 MB | 1.98 MB | 1.04 MB | 0.80 MB |

\* parsing the three.js chunk on a 4×-slowed CPU; unchanged by this work.

**Same resolution, adaptation off** (`?terrain=max`): desktop 5.1 fps (was 4.6), phone 28.6 fps (was 28.5).
In a software renderer the cost is almost entirely pixels, so at the identical pixel count the frame rate is
about the same; the gains in the table come from rendering less often, from resolution adaptation and from
the main-thread work removed. On real GPUs the pixel cost is far lower, so most capable devices are expected to
stay at full resolution; this could not be measured here.

**Mouse-wheel continuity** (`docs/perf/wheel.cjs`, 25 wheel notches at 1280×720 @1×): frames with no camera
movement inside the motion went from **74 % to 0.9 %**; the largest single jump fell from 0.0435 to 0.025–0.031 of
the hero (p95 0.0434 → 0.0225).

**Visual identity**: screenshots at five scroll positions, v3.0 vs v3.1 at the same resolution: mean pixel
difference 0.4–2.1 out of 255 (renders are deterministic: v3.0 vs itself differs by < 0.1). The one visible
difference is the UNS ground pulse, which is no longer partly hidden by the terrain.

## Measuring on a real phone
Open `https://afnan-altamimi.github.io/uns/?terrain=debug`: a small panel shows page fps, 3D fps, the current
resolution and draw calls.

## After the guide rebuild (2026-12-16)
Same bench, same sandbox, live v3.1 (`b7d269d`) vs the rebuild, 2 runs each (`docs/perf/rebuild-before.txt`,
`rebuild-after.txt`). The hero code is unchanged; the home no longer carries the chapters, the map aperture or the
closing scene.

| Profile | Metric | v3.1 live | Rebuild |
|---|---|---|---|
| desktop dpr2 | terrain ready | 1085 ms | 994 ms |
| desktop dpr2 | load blocking time | 204 ms | 155 ms |
| desktop dpr2 | scroll fps (SwiftShader) | 23 | 20.2 |
| iPhone dpr3, CPU ×4 | terrain ready | 2096 ms | 1434 ms |
| iPhone dpr3, CPU ×4 | scroll fps | 46.1 | 51.1 |
| iPhone dpr3, CPU ×4 | jank frames | 32.9 % | 17.4 % |
| both | GL draws when idle / past the hero | 0 | 0 |

Scroll fps on desktop moves within run-to-run noise on the software renderer; the rest is unchanged or better.

## Deployed site (2026-12-18, `docs/perf/live.cjs` in GitHub Actions against https://afnan-altamimi.github.io/uns/)
Runs on a GitHub runner: Android = Chromium, Pixel 7 profile, CPU 4× slower, ~9 Mbps / 60 ms; iPhone = WebKit,
iPhone 14 profile. Neither has a GPU, so WebGL and compositing are software-rendered: absolute scroll numbers are
pessimistic, compare runs with each other. Raw data on branch `perf-results`. Baseline = commit f678c32.

| Measure | Android before → after | iPhone (WebKit) before → after |
| --- | --- | --- |
| Home, cold: largest paint (two runs) | 1.36 / 1.28 s → 1.03 / 1.27 s | 3.7 / 2.4 s → 3.4 / 1.3 s |
| Discover: photos in view loaded at load | 7/7 → 7/8 | 2/7 → 3/8 |
| Discover scroll: fps / frames > 33 ms | 60 / 0 → 60 / 0 | 22–27 / 70–87 → **32–34 / 9–11** |
| Plain text page scroll on the same runner (ceiling) | 60 | 34–36 |
| Home (hero) scroll fps (software WebGL) | 44 → 45 | 7.5 → 8 (hero stayed 3D: see fix below) |
| Tap → next frame: save / search / map chip | 55 / 44 / 231 → 50 / 41 / 244 ms | 93 / 78 / 148 → 34–117 / 38 / 133 ms |
| Section change: Discover→Map / Map→Visit / Visit→Discover | 0.50 / 1.56 / 0.43 → 0.47 / 1.53 / 0.40 s | 0.20 / 0.52 / 0.23 → 0.15 / 0.35–0.48 / 0.19–0.26 s |
| Place page images | 557 → 366 KB (720 px size) | — |
| Map: main-thread blocking during load | 1.45 s (MapLibre compile + software GL) | — |

"After" = commit 375941a. Discover on WebKit now scrolls at the runner's own ceiling for a plain page. The map's
load cost and the Map→Visit change are MapLibre parsing and drawing on a CPU-only runner; on phones with a GPU this
is much smaller, and the map is the only page that loads it.

**Hero fix found by this run:** on WebKit without a GPU the hero drew at ~8 fps but never fell back to the still
image, because the adaptive loop ignored any frame interval over 120 ms as "idle". The limit is now 400 ms
(idle gaps are still excluded by the reset when nothing changes). `bench.cjs`, same machine, one run each,
before → after: desktop scroll 26.4 → 25.6 fps, phone 53.9 → 52.7 fps, idle and past-hero draws 0 → 0 (noise);
devices drawing faster than 8 fps are unaffected. A second rule sends a device still under ~12 fps after its first
12 frames straight to the still image instead of stepping down for several seconds (bench after: desktop 24.2 fps,
phone 53.7 fps, both still 3D, so the rule does not touch them). Live re-run after deploy fabdf91: WebKit now
switches the hero to the still image (`heroMode: still`), Discover on WebKit 38–40 fps, Android hero scroll 50 fps.

Changes from these numbers: the first two Discover rows load their first three photos eagerly (WebKit left them
lazy); per-card `backdrop-filter` blur removed (dozens of blur layers per page cost WebKit scrolling); a 720 px
image size for phone cards (was 960); TikTok players load only on tap. The run now also records a plain-page
scroll on each engine (calibration for the runner) and which hero mode ran (3D or still).
