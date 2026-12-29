"""Where the flyover works fit: the median of NH 65, measured from the baked ground.

Writes src/districts/miyapur/landmarks/highway/median.json: a station every
4 m from Allwyn X Roads to Miyapur X Roads with its middle [x, z], the
direction across to the north [nx, nz] and half the width between the outer
edges of the kerbs, all read from the surface raster that the game rides on.
The model of the works and its walls follow these stations, so after a change
of the road run this again (standard library and numpy):

  data/.venv/bin/python pipeline/miyapur/nh65_works.py
"""
import gzip
import json
import math
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
WORLD = ROOT / 'public/miyapur/world'
OUT = ROOT / 'src/districts/miyapur/landmarks/highway/median.json'
MEDIAN = {8, 9, 11}   # median, its painted kerb, paved median
STEP, FROM, TO = 4.0, -960.0, -72.0
tiles = {}


def surface(x, z):
    k = math.floor(x / 256), math.floor(z / 256)
    if k not in tiles:
        raw = (WORLD / f'surf/t_{k[0]}_{k[1]}.bin').read_bytes()
        if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)      # packed only at the end of a bake
        tiles[k] = np.frombuffer(raw, np.uint8).reshape(1024, 1024)
    return int(tiles[k][int((z - k[1] * 256) * 4), int((x - k[0] * 256) * 4)])


def carriageway(edges, east):
    """The trunk road's centre line for one direction, sorted by x."""
    pts = []
    for e in edges:
        if e['cls'] != 'trunk':
            continue
        p = e['pts']
        if (p[-1][0] > p[0][0]) == east and FROM - 80 < p[0][0] < TO + 80:
            pts += [(q[0], q[2]) for q in p]
    return np.array(sorted(set(pts)))


def main():
    edges = json.loads((WORLD / 'roads.json').read_text())['edges']
    a, b = carriageway(edges, True), carriageway(edges, False)
    mid = lambda x: (np.interp(x, a[:, 0], a[:, 1]) + np.interp(x, b[:, 0], b[:, 1])) / 2
    rows, x = [], FROM
    while x < TO:
        z = mid(x)
        dx, dz = 2.0, mid(x + 1) - mid(x - 1)
        l = math.hypot(dx, dz)
        nx, nz = dz / l, -dx / l     # across, to the north
        t = np.arange(-9, 9.01, .125)
        on = [surface(x + nx * k, z + nz * k) in MEDIAN for k in t]
        # The run of median nearest to the middle between the carriageways.
        runs, start = [], None
        for i, v in enumerate(on + [False]):
            if v and start is None:
                start = i
            elif not v and start is not None:
                runs.append((t[start], t[i - 1])); start = None
        best = min(runs, key=lambda r: abs(r[0] + r[1]) if r[1] - r[0] > .5 else 99, default=None)
        if best and best[1] - best[0] > .5 and abs(best[0] + best[1]) < 6:
            c, half = (best[0] + best[1]) / 2, (best[1] - best[0]) / 2
            rows.append([round(float(v), 2) for v in (x + nx * c, z + nz * c)]
                        + [round(float(v), 3) for v in (nx, nz)] + [round(float(half), 2)])
        x += STEP * 2 / l
    # Smooth the raster's steps.
    s = np.array(rows)
    for k in (0, 1, 4):
        v = np.pad(s[:, k], 2, mode='edge')
        if k == 4:
            s[:, k] = np.min([v[i:i + len(s)] for i in range(5)], axis=0)
    gaps = [(round(p[0]), round(q[0])) for p, q in zip(rows, rows[1:]) if q[0] - p[0] > STEP * 1.6]
    text = '[\n' + ',\n'.join('  ' + json.dumps([round(float(v), 3) for v in r]) for r in s) + '\n]\n'
    OUT.write_text(text)
    print(len(rows), 'stations;', 'openings between', gaps, '; half widths',
          [(round(r[0]), round(float(r[4]), 2)) for r in s[::12]])


if __name__ == '__main__':
    main()
