# 10 — Homepage after the hero (Deliverable 10)

The hero (للمدينة أُنسٌ آخر, the 3D terrain, identity, colours, opening motion and v3.1 performance work) stays as it
is. Everything below it is replaced. Today the home page continues with seven narrative chapters, a map aperture,
journeys and a closing; it is beautiful but delays value.

## Principles

1. **Value within one scroll of the hero.** A visitor who scrolls once must already see something to do.
2. **The cinema becomes a frame, not a gate.** The terrain may keep animating behind the first block, but content is
   never pinned behind scroll-driven scenes.
3. **Three blocks, then a footer.** Each block mirrors one section of the IA.
4. Respect reduced motion and low-end devices exactly as today.

## Proposed order

```
[ HERO — unchanged ]
  ↓ (a visible "ابدأ" / "Start" cue + the hero's last frame fading under block 1)

1. TODAY IN MADINAH  ─ اليوم في المدينة
   • One line: season name + today's date (e.g. "شتاء المدينة · الأربعاء")
   • 3 cards chosen by time of day: morning → Uhud / Madani breakfast; afternoon → Haram + As-Safiyyah;
     evening → Quba evening / Al-Mirbad.
   • Link: "كل ما يستحق" → Discover

2. COLLECTIONS ─ مختارات
   • Horizontal row of 5–6 collection tiles: Your first evening · Between two prayers · Taste of Madinah ·
     New this winter · With children · Day trips
   • Each tile: title, one-line promise, count of stops. No long text.

3. MAP PREVIEW ─ حولك
   • Static, lightweight preview (image or vector snapshot) centred on UNS with 5–7 pins and area names.
   • Two buttons: "قرب الأنس" (map ?near=uns) and "قربي الآن" (asks for location only on tap).
   • MapLibre loads only after tap, keeping the home fast.

4. YOUR VISIT ─ زيارتك
   • 3 plan cards (One day · Three days · With family) + one practical row: Airport · Train · Prayer times ·
     Emergency.

[ FOOTER — about, language, map attribution, data notes ]
```

## What is removed from home

- The seven "chapters" with data vignettes (content moves into place sheets and collections).
- The separate "journeys" and "closing" scenes (replaced by blocks 2 and 4).
- Any scroll-pinned section below the hero.

## Performance budget for the new blocks

- No additional JS on first load except a small script for time-of-day selection (can be done at build time per
  period, with a client tweak).
- Images: brand placeholders until licensed photos exist; lazy-loaded.
- Keep the v3.1 measurement scripts (`docs/perf/bench.cjs`) and compare before/after.
