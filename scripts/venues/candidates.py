"""Collect official marketing photos of venues from their own public web pages (website, menu
platform, link page) and lay them out as numbered contact sheets for review.
Runs in GitHub Actions (venue-candidates.yml). Owner decision 2026-12-19.

Output (branch venue-candidates): sheets/<place>.jpg and index.json {place: [{n, url, page, w, h}]}.
"""
import io, json, os, re, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageOps

UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
SKIP_LINK = re.compile(r'(instagram|tiktok|snapchat|twitter|x\.com|wa\.me|whatsapp|facebook|youtube|apple\.com|google\.|mailto:|tel:)', re.I)
MAX_PER = 30


def get(url, timeout=25):
    h = {'User-Agent': UA, 'Accept-Language': 'ar,en;q=0.8'}
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
        return r.read(), r.geturl()


def imgs_in(html, base):
    found = []
    for m in re.finditer(r'<meta[^>]+(?:property|name)=["\'](?:og:image|twitter:image)["\'][^>]+content=["\']([^"\']+)', html, re.I):
        found.append(m.group(1))
    for m in re.finditer(r'(?:src|data-src|href)=["\']([^"\']+\.(?:jpe?g|png|webp)(?:\?[^"\']*)?)["\']', html, re.I):
        found.append(m.group(1))
    for m in re.finditer(r'srcset=["\']([^"\']+)["\']', html, re.I):
        parts = [p.strip().split(' ')[0] for p in m.group(1).split(',') if p.strip()]
        if parts:
            found.append(parts[-1])
    for m in re.finditer(r'https?:\\?/\\?/[^"\'\s<>]+?\.(?:jpe?g|png|webp)(?:\?[^"\'\s<>]*)?', html, re.I):
        found.append(m.group(0).replace('\\/', '/'))
    out = []
    for u in found:
        u = urllib.parse.urljoin(base, u.replace('&amp;', '&'))
        if u.startswith('http') and u not in out and not re.search(r'(logo|icon|favicon|sprite|avatar|flag|badge|placeholder)', u, re.I):
            out.append(u)
    return out


def links_in(html, base):
    out = []
    for m in re.finditer(r'href=["\']([^"\']+)["\']', html, re.I):
        u = urllib.parse.urljoin(base, m.group(1).replace('&amp;', '&'))
        if u.startswith('http') and not SKIP_LINK.search(u) and urllib.parse.urlparse(u).netloc != urllib.parse.urlparse(base).netloc and u not in out:
            out.append(u)
    return out[:6]


def main():
    src = json.load(open('scripts/venues/sources.json'))
    os.makedirs('out/sheets', exist_ok=True)
    index = {}
    for pid, s in src.items():
        cands = [(u, s.get('page', u)) for u in s.get('img', [])]  # (image url, page it was found on); known images first
        for page in s.get('web', []):
            try:
                raw, final = get(page)
                html = raw.decode('utf8', 'replace')
                cands += [(u, final) for u in imgs_in(html, final)]
                for link in (links_in(html, final) if s.get('follow', True) else []):
                    try:
                        r2, f2 = get(link)
                        cands += [(u, f2) for u in imgs_in(r2.decode('utf8', 'replace'), f2)]
                    except Exception as e:  # noqa: BLE001
                        print('  link fail', link, str(e)[:80])
            except Exception as e:  # noqa: BLE001
                print('  page fail', page, str(e)[:100])
        seen, tiles = set(), []
        for u, page in cands:
            if u in seen or len(tiles) >= MAX_PER:
                continue
            seen.add(u)
            try:
                raw, _ = get(u, timeout=20)
                im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
            except Exception:  # noqa: BLE001
                continue
            if min(im.size) < 400:
                continue
            tiles.append({'n': len(tiles) + 1, 'url': u, 'page': page, 'w': im.size[0], 'h': im.size[1], 'im': im})
        print(pid, len(cands), 'candidates,', len(tiles), 'usable')
        index[pid] = [{k: v for k, v in t.items() if k != 'im'} for t in tiles]
        if tiles:
            cols, tw, th = 5, 300, 300
            rows = (len(tiles) + cols - 1) // cols
            sheet = Image.new('RGB', (cols * tw, rows * th), 'white')
            d = ImageDraw.Draw(sheet)
            for i, t in enumerate(tiles):
                x, y = (i % cols) * tw, (i // cols) * th
                sheet.paste(ImageOps.fit(t['im'], (tw - 6, th - 6)), (x + 3, y + 3))
                d.rectangle([x + 3, y + 3, x + 70, y + 30], fill='black')
                d.text((x + 8, y + 8), f"{t['n']} {t['w']}", fill='yellow')
            sheet.save(f'out/sheets/{pid}.jpg', quality=80)
    json.dump(index, open('out/index.json', 'w'), indent=1)


if __name__ == '__main__':
    main()
