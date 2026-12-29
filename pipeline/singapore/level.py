"""Singapore district: terrain, hydro, road graph, bridge decks and MRT viaduct.

Local metric coordinates exactly as the engine uses them. The play area is the
Downtown Core around Marina Bay: CBD, Chinatown, Kampong Glam, Gardens by the
Bay, Marina Centre. Sources are OpenStreetMap, Copernicus GLO-30 and Google
Open Buildings; docs/CONTRACTS.md holds the file formats.
"""
import math
from collections import Counter, defaultdict
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, percentile_filter
import shapely
from shapely import LineString, Point, Polygon, box
from shapely.geometry import MultiPolygon
from shapely.ops import polygonize, unary_union

from geo import (LAT0, LON0, MX, MZ, NX, NZ, PX0, PX1, PZ0, PZ1, RAW, STEP,
                 TX0, TX1, TZ0, TZ1, Clock, Grid, cum, ll2xz, load_osm, save, way_xz)
from roads_graph import HW, KMH, fillet, norm_name, num, spaced

EXTENT = box(TX0, TZ0, TX1, TZ1)
MAIN = ('trunk', 'primary', 'secondary', 'tertiary', 'link')
SEA_Y = 1.1          # the bay and the rivers sit behind the barrage, near mean sea level
BAY_NAMES = ('marina bay', 'kallang basin', 'singapore river', 'rochor basin', 'marina reservoir')

def smooth(a):
    t = np.clip(a, 0, 1)
    return t * t * (3 - 2 * t)


def dem():
    """GLO-30 posts at 1/3600 degree; bilinear onto the 4 m grid, then a light clean."""
    d = np.load(f'{RAW}/dem_cop30.npz')
    z = d['z'].astype(float)
    def height(x, zq):
        lat, lon = LAT0 - np.asarray(zq) / MZ, LON0 + np.asarray(x) / MX
        r, c = (lat - d['lat0']) / d['dlat'], (lon - d['lon0']) / d['dlon']
        return map_coordinates(z, [r, c], order=1, mode='nearest')
    x, zq = np.meshgrid(TX0 + STEP * np.arange(NX), TZ0 + STEP * np.arange(NZ))
    h = height(x, zq)
    lo = percentile_filter(h, 24, size=5)
    h = .3 * np.clip(h, lo - 3, lo + 3) + .7 * lo
    h = gaussian_filter(h, 1.1)
    # Land in the CBD is reclaimed and level; keep the long slopes, cut DSM steps.
    for _ in range(12):
        steep = np.hypot(*np.gradient(h)) / STEP
        h = h + smooth((steep - .09) / .05) * (gaussian_filter(h, 1.5) - h)
    return h


def water_polys():
    """Every mapped standing water: ways and multipolygon relations alike."""
    from shapely.geometry import LineString as LS
    out = []
    for e in load_osm('land'):
        t = e.get('tags', {})
        if t.get('natural') != 'water' and t.get('waterway') != 'riverbank' and not (t.get('water') and e['type'] == 'relation'):
            continue
        try:
            if e['type'] == 'way':
                g = Polygon(way_xz(e)).buffer(0)
            else:
                outer = unary_union(list(polygonize(unary_union([LS(way_xz(m)) for m in e['members'] if m.get('role') != 'inner' and 'geometry' in m]))))
                inner = unary_union(list(polygonize(unary_union([LS(way_xz(m)) for m in e['members'] if m.get('role') == 'inner' and 'geometry' in m] or [LS()]))))
                g = outer.difference(inner)
        except Exception:
            continue
        for q in getattr(g, 'geoms', [g]):
            if q.geom_type == 'Polygon' and q.area > 400 and q.intersects(EXTENT):
                out.append((t.get('name') or f"water {e['id']}", q))
    return out


def is_bay(name):
    k = (name or '').lower()
    return any(b in k for b in BAY_NAMES)


def hydro(ways, raw_water=(), crossers=frozenset()):
    """Height grid with the bay carved in, water polygons with their level.

    Shore roads keep the bay out of their lanes, but ways that cross water on
    a bridge do not carve a causeway through it: the deck rides above."""
    x, z = np.meshgrid(TX0 + STEP * np.arange(NX), TZ0 + STEP * np.arange(NZ))
    from .terrain import sheet
    h = sheet()
    road_banks = []
    for way in ways:
        info = way_info(way)
        if info and info['cls'] != 'foot' and info['ways'][0] not in crossers:
            road_banks.append(LineString(way_xz(way)).buffer(.5 * info['w'] + 2.4, quad_segs=3))
    banks = shapely.STRtree(road_banks)
    water, basins = [], []
    for name, p in water_polys():
        near = banks.query(p, predicate='intersects')
        if len(near):
            p = max(shapely.get_parts(p.difference(shapely.union_all(banks.geometries[near]))), key=lambda q: q.area)
        x0, z0, x1, z1 = p.bounds
        m = (x > x0 - 65) & (x < x1 + 65) & (z > z0 - 65) & (z < z1 + 65)
        inside = shapely.contains_xy(p, x[m], z[m])
        if not np.any(inside):
            continue
        d = shapely.distance(shapely.points(x[m], z[m]), p.boundary)
        d[inside] *= -1
        bay = is_bay(name)
        if bay:
            y = SEA_Y
            bed = np.clip(.05 * d - 2.2, -4.5, .4)          # the bay is a shallow impounded reservoir
        else:
            y = round(float(np.percentile(h[m][inside & (d < 60)], 10)) + .3, 2)
            if y < SEA_Y + .2: y = SEA_Y + .2
            bed = np.clip(.135 * d, -2.2, .44)
        t = smooth((d - 3) / 60)
        h[m] = (y + bed) * (1 - t) + np.maximum(y + .25, h[m]) * t
        water.append(dict(poly=p, name=name, osm=0, y=y, bay=bay))
        basins.append((len(water) - 1, m, d))
    # Isolated terrain steps without flattening the climb to Fort Canning.
    for _ in range(10):
        steep = np.hypot(*np.gradient(h)) / STEP
        h = h + smooth((steep - .085) / .045) * (gaussian_filter(h, 1.4) - h)
    h = np.rint(h * 100).astype('<i2')
    return h, water, basins


WAY_WIDTH = {'trunk': 12.4, 'primary': 7.8, 'secondary': 7.2, 'tertiary': 6.8, 'link': 5.6, 'residential': 5.6, 'service': 4.4, 'foot': 2.4}


def way_info(w):
    t = w['tags']
    hw = t.get('highway')
    if (hw not in HW and hw != 'trunk_link') or t.get('area') == 'yes' or t.get('tunnel') == 'yes':
        return None
    if hw in ('steps', 'path', 'footway') and (t.get('bridge') or t.get('layer') or hw == 'steps'):
        return None    # stairways and viaduct walks are drawn from the deck list
    if t.get('access') in ('no', 'private') or t.get('service') == 'driveway':
        return None
    cls = HW[hw] if hw != 'trunk_link' else 'link'
    rab = t.get('junction') == 'roundabout'
    one = t.get('oneway') in ('yes', '1', '-1') or rab
    lanes = int(num(t.get('lanes')) or (1 if cls in ('link', 'service', 'foot') or one and cls != 'primary' else 2))
    width = num(t.get('width')) or WAY_WIDTH[cls]
    if cls == 'trunk' and not one: width = max(width, 12.4)
    name = norm_name(t.get('name'))
    s = t.get('surface', '')
    surf = 'concrete' if s in ('concrete', 'paving_stones', 'concrete:plates') else 'asphalt'
    return dict(cls=cls, name=name, w=round(min(max(width, 1.2), 17), 1),
                oneway=one, lanes=lanes, layer=int(num(t.get('layer')) or 0),
                bridge=bool(t.get('bridge')) and hw != 'foot' or False, steps=False,
                tunnel=False, emb=False, out=False, surf=surf, rab=rab,
                kmh=int(num(t.get('maxspeed')) or KMH[cls]), ways=[w['id']],
                brname=t.get('bridge:name') or (t.get('bridge') and name or ''), foot=hw == 'foot')


def roads(ways):
    nodes = load_osm('nodes')
    coords = lambda e: tuple(float(i) for i in ll2xz(e['lat'], e['lon']))
    signals = [coords(w) for w in nodes if w['tags'].get('highway') == 'traffic_signals']
    crossings = [coords(w) for w in nodes if w['tags'].get('highway') == 'crossing']
    lines, shared = [], Counter()
    for w in ways:
        info = way_info(w)
        if not info: continue
        p = way_xz(w)
        if w['tags'].get('oneway') == '-1': p = p[::-1]
        shape = LineString(p)
        if not shape.intersects(EXTENT): continue
        clipped = shape if EXTENT.covers(shape) else shape.intersection(EXTENT)
        for piece in shapely.get_parts(clipped):
            if piece.length < .5: continue
            path = shapely.remove_repeated_points(piece, tolerance=.05)
            xy = [tuple(q) for q in np.round(np.asarray(path.coords), 3)]
            lines.append((xy, info))
            shared.update(xy)
    vertices, graph, edges, seen = {}, [], [], set()
    def node(xz):
        if xz not in vertices:
            vertices[xz] = len(graph)
            x, z = map(float, xz)
            flag = 0 if PX0 < x < PX1 and PZ0 < z < PZ1 else 8
            graph.append([x, z, flag])
        return vertices[xz]
    degrees = Counter()
    for path, info in lines:
        if len(path) < 2: continue
        cuts = [0] + [i for i in range(1, len(path) - 1) if shared[path[i]] > 1] + [len(path) - 1]
        cuts += [(a + b) // 2 for a, b in zip(cuts, cuts[1:]) if path[a] == path[b] and b - a > 1]
        cuts.sort()
        for i, j in zip(cuts, cuts[1:]):
            p = np.array(path[i:j + 1])
            if np.hypot(*(p[-1] - p[0])) < .25: continue
            a, b = node(path[i]), node(path[j])
            key = (min(a, b), max(a, b), round(cum(p)[-1], 1))
            if key in seen: continue
            seen.add(key)
            p = spaced(fillet(p, 11 if info['cls'] in MAIN else 5, .65), .55, 7)
            edges.append(dict(**info, p=p, a=a, b=b))
            degrees.update((a, b))
            if info['rab']: graph[a][2] |= 2; graph[b][2] |= 2
    for i, v in enumerate(graph):
        if degrees[i] == 1: v[2] |= 4
    for x, z in signals:
        for i, (u, v, _) in enumerate(graph):
            if degrees[i] >= 3 and math.hypot(x - u, z - v) < 23: graph[i][2] |= 1
    return dict(nodes=graph, edges=edges, crossings=crossings,
                school_crossings=[], school_approaches=[])


def place(q): return round(float(q[0]), 2), round(float(q[1]), 2)


def bridges(network, raw_water, g):
    """Every carriageway that leaves the bank gets a deck ribbon above the water."""
    if not raw_water: return [], {}
    uw = unary_union([p.buffer(0) for _, p in raw_water])
    decks, raised = [], {}
    for i, e in enumerate(network['edges']):
        p = e['p']
        line = LineString(p)
        if not line.intersects(uw): continue
        if e['cls'] == 'foot' and not e['bridge']: continue      # a path that dips to the shore stays a path
        ys = g.at(*p.T)
        uw_over = shapely.contains_xy(uw.buffer(6), *p.T)
        if not uw_over.any(): continue
        # span ends: the last dry points on each side
        dry = ~shapely.contains_xy(uw.buffer(2), *p.T)
        if not dry.any(): continue
        a = int(np.flatnonzero(dry)[0]); b = int(np.flatnonzero(dry)[-1])
        if b - a < 2: continue
        span = p[a:b + 1]
        n = len(span)
        ya = float(np.percentile(ys[max(0, a - 4):a + 1], 70))
        yb = float(np.percentile(ys[b:min(len(ys), b + 5)], 70))
        y = max(ya, yb, SEA_Y + 1.0)
        # gentle rise in the middle so launches read as bridges, never a wall
        u = np.linspace(0, 1, n)
        yd = y + .9 * np.sin(np.pi * np.clip(u, 0, 1)) ** 2 * min(1.0, .5 + .5 * (n / 60))
        raised[i] = (a, b, np.maximum(yd, SEA_Y + .9))
        decks.append(dict(kind='flyover' if e['cls'] != 'foot' else 'foot',
                          name=e['brname'] or e['name'] or 'Bridge',
                          level=1, w=e['w'] + 1.2, p=span, y=yd,
                          fill=[], cover=[], i=i, e=e, draw=e['cls'] != 'foot'))
    return decks, raised


def rail(ways, g):
    """Elevated MRT stretches mapped above ground: one deck per viaduct bundle."""
    tracks = [way_xz(w) for w in ways
              if w.get('tags', {}).get('railway') in ('subway', 'light_rail', 'rail')
              and (bool(w['tags'].get('bridge')) or (num(w['tags'].get('layer')) or 0) >= 1)
              and not w['tags'].get('tunnel')]
    if not tracks: return []
    lines = [LineString(t) for t in tracks if len(t) > 1]
    lines = [l for l in lines if l.intersects(EXTENT)]
    if not lines: return []
    decks = []
    used = set()
    lines.sort(key=lambda l: -l.length)
    for k, spine in enumerate(lines):
        if k in used: continue
        bundle = [k]
        for j in range(k + 1, len(lines)):
            if j in used: continue
            if lines[j].distance(spine) < 13: bundle.append(j); used.add(j)
        pts = []
        for j in bundle:
            q = np.asarray(lines[j].coords)
            pts.extend(q)
        pts = np.array(pts)
        # walk the spine and average the bundle across it
        q = np.asarray(spine.coords)
        q = spaced(fillet(q, 60, 1), 2, 8)
        near = [np.asarray(lines[j].coords) for j in bundle]
        x, z = q.T
        y = gaussian_filter(g.at(x, z), 9)
        decks.append(dict(kind='metro', name='MRT', level=2, w=10.4, p=q,
                          y=y + 11.6, fill=[], cover=[], i=None, e=None))
        used.add(k)
    return decks


def main():
    clock = Clock()
    ways = load_osm('roads')
    network = roads(ways)
    raw_water = water_polys()
    uw = unary_union([p.buffer(4) for _, p in raw_water]) if raw_water else None
    crossers = set()
    if uw is not None and uw.area:
        for e in network['edges']:
            if e['bridge'] or e['cls'] == 'foot': continue
            if LineString(e['p']).intersects(uw): crossers.update(e['ways'])
    h, water, basins = hydro(ways, raw_water, frozenset(crossers))
    g = Grid(h / 100)
    clock(f'{len(water)} water bodies, relief {h.min()/100} to {h.max()/100} m')
    edges = network['edges']
    decks, raised = bridges(network, raw_water, g)
    for i, (a, b, yd) in raised.items():
        e = edges[i]
        ys = g.at(*e['p'].T)
        ys[a:b + 1] = np.maximum(yd, ys[a:b + 1])
        e['y'] = ys
        e['bridge'] = True
    for e in edges:
        if 'y' not in e: e['y'] = g.at(*e['p'].T)
    km = sum(cum(e['p'])[-1] for e in edges if e['cls'] != 'foot') / 1000
    clock(f"{len(network['nodes'])} nodes, {len(edges)} edges, {km:.1f} road km, {len(decks)} bridge decks")
    decks += rail(ways, g)
    clock(f'{len(decks)} decks with metro')
    save('level', dict(**network, h=h, water=water, basins=basins, decks=decks))
