"""The buildings at Allwyn X Roads (src/districts/miyapur/landmarks/allwyn-x) in the list of buildings.

    python pipeline/miyapur/allwyn.py            corrects public/miyapur/world/buildings/all.json and its line in manifest.json
    python pipeline/miyapur/allwyn.py --dry      says what it would do

May run again at any time, also after other scripts have changed the list: records are found by id, what is there already is left alone.
Outlines are read from site.ts, so that list and model cannot drift apart. Heights: docs/research/landmarks/allwyn-x.json.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
WORLD = ROOT / 'public/miyapur/world'
SITE = (ROOT / 'src/districts/miyapur/landmarks/allwyn-x/site.ts').read_text()
RINGS = {n: json.loads(v) for n, v in re.findall(r'export const (\w+): Point\[\] = (\[\[.*?\]\])', SITE)}
LM = 'allwyn-x'

meta = json.loads((WORLD / 'height.json').read_text())
grid = np.fromfile(WORLD / meta.get('file', 'height.bin'), '<i2').reshape(meta['nz'], meta['nx']) / 100


def ground(x, z):
    u, v = (x - meta['x0']) / meta['step'], (z - meta['z0']) / meta['step']
    i, j = int(u), int(v)
    a, c = u - i, v - j
    return float((grid[j, i] * (1 - a) + grid[j, i + 1] * a) * (1 - c) + (grid[j + 1, i] * (1 - a) + grid[j + 1, i + 1] * a) * c)


def stand(q):
    """Lowest ground along the outline, and how much higher it gets."""
    g = []
    for i, (x, z) in enumerate(q['p']):
        x1, z1 = q['p'][(i + 1) % len(q['p'])]
        n = max(1, int(np.hypot(x1 - x, z1 - z) // 2))
        g += [ground(x + (x1 - x) * k / n, z + (z1 - z) * k / n) for k in range(n)]
    q['y'] = round(min(g), 2)
    q.pop('dy', None)
    if max(g) - min(g) > .5:
        q['dy'] = round(max(g) - min(g), 1)


# Drawn by the landmark. (id, outline in site.ts or None to keep the mapped one, first corner, storeys, height, use, style)
MODELLED = [
    ('w355895054', None, 0, 5, 16.4, 'shop', 'mixed_shop'),
    ('w355895008', None, 0, 1, 8.8, 'hotel', 'hotel'),
    ('w355895217', 'yard', 0, 1, 4.6, 'shop', 'tin_shed'),
    ('w355894829', None, 0, 5, 16.4, 'hospital', 'hospital'),
    ('w355895235', None, 0, 5, 16, 'apartments', 'apt_balcony'),
    ('w355895225', None, 0, 2, 6.8, 'shop', 'mixed_shop'),
    ('v934523371b', 'madhura', 0, 5, 23.4, 'hotel', 'hotel'),
    ('v1afae0ce13', 'clinic', 0, 4, 12.9, 'hospital', 'hospital'),
    ('ve65fb4d69d', 'mayura', 0, 5, 15.6, 'hospital', 'hospital'),
    ('w355869827', 'bank', 0, 5, 15, 'shop', 'mixed_shop'),
    ('v3fd27c3b68', 'frame', 0, 5, 15.4, 'site', 'site_net'),
    ('w355894773', None, 0, 5, 17.7, 'apartments', 'apt_balcony'),
    ('w355894843', None, 0, 5, 18.8, 'shop', 'mixed_shop'),
    ('w740696767', 'mall', 2, 6, 31.3, 'mall', 'mall'),
    ('w1597611048', 'slab', 0, 14, 45, 'apartments', 'apt_tower'),
]
# Not on the map and in no list so far.
NEW = [
    ('gAllwynShop', 'shop', 2, 7.8, 'shop', 'mixed_shop'),
    ('gAllwynRedHall', 'red', 1, 7.4, 'shop', 'mixed_shop'),
    ('gAllwynWide', 'wide', 5, 17, 'office', 'office_small'),
    ('gAllwynHotel', 'hotel', 9, 30.2, 'hotel', 'hotel'),
]
# Pieces of the buildings above, or guesses that stand where the pictures show a road, a forecourt or trees.
GONE = {
    'v8102eec535': 'rear half of the clinic', 've98713b570': 'rear of the grey clinic', 'v0522daa159': 'stair tower of the bank building',
    'v5c33956d45': 'eastern half of the concrete frame', 'v96d380769e': 'corner of the white house', 'w355895097': 'corner of the white house',
    'vaf2edc8cbd': 'forecourt and roof of the red hall', 'vbb78a4255e': 'forecourt of the red hall', 'vd9252eea3f': 'the little tower behind the red hall',
    'vbada9040dd': 'trees and a lane beside the clinic', 'w355870052': 'car park of the grey clinic', 'w355869340': 'car park of the grey clinic',
    'vd38b722d9c': 'stands inside the hotel', 'v41c821247b': 'stands inside the mall', 'v7625397734': 'forecourt of the mall',
    'v285b9b64f4': 'forecourt of the banquet hall, where the footbridge comes down', 'v385aa4eab0': 'trees behind the bank', 'vec4057cb22': 'trees behind the bank',
    'vd62f5c134f': 'trees and a low roof before the slab', 'v6a9ce0379d': 'lane beside the slab', 'v2ce43e93b7': 'car park', 'vea618c44d8': 'lane beside the hotel',
    'w1597611049': 'one slab with 1048', 'w1597611050': 'one slab with 1048', 'w1597611051': 'one slab with 1048', 'w1597611052': 'one slab with 1048',
}
# Stay plain buildings; only what the pictures contradict is put right.
PLAIN = {
    'w355894770': {'lv': 5, 'h': 16, 'col': 6, 'src': 'dossier'},  # grey-white, not red
    'w355869228': {'lv': 5, 'h': 15.6, 'col': 3, 'src': 'dossier'},  # cream-grey, not pink
    'w355894807': {'col': 3},
    'w740696768': {'lv': 6, 'h': 19.5, 'src': 'dossier'},
    'w355870205': {'lv': 1, 'h': 4, 'use': 'shed', 'style': 'tin_shed', 'src': 'dossier'},
    # Sheds under white sheets between the restaurant and the slab, blue ones at the bus stop, a brown one behind the grey clinic.
    'w355895231': {'lv': 1, 'h': 5, 'use': 'shed', 'style': 'tin_shed', 'col': 1, 'src': 'dossier'},
    'w355895078': {'lv': 1, 'h': 5, 'use': 'shed', 'style': 'tin_shed', 'col': 1, 'src': 'dossier'},
    'w355894939': {'lv': 1, 'h': 5, 'use': 'shed', 'style': 'tin_shed', 'col': 1, 'src': 'dossier'},
    'v1e8697042d': {'lv': 1, 'h': 4.4, 'use': 'shed', 'style': 'tin_shed', 'col': 1, 'src': 'dossier'},
    'w355895036': {'lv': 1, 'h': 4.5, 'use': 'shed', 'style': 'tin_shed', 'col': 0, 'src': 'dossier'},
    'w355870138': {'lv': 1, 'h': 4.2, 'use': 'shed', 'style': 'tin_shed', 'col': 2, 'src': 'dossier'},
}


def build(rows):
    by = {q['id']: q for q in rows}
    said = []

    def put(q, **new):
        old = {k: q.get(k) for k in new}
        q.update(new)
        if any(old[k] != new[k] for k in new):
            said.append(f"{q['id']}: " + ', '.join(f'{k} {old[k]} -> {new[k]}' for k in new if k != 'p' and old[k] != new[k]) + (', outline' if 'p' in new and old['p'] != new['p'] else ''))

    for i, ring, first, lv, h, use, style in MODELLED:
        q = by.get(i)
        if q is None:
            said.append(f'{i}: MISSING')
            continue
        r = RINGS[ring] if ring else q['p']
        put(q, p=r[first:] + r[:first] if ring else r, h=h, lv=lv, use=use, style=style, lm=LM, src='dossier')
        q['col'] = min(q['col'], 1)
        if ring:
            stand(q)
    for i, ring, lv, h, use, style in NEW:
        q = by.get(i)
        if q is None:
            q = {'id': i}
            rows.append(q)
            said.append(f'{i}: new')
        q.update(p=RINGS[ring], y=0, h=h, lv=lv, use=use, style=style, seed=int(hashlib.sha1(i.encode()).hexdigest()[:4], 16), col=0, lm=LM, src='dossier')
        stand(q)
    for i, new in PLAIN.items():
        if i in by:
            put(by[i], **new)
            if new.get('use') == 'shed':
                by[i].pop('shop', None)
        else:
            said.append(f'{i}: MISSING')
    for i in GONE:
        if i in by:
            said.append(f'{i}: out, {GONE[i]}')
    return [q for q in rows if q['id'] not in GONE], said


def main():
    f = WORLD / 'buildings/all.json'
    before = f.read_bytes()
    rows, said = build(json.loads(before))
    data = json.dumps(rows, ensure_ascii=False, separators=(',', ':')).encode()
    print('\n'.join(said) or 'nothing to change')
    print(f'buildings/all.json {len(before)} -> {len(data)} bytes, {len(rows)} buildings')
    if '--dry' in sys.argv:
        return
    f.write_bytes(data)
    m = WORLD / 'manifest.json'
    files = json.loads(m.read_text())
    files['files']['buildings/all.json'] = [len(data), hashlib.sha1(data).hexdigest()[:12]]
    m.write_text(json.dumps(files, ensure_ascii=False, separators=(',', ':')))


if __name__ == '__main__':
    main()
