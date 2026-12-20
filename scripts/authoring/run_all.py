"""Regenerate src/data/places/*.json and src/data/itineraries/*.json from the authoring scripts.
# The v1-v3 itineraries (itineraries.py) are archived, unbuilt, in src/data/_archive/itineraries/.
Usage: python scripts/authoring/run_all.py   (deletes and rewrites the generated JSON)"""
import glob, json, os, runpy, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DATA = os.path.join(HERE, '..', '..', 'src', 'data')
for f in glob.glob(os.path.join(DATA, 'places', '*.json')) + glob.glob(os.path.join(DATA, 'itineraries', '*.json')):
    os.remove(f)
for name in ['heritage', 'experiences', 'food', 'essentials', 'extra', 'destinations', 'dining', 'plans']:
    runpy.run_path(os.path.join(HERE, f'{name}.py'), run_name='__main__')
# Places kept as drafts until their coordinates are confirmed by a second source.
# 2026-12-16: the owner chose to hide every Overture-only point that no second
# source (Google-derived listing, OSM, Wikidata) confirmed. Re-publish one by
# removing it here once its location is confirmed.
UNCONFIRMED = ['adam-pharmacy-rawabi', 'al-dar-hospital', 'al-hatab-bakery-qaswa', 'al-romansiah-salam', 'albaik-near-uns', 'alraya-mahzur', 'anast-mohammadiyah', 'arabian-oud-hezam', 'barns-hijra-road', 'coffee-address-king-abdullah', 'darb-station-hijra-road', 'emirates-nbd-atm-boulevard', 'huda-turk', 'kunafa-factory-mohammadiyah', 'lagom-cafe', 'madinah-general-hospital', 'mama-ghanouj', 'maternity-children-hospital', 'mohammadiyah-boulevard', 'nahdi-pharmacy-as-sad', 'namq-cafe', 'othaim-south', 'quba-market', 'raslania', 'rate-cafe', 'rose-sweets', 'saadeddin-pastry', 'shing-yang']
for pid in ['aliat-al-madinah-dates'] + UNCONFIRMED:
    p = os.path.join(DATA, 'places', f'{pid}.json')
    d = json.load(open(p, encoding='utf-8')); d['reviewStatus'] = 'draft'
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, indent=2); fh.write('\n')
import curation
curation.apply()
import curated
curated.apply()
import editorial
editorial.apply()
print('regenerated', len(glob.glob(os.path.join(DATA, 'places', '*.json'))), 'places')
