"""Singapore architecture from open footprints and height observations.

Shares the footprint pipeline, front detection and shop placement with the
city. Style choice is Singapore's: curtain-glass towers in the CBD, public
housing slabs, low shophouse rows in Chinatown, Kampong Glam and Little India.
Heights come from the map tags first, then the Open Buildings height map of
mid 2023; what neither shows is guessed.
"""
from collections import Counter
import json
import random
import zlib

import numpy as np
import shapely
from shapely import Polygon, box, Point as Pt, Point

import bake_buildings as city
import buildings_lib as lib
from . import skyline

import geo
from geo import ROOT, WORLD, RAW, Grid, ll2xz, load, load_osm
from .level import EXTENT
from .surfaces import grounds

# zones that get their own look, as (lon, lat) centre and radius in metres
SHOPTOWN = [(103.8462, 1.2821, 620, 'Chinatown'), (103.8590, 1.3019, 520, 'Kampong Glam'),
            (103.8495, 1.3043, 520, 'Little India'), (103.8617, 1.3145, 420, 'Geylang')]
CBD = Polygon([(103.8440, 1.2790), (103.8440, 1.2895), (103.8610, 1.2905), (103.8650, 1.2850),
               (103.8710, 1.2790), (103.8640, 1.2720), (103.8510, 1.2735)])
PUBLIC_HOUSING = [(103.8515, 1.3150, 700), (103.8690, 1.3130, 700), (103.8320, 1.2990, 550), (103.8300, 1.2820, 450)]


shp = [(Pt(float(ll2xz(lat, lon)[0]), float(ll2xz(lat, lon)[1])).buffer(r), name) for lon, lat, r, name in SHOPTOWN]

def footprints(roads, water):
    bs = lib.load(set(), city.log)
    bounds = EXTENT.buffer(45)
    bs = [b for b in bs if bounds.intersects(b['poly']) and (b['src'] == 'osm' or b.get('conf', 1) >= .62)]
    bs.sort(key=lambda b: b['id'])
    parks, plots = grounds()
    restricted = [w['poly'] for w in water]
    restricted.extend(p for p in parks.values() if p.area > 250 and not p.intersects(CBD))
    restricted = shapely.union_all(restricted)
    shapely.prepare(restricted)
    bs = [b for b in bs if not restricted.contains(b['poly'].representative_point())]
    bs = lib.merge(bs, set(), city.log)
    # a building that streets run through traps the rider against its walls:
    # drop any footprint that contains carriageway points of two or more roads
    car_by_street = {}
    for line, half, cls, layer, covered, name in roads:
        if cls == 'foot': continue
        for c in line.coords: car_by_street.setdefault((round(c[0]), round(c[1])), set()).add(id(line))
    def street_through(poly):
        seen = set()
        for c in poly.exterior.coords: pass
        mn_x, mn_z, mx_x, mx_z = poly.bounds
        for (cx, cz), streets in car_by_street.items():
            if mn_x < cx < mx_x and mn_z < cz < mx_z and poly.contains(Point(cx, cz)):
                seen.update(streets)
                if len(seen) >= 1: return True   # any street point inside a building is a mapping error
        return False
    corridors = shapely.STRtree([r[0].buffer(r[1] + (1.0 if r[2] in ('primary', 'trunk') else .65), quad_segs=3) for r in roads])
    out, notes = [], Counter()
    # a rider got wedged in the pocket between this block and Coleman Street's
    # kerbs: its bounds straddle the street, so it is mapped out of place. Out.
    MISALIGNED = {'w1075234631'}
    for b in bs:
        if b['poly'].area < 9: notes['too small'] += 1; continue
        if b['id'] in MISALIGNED: notes['left out, mapped over its street'] += 1; continue
        if street_through(b['poly']): notes['streets run through it'] += 1; continue
        hits = [int(q) for q in corridors.query(b['poly'], predicate='intersects')]
        if hits:
            keep = b['poly']
            for q in hits:
                keep = keep.difference(roads[q][0].buffer(roads[q][1] + .65, quad_segs=2))
            keep = [p for p in (keep.geoms if hasattr(keep, 'geoms') else [keep]) if p.geom_type == 'Polygon' and p.area > 9]
            if not keep: notes['cut away over a road'] += 1; continue
            b['poly'] = max(keep, key=lambda p: p.area)
        out.append(b)
    city.log('footprints left out', dict(notes))
    return out


class Heights:
    """Tags first, then the Open Buildings height map, then a guess."""

    def __init__(s):
        import os
        # the open height map has no sheet for this UTM zone: heights come from
        # the map tags and Overture, and what neither shows is guessed
        s.raster = lib.Raster() if os.path.exists(f'{RAW}/open_buildings/height_2023.npz') else None
        s.out = Counter()

    def look(s, b):
        r = b['r'] = s.raster.under(b['poly']) if s.raster else None
        t = b['tags']
        tagh = lib.num(t.get('height') or t.get('building:height'))
        if tagh is None and t.get('building:levels'):
            lv = int(lib.num(t.get('building:levels')) or 0)
            if lv: tagh = 3.2 * lv + 1.4
        b['seen'] = bool(tagh) or r is not None and r[3] > .5 and r[1] > 2.2
        b['low'] = not b['seen'] and r is not None and r[3] > .2 and r[2] < 7
        b['gone'] = b['src'] == 'osm' and 0 < (b.get('n') or 0) < city.BY_2023 and not b['seen'] and not b['low'] and (r is None or r[2] < 2.5)
        b['roof'] = tagh if tagh else (r[2] if b['seen'] else None)
        b['how'] = 'tag' if tagh else 'raster' if b['seen'] else None
        return b

    def top(s, b):
        s.look(b)
        if b['roof']: return min(b['roof'], 220), max(1, round(b['roof'] / 3.2)), b['how']
        return None

    def stands(s, b):
        s.look(b)
        if b['src'] != 'osm' or b.get('part') or b['tags'].get('name'): return True
        if b['gone']: s.out['left out, gone from the height map'] += 1; return False
        r = b['r']
        if r is None:
            if b['poly'].area > 120 or b['tags'].get('building:levels'): return True
            s.out['left out, nothing stands'] += 1; return False
        if r[3] < .3:
            if b['poly'].area > 500 and b.get('conf', 1) >= .8: return True
            s.out['left out, nothing stands'] += 1; return False
        return True

    def snap(s, h, lv, src, style, st):
        if style in ('canopy', 'tin_shed'): return h, 1
        floor = st['groundH'] + st['parapet']
        if lv is None: lv = max(1, round((h - floor) / 3.15) + 1)
        h = max(floor, h)
        return h, lv


def in_zone(b):
    p = b['poly'].representative_point()
    return p


def choose(b, rnd, h):
    """(use, style) for a Singapore block."""
    use, tagged = city.of_tags(b['tags'], b['poly'].area)
    if tagged in ('mosque', 'temple', 'institute', 'hospital', 'mall', 'hotel', 'site_net', 'canopy', 'tin_shed', 'brick_bare'):
        return use, tagged
    pt = b['poly'].representative_point()
    px, pz = float(pt.x), float(pt.y)
    tall = h >= 30
    big = b['poly'].area >= 900
    in_cbd = CBD.contains(pt)
    shophouse = any(z0.contains(pt) for z0, _ in shp) if shp else False
    if use is None:
        use = 'office' if in_cbd and big else 'apartments' if h >= 12 else 'house' if b['poly'].area < 220 else 'shop' if shophouse else 'office' if big else 'apartments'
    if in_cbd:
        if tall or big: return use, 'it_glass_dark' if h >= 90 else 'it_glass_blue' if h >= 40 else 'it_acp_ribbon' if big else 'office_small'
        return use, 'office_small'
    if shophouse and not tall: return use, 'mixed_shop' if use in ('shop', 'office') else 'house'
    if use == 'apartments' or b['tags'].get('building') == 'apartments':
        if tall: return 'apartments', 'apt_tower'
        return 'apartments', 'apt_balcony'
    if use == 'office': return 'office', 'it_glass_blue' if tall else 'it_acp_ribbon' if big else 'office_small'
    if use == 'shop': return 'shop', 'mixed_shop' if not big else 'mall'
    if use == 'house': return 'house', 'house'
    if use in ('it',): return 'office', 'it_glass_blue' if tall else 'it_acp_ribbon'
    return use, None


def make(b, styles, sizes, g):
    seed = zlib.crc32(b['id'].encode()) & 65535
    rng = random.Random(seed)
    city.base(b, g)
    b.setdefault('dos', {})
    known = sizes.top(b)
    if known: h, lv, src = known
    else:
        use = city.of_tags(b['tags'], b['poly'].area)[0] or ('shed' if b['poly'].area < 36 else 'house' if b['poly'].area < 150 else 'apartments')
        lv, src = 1 if b['gone'] else city.guess_levels(b, use, rng), 'guess'
        h = 3.1 * lv + 1
    use, style = choose(b, rng, h)
    if style is None: style = 'apt_balcony' if use == 'apartments' else 'office_small' if use == 'office' else 'mixed_shop' if use == 'shop' else 'house'
    s = styles[style]
    if src == 'guess': h = city.height_of(lv, s)
    if style in ('canopy', 'tin_shed'): h, lv = min(max(b['roof'] or h, 3.0), 10.5), 1
    elif style in ('temple', 'mosque'): h, lv = min(h if src != 'guess' else 6.4, 20), None
    if style not in ('canopy', 'tin_shed'): h = max(s['groundH'] + s['parapet'], h)
    h, lv = sizes.snap(h, lv, src if style not in ('canopy', 'tin_shed') else 'tag', style, s)
    return city.emit(b, styles, style, use, seed, rng, h, lv, src)


def main():
    level = load('level')
    g = Grid(level['h'] / 100)
    roads, _ = lib.roads()
    sizes = Heights()
    with open(f'{ROOT}/src/build/styles.json') as f: styles = json.load(f)
    bs = [b for b in footprints(roads, level['water']) if sizes.stands(b)]
    city.log('left out', dict(sizes.out))
    tree = shapely.STRtree([b['poly'] for b in bs])
    shops, why = city.named_places()
    city.fronts(bs, tree, roads)
    city.attach(bs, tree, city.near_places(shops))
    city.attach_names(bs, tree, shops, why)
    rows = [make(b, styles, sizes, g) for b in bs]
    city.shops(bs, rows, styles, why)
    import os
    os.makedirs(f'{WORLD}/buildings', exist_ok=True)
    payload = '[' + ','.join(map(city.fmt, rows)) + ']'
    with open(f'{WORLD}/buildings/all.json', 'w') as f:
        f.write(payload)
    with open(f'{WORLD}/towers.json', 'w') as f:
        json.dump(skyline.pack(json.loads(payload)), f, separators=(',', ':'))
    city.log(len(rows), 'blocks', dict(Counter(r['src'] for r in rows)))
    city.log('styles', dict(Counter(r['style'] for r in rows)))
