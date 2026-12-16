# 06 — Current database evaluation

All 73 places in `src/data/places/` were reviewed. **Nothing was deleted or edited**; this is a proposal. Decisions are stored in `docs/research/data/db-evaluation.json` and rendered by `scripts/research/db_eval.py`.

**Layer** says where a kept place would live in the new structure: `discover` = an editorial recommendation; `map` = shown on the map and in "near me" but not promoted as a recommendation; `visit` = practical info (Your Visit); `internal` = kept in the data, not published.

**Visible now**: `public` = on the live site; `hidden` = draft since 2026-12-16 (unconfirmed location).

## Summary

| Decision | Count |
|---|---|
| Keep | 24 |
| Improve | 10 |
| Replace | 1 |
| Needs verification | 23 |
| Remove from public guide | 15 |

| Proposed layer | Count |
|---|---|
| discover | 28 |
| map | 27 |
| visit | 3 |
| internal | 15 |

Principle: a place on the live guide must answer *why here, why now* better than Google Maps. Landmarks stay regardless of social presence. Chains and services move to a quiet map layer. Unconfirmed places stay hidden until a Google Maps link or a site visit confirms them.

## Keep (24)

| Place | Category | Visible now | Layer | Why | Next step |
|---|---|---|---|---|---|
| Al-Baqi Cemetery — بقيع الغرقد (`al-baqi`) | religious | public | discover | Major religious landmark; verified. | Short why + best time + how long; no change of substance. |
| Al Noor Mall — النور مول (`al-noor-mall`) | mall | public | map | Practical (shopping, food courts, family play); not a reason to visit Madinah. | Map + "near me" only; remove from Discover lists. |
| Al-Rashid Mega Mall — الراشد ميغا مول (`al-rashid-mega-mall`) | mall | public | map | Practical (shopping, food courts, family play); not a reason to visit Madinah. | Map + "near me" only; remove from Discover lists. |
| Al-Alia Mall (Hyper Panda) — العالية مول (هايبر بنده) (`alia-mall`) | mall | public | map | Practical (shopping, food courts, family play); not a reason to visit Madinah. | Map + "near me" only; remove from Discover lists. |
| SNB & Arab National Bank ATMs (Prince Abdulmajeed Rd) — صرافات الأهلي والعربي (طريق الأمير عبدالمجيد) (`atms-prince-abdulmajeed`) | atm | public | map | Cash near UNS. | Utility layer. |
| Eye Specialist Center — المركز التخصصي للعيون (`eye-specialist-center`) | clinic | public | map | Health services; practical. | Map utility layer + Your Visit → Health; never in Discover. |
| Haramain High-Speed Railway — Madinah Station — محطة قطار الحرمين السريع – المدينة المنورة (`haramain-railway-madinah`) | transport | public | visit | Arrival and departure; essential. | Move to Your Visit → Getting around; add bus routes 400 (airport–Haram) and 130 (Meeqat–HHR) from Madinah Buses. |
| Hejaz Railway Museum (Al-Anbariyah Station) — متحف سكة حديد الحجاز (محطة العنبرية) (`hejaz-railway-museum`) | museum | public | discover | Distinct heritage building; verified. | Add hours after verification. |
| Jabal al-Rumah (Archers' Hill) — جبل الرماة (`jabal-al-rumah`) | historical | public | discover | Stands with Uhud; verified. | Merge into the Uhud outing card, keep own page. |
| Madina National Hospital — مستشفى المدينة الوطني (`madina-national-hospital`) | hospital | public | map | Health services; practical. | Map utility layer + Your Visit → Health; never in Discover. |
| Prince Mohammad bin Abdulaziz International Airport (MED) — مطار الأمير محمد بن عبدالعزيز الدولي (`madinah-airport`) | transport | public | visit | Arrival and departure; essential. | Move to Your Visit → Getting around; add bus routes 400 (airport–Haram) and 130 (Meeqat–HHR) from Madinah Buses. |
| Al-Ghamama Mosque — مسجد الغمامة (`masjid-al-ghamama`) | historical | public | discover | Historic mosque near the Haram; verified. | Show inside the "around the Haram" walk, not as a standalone card on home. |
| Masjid al-Jumu'ah — مسجد الجمعة (`masjid-al-jumuah`) | religious | public | discover | Major religious landmark; verified. | Short why + best time + how long; no change of substance. |
| Masjid al-Qiblatayn — مسجد القبلتين (`masjid-al-qiblatayn`) | religious | public | discover | Major religious landmark; verified. | Short why + best time + how long; no change of substance. |
| Al-Masjid an-Nabawi (The Prophet's Mosque) — المسجد النبوي الشريف (`masjid-an-nabawi`) | religious | public | discover | The reason most visitors come; verified (Wikidata). | Add visit practicalities: Rawdah permit via Nusuk, gates, busy times, Monday/Thursday iftar mention only with a source. |
| Dhul Hulayfah Miqat Mosque (Abyar Ali) — مسجد ذي الحليفة (ميقات أبيار علي) (`miqat-dhul-hulayfah`) | religious | public | visit | Practical for pilgrims heading to Makkah. | Move to Your Visit → "Going to Makkah"; keep on map. |
| Nahdi Pharmacy (Ash Shuraybat) — صيدلية النهدي (الشريبات) (`nahdi-pharmacy-shuraybat`) | pharmacy | public | map | Pharmacy near UNS. | Utility layer. |
| Prophet's Mosque Architecture Exhibition — معرض عمارة المسجد النبوي (`prophets-mosque-architecture-exhibition`) | museum | public | discover | Free, next to the Haram; easy add-on. | Use in "around the Haram" outing. |
| Sayyid al-Shuhada Mosque — مسجد سيد الشهداء (`sayyid-al-shuhada-mosque`) | religious | public | discover | Major religious landmark; verified. | Short why + best time + how long; no change of substance. |
| The Seven Mosques (Al-Khandaq) — المساجد السبعة (`seven-mosques`) | historical | public | discover | Historic Khandaq site; part of MDA winter areas. | Pair with Al-Khandaq area; verify current access. |
| Shifa Taibah Polyclinic — مجمع شفاء طيبة الطبي (`shifa-taibah-polyclinic`) | clinic | public | map | Health services; practical. | Map utility layer + Your Visit → Health; never in Discover. |
| Soul Specialty Coffee — سول للقهوة المختصة (`soul-specialty-coffee`) | cafe | public | discover | Independent creator coverage (osamajamal.m 2025-03-30): family section, opens early; near UNS. | Keep; add opening time only once re-verified. |
| Swiss Butter — سويس بتر (`swiss-butter`) | restaurant | public | discover | Repeat recommendation by English-speaking visitor creators (youhadmeathalal 2025-01-09); location fixed from Google link. | Add what to order only from multiple sources; keep one line. |
| United Clinics — العيادات المتحدة (`united-clinics`) | clinic | public | map | Health services; practical. | Map utility layer + Your Visit → Health; never in Discover. |

## Improve (10)

| Place | Category | Visible now | Layer | Why | Next step |
|---|---|---|---|---|---|
| As-Safiyyah Museum & Park — متحف وبستان الصافية (`as-safiyyah-museum`) | museum | public | discover | Strongest repeat recommendation among English-speaking visitors (theblondemuslim 2025-05-29, arianauzma 2025-09-23): free, garden, food court, walking distance from the Haram. | Add "free entry", "with kids", "45–60 min", food court; verify hours. |
| Central Dates & Produce Market — السوق المركزي للتمور والخضار (`central-dates-market`) | market | public | discover | Dates are the top gift; clips in Dec 2025–Jun 2026 point to a NEW central dates market and the Ajwa haraj. | Verify whether the coordinates are the old or the new market; add "morning haraj" timing only if sourced. |
| King Fahd Central Park — حديقة الملك فهد المركزية (`king-fahd-park`) | park | public | discover | Large park; one of MDA's 9 winter areas; Social Farm is next to it. | Rebuild as an area page: park + Arts Center + Social Farm (booking). |
| King Fahd Glorious Quran Printing Complex — مجمع الملك فهد لطباعة المصحف الشريف (`king-fahd-quran-complex`) | culture | public | discover | Unique visit; tours need checking. | Verify visitor tour rules and booking. |
| Madinah Arts Center — مركز المدينة للفنون (`madinah-arts-center`) | culture | public | discover | Named by MDA as an experience provider in Winter 2026-27. | Link to the season calendar instead of fixed text. |
| Mount Uhud — جبل أحد (`mount-uhud`) | historical | public | discover | Landmark and a rising activity: hiking/summit trips (ask_almadina 2026-01-26, Hiking Taiba); winter events in the Uhud area (MDA 2026-27). | Add "Uhud morning" experience: martyrs site + Archers' Hill + optional guided hike (organiser link, no price unless sourced). |
| Quba Mosque — مسجد قباء (`quba-mosque`) | religious | public | discover | Core landmark; verified. Socially it now sits inside a wider outing (Quba Walkway, Maqsad Quba, winter events). | Present as the anchor of a "Quba evening" outing with Maqsad Quba and the walkway. |
| Quba Walkway (Quba Avenue) — ممشى قباء (جادة قباء) (`quba-walkway`) | trail | public | discover | Signature walk Haram↔Quba; official MDA destination. | Make it the spine of the Quba outing; add best time (after Asr in winter). |
| Salman al-Farsi Orchard & Al-Faqir Well — مزرعة سلمان الفارسي وبئر الفقير (`salman-al-farsi-farm-and-faqir-well`) | historical | public | discover | Rare story site near Quba; low social presence but high local importance. | Add opening reality (often closed/fenced) after verification; place in Quba outing. |
| Wadi al-Baida (“Wadi al-Jinn”) — وادي البيضاء (وادي الجن) (`wadi-al-jinn`) | experience | public | discover | Famous curiosity 30 km away; worth only as a half-day drive. | Label as day trip with honest expectation (optical illusion), car needed. |

## Replace (1)

| Place | Category | Visible now | Layer | Why | Next step |
|---|---|---|---|---|---|
| Raslania — رسلانية (`raslania`) | cafe | hidden | discover | The social signal is for the Raslaniya branch on top of Jabal Ayr (soonmadinah 2025-01-20), a view experience; the DB point is a city branch with unconfirmed location. | Replace with the Jabal Ayr summit experience (Raslaniya as an inside-the-destination detail) after verifying access. |

## Needs verification (23)

| Place | Category | Visible now | Layer | Why | Next step |
|---|---|---|---|---|---|
| Adam Pharmacy (Ar Rawabi) — صيدلية آدم (الروابي) (`adam-pharmacy-rawabi`) | pharmacy | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| Agate Café & Restaurant (Al Qaswa) — أقاتي (القصواء) (`agate-al-qaswa`) | restaurant | public | map | Single list-site source; no recent social mention. | Downgrade to map unless recent recommendations appear. |
| Al Dar Private Hospital — مستشفى الدار الخاص (`al-dar-hospital`) | hospital | hidden | map | Hospitals; verified-status in data but hidden pending location check. | Confirm locations; utility layer + Your Visit → Health. |
| AlBaik (near UNS) — البيك (قرب سكن الأنس) (`albaik-near-uns`) | restaurant | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| Aliat Al-Madinah Dates — مزارع عالية المدينة للتمور (`aliat-al-madinah-dates`) | gifts | public | map | Brand shop; location from Overture only. | Verify branch; keep as a gift option, not a highlight. |
| Al Raya Supermarket (Mahzur) — أسواق الراية (مهزور) (`alraya-mahzur`) | supermarket | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| Bahrya Seafood Restaurant — المطاعم البحرية (`bahrya-seafood`) | restaurant | public | discover | Location fixed, but no independent social recommendation found in 12 months. | Seek 2 independent recent mentions; otherwise move to map layer. |
| Dar Al Madinah Museum — متحف دار المدينة (`dar-al-madinah-museum`) | museum | public | discover | Private museum; good content but hours/fees unknown. | Verify current hours and ticketing before promoting. |
| Darb Station (Al Hijra Road) — محطة درب (طريق الهجرة) (`darb-station-hijra-road`) | fuel | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| Emirates NBD ATM (Al Mohammadiyah Boulevard) — صراف بنك الإمارات دبي الوطني (بوليفارد المحمدية) (`emirates-nbd-atm-boulevard`) | atm | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| The Holy Quran Exhibition — معرض القرآن الكريم (`holy-quran-exhibition`) | museum | public | map | Location/identity uncertain (OSM only). | Confirm it exists and is open; otherwise internal. |
| Al Madinah General Hospital — مستشفى المدينة المنورة العام (`madinah-general-hospital`) | hospital | hidden | map | Hospitals; verified-status in data but hidden pending location check. | Confirm locations; utility layer + Your Visit → Health. |
| Madinah Heritage Quarter — الحي التراثي المديني (`madinah-heritage-quarter`) | culture | public | discover | May overlap with "Al-Hay" heritage project in Al-Mughaisilah, the most-covered heritage destination on TikTok (med.loc 2024-03, 2024-12; Friday Market 2026-12). | Check if this is the same place; if not, add Al-Hay as its own destination and decide which to show. |
| Al-Hidayah Mosque — مسجد الهداية (`masjid-al-hidayah`) | mosque | public | map | Neighbourhood mosques near UNS; useful for prayer times, OSM-only. | Verify names/locations; utility layer. |
| Al-Hikmah Mosque — مسجد الحكمة (`masjid-al-hikmah`) | mosque | public | map | Neighbourhood mosques near UNS; useful for prayer times, OSM-only. | Verify names/locations; utility layer. |
| Al-Sudais Mosque — مسجد السديس (`masjid-al-sudais`) | mosque | public | map | Neighbourhood mosques near UNS; useful for prayer times, OSM-only. | Verify names/locations; utility layer. |
| Maternity and Children Hospital — مستشفى النساء والولادة والأطفال (`maternity-children-hospital`) | hospital | hidden | map | Hospitals; verified-status in data but hidden pending location check. | Confirm locations; utility layer + Your Visit → Health. |
| Al Mohammadiyah Boulevard — بوليفارد المحمدية (`mohammadiyah-boulevard`) | mall | hidden | map | Closest food strip to UNS; useful for "where now" near UNS. | Confirm location and current tenants; show on map as an area, not as a recommendation. |
| Nafi Fuel Station — محطة نافع (`nafi-station`) | fuel | public | map | OSM-only fuel station. | Verify. |
| Nahdi Pharmacy (As Sad) — صيدلية النهدي (حي السد) (`nahdi-pharmacy-as-sad`) | pharmacy | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| Othaim Markets (south of UNS) — أسواق العثيم (جنوب السكن) (`othaim-south`) | supermarket | hidden | map | Everyday services near UNS; valuable for guests but locations unconfirmed (hidden since 2026-12-16). | Confirm with a Google Maps link from the owner or a site check; then utility layer. |
| Quba Popular Market — سوق قباء الشعبي (`quba-market`) | market | hidden | discover | Popular-market character fits "local Madinah", but location is unconfirmed. | Verify location; if confirmed, add to Quba outing. |
| Saqifah of Banu Sa’idah — سقيفة بني ساعدة (`saqifah-bani-saidah`) | historical | public | discover | Historic, but status and access unclear. | Confirm whether it is visitable; otherwise show as a stop-on-the-way note only. |

## Remove from public guide (15)

| Place | Category | Visible now | Layer | Why | Next step |
|---|---|---|---|---|---|
| Afran Al Hatab Bakery (Al Qaswa) — أفران الحطب (القصواء) (`al-hatab-bakery-qaswa`) | bakery | hidden | internal | National chains or unremarkable; no reason to choose them in Madinah over local options. | Internal. Map may still show them later as generic POIs from the basemap, not as recommendations. |
| Al Romansiah (Salam branch) — مطاعم الرومانسية (فرع السلام) (`al-romansiah-salam`) | restaurant | hidden | internal | National chains or unremarkable; no reason to choose them in Madinah over local options. | Internal. Map may still show them later as generic POIs from the basemap, not as recommendations. |
| Anast (Al Mohammadiyah Boulevard) — آنست (بوليفارد المحمدية) (`anast-mohammadiyah`) | dessert | hidden | internal | Chains or generic sweet shops; no Madinah-specific reason to go. | Internal. Sweets slot goes to Madinah-specific options (Taeqa, Al-Hubayshi for gifts, heritage Madani sweets) after verification. |
| Arabian Oud (Prince Abdulmajeed Rd) — العربية للعود (طريق الأمير عبدالمجيد) (`arabian-oud-hezam`) | gifts | hidden | internal | National perfume chain; oud is a valid gift idea but this branch adds nothing specific. | Gift collection should point to Madinah-specific gifts (Ajwa, local sweets, crafts at Al-Hay Friday Market) instead. |
| Barn's (Al Hijra Road) — بارنز (طريق الهجرة) (`barns-hijra-road`) | cafe | hidden | internal | Generic cafés with no independent recent recommendation found; adds noise next to stronger options (Sense, Forty Four X, Jiran, Kiffa, Row). | Keep in data as internal; revisit only if they appear in independent recommendations. |
| Coffee Address (King Abdullah Branch Rd) — عنوان القهوة (طريق الملك عبدالله الفرعي) (`coffee-address-king-abdullah`) | cafe | hidden | internal | Generic cafés with no independent recent recommendation found; adds noise next to stronger options (Sense, Forty Four X, Jiran, Kiffa, Row). | Keep in data as internal; revisit only if they appear in independent recommendations. |
| Huda Turk Restaurant — مطعم هدى ترك (`huda-turk`) | restaurant | hidden | internal | National chains or unremarkable; no reason to choose them in Madinah over local options. | Internal. Map may still show them later as generic POIs from the basemap, not as recommendations. |
| Kunafa Factory (Al Mohammadiyah) — مصنع الكنافة (المحمدية) (`kunafa-factory-mohammadiyah`) | dessert | hidden | internal | Chains or generic sweet shops; no Madinah-specific reason to go. | Internal. Sweets slot goes to Madinah-specific options (Taeqa, Al-Hubayshi for gifts, heritage Madani sweets) after verification. |
| Lagom Cafe — لاغوم كافيه (`lagom-cafe`) | cafe | hidden | internal | Generic cafés with no independent recent recommendation found; adds noise next to stronger options (Sense, Forty Four X, Jiran, Kiffa, Row). | Keep in data as internal; revisit only if they appear in independent recommendations. |
| Mama Ghanouj — ماما غنوج (`mama-ghanouj`) | restaurant | hidden | internal | National chains or unremarkable; no reason to choose them in Madinah over local options. | Internal. Map may still show them later as generic POIs from the basemap, not as recommendations. |
| Namq Cafe — نمق كافيه (`namq-cafe`) | cafe | hidden | internal | Generic cafés with no independent recent recommendation found; adds noise next to stronger options (Sense, Forty Four X, Jiran, Kiffa, Row). | Keep in data as internal; revisit only if they appear in independent recommendations. |
| Rate Cafe — ريت كافيه (`rate-cafe`) | cafe | hidden | internal | Generic cafés with no independent recent recommendation found; adds noise next to stronger options (Sense, Forty Four X, Jiran, Kiffa, Row). | Keep in data as internal; revisit only if they appear in independent recommendations. |
| Rose Sweets — حلويات روز (`rose-sweets`) | dessert | hidden | internal | Chains or generic sweet shops; no Madinah-specific reason to go. | Internal. Sweets slot goes to Madinah-specific options (Taeqa, Al-Hubayshi for gifts, heritage Madani sweets) after verification. |
| Saadeddin Pastry — حلويات سعد الدين (`saadeddin-pastry`) | dessert | hidden | internal | Chains or generic sweet shops; no Madinah-specific reason to go. | Internal. Sweets slot goes to Madinah-specific options (Taeqa, Al-Hubayshi for gifts, heritage Madani sweets) after verification. |
| Shing Yang — شينغ يانغ (`shing-yang`) | restaurant | hidden | internal | National chains or unremarkable; no reason to choose them in Madinah over local options. | Internal. Map may still show them later as generic POIs from the basemap, not as recommendations. |
