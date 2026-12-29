"""The MRT on the map: every line drawn in its official colour, with its stations.

Sources: the route relations in the OSM extract (they carry the line's name,
ref and colour), the railway ways with their geometry, and the station nodes.
Writes the district's ui/map.json: `metro` becomes a list of coloured lines
`{c, p}` (plain polylines stay legal), and stations join the places.
"""
import json
import math
from collections import defaultdict
from pathlib import Path

import numpy as np

from geo import ROOT, WORLD, Clock, ll2xz, load_osm

# Official colours (LTA), by the line ref the map shows: the relations carry their own colour tag, which wins.
OFFICIAL = {'NSL': '#d42e12', 'EWL': '#009645', 'CCL': '#fa9e0d', 'NEL': '#9b0032', 'DTL': '#0057b8',
            'TEL': '#9d5b2b', 'BP': '#78856b', 'SK': '#78856b', 'PG': '#78856b'}


def ways_by_id():
    out = {}
    for e in load_osm('roads'):
        if e.get('type') == 'way' and e.get('geometry'):
            out[e['id']] = np.array([((p['lon'] - 103.85) * 111290, -(p['lat'] - 1.32) * 110575) for p in e['geometry']])
    return out


def main():
    c = Clock()
    wx = ways_by_id()
    nodes = {}
    for e in load_osm('nodes'):
        if e.get('type') == 'node':
            nodes[e['id']] = (float(ll2xz(e['lat'], e['lon'])[0]), float(ll2xz(e['lat'], e['lon'])[1]), e.get('tags', {}))
    lines, stations = defaultdict(list), {}
    for r in load_osm('routes'):
        t = r.get('tags', {})
        if r.get('type') != 'relation' or t.get('route') not in ('subway', 'light_rail', 'train'):
            continue
        ref = t.get('ref') or ''
        name = t.get('name') or ref
        col = t.get('colour') or OFFICIAL.get(ref, '#111111')
        pts = []
        for m in r.get('members', []):
            if m.get('type') == 'way' and m.get('ref') in wx and m.get('role') in ('', 'hail_and_ride'):
                pts.append(wx[m['ref']])
            elif m.get('type') == 'node' and m.get('ref') in nodes and m.get('role') == 'stop':
                x, z, nt = nodes[m['ref']]
                if nt.get('station') or nt.get('name'):
                    stations.setdefault((name, nt.get('name') or ''), (x, z))
        if pts:
            merged = [pts[0]]
            for q in pts[1:]:
                merged.append(q)
            path = np.vstack(merged)
            step = np.hypot(*(path[1:] - path[:-1]).T).sum()
            if step > 400:
                lines[(ref, name, col)].append(path)
    c(f'{len(lines)} line groups, {len(stations)} stations')
    here = Path(WORLD).parent
    f = here / 'ui' / 'map.json'
    file = json.loads(f.read_text()) if f.exists() else {'places': []}
    metro = []
    for (ref, name, col), paths in sorted(lines.items()):
        for p in paths:
            metro.append({'c': col, 'line': f'{ref} {name}', 'p': [round(float(v), 1) for v in p.ravel()]})
    file['metro'] = metro
    for (name, st), (x, z) in sorted(stations.items()):
        file['places'].append(dict(id=f'st-{abs(hash((name, st))) % 1000000}', name=st, te='', kind='station',
                                   x=round(x), z=round(z), r=26, src='osm', keywords=f'{name} mrt station'))
    f.parent.mkdir(exist_ok=True)
    f.write_text(json.dumps(file, ensure_ascii=False, separators=(',', ':')))
    c(f'{len(metro)} line paths, {len(file["places"])} places in map.json')
