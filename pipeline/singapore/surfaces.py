"""Partition road, kerb, plot, park and bay surfaces before triangulation.

Singapore downtown: asphalt carriageways, concrete service lanes and car parks,
footpaths along the majors and the waterfront promenades, and the many parks
and plazas of Marina Bay. Every square metre belongs to exactly one surface.
"""
from collections import defaultdict
import numpy as np
from shapely import LineString, Polygon, box

from geo import Clock, load, load_osm, way_xz
from ground_polys import U, add, cap, cut, flat, save_network
from .level import EXTENT, MAIN

FOOT_ALONG = ('trunk', 'primary', 'secondary', 'tertiary')
GREEN_L = ('park', 'garden', 'pitch', 'playground', 'common', 'golf_course')
GREEN_U = ('grass', 'recreation_ground', 'village_green', 'forest', 'meadow')
PLOT_L = ('retail', 'commercial', 'industrial', 'residential')
PLOT_A = ('parking', 'school', 'college', 'university', 'hospital', 'place_of_worship', 'community_centre', 'marketplace')


def road_key(e):
    if e['cls'] == 'foot': return 'path'
    if e['surf'] == 'concrete': return 'concrete'
    return 'asphalt' if e['cls'] in MAIN else 'asphalt_old'


def grounds():
    parks, plots = {}, defaultdict(list)
    for w in load_osm('land') + load_osm('lines'):
        if w['type'] != 'way' or len(w.get('geometry', [])) < 4:
            continue
        t = w.get('tags', {})
        p = Polygon(way_xz(w)).buffer(0)
        if not p.intersects(EXTENT) or p.area < 5: continue
        if t.get('leisure') in GREEN_L or t.get('landuse') in GREEN_U or t.get('natural') in ('wood', 'grassland', 'scrub'):
            parks[w['id']] = p
        elif t.get('landuse') in PLOT_L or t.get('amenity') in PLOT_A:
            plots['plaza'].append(p)
        elif t.get('landuse') in ('construction', 'brownfield_greenfield'):
            plots['soil'].append(p)
        elif t.get('natural') == 'beach':
            plots['soil'].append(p)
    return parks, plots


def main():
    c = Clock()
    l = load('level')
    paved = defaultdict(list)
    footpaths, dividers = [], []
    for e in l['edges']:
        line, half = LineString(e['p']), e['w'] / 2
        paved[road_key(e)].append(line.buffer(half, quad_segs=3))
        if e['oneway'] and e['cls'] in ('trunk', 'primary', 'secondary'):
            dividers.append(line.buffer(half + 10, single_sided=True, quad_segs=3))
        if e['cls'] in FOOT_ALONG:
            footpaths.append(line.buffer(half + (2.35 if e['cls'] in ('trunk', 'primary') else 1.55), quad_segs=3))

    out, done = [], Polygon()
    def layer(key, geom):
        nonlocal done
        if geom is None or geom.is_empty: return
        area = cut(cap(geom, EXTENT), done)
        if area.is_empty: return
        out.extend((key, p) for p in flat(area))
        done = add(done, area)
    for k in ('asphalt', 'asphalt_old', 'concrete', 'dirt', 'path'):
        layer(k, U(paved[k]))
    roads = done
    c('carriageways and lanes', round(done.area), 'm²')

    # raised median between opposing carriageways of the majors
    major = U(paved['asphalt'])
    envelope = major.buffer(5.1, quad_segs=3).buffer(-5.1, quad_segs=3)
    islands = cut(cap(envelope, U(dividers)), roads)
    islands = islands.buffer(-.34, quad_segs=2).buffer(.34, quad_segs=2)
    islands = U(p for p in flat(islands) if p.area > 5)
    broad = islands.buffer(-1.15, quad_segs=2).buffer(1.3, quad_segs=2)
    inner = islands.buffer(-.24, quad_segs=2)
    layer('median', cap(inner, broad))
    layer('median_hard', cut(inner, broad))
    layer('kerb_yb', islands)
    paths = cut(U(footpaths), done)
    layer('kerb_bw', cap(paths, roads.buffer(.18, quad_segs=2)))
    layer('footpath', paths)
    c('medians, kerbs and walks')

    parks, plots = grounds()
    water = U(w['poly'] for w in l['water'])
    # parks keep a pale walking ring where OSM shows one; the lawns stay green
    rings = []
    for wid, p in parks.items():
        if 650 < p.area < 90000 and p.buffer(-6).area > 200:
            rings.append(p.buffer(-2.7, quad_segs=3).boundary.buffer(1.05, quad_segs=3))
    layer('path', U(rings))
    layer('grass', U(parks.values()))
    layer('shoulder', roads.buffer(1.1, quad_segs=2))
    for key in ('plaza', 'soil'):
        layer(key, U(plots[key]))
    # the bay last: its shore wins over every lawn and walk
    layer('water', water)
    layer('soil', water.buffer(2.1, quad_segs=3))
    layer('scrub', water.buffer(7.8, quad_segs=3))
    out.extend(('plot', p) for p in flat(cut(EXTENT, done)))
    error = sum(p.area for _, p in out) - EXTENT.area
    c(f'{len(out)} polygons, net overlap {error:.2f} m²')
    if abs(error) > 10: raise ValueError('Overlapping or missing surfaces')
    save_network(out, l['decks'], np.empty((0, 4)), [], c)
