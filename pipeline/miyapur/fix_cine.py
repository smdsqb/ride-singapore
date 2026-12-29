"""Cine Town's records in the baked world: the outline of the cinema as measured, the mapped hotel beside it instead of a raster blob, and one mapped
house whose outline has moved on the map. Can be run again at any time. The recipe for a full bake is cinemas.py, from the same site.json.
"""
import json, sys
from pathlib import Path
from shapely import Polygon

sys.path.insert(0, str(Path(__file__).parent))
import settle

ROOT = Path(__file__).resolve().parents[2]
WORLD = ROOT/'public/miyapur/world'
SITE = json.loads((ROOT/'src/districts/miyapur/landmarks/cine-town/site.json').read_text())


def main():
    path = WORLD/'buildings/all.json'
    bs = json.loads(path.read_text())
    by = {b['id']: b for b in bs}
    c = by['gCineTown']
    c.update(p=SITE['building'], h=15.2, src='dossier')
    h = by.get('w1598059420') or by['gCineSouth']
    h.update(id='w1598059420', p=SITE['hotel'], h=20.4, lv=5, lm='cine-town', src='dossier')
    by['vf6aca6f2e8'].update(lm='cine-town')  # its arched front, drawn with it
    # OpenStreetMap way 356294462, as mapped in December 2026.
    by['w356294462'].update(p=[[-826.8,-89.7],[-813.2,-86.2],[-818.9,-68.2],[-832,-72.5]])
    # The long white-roofed shed north of the cinema, on no map: corners from the same two pictures, about 3 m good; no name is claimed.
    shed = by.get('gCineShed')
    if not shed: bs.append(shed := dict(id='gCineShed'))
    shed.update(p=[[-868.5,-72.3],[-869.8,-84.8],[-915.2,-80],[-914,-67.6]], y=0, dy=0, h=7, lv=1, use='shed', style='tin_shed', seed=20417, col=1, src='dossier')
    mine = (c, h, by['w356294462'], shed)
    G = settle.grid()
    for b in mine:
        y, dy = settle.foot(b['p'], G)
        b['y'], b['dy'] = round(y, 2), round(dy, 1)
    path.write_text(json.dumps(bs, ensure_ascii=False, separators=(',', ':')))
    for b in bs:
        for a in mine:
            if b is not a and Polygon(b['p']).intersection(Polygon(a['p'])).area > 2: print('overlap', a['id'], b['id'], b.get('src'), b['h'], b['p'][0])


if __name__ == '__main__':
    main()
