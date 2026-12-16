"""Render the current-database evaluation (docs/research/04-database-evaluation.md).

Decisions live in docs/research/data/db-evaluation.json so that the later
implementation can read them. Nothing in src/data is changed by this script.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
DEC = json.loads((ROOT / 'docs/research/data/db-evaluation.json').read_text(encoding='utf-8'))
run_all = (ROOT / 'scripts/authoring/run_all.py').read_text(encoding='utf-8')
m = re.search(r'UNCONFIRMED\s*=\s*[\[\{(](.*?)[\]\})]', run_all, re.S)
hidden = set(re.findall(r"['\"]([a-z0-9-]+)['\"]", m.group(1))) if m else set()

ORDER = ['Keep', 'Improve', 'Replace', 'Needs verification', 'Remove from public guide']
places = []
for f in sorted((ROOT / 'src/data/places').glob('*.json')):
    d = json.loads(f.read_text(encoding='utf-8'))
    dec = DEC['places'].get(d['slug'])
    if not dec:
        raise SystemExit(f'no decision for {d["slug"]}')
    places.append((d, dec))

out = ['# 06 — Current database evaluation', '',
       f"All {len(places)} places in `src/data/places/` were reviewed. **Nothing was deleted or edited**; this is a "
       'proposal. Decisions are stored in `docs/research/data/db-evaluation.json` and rendered by '
       '`scripts/research/db_eval.py`.', '',
       '**Layer** says where a kept place would live in the new structure: `discover` = an editorial recommendation; '
       '`map` = shown on the map and in "near me" but not promoted as a recommendation; `visit` = practical info '
       '(Your Visit); `internal` = kept in the data, not published.', '',
       '**Visible now**: `public` = on the live site; `hidden` = draft since 2026-12-16 (unconfirmed location).', '',
       '## Summary', '', '| Decision | Count |', '|---|---|']
for k in ORDER:
    out.append(f"| {k} | {sum(1 for _, d in places if d['decision'] == k)} |")
out += ['', '| Proposed layer | Count |', '|---|---|']
for layer in ['discover', 'map', 'visit', 'internal']:
    out.append(f"| {layer} | {sum(1 for _, d in places if d['layer'] == layer)} |")
out += ['', DEC['notes'], '']
for k in ORDER:
    rows = [(p, d) for p, d in places if d['decision'] == k]
    if not rows:
        continue
    out += [f'## {k} ({len(rows)})', '', '| Place | Category | Visible now | Layer | Why | Next step |',
            '|---|---|---|---|---|---|']
    for p, d in rows:
        vis = 'hidden' if p['slug'] in hidden else 'public'
        out.append(f"| {p['name']['en']} — {p['name']['ar']} (`{p['slug']}`) | {p['category']} | {vis} | "
                   f"{d['layer']} | {d['why']} | {d['next']} |")
    out.append('')
(ROOT / 'docs/research/06-database-evaluation.md').write_text('\n'.join(out), encoding='utf-8')
print('ok', len(places))
