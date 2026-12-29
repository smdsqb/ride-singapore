"""The lifts of the housing blocks: one entry a tower tall enough to have one.

Door on the side that faces the nearest road, roof landing at the parapet, and
the floors counted as the bake counted them. Writes lifts.json beside the
world's tables for src/lifts to read.
"""
import json
import math
from pathlib import Path

import numpy as np

from geo import WORLD, Clock, xz2ll

def main():
    c = Clock()
    rows = json.loads(Path(WORLD, 'buildings/all.json').read_text())
    roads = json.loads(Path(WORLD, 'roads.json').read_text())
    segs = []
    for e in roads['edges']:
        if e['cls'] != 'foot':
            pts = e['pts']
            for k in range(len(pts) - 1):
                segs.append((pts[k][0], pts[k][2], pts[k + 1][0], pts[k + 1][2]))
    S = np.array(segs)
    out = []
    for b in rows:
        if b.get('style') not in ('apt_tower', 'apt_balcony') or b.get('h', 0) < 21 or b.get('holes'):
            continue
        p = np.asarray(b['p'])
        # door: the outline point nearest a carriageway
        px = p[:, 0][:, None]; pz = p[:, 1][:, None]
        ax, az, bx, bz = S[:, 0], S[:, 1], S[:, 2], S[:, 3]
        dx, dz = bx - ax, bz - az
        L2 = dx * dx + dz * dz + 1e-9
        t = np.clip(((px - ax) * dx + (pz - az) * dz) / L2, 0, 1)
        d2 = (px - ax - t * dx) ** 2 + (pz - az - t * dz) ** 2
        i, j = np.unravel_index(np.argmin(d2), d2.shape)
        if d2[i, j] > 24 ** 2: continue
        x = float(px[i, 0] + t[i, j] * dx[j]); z = float(pz[i, 0] + t[i, j] * dz[j])
        floors = max(6, round(b['h'] / 3.2))
        out.append(dict(x=round(x, 1), z=round(z, 1), y=b.get('y', 0), roof=round(b['y'] + b['h'] - .4, 2),
                        floors=floors, name=b.get('name') or '', lat=float(xz2ll(0, z)[0]), lon=float(xz2ll(x, 0)[1])))
    Path(WORLD, 'lifts.json').write_text(json.dumps(out, separators=(',', ':')))
    c(f'{len(out)} lifts of {len(rows)} blocks')
