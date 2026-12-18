"""Download the selected photos and make responsive AVIF/WebP files (runs in GitHub Actions).

Input:  src/data/images/selection.json
        { "<place-or-city-id>": { "provider": "commons", "title": "File:....jpg",
                                  "alt": {"ar": "...", "en": "..."}, "focus": "50% 40%" }, ... }
        For other providers give "original", "page", "author", "license", "licenseUrl".
Output: public/images/places/<id>-<width>.avif|webp and src/data/generated/images.json
        (dimensions, blurred preview, alt, credit, licence and source page per photo).

Commons metadata (author, licence) is read from the Commons API at build time, and a
file whose licence is not free for reuse is refused.
"""
import base64, io, json, os, re, sys, time, urllib.parse, urllib.request

from PIL import Image, ImageFilter, ImageOps

UA = 'UNS-Residence-guide-image-tool/1.0 (+https://github.com/afnan-altamimi/uns)'
WIDTHS = [480, 960, 1600]
OUT = 'public/images/places'
FREE = re.compile(r'^(cc0|public domain|pd|cc by(-sa)?( [0-9.]+)?|cc-by(-sa)?-[0-9.]+)', re.I)


def get(url):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001
            if i == 3:
                raise
            print('  retry', e)
            time.sleep(3 + 5 * i)


def strip(html):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', html or '')).strip()


def commons(title):
    q = urllib.parse.urlencode({'action': 'query', 'titles': title, 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata',
                                'iiurlwidth': 2000, 'format': 'json', 'formatversion': 2})
    page = json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'][0]
    ii = page['imageinfo'][0]
    md = ii['extmetadata']
    lic = strip(md.get('LicenseShortName', {}).get('value'))
    if not FREE.match(lic):
        raise ValueError(f'{title}: licence "{lic}" is not free for reuse')
    author = strip(md.get('Artist', {}).get('value')) or 'Wikimedia Commons'
    return {
        'download': ii.get('thumburl') or ii['url'], 'sourcePage': ii['descriptionurl'], 'credit': author[:80],
        'license': lic, 'licenseUrl': md.get('LicenseUrl', {}).get('value') or None, 'provider': 'Wikimedia Commons',
    }


def main():
    sel = json.load(open('src/data/images/selection.json'))
    os.makedirs(OUT, exist_ok=True)
    out_path = 'src/data/generated/images.json'
    manifest = {}
    failed = []
    for pid, s in sel.items():
        print(pid)
        try:
            meta = commons(s['title']) if s.get('provider', 'commons') == 'commons' else {
                'download': s['original'], 'sourcePage': s['page'], 'credit': s['author'], 'license': s['license'],
                'licenseUrl': s.get('licenseUrl'), 'provider': s.get('providerName', s['provider'])}
            im = Image.open(io.BytesIO(get(meta['download'])))
            im = ImageOps.exif_transpose(im).convert('RGB')
            if 'crop' in s:  # [left, top, right, bottom] as fractions
                l, t, r, b = s['crop']
                im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
            widths = [w for w in WIDTHS if w <= im.width] or [im.width]
            for w in widths:
                h = round(im.height * w / im.width)
                r = im.resize((w, h), Image.LANCZOS)
                r.save(f'{OUT}/{pid}-{w}.avif', quality=52, speed=4)
                r.save(f'{OUT}/{pid}-{w}.webp', quality=78, method=6)
            tiny = im.resize((24, max(1, round(24 * im.height / im.width))), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
            buf = io.BytesIO()
            tiny.save(buf, 'WEBP', quality=40)
            manifest[pid] = {
                'base': f'images/places/{pid}', 'widths': widths, 'w': widths[-1], 'h': round(im.height * widths[-1] / im.width),
                'lqip': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(), 'alt': s['alt'],
                'credit': meta['credit'], 'license': meta['license'], 'sourcePage': meta['sourcePage'], 'provider': meta['provider'],
                **({'licenseUrl': meta['licenseUrl']} if meta.get('licenseUrl') else {}), **({'focus': s['focus']} if s.get('focus') else {}),
            }
            time.sleep(0.5)
        except Exception as e:  # noqa: BLE001
            print('  ! skipped:', e)
            failed.append(f'{pid}: {e}')
    json.dump(manifest, open(out_path, 'w'), ensure_ascii=False, indent=1)
    print(f'{len(manifest)} photos, {len(failed)} skipped')
    for f in failed:
        print('  -', f)
    if failed and '--strict' in sys.argv:
        sys.exit(1)


if __name__ == '__main__':
    main()
