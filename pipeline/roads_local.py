"""Corrections to single mapped roads, each with its source. Called by roads_graph: fix() before the widths are fitted, after() behind that."""
import numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon
from geo import *

def end_at(E, pos, way, start, stop):
    """Keeps only the piece of the way's edge that begins at the node near `start`, up to the point nearest to `stop`."""
    for e in E:
        if way not in e['ways']: continue
        for q in (0, -1):
            if np.hypot(*(e['p'][q] - np.array(start))) > 4: continue
            p = e['p'] if q == 0 else e['p'][::-1]; l = LineString(p); s = l.project(Point(stop)); c = cum(p)
            if l.interpolate(s).distance(Point(stop)) > 4 or l.length - s < 5: continue
            p = np.vstack([p[c < s - .5], np.array(l.interpolate(s).coords[0])[None]]); n = ('end', way, round(s)); pos[n] = p[-1].copy(); keep = e['a' if q == 0 else 'b']
            e['p'], e['a'], e['b'] = (p, keep, n) if q == 0 else (p[::-1], n, keep); return True
    return False

def outside(E, pos, ways, block, least=6.):
    """Lanes end 1 m before the outline of a building that stands on them; pieces shorter than `least` go."""
    g = block.buffer(1.0, join_style='mitre'); n = 0
    for e in [e for e in E if set(ways) & set(e['ways'])]:
        l = LineString(e['p']); x = l.intersection(g)
        if x.length < .3: continue
        k = next(k for k, f in enumerate(E) if f is e); del E[k]; n += 1; rest = l.difference(g)
        for q in getattr(rest, 'geoms', [rest]):
            if q.is_empty or q.length < least: continue
            p = np.array(q.coords); f = {**e, 'p': p}
            for key, k in (('a', 0), ('b', -1)):
                if np.hypot(*(p[k] - l.coords[k])) > .01: m = ('end', e['ways'][0], round(float(p[k][0]), 1), round(float(p[k][1]), 1)); pos[m] = p[k].copy(); f[key] = m
            E.append(f)
    return n

class Moves:
    """Collects moves of points and nodes for roads_graph.settle."""
    def __init__(s, E, pos): s.E, s.pos, s.job, s.node = E, pos, [], {}
    def edge(s, i, f):
        """f(points) -> move of every point; the ends move their nodes."""
        e = s.E[i]; q = shapely.get_coordinates(LineString(e['p']).segmentize(4.0)); v = np.asarray(f(q), float)
        if not np.abs(v).max() > .01: return
        s.job.append((i, q, v, cum(q)))
        for k, key in ((0, 'a'), (-1, 'b')):
            if np.hypot(*v[k]) > np.hypot(*s.node.get(e[key], (0, 0))): s.node[e[key]] = v[k].copy()
    def to(s, near, xy):
        """Moves the node nearest to `near` to xy."""
        n = min({k for e in s.E for k in (e['a'], e['b'])}, key=lambda k: np.hypot(*(np.asarray(s.pos[k], float)[:2] - near))); d = np.asarray(xy, float) - s.pos[n]; s.node[n] = d; return float(np.hypot(*d))
    def done(s):
        from roads_graph import settle
        settle(s.E, s.pos, s.job, s.node); return len(s.job)

# The Blue Line stands in the median. Axes: docs/research/landmarks/metro-stations.json. At each station the asphalt keeps MEDIAN metres clear of it.
# guess: half of the median's width (piers 2 m wide, photographs show a kerb about 0.7 m beside them), and the widths given here for the
# carriageways: Raidurg has 23 m of asphalt in all, hitecmetro.jpg shows three lanes and about 10 m on the south-west side of HITEC City.
MEDIAN = 1.7
STATIONS = {'Raidurg': ((-618.9, -525.1), (-616.8, -403.6), (-60, 175), {-1: (9.8, 3), 1: (9.8, 3)}), 'HITEC City': ((-20.9, -1265.5), (65.4, -1157.6), (-20, 195), {-1: (9.4, 3), 1: (10.0, 3)}),
            'Durgam Cheruvu': ((464.9, -603.4), (517.2, -474.3), (-20, 159), {}), 'Madhapur': ((1809.9, 8.8), (1879.8, 127.7), (-20, 158), {})}
OUTER = {'Durgam Cheruvu': (105, 145, 12.5)}      # there the stairs stand on the footpath 14 to 15 m from the axis (Street View, read by the station's modeller): outer kerbs come in to 12.5 m

def stations(E, pos, c):
    for name, (a, b, (s0, s1), W) in STATIONS.items():
        a, b = np.array(a), np.array(b); u = (b - a) / np.hypot(*(b - a)); r = np.array([-u[1], u[0]]); axis = LineString([a + u * s0, a + u * s1]); M = Moves(E, pos); most = 0
        for i, e in enumerate(E):
            if e['bridge'] or e['tunnel'] or e['emb'] or not e['oneway'] or e['cls'] not in ('primary', 'secondary', 'trunk') or LineString(e['p']).distance(axis) > 14: continue
            d = e['p'][-1] - e['p'][0]; q = shapely.get_coordinates(LineString(e['p']).segmentize(4.0)); s, t = (q - a) @ u, (q - a) @ r; k = (s > s0) & (s < s1)
            if abs(d @ u) < .8 * np.hypot(*d) or not k.any() or np.abs(np.median(t[k])) > 14: continue
            sg = 1 if np.median(t[k]) > 0 else -1; inside = k.mean() > .5
            if inside and sg in W: e['w'], e['lanes'] = (10.5, 3) if e['name'].startswith('Mindspace Underpass') else W[sg]
            need = MEDIAN + e['w'] / 2
            def f(q, need=need, sg=sg):
                s, t = (q - a) @ u, (q - a) @ r * sg; ease = np.clip(1 - np.maximum(np.maximum(s0 - s, s - s1), 0) / 40, 0, 1); v = np.maximum(need - t, 0) * ease * ease * (3 - 2 * ease)
                if name in OUTER: o0, o1, far = OUTER[name]; z = np.clip(1 - np.maximum(np.maximum(o0 - s, s - o1), 0) / 40, 0, 1); v = v - np.maximum(t + v - max(far - (need - MEDIAN), need), 0) * z * z * (3 - 2 * z)
                return r * sg * v[:, None]
            M.edge(i, f); most = max(most, float(np.maximum(need - t[k] * sg, 0).max()))
        c(f'median under {name}: edges moved', M.done(), 'by up to', round(most, 1), 'm')

# Circle in Mindspace: island radius 10.5, outer kerb radius 22.6 (both +-1 m; three photographs and the measured skywalk ring, by the junction's modeller).
# The 12.1 m between them carry the three lanes of photograph 30932.
RING, RING_WAY, ISLAND_R, KERB_R = np.array([-391.0, -246.0]), 528672535, 10.5, 22.6
RING_R, RING_W = (ISLAND_R + KERB_R) / 2, KERB_R - ISLAND_R
def circle(E, pos):
    M = Moves(E, pos)
    for i, e in enumerate(E):
        if RING_WAY in e['ways']: e['w'], e['lanes'] = RING_W, 3; M.edge(i, lambda q: (q - RING) * (RING_R / np.maximum(np.hypot(*(q - RING).T), 1)[:, None] - 1))
    return M.done()

# Junctions with signals that OSM does not map: place, radius within which junction nodes of larger roads get the flag, source
SIGNALS = [((98.5, 396.0), 13, 'lane mouth beside Knowledge City: photographs kv3322917_0117, kv3277305_0156; corridor-knowledge.md, 2000 m'),
           ((-484.0, 858.0), 13, 'in front of Knowledge Park, "blue signal posts": knowledge-park.md, A5'),
           ((-95.0, 1697.0), 20, 'Old Bombay Highway and Khajaguda Road: photograph kv_2483760009, October 2024')]

def split(E, pos, way, near):
    """Puts a node into the edge of `way` at the point nearest to `near` and returns its key."""
    e = min((e for e in E if way in e['ways']), key=lambda e: LineString(e['p']).distance(Point(near))); l = LineString(e['p']); s = l.project(Point(near)); q = np.array(l.interpolate(s).coords[0]); c = cum(e['p']); n = ('split', way, round(s)); pos[n] = q.copy()
    f = {**e, 'p': np.vstack([q[None], e['p'][c > s + .5]]), 'a': n}; e['p'], e['b'] = np.vstack([e['p'][c < s - .5], q[None]]), n; E.append(f); return n

def gap(E, pos):
    """Inorbit Mall Road has an opening in its median opposite the lane beside Knowledge City (photograph kv3277305_0156 shows the median's end and the signal
    post on it); OSM does not map the few metres across. guess: 9 m wide, both ways."""
    lane = min((e for e in E if 117508708 in e['ways']), key=lambda e: np.hypot(*(np.asarray(e['p'][-1]) - (94.1, 401.7)))); n = split(E, pos, 310895560, (103.3, 390.6))
    E.append({**lane, 'p': np.array([pos[lane['b']], pos[n]], float), 'a': lane['b'], 'b': n, 'w': 9.0, 'lanes': 2, 'oneway': False, 'ways': [-3], 'name': ''}); return round(float(np.hypot(*(np.asarray(pos[n]) - pos[lane['b']]))), 1)

def inorbit(E, pos):
    """The mapped car bridges in front of the mall: the drive (754214102) and the north arm up to the doors are solid ground, only the rest is a deck."""
    from ground_inorbit import DECK_FROM
    split(E, pos, 292738685, DECK_FROM); n = 0
    for e in E:
        if 754214102 in e['ways'] or 292738685 in e['ways'] and e['p'][:, 0].max() < 397: e['bridge'], e['layer'], e['surf'] = False, 0, 'asphalt_old'; n += 1
        elif {292738684, 292738685, 754214101} & set(e['ways']): e['w'], e['keep'] = 4.6, True
    return n

def building(i): b = next(b for b in load_osm('buildings') if b['id'] == i and b['type'] == 'way'); return Polygon(way_xz(b)).buffer(0)
def away(E, pos, way, near, block, w, gap=.6):
    """The edge of `way` at the place `near` becomes w wide and steps back until it is `gap` clear of a building."""
    M = Moves(E, pos)
    for i, e in enumerate(E):
        if way not in e['ways'] or LineString(e['p']).distance(Point(near)) > 6: continue
        e['w'] = min(e['w'], w); need = e['w'] / 2 + gap
        def f(q):
            P = shapely.points(q); foot = shapely.get_coordinates(shapely.shortest_line(P, block))[1::2]; v = q - foot; d = np.hypot(*v.T); short = np.maximum(need - d, 0); return v / np.maximum(d, .1)[:, None] * short[:, None]
        M.edge(i, f)
    return M.done()

uo = lambda u, out: np.array([78.44 - .78609 * u - .61811 * out, 336.28 - .61811 * u + .78609 * out])      # along and out from CapitaLand's front wall, docs/research/landmarks/tech-park.md

def raidurg(E, pos):
    """Foot bridges of Raidurg station: docs/research/landmarks/metro-stations.json, stations.raidurg.bridges and arms (+-2 m, the north-west stairs mirrored: guess).
    The map has the south one as a slanting line and lacks the north one."""
    k = next((k for k, e in enumerate(E) if 1095373406 in e['ways']), None)
    if k is None: return 0
    e = E[k]; q = e['p'] if e['p'][0][0] > e['p'][-1][0] else e['p'][::-1]; east, west = (e['a'], e['b']) if e['p'][0][0] > e['p'][-1][0] else (e['b'], e['a']); del E[k]; node = lambda key, x, z: pos.__setitem__(key, np.array([x, z], float)) or key
    def add(a, b, w, way, steps=False): E.append({**e, 'p': np.array([pos[a], pos[b]], float)[:, :2], 'a': a, 'b': b, 'w': w, 'w0': w, 'width': w, 'ways': [way], 'steps': steps, 'hw': 'steps' if steps else e['hw']})
    c = node('raidurg se', -596.5, -390.6); add(east, c, 3.0, 1095373406); add(c, west, 7.0, 1095373406)
    a, b, f, g = node('raidurg ne', -602.2, -541.6), node('raidurg nw', -638.2, -541.6), node('raidurg ne foot', -602.6, -566.4), node('raidurg nw foot', -638.6, -565.8); add(a, b, 7.0, -1); add(a, f, 4.0, -2, True); add(b, g, 4.0, -2, True)
    return 5

def dossier(E, pos):
    """data/dossier/roads.json: corrections by OSM way with source and grade, kept by the buildings' researcher."""
    f = f'{ROOT}/data/dossier/roads.json'; D = {int(k): v for k, v in json.load(open(f)).items() if k.isdigit()} if os.path.exists(f) else {}; raw = {e['id']: way_xz(e) for e in load_osm('roads') if e['id'] in D}; n = {}
    gone = {k for k, v in D.items() if v['do'] == 'underground'}
    for k in [k for k, e in enumerate(E) if e['ways'] and set(e['ways']) <= gone][::-1]: del E[k]; n['underground'] = n.get('underground', 0) + 1
    for way, v in D.items():
        if v['do'] == 'end_outside': n['end_outside'] = n.get('end_outside', 0) + outside(E, pos, (way,), Polygon(v['ring']))
        if v['do'] == 'points':
            for e in E:
                if way not in e['ways']: continue
                p = e['p'].copy()
                for i, q in v['points'].items():
                    d = np.hypot(*(e['p'] - raw[way][int(i)]).T); k = int(d.argmin())
                    if d[k] < 1.5 and 0 < k < len(p) - 1: p[k] = q; n['points'] = n.get('points', 0) + 1      # an end belongs to a node and stays
                e['p'] = p
    return n

# Foot ends of the two stairs of the blue tube bridge (OSM ways 852980148 and 852980149 are the stairs themselves; read by the bridge's modeller, tube-bridge.md).
TUBE_FEET = ((852980148, (198.1, 483.8), (189.0, 492.5)), (852980149, (231.9, 480.0), (211.5, 464.9)))
NO_LANE = 354537285      # service lane beside the west walk of Durgam Cheruvu: it does not exist (the lake's modeller); a dead end, nothing hangs on it
def tube_and_lake(E, pos):
    """The footways at the tube bridge end where its stairs begin; the lane at the lake goes."""
    n = sum(end_at(E, pos, *v) for v in TUBE_FEET); k = [i for i, e in enumerate(E) if NO_LANE in e['ways']]
    for i in k[::-1]: del E[i]
    return n, len(k)

def fix(E, pos, c):
    c('footways that end at the tube bridge stairs, lanes at the lake taken out:', tube_and_lake(E, pos))
    c('corrections from data/dossier/roads.json:', dossier(E, pos))
    c('foot bridges at Raidurg:', raidurg(E, pos))
    # Tech Park Block A: OSM's lane 1503269444 was drawn round the building's wrong place on the map and runs through the real one
    # (docs/research/landmarks/tech-park.md). What is left is the front lane and the north-west part behind gate 1.
    c('Tech Park lane cut:', end_at(E, pos, 1503269444, (-74.9, 230.7), (-43.2, 191.0)))
    M = Moves(E, pos); d = [M.to(uo(42.4, 25.9), uo(38.6, 25.9)), M.to(uo(42.3, 11.75), uo(38.6, 11.25)), M.to(uo(185.8, 11.7), uo(185.8, 11.25))]; M.done(); c('Tech Park gate lane moved', [round(v, 1) for v in d])
    for e in E:
        if 1503269444 in e['ways'] and LineString(e['p']).distance(Point(uo(110, 11.25))) < 3: e['front'], e['surf'] = True, 'concrete'
    # RMZ Nexity Tower 20 stands where the height raster and a drone picture of August 2026 have it; why the map runs lanes through it is not known.
    # Gowra Palladium keeps the map's outline; the height raster has it 12 to 21 m further east, so here the building may be what is wrong.
    c('lanes ended at towers:', outside(E, pos, (1455931844, 1455931847, 1455931848), Polygon([(-5.2, 717.4), (-59.9, 784.7), (-29.6, 809.3), (25.1, 742.0)])), outside(E, pos, (1377741421,), building(1586368262)))
    # Orwell: the map draws the block 15 to 19 m too far south-west and the lane behind it runs 3.8 m inside the real
    # wall (knowledge-city-west.json, ringWhy). 7 m puts it 1.8 m in front of the wall; the campus' other lane, 8 m out, leaves no room for more
    for e in E:
        if 1188050914 not in e['ways']: continue
        p = e['p'].copy(); i, j = sorted(int(np.hypot(*(p - q).T).argmin()) for q in ((-102.1, 599.8), (-194.9, 516.9))); u = p[j] - p[i]; u /= np.hypot(*u); n = np.array([-u[1], u[0]]); n = n if n[0] > 0 else -n; p[i:j + 1] += 7 * n; e['p'] = p; c('lane behind Orwell moved, points', j - i + 1)
    c('Inorbit: decks turned into ground', inorbit(E, pos))
    # pale concrete slabs from about 250 m of the bridge ride on (corridor-bridge.md; kv_3322917_140, _147). The ride has asphalt again for the last 50 m before the bridge; the deck there is one piece and gets one surface
    split(E, pos, 852638378, (352, 592)); n = 0
    for e in E:
        if 1201412881 in e['ways'] or 852586033 in e['ways'] or 1201412882 in e['ways'] or 852638378 in e['ways'] and e['p'][:, 0].min() > 340: e['surf'] = 'concrete'; n += 1
    c('bridge approaches in concrete:', n)
    c('circle in Mindspace: edges', circle(E, pos)); c('gap in the median beside Knowledge City, metres across:', gap(E, pos))
    # streets that touch a building (list of the towers' modeller): both the way's line and the outline are drawn by hand from pictures, so the line gives way
    c('streets moved off buildings:', away(E, pos, 1281076250, (-1792, -702), building(375658503), 4.4), away(E, pos, 1281076247, (-1822, -756), building(625492897), 4.4))
    for e in E:
        if 563554166 in e['ways'] and LineString(e['p']).distance(Point(-2132, -538)) < 25: e['w'], e['lanes'] = 7.4, 2; c('road beside the house at the PJR flyover: 7.4 m over', round(float(cum(e['p'])[-1])), 'm')      # 8.2 m are free; guess: two lanes. The house stood there in August 2025 (KartaView 11587193/60 to 64)
        if 1190308702 in e['ways']: e['w'] = min(e['w'], 8.8)      # beside the flyover's wall, which stood 0.75 m inside its edge
        if 354538825 in e['ways']: e['own'] = True                 # round Cyber Towers' podium, 2 to 4 m below the road beside it

def after(E, c):
    for e in E:
        if RING_WAY in e['ways']: e['w'], e['lanes'] = RING_W, 3
        if -3 in e['ways']: e['w'] = 12.0
        if e.get('front'): e['w'] = 4.5      # grey block pavers from 13.5 to 9 m out from the wall; the map's outline, which narrowed it, is 10.6 m too close
    kothaguda(E, c)

def kothaguda(E, c):
    """The five lanes of the Kothaguda flyover's middle piece are 8 m above the roads that had squeezed it to 8 m; two decks of 8 and 11.5 m run into it."""
    n = 0
    for e in E:
        if e['bridge'] and {1251162564, 1328436104} & set(e['ways']): e['w'] = 16.8; n += 1
    c('Kothaguda flyover: middle piece widened', n)
