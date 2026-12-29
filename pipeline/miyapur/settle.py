"""Sets the buildings on the ground again after the ground has been baked anew, by the rule of base() in bake_buildings.py: `y` is the lowest ground
met every 2 m along the outline, `dy` how much it rises from there. Only records whose ground moved by more than 5 cm are touched.
Can be run at any time; run refresh.py last.
"""
import json, os, sys
from pathlib import Path
import numpy as np
import shapely

os.environ['HYD_DISTRICT'] = 'miyapur'
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import geo

WORLD = Path(__file__).resolve().parents[2]/'public/miyapur/world'


def grid(path=WORLD/'height.bin'):
    m = json.loads((WORLD/'height.json').read_text())
    return geo.Grid(np.fromfile(path, dtype='<i2').reshape(m['nz'], m['nx'])/100, m['x0'], m['z0'], m['step'])


def foot(p, G):
    L = shapely.Polygon(p).exterior
    q = shapely.line_interpolate_point(L, np.arange(0, L.length, 2.))
    y = G.at(shapely.get_x(q), shapely.get_y(q))
    return float(y.min()), float(y.max()-y.min())


def main():
    G, path = grid(), WORLD/'buildings/all.json'
    bs, moved = json.loads(path.read_text()), []
    for b in bs:
        y, dy = foot(b['p'], G)
        if abs(y-b['y']) <= .05 and abs(dy-b.get('dy', dy)) <= .15: continue
        moved.append((round(y-b['y'], 2), b['id']))
        b['y'] = round(y, 2)
        if 'dy' in b: b['dy'] = round(dy, 1)
    path.write_text(json.dumps(bs, ensure_ascii=False, separators=(',', ':')))
    print(len(moved), 'of', len(bs), 'buildings set on their ground again', sorted(moved, key=lambda m: -abs(m[0]))[:12])


if __name__ == '__main__':
    main()
