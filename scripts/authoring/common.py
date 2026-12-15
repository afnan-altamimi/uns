import json, os
ACC = '2026-12-15'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'places')
SRC = {
 'ov': lambda: {'title': 'Overture Maps Foundation — Places (release 2026-11-18)', 'url': 'https://docs.overturemaps.org/guides/places/', 'supports': ['coordinates', 'contact'], 'accessed': ACC},
 'osm': lambda i, kind='node': {'title': f'OpenStreetMap {kind} {i} (via Daylight v1.58)', 'url': f'https://www.openstreetmap.org/{kind}/{i}', 'supports': ['coordinates', 'name'], 'accessed': ACC},
 'ovdiv': lambda: {'title': 'Overture Maps — division boundaries (release 2026-11-18)', 'url': 'https://docs.overturemaps.org/guides/divisions/', 'supports': ['neighborhood'], 'accessed': ACC},
 'listcafe': lambda: {'title': 'List Magazine — Best cafés in Madinah (Dec 2026)', 'url': 'https://www.listmag.com/en/eat-drink/casual/best-cafes-medina-madinah', 'supports': ['editorial', 'menu'], 'accessed': ACC},
 'listfood': lambda: {'title': 'List Magazine — Best places to eat in Madinah (Nov 2026)', 'url': 'https://www.listmag.com/en/eat-and-drink/casual/best-places-to-eat-in-medina-madinah', 'supports': ['editorial', 'menu'], 'accessed': ACC},
 'listmus': lambda: {'title': 'List Magazine — Best museums in Madinah (Nov 2026)', 'url': 'https://www.listmag.com/en/see-do/art-culture/best-museums-in-medina-madinah', 'supports': ['hours', 'tickets', 'editorial'], 'accessed': ACC},
 'listmkt': lambda: {'title': 'List Magazine — Best markets and souqs in Madinah (Mar 2025)', 'url': 'https://www.listmag.com/en/see-do/shopping/best-markets-souqs-in-medina-madinah', 'supports': ['editorial'], 'accessed': ACC},
 'halal': lambda: {'title': 'HalalBooking — Madinah food guide', 'url': 'https://halalbooking.com/en/umrah/madinah/food-guide', 'supports': ['editorial', 'prices'], 'accessed': ACC},
 'wiki': lambda page, lang='en': {'title': f'Wikipedia ({lang}) — {page.replace("_", " ")}', 'url': f'https://{lang}.wikipedia.org/wiki/{page}', 'supports': ['history', 'coordinates'], 'accessed': ACC},
 'vm': lambda path, title: {'title': f'Visit Madinah portal — {title}', 'url': f'https://visitmadinahsa.com/{path}', 'supports': ['editorial'], 'accessed': ACC},
 'url': lambda url, title, sup=('editorial',): {'title': title, 'url': url, 'supports': list(sup), 'accessed': ACC},
}
_ids = set()
def place(id, cat, name_ar, name_en, lat, lng, csrc, summary, why, sources, **kw):
    assert id not in _ids, id
    _ids.add(id)
    d = {
        'id': id, 'slug': id,
        'name': {'ar': name_ar, 'en': name_en},
        'aliases': kw.pop('aliases', []),
        'category': cat,
        **({'subcategory': kw.pop('sub')} if 'sub' in kw else {}),
        'tags': kw.pop('tags', []),
        'lat': round(lat, 6), 'lng': round(lng, 6),
        'coordinateSource': csrc,
        'summary': {'ar': summary[0], 'en': summary[1]},
        'why': {'ar': why[0], 'en': why[1]},
        'sources': sources,
        'lastVerified': ACC,
    }
    bil = ['description', 'special', 'bestTime', 'duration', 'hours', 'reservationNote', 'accessibility', 'parking', 'visitorAccess', 'neighborhood', 'address']
    for k in bil:
        if k in kw:
            v = kw.pop(k); d[k] = {'ar': v[0], 'en': v[1]}
    for k, v in kw.items(): d[k] = v
    d.setdefault('verificationStatus', 'partially-verified')
    d.setdefault('operationalStatus', 'unknown')
    d.setdefault('editorialBasis', 'editorial')
    with open(os.path.join(OUT, f'{id}.json'), 'w', encoding='utf-8') as f:
        json.dump(d, f, ensure_ascii=False, indent=2); f.write('\n')
    return d
