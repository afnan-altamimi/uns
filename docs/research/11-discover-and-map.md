# 11 — Discover and Map concept (Deliverable 11)

## Discover

**One page, one list, one search.** Restaurants, cafés, heritage, experiences and shopping become values of a filter,
not pages.

### Layout (mobile first)

```
[ ابحث: مكان، أكلة، أو حي…            ]
[الآن] [مع العائلة] [قرب الأنس] [نوع ▾]        ← one scrollable chip row
─────────────────────────────────────
مختارات   ← horizontal collections
─────────────────────────────────────
النتائج (12)                           [عرض على الخريطة]
┌ outing card ┐
┌ place card  ┐  (one line why · time · distance · tags)
…
```

### Card system (avoid "similar cards")

Three distinct card types, by what the thing is:

| Type | Visual cue | Shows |
|---|---|---|
| **Outing** | Wide card, numbered stops | Stops, duration, best time, family, booking |
| **Place** | Compact card | One-line why, distance, open-hours confidence |
| **Taste** (dish/product) | Text-led card with a small motif | What it is, where to try (2–3 links) |

### Search

- Client-side, over a prebuilt index of names, aliases (Arabic, English, transliterations), dishes, areas and tags.
- Arabic normalisation (alef forms, ta marbuta, ya/alef maqsura, diacritics) so "المربد" = "مربد" = "Mirbad".
- Empty result → suggest the nearest collection, never a dead end.

## Map

### Defaults

- Centre on UNS (24.429980, 39.642516) at a zoom showing Quba, King Fahd Park and Al-Ihn. "Near me" re-centres on the
  visitor after permission.
- Only **recommended** places shown by default. Services appear when the *services* toggle is on, as small grey icons.
- Area clusters at low zoom: Haram, Quba, Uhud, Al-Mughaisilah/Al-Hay, King Fahd Park/Al-Ihn, Al-Aziziyah, Jabal Ayr.

### Place sheet

Bottom sheet on mobile, side panel on desktop. Same content as Discover's place sheet (see 05). Primary action:
**Directions** (opens Google or Apple Maps with coordinates). Secondary: Save, Add to outing.

### Build an outing

1. Tap "+ add" on 2–4 places.
2. The sheet orders them (nearest-neighbour from the start point; walking only when `walking.json` has a route,
   otherwise straight-line labelled as such).
3. "Open route" hands off to Google Maps with waypoints. No in-app turn-by-turn.

### "Now" mode

- Filters to places with **verified** hours that are open in the next 60 minutes, plus today's season events.
- Places with unverified hours appear in a second group labelled "hours not confirmed".

### Technical notes (for implementation)

- Keep MapLibre lazy-loading, the offline fallback style and the Overture road layer.
- Clusters via MapLibre's GeoJSON `cluster` option; area labels from a small static GeoJSON.
- The home map preview is a static image rendered at build time (no MapLibre on home).
