"""Second, wider photo search (runs in GitHub Actions; see candidates.py for the first).

For each subject: Commons geosearch near the pin (including 360° street-level photos,
which are re-projected into ordinary views at four headings), Commons text search over
several queries, and Openverse (Flickr and other CC sources) over the same queries.
Subjects are the places still without a photo plus a few dishes and local products
(used only as clearly labelled illustrations). Only free licences are kept.

Writes candidates/<subject>/NN.jpg, candidates/_sheets/<subject>.jpg and
candidates/candidates.json (licence, author, source, and for 360° views the heading).
"""
import json, io, math, os, re, sys, time, urllib.parse, urllib.request

import numpy as np
from PIL import Image, ImageDraw

UA = 'UNS-Residence-guide-image-tool/1.0 (+https://github.com/afnan-altamimi/uns)'
OUT = 'candidates'
FREE = re.compile(r'^(cc0|public domain|pd|cc by(-sa)?( [0-9.]+)?|cc-by(-sa)?-[0-9.]+)', re.I)

# subject: (lat, lng or None, radius m, [queries])
S = {
    'al-hayy-mughaisilah': (24.454471, 39.605062, 250, ['Al Hayy Madinah', 'Mughaisilah Madinah', 'الحي المغيسلة', 'المغيسلة المدينة المنورة']),
    'maqsad-quba': (24.43729, 39.61636, 250, ['Quba square Madinah', 'Quba plaza Medina', 'ساحة قباء', 'مقصد قباء']),
    'social-farm': (24.415097, 39.613049, 300, ['Social Farm Madinah', 'سوشيال فارم المدينة']),
    'al-mirbad-farm': (24.442561, 39.627963, 250, ['Mirbad farm Madinah', 'مزرعة المربد', 'Kebun Kurma Madinah', 'date farm Madinah']),
    'jabal-ayr': (24.389214, 39.574352, 1500, ['Jabal Ayr', 'Mount Ayr Medina', 'Mount Eer Madinah', 'جبل عير']),
    'as-safiyyah-museum': (24.463561, 39.611043, 200, ['Safiyyah museum Madinah', 'As Safiyyah garden', 'متحف الصافية', 'بستان الصافية']),
    'central-dates-market': (24.463211, 39.582505, 300, ['dates market Medina', 'Madinah dates market', 'سوق التمور المدينة', 'Medina dates shop']),
    'soul-specialty-coffee': (24.41925, 39.620516, 150, ['Soul specialty coffee Madinah']),
    '44x-specialty-coffee': (24.486349, 39.647621, 150, ['44X coffee Madinah']),
    'kiffa-ring-road': (24.482872, 39.652582, 150, ['Kiffa roasters Madinah', 'كفة محمصة']),
    'swiss-butter': (24.493702, 39.595441, 150, ['Swiss Butter restaurant', 'سويس بتر']),
    'bahrya-seafood': (24.474281, 39.658904, 150, ['Bahrya seafood Madinah', 'المطاعم البحرية المدينة']),
    'agate-al-qaswa': (24.426388, 39.595559, 150, ['Agate cafe Madinah']),
    'reef-al-bustan': (24.496429, 39.602988, 250, ['Reef Al Bustan Madinah', 'ريف البستان']),
    'quba-walkway': (24.45375, 39.614025, 700, ['Quba walkway Madinah', 'Quba avenue Medina', 'ممشى قباء', 'جادة قباء']),
    'hijrah-walkway': (24.42484, 39.59143, 400, ['Hijrah walkway Madinah', 'ممشى الهجرة']),
    'madinah-heritage-quarter': (24.41711, 39.609885, 250, ['Madinah heritage village', 'Ainiyah street Madinah', 'القرية التراثية المدينة', 'شارع العينية']),
    'saqifah-bani-saidah': (24.471122, 39.607197, 120, ['Saqifah Bani Saidah', 'سقيفة بني ساعدة']),
    'prophets-mosque-architecture-exhibition': (24.465886, 39.60868, 150, ['Prophet Mosque architecture exhibition', 'معرض عمارة المسجد النبوي']),
    'salman-al-farsi-farm-and-faqir-well': (24.44659, 39.631553, 250, ['Salman al Farsi garden Medina', 'بستان سلمان الفارسي', 'Faqir well Medina', 'بئر الفقير']),
    'uhud-viewpoint': (24.52374, 39.61817, 600, ['Uhud mountain view Madinah', 'Mount Uhud panorama']),
    'wadi-al-jinn': (24.72278, 39.44444, 3000, ['Wadi al Jinn Madinah', 'Wadi Baida Madinah', 'وادي الجن المدينة']),
    'al-noor-mall': (24.496016, 39.595744, 200, ['Al Noor mall Madinah']),
    'alia-mall': (24.41501, 39.618833, 200, ['Alia mall Madinah']),
    'haramain-railway-madinah': (24.474415, 39.702602, 400, ['Haramain railway Madinah station', 'محطة قطار الحرمين المدينة']),
    # Illustrations (shown with an "illustration" label, never as a specific venue).
    'dish-ajwa': (None, None, 0, ['Ajwa dates', 'Ajwa date fruit', 'تمر عجوة']),
    'dish-dates': (None, None, 0, ['Medina dates market', 'Saudi dates variety', 'dates on display Saudi Arabia']),
    'dish-saudi-coffee': (None, None, 0, ['Saudi coffee dallah', 'Arabic coffee dates', 'qahwa Saudi']),
    'dish-specialty-coffee': (None, None, 0, ['specialty coffee pour over', 'V60 coffee', 'latte art cafe']),
    'dish-breakfast': (None, None, 0, ['ful medames breakfast', 'tamees bread', 'mutabbaq', 'Saudi breakfast']),
    'dish-seafood': (None, None, 0, ['grilled fish platter Arabic', 'Saudi seafood dish', 'sayadieh']),
    'dish-steak': (None, None, 0, ['entrecote butter sauce', 'steak frites cafe de paris sauce']),
    'farm-palms': (None, None, 0, ['date palm farm Saudi Arabia', 'date palm orchard Medina']),
}


def get(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                print('  ! failed', url[:120], e)
                return None
            time.sleep(2 + i * 3)


def api(params):
    raw = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2}))
    return json.loads(raw) if raw else {}


def strip(h):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', h or '')).strip()


def commons_titles(lat, lng, radius, queries):
    t = []
    if lat is not None:
        g = api({'action': 'query', 'list': 'geosearch', 'gscoord': f'{lat}|{lng}', 'gsradius': min(radius, 10000), 'gsnamespace': 6, 'gslimit': 50})
        t += [x['title'] for x in g.get('query', {}).get('geosearch', [])]
    for q in queries:
        r = api({'action': 'query', 'list': 'search', 'srsearch': f'{q} filetype:bitmap', 'srnamespace': 6, 'srlimit': 15})
        t += [x['title'] for x in r.get('query', {}).get('search', [])]
    return list(dict.fromkeys(t))[:70]


def commons_info(titles):
    out = []
    for i in range(0, len(titles), 20):
        res = api({'action': 'query', 'titles': '|'.join(titles[i:i + 20]), 'prop': 'imageinfo|coordinates',
                   'iiprop': 'url|size|extmetadata|mime', 'iiurlwidth': 2048})
        for p in res.get('query', {}).get('pages', []):
            ii = (p.get('imageinfo') or [None])[0]
            if not ii or ii.get('mime') not in ('image/jpeg', 'image/png', 'image/webp'):
                continue
            md = ii.get('extmetadata', {})
            lic = strip(md.get('LicenseShortName', {}).get('value'))
            if not FREE.match(lic) or ii['width'] < 900:
                continue
            co = (p.get('coordinates') or [{}])[0]
            out.append({'provider': 'commons', 'title': p['title'], 'thumb': ii['thumburl'], 'original': ii['url'],
                        'page': ii['descriptionurl'], 'width': ii['width'], 'height': ii['height'], 'license': lic,
                        'licenseUrl': md.get('LicenseUrl', {}).get('value', ''), 'author': strip(md.get('Artist', {}).get('value'))[:120],
                        'description': strip(md.get('ImageDescription', {}).get('value'))[:300], 'lat': co.get('lat'), 'lng': co.get('lon'),
                        'equirect': abs(ii['width'] - 2 * ii['height']) <= 2 and ii['width'] >= 4000})
    return out


def openverse(queries):
    out = []
    for q in queries:
        raw = get('https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'page_size': 12, 'license': 'cc0,pdm,by,by-sa'}))
        if not raw:
            continue
        for r in json.loads(raw).get('results', []):
            if r.get('source') == 'wikimedia' or (r.get('width') or 1000) < 900:
                continue
            lic = r['license']
            out.append({'provider': f"openverse:{r.get('source')}", 'title': (r.get('title') or '')[:120], 'thumb': r.get('thumbnail') or r['url'],
                        'original': r['url'], 'page': r.get('foreign_landing_url', ''), 'width': r.get('width'), 'height': r.get('height'),
                        'license': lic.upper() if lic in ('cc0', 'pdm') else f"CC {lic.upper()} {r.get('license_version', '')}".strip(),
                        'licenseUrl': r.get('license_url', ''), 'author': (r.get('creator') or '')[:120],
                        'description': ', '.join(t.get('name', '') for t in (r.get('tags') or [])[:8]), 'lat': None, 'lng': None, 'equirect': False})
        time.sleep(1)
    return out


def view(eq, yaw, fov=80, W=960, H=640, pitch=0.0):
    """Rectilinear view of an equirectangular panorama (yaw in degrees from the image centre)."""
    h, w = eq.shape[:2]
    f = (W / 2) / math.tan(math.radians(fov) / 2)
    xs, ys = np.meshgrid(np.arange(W) - W / 2, np.arange(H) - H / 2)
    d = np.stack([xs, ys, np.full_like(xs, f, dtype=float)], -1)
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    p = math.radians(pitch)
    y1 = d[..., 1] * math.cos(p) - d[..., 2] * math.sin(p)
    z1 = d[..., 1] * math.sin(p) + d[..., 2] * math.cos(p)
    lon = np.arctan2(d[..., 0], z1) + math.radians(yaw)
    lat = np.arcsin(np.clip(y1, -1, 1))
    u = ((lon / (2 * math.pi) + 0.5) % 1.0) * (w - 1)
    v = (lat / math.pi + 0.5) * (h - 1)
    return Image.fromarray(eq[v.astype(int), u.astype(int)])


def thumbs(sid, items):
    tiles, kept = [], []
    os.makedirs(f'{OUT}/{sid}', exist_ok=True)
    for it in items:
        raw = get(it['thumb'])
        if not raw:
            continue
        try:
            im = Image.open(io.BytesIO(raw)).convert('RGB')
        except Exception:  # noqa: BLE001
            continue
        if it['equirect']:
            eq = np.asarray(im)
            for yaw in (0, 90, 180, 270):
                if len(kept) >= 40:
                    break
                v = view(eq, yaw, W=640, H=430)
                k = len(kept)
                v.save(f'{OUT}/{sid}/{k:02d}.jpg', quality=80)
                kept.append({**it, 'yaw': yaw})
                tiles.append((k, v))
        else:
            if len(kept) >= 40:
                break
            im.thumbnail((640, 480))
            k = len(kept)
            im.save(f'{OUT}/{sid}/{k:02d}.jpg', quality=80)
            kept.append(it)
            tiles.append((k, im))
        time.sleep(0.2)
    if tiles:
        cols, W, H = 4, 360, 270
        canvas = Image.new('RGB', (cols * W, ((len(tiles) + cols - 1) // cols) * H), 'white')
        d = ImageDraw.Draw(canvas)
        for n, (k, im) in enumerate(tiles):
            t = im.copy()
            t.thumbnail((W - 6, H - 6))
            x, y = (n % cols) * W, (n // cols) * H
            canvas.paste(t, (x + 3, y + 3))
            d.rectangle([x + 3, y + 3, x + 40, y + 28], fill='black')
            d.text((x + 8, y + 8), f'{k:02d}', fill='white')
        canvas.save(f'{OUT}/_sheets/{sid}.jpg', quality=78)
    return kept


def main():
    only = set(sys.argv[1:])
    os.makedirs(f'{OUT}/_sheets', exist_ok=True)
    result = {}
    for sid, (lat, lng, radius, queries) in S.items():
        if only and sid not in only:
            continue
        print(sid, flush=True)
        com = commons_info(commons_titles(lat, lng, radius, queries))
        # Nearest 360° panoramas first; at most 4 of them (16 views).
        if lat is not None:
            dist = lambda c: (c['lat'] - lat) ** 2 + (c['lng'] - lng) ** 2 if c['lat'] is not None else 9
            com.sort(key=lambda c: (not c['equirect'], dist(c)))
        eq = [c for c in com if c['equirect']][:4]
        flat = [c for c in com if not c['equirect']][:18]
        ov = openverse(queries)[:14]
        result[sid] = thumbs(sid, eq + flat + ov)
        json.dump(result, open(f'{OUT}/candidates.json', 'w'), ensure_ascii=False, indent=1)
    print('done', sum(len(v) for v in result.values()))


if __name__ == '__main__':
    main()
