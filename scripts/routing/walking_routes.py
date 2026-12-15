"""
Estimate walking routes from UNS Residence to nearby places.

Input:  an Overture Maps transportation/segment GeoParquet extract around UNS
        (release 2026-11-18.0, bbox ±0.035° around the property).
Output: src/data/generated/walking.json  {generated, method, speedKmh, routes: {placeId: {meters, minutes, snapM}}}

Method: build an undirected graph from segment vertices (motorways excluded),
snap origin and destination to the nearest graph vertex, run Dijkstra, and add
the two snap distances. Only places within MAX_STRAIGHT_M straight-line are
routed; routes over MAX_ROUTE_M are dropped (the site only shows walking for
routes up to 1.5 km). Pavements and crossings are NOT verified.

Usage: python scripts/routing/walking_routes.py <segments.parquet>
Requires: pyarrow, shapely, networkx
"""
import json, math, sys, glob, os, datetime
import pyarrow.parquet as pq
import networkx as nx
from shapely import wkb

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
UNS = (24.42998, 39.642516)
SPEED_KMH = 4.5
MAX_STRAIGHT_M = 2500
MAX_ROUTE_M = 3500
MAX_SNAP_M = 150
EXCLUDE = {'motorway'}

def hav(a, b):
    r = math.radians
    d = math.sin(r(b[0] - a[0]) / 2) ** 2 + math.cos(r(a[0])) * math.cos(r(b[0])) * math.sin(r(b[1] - a[1]) / 2) ** 2
    return 6371000 * 2 * math.asin(math.sqrt(d))

def key(lng, lat):
    return (round(lat, 6), round(lng, 6))

def main(path):
    t = pq.read_table(path, columns=['subtype', 'class', 'geometry']).to_pylist()
    G = nx.Graph()
    for s in t:
        if s['subtype'] != 'road' or s['class'] in EXCLUDE:
            continue
        coords = list(wkb.loads(s['geometry']).coords)
        for (x1, y1), (x2, y2) in zip(coords, coords[1:]):
            a, b = key(x1, y1), key(x2, y2)
            if a != b:
                w = hav(a, b)
                if not G.has_edge(a, b) or G[a][b]['w'] > w:
                    G.add_edge(a, b, w=w)
    # keep the largest connected component
    G = G.subgraph(max(nx.connected_components(G), key=len)).copy()
    nodes = list(G.nodes)

    def snap(p):
        best = min(nodes, key=lambda n: (n[0] - p[0]) ** 2 + ((n[1] - p[1]) * math.cos(math.radians(p[0]))) ** 2)
        return best, hav(p, best)

    o, osnap = snap(UNS)
    dist = nx.single_source_dijkstra_path_length(G, o, weight='w')
    routes = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'src/data/places/*.json'))):
        p = json.load(open(f, encoding='utf-8'))
        dest = (p['lat'], p['lng'])
        if hav(UNS, dest) > MAX_STRAIGHT_M:
            continue
        d, dsnap = snap(dest)
        if dsnap > MAX_SNAP_M or d not in dist:
            continue
        m = dist[d] + osnap + dsnap
        if m > MAX_ROUTE_M:
            continue
        routes[p['id']] = {'meters': round(m), 'minutes': max(1, round(m / (SPEED_KMH * 1000 / 60))), 'snapM': round(dsnap)}
    out = {
        'generated': datetime.date.today().isoformat(),
        'method': 'Dijkstra on Overture Maps road segments (release 2026-11-18.0), motorways excluded; '
                  f'{SPEED_KMH} km/h; sidewalks and crossings not verified',
        'speedKmh': SPEED_KMH,
        'originSnapM': round(osnap),
        'routes': routes,
    }
    with open(os.path.join(ROOT, 'src/data/generated/walking.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    print(f'graph {G.number_of_nodes()} nodes, origin snap {osnap:.0f} m, {len(routes)} routes')
    for k, v in sorted(routes.items(), key=lambda kv: kv[1]['meters']):
        print(f"  {k}: {v['meters']} m, {v['minutes']} min (snap {v['snapM']} m)")

if __name__ == '__main__':
    main(sys.argv[1])
