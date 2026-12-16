"""Pack the Overture road network for the home terrain scene.

Reads public/map/roads.geojson and public/terrain/dem.png and writes
public/terrain/roads.bin: draped line-segment vertices in whole metres of the
scene (x east, y up incl. vertical exaggeration + 12 m lift, z south) so the
browser can upload them directly instead of fetching and parsing 1.2 MB of
GeoJSON and sampling heights on the main thread.

Layout (little-endian): uint32 magic 0x524e5331 ('RNS1'), uint32 vertex counts
for rank 1, 2, 3; then int16 x, y, z per vertex, rank 1 first (mobile reads
ranks 1-2 only). Usage: python scripts/terrain/build_roads_bin.py
"""
import json, os, struct
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
dem = json.load(open(os.path.join(ROOT, 'src/data/terrain/dem.json')))
EXAGGERATION = 3.2  # keep in sync with src/lib/terrain.ts
b = dem['bounds']
W_KM, D_KM = dem['meters']['width'] / 1000, dem['meters']['height'] / 1000
RELIEF_KM = (dem['elevation']['max'] - dem['elevation']['min']) / 1000 * EXAGGERATION
hm = np.asarray(Image.open(os.path.join(ROOT, 'public/terrain/dem.png')).convert('L'), dtype=np.float64) / 255.0
h, w = hm.shape


def sample(u, v):
    # Same bilinear sampler as the browser (src/scripts/immersive/terrain-build.ts).
    x = min(w - 1.001, max(0.0, u * (w - 1)))
    y = min(h - 1.001, max(0.0, v * (h - 1)))
    x0, y0 = int(x), int(y)
    fx, fy = x - x0, y - y0
    return (hm[y0, x0] * (1 - fx) + hm[y0, x0 + 1] * fx) * (1 - fy) + (hm[y0 + 1, x0] * (1 - fx) + hm[y0 + 1, x0 + 1] * fx) * fy


def vert(lng, lat):
    u = (lng - b['west']) / (b['east'] - b['west'])
    v = (b['north'] - lat) / (b['north'] - b['south'])
    return (round((u - 0.5) * W_KM * 1000), round((sample(u, v) * RELIEF_KM + 0.012) * 1000), round((v - 0.5) * D_KM * 1000))


gj = json.load(open(os.path.join(ROOT, 'public/map/roads.geojson')))
ranks = {1: [], 2: [], 3: []}
for f in gj['features']:
    g = f['geometry']
    lines = [g['coordinates']] if g['type'] == 'LineString' else g['coordinates']
    out = ranks[f['properties']['r']]
    for ln in lines:
        for k in range(len(ln) - 1):
            out.extend(vert(*ln[k][:2]))
            out.extend(vert(*ln[k + 1][:2]))
counts = [len(ranks[r]) // 3 for r in (1, 2, 3)]
data = struct.pack('<4I', 0x524E5331, *counts) + np.array(ranks[1] + ranks[2] + ranks[3], dtype='<i2').tobytes()
open(os.path.join(ROOT, 'public/terrain/roads.bin'), 'wb').write(data)
print('roads.bin', counts, len(data), 'bytes')
