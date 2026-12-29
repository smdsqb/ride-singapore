"""How tall a building is, and whether it stands at all: the rules of the main area (pipeline/bake_buildings.py) for Miyapur.

In this order: a height or storeys written on the map, a laser reading of its roof (laser.py), the open height map of mid 2023 corrected on laser
roofs. Only what none of them shows is guessed. An outline drawn by a machine with nothing on it in the height map is left out, and so is a small
old one from OpenStreetMap: both rules are the main area's."""
import json
import math
import re
from collections import Counter
from pathlib import Path

import bake_buildings as city
import buildings_lib as lib

HERE = Path(__file__).parent
# Buildings that a script of this folder names must not be dropped before that script has run.
NAMED = {k for f in HERE.glob('*.py') for k in re.findall(r"'([wvr][0-9a-f]{6,}(?:\.\w+)?)'", f.read_text())}
# A large outline that its maker is this sure of stays, with a guessed height: of 29 left out by the main area's rule and seen in the owner's
# pictures, 4 of the 5 above this line do stand (built since, or missed by the height map), 2 of the 24 below it.
SURE = .88
CAP = 95            # the height map ends at 100 m


class Heights:
    def __init__(s):
        s.raster = lib.Raster()
        s.laser = json.loads((HERE/'laser.json').read_text())
        a = s.laser.pop('_')['raster_fix']
        s.fix = lambda v: a[0]+a[1]*v+a[2]*max(v-30, 0)+a[3]*max(v-68, 0)
        s.out = Counter()

    def look(s, b):
        """Adds what the measurements say: r (median, 75th, 90th percentile, share above 2 m), seen, low, gone, roof."""
        r = b['r'] = s.raster.under(b['poly'])
        las = s.laser.get(b['id'])
        b['seen'] = bool(las) or r is not None and r[3] > .5 and r[1] > 2.2
        b['low'] = not b['seen'] and r is not None and r[3] > .2 and r[2] < 7      # something low stood on part of it
        b['gone'] = b['src'] == 'osm' and 0 < (b.get('n') or 0) < city.BY_2023 and not b['seen'] and not b['low'] and (r is None or r[2] < 2.5)
        b['roof'], b['how'] = (las['h'], 'laser') if las else (s.fix(r[2]), 'raster') if b['seen'] else (None, None)
        return b

    def stands(s, b):
        s.look(b)
        r = b['r']
        if b['id'] in NAMED or b['src'] == 'dossier' or b.get('part') or b['tags'].get('name'): return True
        a = b['poly'].area
        why = None
        if b['src'] == 'osm':
            if b['gone'] and a < 60: why = 'small, mapped before mid 2023, nothing there then'
        elif not b['seen'] and r is not None and (r[3] < .35 or r[1] < 2.2) and not (a >= 100 and b.get('conf', 0) >= SURE): why = 'drawn by a machine, nothing there in mid 2023'
        elif b.get('conf', 1) < .66 and a < 25: why = 'drawn by a machine, weak'
        if why: s.out[why] += 1
        return not why

    def top(s, b):
        """(metres to the top of the parapet, storeys said by the map or None, where from) or None: nobody knows."""
        t, r, a = b['tags'], b['r'], b['poly'].area
        tag, lv = lib.num(t.get('height')), city.tag_levels(t)
        roof = b['roof']
        hr = roof+(.9 if roof > 5 else .3) if roof else min(4.5, max(3., r[2])) if b['low'] and not (lv or tag) else None
        how = b['how'] or 'raster'
        if tag and not 2.5 < tag < 180: tag = None
        if tag and hr and a > 500 and how == 'laser' and not .7 < hr/tag < 1.35: tag = None
        if tag: return tag, lv, 'tag'
        if lv:
            said = 3.1*lv+1
            # Storeys are counted, the measurement gives the metres. Maps here often leave out the open parking floor under the flats.
            if hr and r and r[2] < CAP or how == 'laser' and hr:
                q = hr/said
                if .8 < q < 1.32 or how == 'laser' and q > .6: return hr, lv if .75 < q < 1.15 else None, how
                if 1.32 <= q < 1.7: return hr, None, how
            return said, lv, 'tag'
        if b.get('ovh') and b['ovh'] > 2.5: return b['ovh'], None, 'overture'
        if hr: return hr, None, how
        return None

    def snap(s, h, lv, src, style, S):
        """Whole storeys, so that floors line up; what is taller than twelve keeps its height."""
        lv = lv or city.storeys(h, S)
        if src == 'raster' and lv <= 12:
            lo = city.height_of(lv, S)
            h = lo+max(-.6, min(.9, h-lo))
        return max(h, 2.6), lv
