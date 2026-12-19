"""Resolve official TikTok oEmbed data (thumbnail, author, title) for the videos linked from places.

Input: scripts/social/videos.json [{place, url}]. Output: social-thumbs.json
{video_id: {place, url, thumbnail_url, thumbnail_width, thumbnail_height, author_name, title, fetched}}.
Thumbnails are not downloaded: the site shows TikTok's own signed thumbnail URL (it expires,
so this runs daily). See https://developers.tiktok.com/doc/embed-videos/ (oEmbed).
"""
import datetime as dt, json, re, sys, time, urllib.parse, urllib.request

vids = json.load(open('scripts/social/videos.json'))
out, fails = {}, []
for v in vids:
    vid = re.search(r'/video/(\d+)', v['url']).group(1)
    if vid in out:
        continue
    q = 'https://www.tiktok.com/oembed?url=' + urllib.parse.quote(v['url'], safe='')
    try:
        req = urllib.request.Request(q, headers={'User-Agent': 'uns-guide-oembed/1.0'})
        d = json.load(urllib.request.urlopen(req, timeout=20))
        if not d.get('thumbnail_url'):
            raise ValueError('no thumbnail; keys=' + ','.join(sorted(d)) + ' ' + json.dumps(d)[:300])
        out[vid] = {'place': v['place'], 'url': v['url'], 'thumbnail_url': d['thumbnail_url'],
                    'thumbnail_width': d.get('thumbnail_width'), 'thumbnail_height': d.get('thumbnail_height'),
                    'author_name': d.get('author_name'), 'title': (d.get('title') or '')[:200],
                    'fetched': dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')}
    except Exception as e:
        fails.append({'url': v['url'], 'error': str(e)[:200]})
    time.sleep(0.5)
json.dump(out, open('social-thumbs.json', 'w'), ensure_ascii=False, indent=1)
json.dump(fails, open('social-fails.json', 'w'), indent=1)
print(f'resolved {len(out)}, failed {len(fails)}')
for f in fails[:10]:
    print('fail', f)
sys.exit(0 if out else 1)
