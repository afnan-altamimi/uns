"""Find freely licensed photo candidates for every built place (runs in GitHub Actions).

For each place: Wikimedia Commons geosearch (files taken near the pin), Commons text
search (English and Arabic names) and Openverse (CC images, e.g. Flickr). Only files
whose licence is free for reuse (CC0, public domain, CC BY, CC BY-SA) are kept.
Writes candidates/<place>/NN.jpg thumbnails, a contact sheet per place and
candidates/candidates.json with licence, author and source for each index.

Usage: python scripts/images/candidates.py [place-id ...]
"""
import json, glob, io, os, re, sys, time, urllib.parse, urllib.request

from PIL import Image, ImageDraw

UA = 'UNS-Residence-guide-image-tool/1.0 (+https://github.com/afnan-altamimi/uns)'
OUT = 'candidates'
FREE = re.compile(r'^(cc0|public domain|pd|cc by(-sa)? [0-9.]+|cc by(-sa)?|cc-by(-sa)?-[0-9.]+)', re.I)
EXTRA = {  # city-wide subjects for the home page
    'city-haram': ('Al-Masjid an-Nabawi', 'المسجد النبوي', 24.4672, 39.6112),
    'city-skyline': ('Medina skyline', 'المدينة المنورة', 24.4686, 39.6142),
    'city-palms': ('Medina date palms', 'نخيل المدينة', 24.43, 39.62),
    'city-uhud': ('Mount Uhud', 'جبل أحد', 24.5045, 39.6156),
}


def get(url, tries=3):
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                print('  ! failed', url[:120], e)
                return None
            time.sleep(2 + i * 3)


def api(params):
    q = urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2})
    raw = get('https://commons.wikimedia.org/w/api.php?' + q)
    return json.loads(raw) if raw else {}


def strip(html):
    return re.sub(r'<[^>]+>', '', html or '').strip()


def commons_titles(name_en, name_ar, lat, lng):
    titles = []
    geo = api({'action': 'query', 'list': 'geosearch', 'gscoord': f'{lat}|{lng}', 'gsradius': 400, 'gsnamespace': 6, 'gslimit': 40})
    titles += [g['title'] for g in geo.get('query', {}).get('geosearch', [])]
    for q in (f'{name_en} Medina', f'{name_en} Madinah', name_ar):
        res = api({'action': 'query', 'list': 'search', 'srsearch': f'{q} filetype:bitmap', 'srnamespace': 6, 'srlimit': 20})
        titles += [s['title'] for s in res.get('query', {}).get('search', [])]
    seen, out = set(), []
    for t in titles:
        if t not in seen:
            seen.add(t)
            out.append(t)
    return out[:60]


def commons_info(titles):
    out = []
    for i in range(0, len(titles), 20):
        res = api({'action': 'query', 'titles': '|'.join(titles[i:i + 20]), 'prop': 'imageinfo|coordinates',
                   'iiprop': 'url|size|extmetadata|mime', 'iiurlwidth': 480})
        for p in res.get('query', {}).get('pages', []):
            ii = (p.get('imageinfo') or [None])[0]
            if not ii or ii.get('mime') not in ('image/jpeg', 'image/png', 'image/webp'):
                continue
            md = ii.get('extmetadata', {})
            lic = strip(md.get('LicenseShortName', {}).get('value'))
            if not FREE.match(lic) or md.get('NonFree', {}).get('value') == 'true':
                continue
            if ii['width'] < 1000:
                continue
            co = (p.get('coordinates') or [{}])[0]
            out.append({
                'provider': 'commons', 'title': p['title'], 'thumb': ii['thumburl'], 'original': ii['url'],
                'page': ii['descriptionurl'], 'width': ii['width'], 'height': ii['height'], 'license': lic,
                'licenseUrl': md.get('LicenseUrl', {}).get('value', ''), 'author': strip(md.get('Artist', {}).get('value'))[:120],
                'description': strip(md.get('ImageDescription', {}).get('value'))[:300],
                'date': strip(md.get('DateTimeOriginal', {}).get('value'))[:40],
                'lat': co.get('lat'), 'lng': co.get('lon'),
            })
    return out


def openverse(name_en):
    q = urllib.parse.urlencode({'q': f'{name_en} Medina', 'page_size': 20, 'license_type': 'all-cc'})
    raw = get('https://api.openverse.org/v1/images/?' + q)
    if not raw:
        return []
    out = []
    for r in json.loads(raw).get('results', []):
        if r.get('source') == 'wikimedia':
            continue  # already covered by Commons
        lic = f"{r.get('license', '')} {r.get('license_version', '')}".strip()
        if r.get('license') not in ('cc0', 'pdm', 'by', 'by-sa'):
            continue
        if (r.get('width') or 0) and r['width'] < 1000:
            continue
        out.append({
            'provider': f"openverse:{r.get('source')}", 'title': r.get('title', '')[:120], 'thumb': r.get('thumbnail') or r['url'],
            'original': r['url'], 'page': r.get('foreign_landing_url', ''), 'width': r.get('width'), 'height': r.get('height'),
            'license': ('CC ' + lic.upper()) if r['license'] not in ('cc0', 'pdm') else lic.upper(),
            'licenseUrl': r.get('license_url', ''), 'author': (r.get('creator') or '')[:120], 'description': '', 'date': '',
            'lat': None, 'lng': None,
        })
    return out


def sheet(pid, items):
    """A numbered contact sheet so a reviewer can pick by eye."""
    tiles = []
    for i, it in enumerate(items):
        raw = get(it['thumb'])
        if not raw:
            continue
        try:
            im = Image.open(io.BytesIO(raw)).convert('RGB')
        except Exception:  # noqa: BLE001
            continue
        im.thumbnail((480, 360))
        os.makedirs(f'{OUT}/{pid}', exist_ok=True)
        im.save(f'{OUT}/{pid}/{i:02d}.jpg', quality=80)
        tiles.append((i, im))
        time.sleep(0.2)
    if not tiles:
        return
    cols, W, H = 4, 360, 270
    rows = (len(tiles) + cols - 1) // cols
    canvas = Image.new('RGB', (cols * W, rows * H), 'white')
    d = ImageDraw.Draw(canvas)
    for k, (i, im) in enumerate(tiles):
        t = im.copy()
        t.thumbnail((W - 6, H - 6))
        x, y = (k % cols) * W, (k // cols) * H
        canvas.paste(t, (x + 3, y + 3))
        d.rectangle([x + 3, y + 3, x + 40, y + 28], fill='black')
        d.text((x + 8, y + 8), f'{i:02d}', fill='white')
    canvas.save(f'{OUT}/_sheets/{pid}.jpg', quality=78)


def main():
    only = set(sys.argv[1:])
    places = []
    for f in sorted(glob.glob('src/data/places/*.json')):
        p = json.load(open(f))
        if p.get('reviewStatus', 'published') != 'published' or p.get('layer', 'discover') == 'internal':
            continue
        places.append((p['id'], p['name']['en'], p['name']['ar'], p['lat'], p['lng']))
    places += [(k, *v) for k, v in EXTRA.items()]
    os.makedirs(f'{OUT}/_sheets', exist_ok=True)
    result = {}
    for pid, en, ar, lat, lng in places:
        if only and pid not in only:
            continue
        print(pid)
        items = commons_info(commons_titles(en, ar, lat, lng))
        items += openverse(en)
        items = items[:24]
        result[pid] = items
        sheet(pid, items)
        json.dump(result, open(f'{OUT}/candidates.json', 'w'), ensure_ascii=False, indent=1)
    print('done', sum(len(v) for v in result.values()), 'candidates')


if __name__ == '__main__':
    main()
