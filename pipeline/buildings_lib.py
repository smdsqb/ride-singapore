"""Footprints for the buildings bake: reads OSM and Overture, repairs and merges them, keeps them off the roads, and
measures the open height raster under each one. All coordinates are local metres (x east, z south)."""
import json, math, os, re
from collections import Counter
import numpy as np
import shapely
import shapely.affinity
from shapely.geometry import LineString, MultiPolygon, Polygon
from shapely.ops import unary_union
import geo

RAW = geo.RAW
MIN_AREA, MIN_WIDTH = 9.0, 2.0          # smaller or thinner pieces are slivers
SIMPLIFY = 0.3


def num(v):
    m = re.match(r'\s*([\d.]+)', str(v)) if v is not None else None
    return float(m[1]) if m else None


def polys(g):
    if g is None or g.is_empty:
        return []
    if g.geom_type == 'Polygon':
        return [g]
    return [p for q in getattr(g, 'geoms', []) for p in polys(q)]


def biggest(g):
    ps = polys(g)
    return max(ps, key=lambda p: p.area) if ps else None


def width(p):
    """Rough width of a shape: 2 area / half perimeter. Fast and good enough to spot slivers."""
    return 4 * p.area / max(p.length, 1e-6)


def tidy(p, tol=SIMPLIFY):
    """Valid, simplified, no tiny holes, no near-collinear vertices."""
    if p is None:
        return None
    if not p.is_valid:
        p = biggest(shapely.make_valid(p))
        if p is None:
            return None
    q = biggest(p.simplify(tol, preserve_topology=True))
    if q is None or q.area < MIN_AREA:
        return None
    rings = []
    for r in [q.exterior, *q.interiors]:
        c = np.asarray(r.coords)[:-1]
        while len(c) > 3:                                     # drop the flattest corner while it bends by under 4 degrees
            a, b = c - np.roll(c, 1, 0), np.roll(c, -1, 0) - c
            la, lb = np.hypot(*a.T), np.hypot(*b.T)
            s = np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]) / np.maximum(la * lb, 1e-9)
            fwd = (a * b).sum(1) > 0
            s = np.where(fwd | (np.minimum(la, lb) < .15), s, 9)
            s = np.where(np.minimum(la, lb) < .15, 0, s)
            k = int(np.argmin(s))
            if s[k] > .07:
                break
            c = np.delete(c, k, 0)
        rings.append(c)
    holes = [r for r in rings[1:] if len(r) >= 3 and Polygon(r).area > 14]
    q = Polygon(rings[0], holes)
    if not q.is_valid:
        q = biggest(shapely.make_valid(q))
    return q if q is not None and q.area >= MIN_AREA and width(q) >= MIN_WIDTH else None


def rings_of(members):
    """Joins the way pieces of a relation into closed rings."""
    segs = [np.array([((p['lon'] - geo.LON0) * geo.MX, -(p['lat'] - geo.LAT0) * geo.MZ) for p in m['geometry'] if p]) for m in members if m.get('geometry')]
    out = []
    while segs:
        r = segs.pop()
        while np.hypot(*(r[0] - r[-1])) > .05:
            for i, s in enumerate(segs):
                if np.hypot(*(s[0] - r[-1])) < .05:
                    r = np.vstack([r, s[1:]]); segs.pop(i); break
                if np.hypot(*(s[-1] - r[-1])) < .05:
                    r = np.vstack([r, s[::-1][1:]]); segs.pop(i); break
            else:
                break
        if len(r) >= 4:
            out.append(Polygon(r))
    return out


def shape_of(e):
    if e['type'] == 'way':
        g = [p for p in e.get('geometry', []) if p]
        if len(g) < 4:
            return None
        return Polygon([((p['lon'] - geo.LON0) * geo.MX, -(p['lat'] - geo.LAT0) * geo.MZ) for p in g])
    ms = e.get('members', [])
    o = [shapely.make_valid(p) for p in rings_of([m for m in ms if m.get('role') != 'inner'])]
    i = [shapely.make_valid(p) for p in rings_of([m for m in ms if m.get('role') == 'inner'])]
    return unary_union(o).difference(unary_union(i)) if o else None


# ---------------------------------------------------------------- roads
HALF = {'motorway': 5.5, 'trunk': 5.5, 'primary': 5.0, 'secondary': 4.2, 'tertiary': 3.6, 'residential': 2.6, 'living_street': 2.2,
        'unclassified': 2.6, 'service': 1.8, 'track': 1.5}   # guess: used only until the road bake exists


def roads():
    """[(LineString, half width, class, layer, covered, name)]. Takes the published road file, which the game drives on; else the graph or the tags."""
    out = []
    f = f'{geo.WORLD}/roads.json'
    if os.path.exists(f):
        for e in json.load(open(f))['edges']:
            if e['cls'] != 'foot' and len(e['pts']) > 1:
                out.append((LineString([(q[0], q[2]) for q in e['pts']]), e['w'] / 2, e['cls'], e.get('layer') or 0, bool(e.get('tunnel')), e.get('name') or ''))
        return out, 'roads.json'
    f = f'{geo.BUILD}/graph.pkl'
    if os.path.exists(f):
        for e in geo.load('graph')['edges']:
            if e['cls'] == 'foot' or len(e['p']) < 2:
                continue
            under = bool(e.get('tunnel') or e.get('passage'))
            out.append((LineString(e['p'][:, :2]), float(e.get('w') or 5) / 2, e['cls'], e.get('layer') or 0, under))
        if out:
            return out, 'road graph'
    for e in geo.load_osm('roads'):
        t = e.get('tags', {})
        c = t.get('highway', '').replace('_link', '')
        if c not in HALF or len(e.get('geometry', [])) < 2:
            continue
        w = (num(t.get('lanes')) or 0) * 3.3 / 2
        under = t.get('tunnel') in ('yes', 'building_passage') or t.get('covered') == 'yes'
        out.append((LineString(geo.way_xz(e)), max(HALF[c], w), c, int(num(t.get('layer')) or 0), under))
    return out, 'OSM tags'


# ---------------------------------------------------------------- open height raster
class Raster:
    """Google Research Open Buildings 2.5D Temporal, mid 2023, 1 m grid. See buildings_fetch_heights.py."""

    def __init__(s):
        z = np.load(f'{RAW}/open_buildings/height_2023.npz')
        s.h, s.x0, s.z0 = z['h'].astype(np.float32), int(z['x0']), int(z['z0'])

    def under(s, p):
        """(median, 75th, 90th percentile, share above 2 m) of the raster inside a polygon, or None outside the grid."""
        q = p.buffer(-1.0)
        q = q if not q.is_empty and q.area > .35 * p.area else p
        a, b, c, d = (int(math.floor(v)) for v in q.bounds)
        a, b, c, d = max(a, s.x0), max(b, s.z0), min(c, s.x0 + s.h.shape[1] - 1), min(d, s.z0 + s.h.shape[0] - 1)
        if c < a or d < b:
            return None
        X, Z = np.meshgrid(np.arange(a, c + 1), np.arange(b, d + 1))
        m = shapely.contains_xy(q, X + .5, Z + .5)
        v = s.h[Z[m] - s.z0, X[m] - s.x0]
        if not len(v):
            r = q.representative_point()
            v = s.h[[min(max(int(r.y) - s.z0, 0), s.h.shape[0] - 1)], [min(max(int(r.x) - s.x0, 0), s.h.shape[1] - 1)]]
        return float(np.median(v)), float(np.percentile(v, 75)), float(np.percentile(v, 90)), float((v > 2).mean())


# ---------------------------------------------------------------- footprints
def load(keep, log):
    """All footprints as dicts {id, src, tags, poly}. `keep` = ids that must survive (dossier)."""
    out = []
    bad, high = 0, []
    for e in geo.load_osm('buildings'):
        t = e.get('tags', {})
        if t.get('location') == 'underground' or t.get('building') == 'no':
            continue
        if t.get('building') == 'roof' and (num(t.get('layer')) or 0) >= 1 and not e['type'][0] + str(e['id']) in keep:
            high.append(e['type'][0] + str(e['id'])); continue     # metro station roofs high over a road: not a building, see docs
        g = shape_of(e)
        parts = [tidy(p) for p in polys(shapely.make_valid(g))] if g is not None else []
        parts = sorted([p for p in parts if p is not None], key=lambda p: -p.area)
        if not parts:
            bad += 1
        for k, p in enumerate(parts[:6]):
            out.append({'id': e['type'][0] + str(e['id']) + (f'.{k}' if k else ''), 'src': 'osm', 'tags': t, 'poly': p, 'part': 'building:part' in t, 'n': e['id'] if e['type'] == 'way' else 0})
    log(f'osm footprints {len(out)}, unusable {bad}, raised roofs left out {high}')
    f = f'{RAW}/ov_building.json'
    n = 0
    if os.path.exists(f) and os.path.getsize(f):
        for l in open(f):
            r = json.loads(l)
            if r['sources'][0]['dataset'] == 'OpenStreetMap' or r.get('is_underground'):
                continue
            g = shapely.geometry.shape(r['geom'])
            g = shapely.transform(g, lambda c: np.stack([(c[:, 0] - geo.LON0) * geo.MX, -(c[:, 1] - geo.LAT0) * geo.MZ], 1))
            for p in polys(shapely.make_valid(g))[:1]:
                q = tidy(p, .5)
                if q is not None and q.area >= 14:
                    n += 1
                    out.append({'id': 'v' + r['id'].replace('-', '')[:10], 'src': r['sources'][0]['dataset'].split()[0].lower(), 'tags': {}, 'poly': q, 'part': False,
                                'conf': r['sources'][0].get('confidence') or .7, 'ovh': r.get('height'), 'ovl': r.get('num_floors'), 'n': 0})
    log(f'overture footprints that are not from OSM {n}')
    return out


def merge(bs, keep, log):
    """Removes duplicates and overlaps. A better source or a bigger, better described footprint wins; the loser is cut or dropped."""
    def rank(b):
        t = b['tags']
        return (b['id'] in keep, b['part'], b['src'] == 'osm', bool(t.get('name') or t.get('building:levels') or t.get('height')) and b['poly'].area > 150, b['poly'].area)
    bs.sort(key=rank, reverse=True)
    P = np.array([b['poly'] for b in bs], object)
    tree = shapely.STRtree(P)
    I, J = tree.query(P, predicate='intersects')
    ok = J < I
    before = {}
    for i, j in zip(I[ok], J[ok]):
        before.setdefault(int(i), []).append(int(j))
    dropped = cut = 0
    alive = np.ones(len(bs), bool)
    for i in sorted(before):
        b, p = bs[i], bs[i]['poly']
        a0 = p.area
        near = [bs[j]['poly'] for j in before[i] if alive[j]]
        if not near:
            continue
        u = unary_union(near)
        o = p.intersection(u).area
        if o < .15:
            continue
        lost = o / a0
        if lost > (.5 if b['src'] == 'osm' else .22):
            alive[i] = False; dropped += 1; continue
        q = tidy(biggest(p.difference(u.buffer(.05 if b['src'] == 'osm' else .35, join_style='mitre'))), .2)
        if q is None or q.area < .45 * a0 or (b['src'] != 'osm' and width(q) < 4):
            alive[i] = False; dropped += 1; continue
        b['poly'] = q; cut += 1
    log(f'overlaps: dropped {dropped}, cut {cut}')
    return [b for b, a in zip(bs, alive) if a]


def off_roads(bs, rd, keep, log):
    """Nothing may stand in a road: an outline is cut back to the edge of the mapped width plus 0.3 m; what is mostly road goes.
    An outline traced from a raster that a road runs through is several buildings: every side of 100 m2 or more stays (.b, .c ...).
    Exception: a lane over 1.5 m deep in a large OSM block or in a building of the dossier is a ramp or a porch, or is drawn wrong: the block stays
    whole, unless the lane only clips a corner (under 5 % of the outline).
    Every mapped outline that reaches in deeper than 1.5 m is listed in data/build/buildings_on_roads.json for the ground pipeline."""
    L = [r[0] for r in rd]
    tree = shapely.STRtree(L)
    P = [b['poly'] for b in bs]
    I, J = tree.query(P, predicate='dwithin', distance=max(r[1] for r in rd) + 1)
    hits = {}
    for i, j in zip(I, J):
        if rd[j][4] or rd[j][3] < 0 or (rd[j][3] > 0 and bs[i]['tags'].get('building') in ('train_station', 'roof')):
            continue
        hits.setdefault(int(i), []).append(int(j))
    lane = ('service', 'track', 'link')
    out, deep, n, used = [], [], Counter(), {b['id'] for b in bs}
    for i, b in enumerate(bs):
        p, known = b['poly'], b['src'] == 'osm' or b['id'] in keep
        into = {j: rd[j][1] - L[j].distance(p) for j in hits.get(i, [])}
        js = [j for j, d in into.items() if d > -.28]
        far = {j for j in js if into[j] > 1.5 or (into[j] > .5 and L[j].intersection(p).length > 1)}      # a narrow lane is never 1.5 m deep, even where it runs right through
        if known: deep += [dict(id=b['id'], into=round(into[j], 2), cls=rd[j][2], w=round(2 * rd[j][1], 1), road=rd[j][5] if len(rd[j]) > 5 else '', at=[round(v, 1) for v in shapely.shortest_line(p, L[j]).coords[1]]) for j in js if j in far]
        big = b['id'] in keep or p.area > 1200 or bool(b['tags'].get('name') and p.area > 300)
        if big and known:
            def clips(j):                                     # in at one side and out again, over a corner
                r = biggest(p.difference(L[j].buffer(rd[j][1] + .3)))
                return r is not None and r.area > .95 * p.area and not any(p.contains(shapely.Point(L[j].coords[k])) for k in (0, -1))
            js = [j for j in js if j not in far or rd[j][2] not in lane or clips(j)]
        if b['tags'].get('building') == 'roof' or not js:
            b['lane'] = bool(hits.get(i)); out.append(b); continue
        road = unary_union([L[j].buffer(rd[j][1] + .3, quad_segs=4) for j in js])          # round ends, so that no wedge is left where two stretches meet
        o = p.intersection(road).area
        if o < .02:
            out.append(b); continue
        ps = []
        for r in sorted(polys(p.difference(road)), key=lambda r: -r.area):
            for tol in (.25, .05, 0):                         # tidying may not push a wall back into the road
                q = tidy(r, tol)
                if q is None or q.intersection(road).area < .05: break
            if q is not None: ps.append(q if q.intersection(road).area < .05 else r)      # else the cut edge as it is
        if not known and len(ps) and (len(ps) > 1 or ps[0].area < .7 * p.area):
            ps = [q for k, q in enumerate(ps) if q.area >= 100 or (k == 0 and q.area > .55 * p.area and o < .3 * p.area)]
            n['raster outline with a road through it'] += 1; n['pieces kept'] += len(ps)
            for k, q in enumerate(ps):
                c = b['id'] if k == 0 else next(c for c in (f"{b['id']}.{x}" for x in 'bcdefghijklmnopqrstuvwxyz') if c not in used)
                used.add(c); out.append({**b, 'id': c, 'poly': q})
            continue
        q = ps[0] if ps else None
        if q is None or q.area < (.5 if big else .55) * p.area or (o / p.area > .3 and not big):
            if b['id'][0] == 'g' and q is not None and q.area > 100: b['poly'] = q; n['cut'] += 1; out.append(b)      # its outline is a guess, the road is not
            elif b['id'] in keep: n['dossier building left over a road'] += 1; log('left over a road', b['id']); out.append(b)
            else: n['dropped'] += 1
            continue
        b['poly'] = q; n['cut'] += 1; out.append(b)
    os.makedirs(geo.BUILD, exist_ok=True)
    with open(f'{geo.BUILD}/buildings_on_roads.json', 'w') as w: w.write('[\n' + ',\n'.join(json.dumps(d) for d in sorted(deep, key=lambda d: (d['cls'] in lane, -d['into']))) + '\n]\n')
    log('on roads:', dict(n), '| mapped outlines deeper than 1.5 m in a road', len({d['id'] for d in deep}))
    return out


def ring(c, ccw=True):
    """0.1 m coordinates, orientation as seen from above with north up (x right, z down)."""
    c = np.round(np.asarray(c, float), 1) + 0.0
    keep = np.any(c != np.roll(c, 1, 0), axis=1)
    c = c[keep]
    x, y = c[:, 0], -c[:, 1]
    a = (x * np.roll(y, -1) - np.roll(x, -1) * y).sum() / 2
    if (a > 0) != ccw:
        c = c[::-1]
    return c


def on_grid(p):
    """The polygon as it will be after rounding to 0.1 m, still valid."""
    for tol in (0, .15, .3, .6):
        q = p.simplify(tol) if tol else p
        r = Polygon(ring(q.exterior.coords[:-1]), [h for h in (ring(i.coords[:-1], False) for i in q.interiors) if len(h) >= 3])
        if r.is_valid and r.area > MIN_AREA * .8:
            return r
    return biggest(shapely.set_precision(shapely.make_valid(p), .1))


def fragments(R, bs, keep, log):
    """Machine-made footprints cannot follow towers that OSM lacks: they cover a corner of the block, or a crane beside it.
    Where the raster shows such a tower and they fit it badly, they go, and from_raster draws the block instead."""
    from scipy import ndimage
    from PIL import Image, ImageDraw
    c = 2
    H = R.h[:R.h.shape[0] // c * c, :R.h.shape[1] // c * c].reshape(R.h.shape[0] // c, c, -1, c).mean((1, 3))

    def paint(L):
        im = Image.new('L', (H.shape[1], H.shape[0]), 0)
        d = ImageDraw.Draw(im)
        for b in L: d.polygon([((x - R.x0) / c, (z - R.z0) / c) for x, z in b['poly'].exterior.coords], fill=1, outline=1)
        return np.asarray(im) > 0
    ml = [b for b in bs if b['src'] != 'osm' and b['id'] not in keep]
    osm, mach = paint([b for b in bs if b['src'] == 'osm' or b['id'] in keep]), paint(ml)
    lab, n = ndimage.label(ndimage.binary_opening(H > 32, iterations=2))
    bad = np.zeros_like(osm)
    for k, sl in enumerate(ndimage.find_objects(lab), 1):
        m = lab[sl] == k
        area = m.sum() * c * c
        if not 350 < area < 14000 or osm[sl][m].mean() > .12 or not mach[sl][m].any():
            continue
        big = tuple(slice(max(q.start - 6, 0), q.stop + 6) for q in sl)
        near = ndimage.binary_dilation(lab[big] == k, iterations=5)
        x = mach[big] & near
        if (x & (lab[big] == k)).sum() / (x | (lab[big] == k)).sum() < .66:
            bad[big] |= ndimage.binary_dilation(lab[big] == k, iterations=2)
    out, gone = [], 0
    for b in bs:
        if b['src'] != 'osm' and b['id'] not in keep:
            x, z = b['poly'].representative_point().coords[0]
            i, j = int((x - R.x0) / c), int((z - R.z0) / c)
            if 0 <= j < bad.shape[0] and 0 <= i < bad.shape[1] and bad[j, i]:
                gone += 1; continue
            r = R.under(b['poly']) if b['poly'].area < 420 else None
            if r and r[1] > 34 and width(b['poly']) < 17:
                i, j = int(x) - R.x0, int(z) - R.z0
                if (R.h[max(j - 26, 0):j + 27, max(i - 26, 0):i + 27] > 20).mean() > .42:   # a sliver on something much bigger
                    gone += 1; continue
        out.append(b)
    log(f'machine-made footprints that misfit an unmapped tower: dropped {gone}')
    return out


OUTLINES = f'{geo.ROOT}/pipeline/buildings_outlines.json'


def outlines(R, bs, log):
    """The outlines traced from the raster, frozen in buildings_outlines.json so that their ids never change between bakes.
    Delete the "traced" list to trace again; "added" holds outlines drawn by hand from published positions."""
    j = json.load(open(OUTLINES)) if os.path.exists(OUTLINES) else {}
    if not j.get('traced'):
        j['traced'] = {b['id']: ring(b['poly'].exterior.coords[:-1]).tolist() for b in from_raster(R, bs, log)}
        with open(OUTLINES, 'w') as w:
            w.write('{\n' + ',\n'.join(f'"{k}": ' + ('{\n' + ',\n'.join(f' "{i}": {json.dumps(v)}' for i, v in j[k].items()) + '\n}' if isinstance(j[k], dict) else json.dumps(j[k])) for k in ('_readme', 'added', 'traced') if k in j) + '\n}\n')
    tree = shapely.STRtree([b['poly'] for b in bs])
    out = []
    for i, p in [*j.get('added', {}).items(), *j['traced'].items()]:
        q = Polygon(p)
        o = sum(bs[k]['poly'].intersection(q).area for k in tree.query(q, predicate='intersects'))
        if o > .25 * q.area: log('outline', i, 'is mapped by now, left out'); continue
        if o > .5: q = tidy(biggest(q.difference(unary_union([bs[k]['poly'] for k in tree.query(q, predicate='intersects')]).buffer(.3)))) or q
        if i in j.get('added', {}): q = Polygon(q.exterior)       # no courts left over from old sheds
        out.append({'id': i, 'src': 'raster', 'tags': {}, 'poly': q, 'part': False, 'n': 0, 'conf': 1})
    return out


def from_raster(R, bs, log):
    """Outlines for buildings that stood in mid 2023 but that neither map has: regions of the height raster away from every
    known footprint. Position is good to about 3 m; the outline is approximate (a box where the region is nearly a box)."""
    from scipy import ndimage
    from PIL import Image, ImageDraw
    c = 2                                                      # work on a 2 m grid
    H = R.h[:R.h.shape[0] // c * c, :R.h.shape[1] // c * c].reshape(R.h.shape[0] // c, c, -1, c).mean((1, 3))
    im = Image.new('L', (H.shape[1], H.shape[0]), 0)
    d = ImageDraw.Draw(im)
    for b in bs:
        d.polygon([((x - R.x0) / c, (z - R.z0) / c) for x, z in b['poly'].exterior.coords], fill=1, outline=1)
    near = np.asarray(im) > 0
    # tall buildings lean and bleed in the raster, so stay further away from them
    grow = ndimage.binary_dilation(near, iterations=2) | ndimage.binary_dilation(near & (H > 25), iterations=6)
    out = []
    for lo in (24, 7):                                         # towers first, so that a podium does not swallow them
        lab, n = ndimage.label(ndimage.binary_opening((H > lo) & ~grow, iterations=3))
        for k, sl in enumerate(ndimage.find_objects(lab), 1):
            m = lab[sl] == k
            if m.sum() * c * c < 170:
                continue
            z, x = np.nonzero(m)
            X, Z = R.x0 + (sl[1].start + x) * c, R.z0 + (sl[0].start + z) * c
            g = biggest(unary_union(shapely.box(X, Z, X + c, Z + c)).buffer(4, join_style='mitre').buffer(-4, join_style='mitre'))
            r = g.minimum_rotated_rectangle
            fill = g.area / r.area
            if fill > .66:
                q = r.buffer(-(1 - fill) * width(r) / 4, join_style='mitre')
            else:
                q = g.simplify(5)
                q = biggest(q if q.is_valid else shapely.make_valid(q))
            q = tidy(q, .6)
            if q is None or q.area < 150 or width(q) < 9:
                continue
            x, z = q.centroid.x, q.centroid.y
            out.append({'id': 'g%d_%d' % (round(x), round(z)), 'src': 'raster', 'tags': {}, 'poly': q, 'part': False, 'n': 0, 'conf': 1})
            d.polygon([((x - R.x0) / c, (z - R.z0) / c) for x, z in q.exterior.coords], fill=1, outline=1)
        near = np.asarray(im) > 0
        grow = ndimage.binary_dilation(near, iterations=2) | ndimage.binary_dilation(near & (H > 25), iterations=6)
    log(f'outlines taken from the height raster {len(out)}')
    return out


def two_levels(R, p):
    """Splits a footprint into a tall and a low part along its own axes: the rectangle that best explains the raster below it.
    Returns (tall polygon, low polygon, height of the tall part, height of the low part) or None."""
    c = np.asarray(p.minimum_rotated_rectangle.exterior.coords)
    e = max(c[1] - c[0], c[2] - c[1], key=lambda v: np.hypot(*v))
    e = e / np.hypot(*e)
    q = p.buffer(-3)
    if q.is_empty or q.area < 200:
        return None
    a, b, cc, d = q.bounds
    X, Z = np.meshgrid(np.arange(math.floor(a), cc + 1), np.arange(math.floor(b), d + 1))
    m = shapely.contains_xy(q, X + .5, Z + .5)
    X, Z = X[m], Z[m]
    i, j = (X - R.x0).astype(int), (Z - R.z0).astype(int)
    ok = (i >= 0) & (j >= 0) & (i < R.h.shape[1]) & (j < R.h.shape[0])
    X, Z, h = X[ok] + .5, Z[ok] + .5, R.h[j[ok], i[ok]]
    u, v = X * e[0] + Z * e[1], -X * e[1] + Z * e[0]
    s, u0, v0 = 3.0, u.min(), v.min()
    nu, nv = int((u.max() - u0) / s) + 1, int((v.max() - v0) / s) + 1
    N, S = np.zeros((nu + 1, nv + 1)), np.zeros((nu + 1, nv + 1))
    at = ((u - u0) / s).astype(int) + 1, ((v - v0) / s).astype(int) + 1
    np.add.at(N, at, 1); np.add.at(S, at, h)
    N, S = N.cumsum(0).cumsum(1), S.cumsum(0).cumsum(1)
    n, t = N[-1, -1], S[-1, -1]
    best = (0,)
    j0, j1 = np.triu_indices(nv + 1, 3)
    for i0 in range(nu):
        for i1 in range(i0 + 3, nu + 1):
            nn = N[i1, j1] - N[i0, j1] - N[i1, j0] + N[i0, j0]
            ss = S[i1, j1] - S[i0, j1] - S[i1, j0] + S[i0, j0]
            g = np.where((nn > .1 * n) & (nn < .9 * n), ss ** 2 / np.maximum(nn, 1) + (t - ss) ** 2 / np.maximum(n - nn, 1), 0)
            k = int(g.argmax())
            if g[k] > best[0]: best = (g[k], i0, i1, int(j0[k]), int(j1[k]))
    if not best[0]:
        return None
    _, i0, i1, a0, a1 = best
    U0, U1 = u0 + i0 * s if i0 > 1 else u0 - 50, u0 + i1 * s if i1 < nu - 1 else u.max() + 50    # out to the wall where it nearly reaches it
    V0, V1 = v0 + a0 * s if a0 > 1 else v0 - 50, v0 + a1 * s if a1 < nv - 1 else v.max() + 50
    rect = Polygon([(U * e[0] - V * e[1], U * e[1] + V * e[0]) for U, V in ((U0, V0), (U1, V0), (U1, V1), (U0, V1))])
    A, B = tidy(biggest(p.intersection(rect))), tidy(biggest(p.difference(rect)))
    if A is None or B is None:
        return None
    ha, hb = R.under(A), R.under(B)
    return (A, B, ha[1], hb[0]) if ha[1] > hb[1] else (B, A, hb[1], ha[0])
