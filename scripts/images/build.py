"""Download the selected photos and make responsive AVIF/WebP files (runs in GitHub Actions).

Input:  src/data/images/selection.json
        { "<place-or-city-id>": { "provider": "commons", "title": "File:....jpg",
                                  "alt": {"ar": "...", "en": "..."}, "focus": "50% 40%" }, ... }
        For other providers give "original", "page", "author", "license", "licenseUrl".
        "equirect": {"yaw", "fov", "pitch"} cuts a flat view out of a 360 panorama.
        "illustrative": true + "caption" {ar,en} marks a photo of what a place serves, not the place.
Output: public/images/places/<id>-<width>.avif|webp and src/data/generated/images.json
        (dimensions, blurred preview, alt, credit, licence and source page per photo).

Commons metadata (author, licence) is read from the Commons API at build time, and a
file whose licence is not free for reuse is refused.
"""
import base64, io, json, math, os, re, sys, time, urllib.parse, urllib.request

from PIL import Image, ImageFilter, ImageOps

UA = 'UNS-Residence-guide-image-tool/1.0 (+https://github.com/afnan-altamimi/uns)'
WIDTHS = [480, 720, 960, 1600]
# Large files dominate the bytes and are seen big, where softer compression does not show.
QUALITY = {1600: (42, 70)}  # width: (avif, webp); others use (52, 78)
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
        'download': ii.get('thumburl') or ii['url'], 'original': ii['url'], 'width': ii.get('width'), 'sourcePage': ii['descriptionurl'], 'credit': author[:80],
        'license': lic, 'licenseUrl': md.get('LicenseUrl', {}).get('value') or None, 'provider': 'Wikimedia Commons',
    }


def view(im, yaw, fov=80, pitch=0.0, W=1600, H=1067):
    """Rectilinear view of an equirectangular 360 panorama, supersampled 2x for smooth edges.
    yaw is degrees from the image centre (positive turns right), pitch positive looks up."""
    import numpy as np
    eq = np.asarray(im)
    h, w = eq.shape[:2]
    W2, H2 = W * 2, H * 2
    f = (W2 / 2) / math.tan(math.radians(fov) / 2)
    xs, ys = np.meshgrid(np.arange(W2) - W2 / 2, np.arange(H2) - H2 / 2)
    d = np.stack([xs, ys, np.full_like(xs, f, dtype=float)], -1)
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    p = math.radians(pitch)
    y1 = d[..., 1] * math.cos(p) - d[..., 2] * math.sin(p)
    z1 = d[..., 1] * math.sin(p) + d[..., 2] * math.cos(p)
    lon = np.arctan2(d[..., 0], z1) + math.radians(yaw)
    lat = np.arcsin(np.clip(y1, -1, 1))
    u = ((lon / (2 * math.pi) + 0.5) % 1.0) * (w - 1)
    v = (lat / math.pi + 0.5) * (h - 1)
    out = Image.fromarray(eq[v.astype(int), u.astype(int)])
    return out.resize((W, H), Image.LANCZOS)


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
            eqr = s.get('equirect')
            im = Image.open(io.BytesIO(get(meta.get('original') if eqr else meta['download'])))
            im = ImageOps.exif_transpose(im).convert('RGB')
            if eqr:  # a view cut out of a 360 street-level panorama
                im = view(im, eqr.get('yaw', 0), eqr.get('fov', 80), eqr.get('pitch', 0))
            if 'crop' in s:  # [left, top, right, bottom] as fractions
                l, t, r, b = s['crop']
                im = im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height)))
            # 480 and 960 are always made (the site links them directly); a small source is upscaled to 960.
            widths = sorted({w for w in WIDTHS if w <= im.width} | {480, 960})
            for w in widths:
                h = round(im.height * w / im.width)
                r = im.resize((w, h), Image.LANCZOS)
                qa, qw = QUALITY.get(w, (52, 78))
                r.save(f'{OUT}/{pid}-{w}.avif', quality=qa, speed=4)
                r.save(f'{OUT}/{pid}-{w}.webp', quality=qw, method=6)
            tiny = im.resize((24, max(1, round(24 * im.height / im.width))), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
            buf = io.BytesIO()
            tiny.save(buf, 'WEBP', quality=40)
            manifest[pid] = {
                'base': f'images/places/{pid}', 'widths': widths, 'w': widths[-1], 'h': round(im.height * widths[-1] / im.width),
                'lqip': 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode(), 'alt': s['alt'],
                'credit': meta['credit'], 'license': meta['license'], 'sourcePage': meta['sourcePage'], 'provider': meta['provider'],
                **({'licenseUrl': meta['licenseUrl']} if meta.get('licenseUrl') else {}), **({'focus': s['focus']} if s.get('focus') else {}),
                **({'illustrative': True} if s.get('illustrative') else {}), **({'caption': s['caption']} if s.get('caption') else {}),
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
