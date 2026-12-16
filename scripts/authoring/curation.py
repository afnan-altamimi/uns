"""Curation applied after every place file is generated (December 2026 rebuild).

- `layer` comes from docs/research/data/db-evaluation.json (the owner-approved
  evaluation) for existing places, and defaults to `discover` for new ones.
- STATUS records closures and changes found while verifying.
- WHEN tags the times of day a place suits (editorial, not opening hours).
- SOCIAL links original public posts (linked and credited, never copied).
Nothing is deleted: `internal` places stay in src/data/places but are not built.
"""
import datetime as dt, glob, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..')
PLACES = os.path.join(ROOT, 'src', 'data', 'places')
EVAL = json.load(open(os.path.join(ROOT, 'docs', 'research', 'data', 'db-evaluation.json'), encoding='utf-8'))['places']
ACC2 = '2026-12-16'

def T(url, paid=False):
    m = re.match(r'https://www\.tiktok\.com/@([^/]+)/video/(\d+)$', url)
    assert m, url
    date = dt.datetime.fromtimestamp(int(m.group(2)) >> 32, dt.timezone.utc).date().isoformat()
    return {'url': url, 'platform': 'tiktok', 'creator': m.group(1), 'date': date, 'paid': paid}

def WL(pid, title, sup=('coordinates', 'visitor-reviews')):
    return {'title': f'Wanderlog — {title} (Google Maps listing data)', 'url': f'https://wanderlog.com/place/details/{pid}', 'supports': list(sup), 'accessed': ACC2}

STATUS = {
    # 15 m from the Museum of the Prophet's Biography (same complex, OSM-only point): kept, not built.
    'holy-quran-exhibition': dict(layer='internal'),
    'hejaz-railway-museum': dict(
        operationalStatus='temporarily-closed', layer='map', lastVerified=ACC2,
        visitorAccess={'ar': 'المتحف مغلق للتجديد بحسب مراجعات الزوار (٢٠٢٥–٢٠٢٦)، ويبقى الفناء الخارجي ببعض العربات والمسجد المجاور متاحين.',
                       'en': 'The museum is closed for renovation according to visitor reviews (2025–2026); the outdoor yard with a few carriages and the adjacent mosque remain accessible.'},
        _sources=[WL(23309, 'Railway Museum (listed closed; reviews Sep 2025–Apr 2026)', ('status', 'visitor-reviews'))]),
    'central-dates-market': dict(
        lat=24.463211, lng=39.582505, coordinateSource='google-maps-link', lastVerified=ACC2, operationalStatus='operating',
        bestTime={'ar': 'الصباح الباكر لأفضل اختيار، والمساومة معتادة.', 'en': 'Early morning for the best choice; bargaining is normal.'},
        _sources=[WL(10250202, 'Madina Dates Market, Al Wabra', ('coordinates', 'visitor-reviews'))]),
    'quba-walkway': dict(
        lastVerified=ACC2, operationalStatus='operating',
        special={'ar': 'يذكر الزوار توفر تأجير الدراجات وعربات الغولف على المسار، ومحلات وأكشاك طعام، وأجواء حيّة في رمضان.',
                 'en': 'Visitors mention bike rental and golf-cart shuttles along the route, food kiosks and shops, and a lively atmosphere in Ramadan.'},
        _sources=[WL(8109242, 'Quba Avenue', ('facilities', 'visitor-reviews'))]),
}

WHEN = {
    'masjid-an-nabawi': ['morning', 'afternoon', 'evening', 'night'],
    'quba-mosque': ['morning', 'afternoon', 'evening'],
    'masjid-al-qiblatayn': ['morning', 'afternoon'],
    'al-baqi': ['morning'],
    'mount-uhud': ['morning', 'afternoon'],
    'jabal-al-rumah': ['morning', 'afternoon'],
    'sayyid-al-shuhada-mosque': ['morning', 'afternoon'],
    'seven-mosques': ['morning', 'afternoon'],
    'masjid-al-jumuah': ['morning', 'afternoon'],
    'masjid-al-ghamama': ['morning', 'afternoon'],
    'salman-al-farsi-farm-and-faqir-well': ['morning'],
    'as-safiyyah-museum': ['morning', 'afternoon', 'evening'],
    'king-fahd-quran-complex': ['morning'],
    'prophets-mosque-architecture-exhibition': ['morning', 'afternoon', 'evening'],
    'dar-al-madinah-museum': ['morning', 'afternoon'],
    'madinah-arts-center': ['afternoon', 'evening'],
    'king-fahd-park': ['afternoon', 'evening'],
    'quba-walkway': ['morning', 'afternoon', 'evening'],
    'wadi-al-jinn': ['morning', 'afternoon'],
    'swiss-butter': ['afternoon', 'evening', 'night'],
    'soul-specialty-coffee': ['morning', 'afternoon', 'evening'],
    'central-dates-market': ['morning'],
}

SOCIAL = {
    'as-safiyyah-museum': [T('https://www.tiktok.com/@theblondemuslim/video/7510007123875564842'), T('https://www.tiktok.com/@arianauzma/video/7553280750439681283')],
    'swiss-butter': [T('https://www.tiktok.com/@youhadmeathalal/video/7458002842805226795')],
    'soul-specialty-coffee': [T('https://www.tiktok.com/@osamajamal.m/video/7487720886821276946')],
    'central-dates-market': [T('https://www.tiktok.com/@saad._949/video/7588405121638223122'), T('https://www.tiktok.com/@0_wwl/video/7649281501225389333')],
    'mount-uhud': [T('https://www.tiktok.com/@ask_almadina/video/7599704508632960263')],
}

def apply():
    n = 0
    for f in sorted(glob.glob(os.path.join(PLACES, '*.json'))):
        d = json.load(open(f, encoding='utf-8'))
        pid = d['id']
        ev = EVAL.get(pid)
        if ev:
            d['layer'] = ev['layer']
        else:
            d.setdefault('layer', 'discover')
        st = dict(STATUS.get(pid, {}))
        extra_sources = st.pop('_sources', [])
        d.update(st)
        d['sources'] = d['sources'] + [s for s in extra_sources if s['url'] not in {x['url'] for x in d['sources']}]
        if pid in WHEN:
            d['when'] = WHEN[pid]
        if pid in SOCIAL:
            d['social'] = SOCIAL[pid]
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(d, fh, ensure_ascii=False, indent=2); fh.write('\n')
        n += 1
    return n

if __name__ == '__main__':
    print('curated', apply())
