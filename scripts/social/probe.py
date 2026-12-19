import json, re, urllib.parse, urllib.request
u = 'https://www.tiktok.com/@s82w1/video/7486920582689246481'
UAS = {'bot': 'uns-guide-oembed/1.0', 'chrome': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'}
for k, ua in UAS.items():
    for q in ['https://www.tiktok.com/oembed?url=' + urllib.parse.quote(u, safe=''), 'https://www.tiktok.com/oembed?url=' + urllib.parse.quote(u, safe='') + '&format=json']:
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(q, headers={'User-Agent': ua}), timeout=20))
            print(k, sorted(d), d.get('thumbnail_url', '')[:80], d.get('html', '')[:400])
        except Exception as e:
            print(k, 'ERR', e)
for url in ['https://www.tiktok.com/embed/v2/7486920582689246481', 'https://www.tiktok.com/player/v1/7486920582689246481']:
    try:
        h = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UAS['chrome']}), timeout=20).read().decode('utf8', 'replace')
        print(url, len(h), re.findall(r'https:\\?/\\?/[^"\']*tiktokcdn[^"\']*', h)[:5])
    except Exception as e:
        print(url, 'ERR', e)
