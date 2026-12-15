# Research sources

Research date: 2026-12-15. Each place file lists its own sources; this page records the datasets and
references behind the project and what could not be verified.

## Property location
- Owner link `https://maps.app.goo.gl/43eEYwXBfxNkcTw76` → redirects to `https://www.google.com/maps/search/24.429980,+39.642516` (resolved 2026-12-15). Neighbourhood **Al Ihn (العهن)** from Overture division boundaries.

## Datasets
| Dataset | Use | Licence |
| --- | --- | --- |
| Overture Maps Places, release 2026-11-18.0 (S3 `overturemaps-us-west-2`) | candidate places, coordinates, websites | CDLA-Permissive 2.0 / ODbL parts |
| Overture Transportation segments, same release | walking routes, fallback basemap roads | ODbL |
| Overture Divisions, same release | neighbourhood of the property | ODbL |
| OpenStreetMap via Daylight v1.58 (nodes) | cross-checking names/coordinates | ODbL |
| OpenFreeMap / OpenMapTiles | basemap tiles at runtime | ODbL / CC-BY |

## Editorial and practical references (selection)
- Wikipedia (en/ar): Prophet's Mosque, Quba, Qiblatayn, Al-Baqi, Uhud, Seven Mosques, Hejaz Railway, Medina (history, climate).
- List Magazine guides (museums Nov 2026, food Nov 2026, cafés Dec 2026, markets Mar 2025).
- Visit Madinah portal (Quba Walking Trail, King Fahd Quran Complex), Visit Saudi (Hejaz Railway Museum).
- Official sites of operators listed on each place page (restaurants, malls, pharmacies, hospitals, fuel, banks).
- Saudi Gazette 2025-05-05 (911 centre in Madinah), 2026-03-30 (Madinah Buses 15 routes).
- Siasat 2025-01-05 and HalalBooking (Rawdah booking via Nusuk). Wego, updated 2026-10-12 (Haramain railway).
- Gulf News 2023-04-17 (emergency numbers), Gulf News (bus suspension in Hajj), Okaz 2025-06-15 and Bayut (Quba Walkway).
- Sabq 2018-08-08 (Madinah Heritage Quarter), Arab News (date harvest season, Al-Faqir Well reopening 2024).

## Known gaps and cautions
- **Images**: Wikimedia Commons APIs were unreachable from the build sandbox; no photos are licensed yet. All places use brand placeholders.
- **Opening hours, prices, phone numbers**: intentionally not published unless an official source states them.
- Overture contains generic geocodes (e.g. 24.46728, 39.60642) — places at those points were moved to draft or re-sourced.
- One source (Okaz) gives the Quba avenue as "30 km"; other sources give ~3 km, which we use.
- `wmn.gov.sa` was linked but not fetched; etiquette and accessibility notes are general guidance.
- Ramadan/Hajj 2027 dates are approximate and must be confirmed with the Umm al-Qura announcement.
- 14 places are `needs-verification`, 43 `partially-verified`, 15 `verified` (see `npm run validate`).
