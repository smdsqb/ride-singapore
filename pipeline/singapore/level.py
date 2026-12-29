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
    from .terrain import sheet
    h = sheet().astype(np.float32)
    x, z = np.meshgrid(TX0 + STEP * np.arange(NX), TZ0 + STEP * np.arange(NZ))
    x = x.astype(np.float32); z = z.astype(np.float32)
    import resource
    rss = lambda: resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024
    print(f'    hydro: grid up, RSS {rss()} MB', flush=True)
    wb = unary_union([box(*p.bounds).buffer(120) for _, p in raw_water]) if raw_water else None
    road_banks = []
    for way in ways:
        info = way_info(way)
        if info and info['cls'] != 'foot' and info['ways'][0] not in crossers:
            p = way_xz(way)
            if wb is not None and not LineString(p).intersects(wb): continue    # only banks that touch a shore matter
            road_banks.append(LineString(p).buffer(.5 * info['w'] + 2.4, quad_segs=3))
    if road_banks:
        wu = unary_union([q for _, q in raw_water])
        shapely.prepare(wu)
        road_banks = [b for b in road_banks if b.intersects(wu)]
    banks = shapely.STRtree(road_banks) if road_banks else None
    del wu
    water, basins = [], []
    for name, p in water_polys():
        near = banks.query(p, predicate='intersects')
        if len(near):
            p = max(shapely.get_parts(p.difference(shapely.union_all(banks.geometries[near]))), key=lambda q: q.area)
        bx0, bz0, bx1, bz1 = p.bounds
        # the carve works row-block by row-block inside the body's bounds:
        # the bay alone spans a few million cells, and a full-grid copy of
        # every intermediate would not fit beside the graph
        r_lo = max(0, int((bz0 - 65 - TZ0) / STEP) - 1); r_hi = min(NZ, int((bz1 + 65 - TZ0) / STEP) + 2)
        touched = False; inside_any = np.empty(0, bool); d_any = np.empty(0); mrows = np.empty(0, np.int64)
        bay = is_bay(name); y = SEA_Y if bay else None
        chunks = []
        for rr in range(r_lo, r_hi, 512):
            r2 = min(r_hi, rr + 512)
            mx = (x[rr:r2] > bx0 - 65) & (x[rr:r2] < bx1 + 65)
            mz = (z[rr:r2] > bz0 - 65) & (z[rr:r2] < bz1 + 65)
            m = mx & mz
            if not m.any(): continue
            xs = x[rr:r2][m]; zs = z[rr:r2][m]
            ins = shapely.contains_xy(p, xs, zs)
            if not ins.any() and not touched: continue
            dd = shapely.distance(shapely.points(xs, zs), p.boundary)
            ins = ins if ins.any() else np.zeros(dd.shape, bool)
            dd[ins] *= -1
            chunks.append((rr, r2, np.flatnonzero(m), ins, dd))
            touched = touched or bool(ins.any())
        if not touched:
            continue
        if not bay:
            pool = np.concatenate([dd[(ins) & (dd < 60)] for _, _, _, ins, dd in chunks]) if any(c[3].any() for c in chunks) else np.array([0.])
            y = round(float(np.percentile(np.abs(pool), 10)) + .3, 2) if pool.size else SEA_Y + .2
            if y < SEA_Y + .2: y = SEA_Y + .2
        water.append(dict(poly=p, name=name, osm=0, y=y, bay=bay))
        for rr, r2, flat, ins, dd in chunks:
            m = np.zeros((r2 - rr, NX), bool); m.reshape(-1)[flat] = True
            bay = bay
            if bay:
                bed = np.clip(.05 * dd - 2.2, -4.5, .4)
            else:
                bed = np.clip(.135 * dd, -2.2, .44)
            t = smooth((dd - 3) / 60)
            sub = h[rr:r2][m]
            h[rr:r2][m] = ((y + bed) * (1 - t) + np.maximum(y + .25, sub) * t).astype(np.float32)
        basins.append((len(water) - 1, None, None))
    # Isolated terrain steps without flattening the climb to the hill. The
    # grid is half a gigabyte a copy, so the smoother works in row blocks
    # with a halo for the gradient and the gaussian.
    HALO = 16
    for it in range(10):
        t = np.empty_like(h)
        for r0 in range(0, NZ, 1024):
            r1 = min(NZ, r0 + 1024)
            a, b = max(0, r0 - HALO), min(NZ, r1 + HALO)
            blk = h[a:b]
            gy, gx2 = np.gradient(blk, STEP, axis=0), np.gradient(blk, STEP, axis=1)
            steep = np.hypot(gy[a > 0 and 1 or 0: 0 or None] if False else gy, gx2) / STEP
            t_blk = smooth((steep - .085) / .045).astype(np.float32)
            g = gaussian_filter(blk, 1.4) - blk
            t[r0:r1] = (t_blk * g)[r0 - a: r1 - a]
            del gy, gx2, steep, t_blk, g
        h += t
        if it == 4: print(f'    hydro: smoothing half done, RSS {rss()} MB', flush=True)
        del t
    h = np.rint(h.astype(np.float64) * 100).astype('<i2')
    print(f'    hydro: grid done, RSS {rss()} MB', flush=True)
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


def compact_ways(ways):
    """The raw extract holds every point as a dict: ten times the district's
    ways means the dicts alone pass a gigabyte. Each way becomes one small
    dict with its geometry as [lon, lat] pairs; the rest is freed as we go."""
    for i, w in enumerate(ways):
        g = w.get('geometry')
        w2 = {'id': w.get('id'), 'type': w.get('type'), 'tags': w.get('tags') or {},
              'geometry': [[p['lon'], p['lat']] for p in g] if g else None}
        ways[i] = w2
    return ways


def roads(ways):
    nodes = load_osm('nodes')
    coords = lambda e: tuple(float(i) for i in ll2xz(e['lat'], e['lon']))
    signals = [coords(w) for w in nodes if w['tags'].get('highway') == 'traffic_signals']
    crossings = [coords(w) for w in nodes if w['tags'].get('highway') == 'crossing']
    # The island has ten times the ways of the first district: every vertex
    # lives as one int64 key and one float64 pair, never as tuples of tuples.
    lines, shared = [], {}
    seen_ways = 0
    for w in ways:
        seen_ways += 1
        if seen_ways % 40000 == 0:
            import ctypes; ctypes.CDLL('libc.so.6').malloc_trim(0)
            import resource
            print(f'    roads: {seen_ways} ways, {len(lines)} lines, {len(shared)} shared vertices, RSS {resource.getrusage(resource.RUSAGE_SELF).ru_maxrss // 1024} MB', flush=True)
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
            a = np.round(np.asarray(path.coords), 3)
            keys = np.ascontiguousarray(a).view([('x', '<i8'), ('z', '<i8')]).ravel()
            keys = keys['x'] * 67108864 + keys['z']
            lines.append((a, keys, info))
            for k in keys.tolist():
                shared[k] = shared.get(k, 0) + 1
    vertices, graph, edges, seen = {}, [], [], set()
    def node(k, xz):
        if k not in vertices:
            vertices[k] = len(graph)
            x, z = float(xz[0]), float(xz[1])
            flag = 0 if PX0 < x < PX1 and PZ0 < z < PZ1 else 8
            graph.append([x, z, flag])
        return vertices[k]
    degrees = Counter()
    for path, keys, info in lines:
        if len(path) < 2: continue
        cuts = [0] + [i for i in range(1, len(path) - 1) if shared[keys[i]] > 1] + [len(path) - 1]
        cuts += [(a + b) // 2 for a, b in zip(cuts, cuts[1:]) if keys[a] == keys[b] and b - a > 1]
        cuts.sort()
        for i, j in zip(cuts, cuts[1:]):
            p = path[i:j + 1]
            if np.hypot(*(p[-1] - p[0])) < .25: continue
            a, b = node(keys[i], path[i]), node(keys[j], path[j])
            key = (min(a, b), max(a, b), round(cum(p)[-1], 1))
            if key in seen: continue
            seen.add(key)
            p = spaced(fillet(p, 11 if info['cls'] in MAIN else 5, .65), .55, 7)
            edges.append(dict(**info, p=p, a=a, b=b))
            degrees.update((a, b))
            if info['rab']: graph[a][2] |= 2; graph[b][2] |= 2
    lines.clear(); shared.clear()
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
    compact_ways(ways)
    import gc; gc.collect()
    network = roads(ways)
    raw_water = water_polys()
    uw = unary_union([p.buffer(4) for _, p in raw_water]) if raw_water else None
    crossers = set()
    if uw is not None and uw.area:
        for e in network['edges']:
            if e['bridge'] or e['cls'] == 'foot': continue
            if LineString(e['p']).intersects(uw): crossers.update(e['ways'])
    # the graph is built: only the ways near a shore still matter, and the
    # rest of the raw extract can go before the heaviest stage runs
    wb = unary_union([box(*p.bounds).buffer(150) for _, p in raw_water]) if raw_water else None
    ways_near = [w for w in ways if wb is not None and LineString(way_xz(w)).intersects(wb)] if raw_water else ways
    ways.clear()
    import gc; gc.collect()
    h, water, basins = hydro(ways_near, raw_water, frozenset(crossers))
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
