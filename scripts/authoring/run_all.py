"""Regenerate src/data/places/*.json and src/data/itineraries/*.json from the authoring scripts.
Usage: python scripts/authoring/run_all.py   (deletes and rewrites the generated JSON)"""
import glob, json, os, runpy, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DATA = os.path.join(HERE, '..', '..', 'src', 'data')
for f in glob.glob(os.path.join(DATA, 'places', '*.json')) + glob.glob(os.path.join(DATA, 'itineraries', '*.json')):
    os.remove(f)
for name in ['heritage', 'experiences', 'food', 'essentials', 'extra', 'itineraries']:
    runpy.run_path(os.path.join(HERE, f'{name}.py'), run_name='__main__')
# Places kept as drafts until their coordinates are verified on the ground.
for pid in ['aliat-al-madinah-dates']:
    p = os.path.join(DATA, 'places', f'{pid}.json')
    d = json.load(open(p, encoding='utf-8')); d['reviewStatus'] = 'draft'
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, indent=2); fh.write('\n')
print('regenerated', len(glob.glob(os.path.join(DATA, 'places', '*.json'))), 'places')
