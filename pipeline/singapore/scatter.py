"""Singapore planting and street furniture.

Palms and rain trees for the tropics, lamps and signals on the majors, bus
shelters where the map shows stops. Reads the baked world; writes
scatter/plants_all.bin and scatter/props.bin under the district world.
"""
import gzip
import json
import math
import random
import re
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely import LineString, MultiLineString, Point, STRtree, box, Polygon

import geo
from geo import RAW, TILE, TX0, TX1, TZ0, TZ1, Clock, Grid, heading, load, load_osm, surfaces, tiles, way_xz
from scatter_pack import plants, props
from .surfaces import grounds
from .buildings import CBD

OUT = Path(geo.WORLD) / 'scatter'
KINDS = Path(geo.ROOT, 'src/core/kinds.ts').read_text()
PROPS = {k: 100 + i for i, k in enumerate(re.findall(r"'(\w+)'", KINDS.split('export const PROPS = [')[1].split('] as const')[0]))}
K = {m[2]: (int(m[1]), float(m[3])) for m in re.finditer(r"\{ id: (\d+), key: '(\w+)', h: ([\d.]+)", KINDS)}
FLAT = {'manhole', 'manhole_sq', 'drain_grate', 'leaf_litter', 'litter'}

TROPIC = ('raintree', 'copperpod', 'alstonia', 'fig', 'pongamia')
PALMS = ('royalpalm', 'coconut', 'bismarck', 'foxtail', 'datepalm')
GREEN_IDS = set()


class Town:
    def __init__(self, seed):
        self.rng = random.Random(seed)
        self.level = load('level')
        self.ground = Grid(self.level['h'] / 100)
        self.edges = json.loads(Path(geo.WORLD, 'roads.json').read_text())['edges']
        self.lines = [LineString([(x, z) for x, y, z in e['pts']]) for e in self.edges]
        self.tree = STRtree(self.lines)
        self.lanes = STRtree([p.buffer(e['w'] / 2, quad_segs=4) for p, e in zip(self.lines, self.edges)])
        houses = json.loads(Path(geo.WORLD, 'buildings/all.json').read_text())
        self.houses = STRtree([Polygon(b['p']) for b in houses])
        self.rail = MultiLineString([d['p'] for d in self.level['decks']])
        self.taken = defaultdict(list)
        self.items = defaultdict(list)
        self.count = Counter()
        self.raised = np.zeros(256)
        for k, r in surfaces().values(): self.raised[k] = r
        self.grid = {}
        for i, j in tiles():
            f = Path(geo.WORLD, f'surf/t_{i}_{j}.bin')
            data = f.read_bytes()
            if data[:2] == b'\x1f\x8b': data = gzip.decompress(data)
            self.grid[i, j] = np.frombuffer(data, dtype=np.uint8).reshape(1024, 1024)

    def surface(self, x, z):
        i, j = int(x // TILE), int(z // TILE)
        a = self.grid.get((i, j))
        return 0 if a is None else int(a[int((z - j * TILE) * 4), int((x - i * TILE) * 4)])

    def height(self, x, z):
        return float(self.ground.at(x, z)) + self.raised[self.surface(x, z)]

    def reserve(self, x, z, r):
        self.taken[int(x // 8), int(z // 8)].append((x, z, r))

    def free(self, x, z, r):
        i, j = int(x // 8), int(z // 8)
        return all((px - x) ** 2 + (pz - z) ** 2 > (r + pr) ** 2
                   for a in range(i - 1, i + 2) for b in range(j - 1, j + 2)
                   for px, pz, pr in self.taken.get((a, b), ()))

    def add(self, kind, x, z, h=0, r=.32, scale=1, extra=(), y=None, hand=False):
        if not (TX0 + .1 < x < TX1 - .1 and TZ0 + .1 < z < TZ1 - .1): return False
        surf = self.surface(x, z)
        if kind != 'wire':
            p = Point(x, z)
            if surf in (0, 19, 21): return False
            if kind not in FLAT:
                if not self.free(x, z, r): return False
                if surf in (1, 2, 3, 4) or len(self.lanes.query(p, predicate='dwithin', distance=max(.15, r - .07))): return False
                if len(self.houses.query(p, predicate='dwithin', distance=r + .1)): return False
                if self.rail.distance(p) < (6 if kind.startswith(('lamp_', 'pole_')) else 1.9): return False
                self.reserve(x, z, r)
        if y is None: y = self.height(x, z)
        row = [PROPS[kind], x, y, z, h % 360, scale, self.rng.randrange(65536), *extra]
        self.items[int(x // TILE), int(z // TILE)].append(row)
        self.count[kind] += 1
        return True


def sample(line, at, offset=0):
    """Position and compass heading. Positive offset is to the rider's left."""
    a, b = line.interpolate(max(at - .25, 0)), line.interpolate(min(at + .25, line.length))
    dx, dz = b.x - a.x, b.y - a.y
    r = offset / max(.001, math.hypot(dx, dz))
    p = line.interpolate(at)
    return p.x + dz * r, p.y - dx * r, heading(dx, dz)


def props_main():
    t = Town(20251229)
    c = Clock()
    MAJOR = ('trunk', 'primary', 'secondary', 'tertiary')
    for e, line in zip(t.edges, t.lines):
        if e['cls'] == 'foot' or e['bridge'] or e['tunnel']: continue
        L = line.length
        if e['cls'] in MAJOR:
            step = 38 if e['cls'] in ('trunk', 'primary') else 44
            twin = e['cls'] in ('trunk', 'primary') and e['w'] > 11
            side = 0
            for s in np.arange(step, L - 6, step):
                off = e['w'] / 2 + 1.1
                x, z, h = sample(line, s, -off if side % 2 else off)
                t.add('lamp_twin' if twin else 'lamp_single', x, z, h + 180, .28)
                side += 1
        elif e['cls'] in ('residential',) and L > 60:
            x, z, h = sample(line, L / 2, e['w'] / 2 + 1.0)
            t.add('lamp_single', x, z, h + 180, .26)
    c('lamps')
    # traffic signals: one arm pair per signalised junction, facing the majors
    nodes = t.level['nodes']
    done = set()
    for n, v in enumerate(nodes):
        if not v[2] & 1: continue
        inc = [(i, e) for i, e in enumerate(t.edges) if e['a'] == n or e['b'] == n]
        if len(inc) < 3: continue
        if n in done: continue
        done.add(n)
        big = max(inc, key=lambda q: (q[1]['cls'] in MAJOR, q[1]['w']))
        i, e = big
        s = 2.2 if e['a'] == n else line_len(e) - 2.2
        x, z, h = sample(t.lines[i], s, e['w'] / 2 + 1.4)
        t.add('signal_post', x, z, h, .3)
        t.add('signal_arm', x, z, h + 180, .3, extra=(0, 0), y=None)
    c('signals')
    # bus stops where the map shows one
    for w in load_osm('nodes'):
        if w['tags'].get('highway') != 'bus_stop': continue
        x, z = (float(q) for q in geo.ll2xz(w['lat'], w['lon']))
        if not (TX0 < x < TX1 and TZ0 < z < TZ1): continue
        q = Point(x, z)
        k = t.tree.query(q, predicate='dwithin', distance=9)
        if not len(k): continue
        i = int(k[0]); line = t.lines[i]
        e = t.edges[i]
        if e['cls'] == 'foot': continue
        s = line.project(q)
        px, pz, h = sample(line, s, e['w'] / 2 + 3.6)
        if t.add('bus_shelter', px, pz, h + 180, .4): t.add('bus_pole', px, pz, h, .3, hand=False)
    c('bus stops')
    rows = [(i, j, l) for (i, j), l in t.items.items() if l]
    raw = props(rows)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / 'props.bin').write_bytes(gzip.compress(raw, 9, mtime=0))
    c(f"{sum(t.count.values())} props, {Path(OUT/'props.bin').stat().st_size/1e6:.2f} MB gz")
    print(dict(t.count))


def line_len(e): return float(LineString([(x, z) for x, y, z in e['pts']]).length)


class Planter:
    def __init__(self, t):
        self.t = t
        self.rows = []
        self.rng = t.rng

    def plant(self, kind, x, z, scale=1, head=0, free=True):
        sid = self.t.surface(x, z)
        if sid in (0, 1, 2, 3, 4, 7, 9, 10, 12, 19, 20, 21): return
        if not self.t.free(x, z, 1.9): return
        self.t.reserve(x, z, 1.9)
        self.rows.append((x, z, K[kind][0], head, scale, free))

    def write(self):
        t = self.t
        x, z, k, h, s, free = np.array(self.rows).T
        k = k.astype(int)
        y = t.ground.at(x, z) + t.raised[[t.surface(u, v) for u, v in zip(x, z)]]
        # green cover at the engine's fixed 16 m lookup
        u, v = np.meshgrid(np.arange(int((TX1 - TX0) / 16) + 2) * 16 + TX0, np.arange(int((TZ1 - TZ0) / 16) + 2) * 16 + TZ0)
        ids = np.array([t.surface(qx, qz) for qx, qz in zip(u.ravel()[:400000:997], v.ravel()[:400000:997])])
        gr = ids
        GRASS = {sid for name, (sid, _) in surfaces().items() if name in ('grass', 'scrub', 'soil', 'median')}
        gr = np.isin(ids, list(GRASS)).astype(np.uint8) * 255
        green = np.zeros(u.size, np.uint8); green[::997][:len(gr)] = gr; green = green.reshape(u.shape)
        thin = np.random.default_rng(8367).random(len(k)) < .057
        data = plants(K, [], 0, x, z, y, k, h, s, thin, green, False, free.astype(bool))
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / 'plants_all.bin').write_bytes(data)
        print(len(k), 'plants,', len(set(k)), 'species,', len(data), 'bytes')


def plants_main():
    t = Town(20251230)
    g = Planter(t)
    c = Clock()
    parks, plots = grounds()
    park_list = [p for p in parks.values() if p.area > 400]
    shapely.prepare(park_list[0]) if park_list else None
    for p in park_list:
        a = p.area
        n = int(a / (110 if a > 60000 else 220))
        try: pts = [p.representative_point()] if a < 40 else shapely.points(shapely.uniform_grid if False else [])
        except Exception: pts = []
        # rejection sampling inside the polygon bounds
        x0, z0, x1, z1 = p.bounds
        got = 0
        for _ in range(n * 8):
            if got >= n: break
            x = float(t.rng.uniform(x0, x1)); z = float(t.rng.uniform(z0, z1))
            if not p.contains(Point(x, z)): continue
            if not t.free(x, z, 2.0) or t.surface(x, z) not in (8,): continue
            kind = t.rng.choices(TROPIC + PALMS, [4, 3, 3, 2, 2, 1, 1, 1, 1, 1])[0]
            g.plant(kind, x, z, t.rng.uniform(.8, 1.25), t.rng.uniform(0, 360))
            got += 1
    c(f'{len(park_list)} parks planted')
    # mapped trees
    trees = [w for w in load_osm('nodes') if w['tags'].get('natural') == 'tree']
    for w in trees:
        x, z = (float(q) for q in geo.ll2xz(w['lat'], w['lon']))
        if not (TX0 < x < TX1 and TZ0 < z < TZ1): continue
        sid = t.surface(x, z)
        if sid in (0, 1, 2, 3, 4, 21): continue
        if not t.free(x, z, 1.6): continue
        t.reserve(x, z, 1.6)
        kind = w['tags'].get('species') and ('palm' in w['tags']['species'].lower() and 'coconut' or 'raintree') or t.rng.choice(TROPIC)
        g.rows.append((x, z, K[kind][0], t.rng.uniform(0, 360), t.rng.uniform(.85, 1.3), True))
    c(f'{len(trees)} mapped trees')
    # avenue rows along the majors and the waterfront
    MAJOR = ('trunk', 'primary', 'secondary', 'tertiary')
    for e, line in zip(t.edges, t.lines):
        if e['cls'] not in MAJOR or e['bridge'] or e['tunnel']: continue
        step = 13.5
        side = 0
        for s in np.arange(7, line.length - 5, step):
            off = e['w'] / 2 + 2.3
            x, z, h = sample(line, s, -off if side % 2 else off)
            kind = t.rng.choices(('raintree', 'copperpod', 'royalpalm', 'alstonia', 'coconut'), [5, 3, 2, 2, 2])[0]
            g.plant(kind, x, z, t.rng.uniform(.85, 1.2), t.rng.uniform(0, 360))
            side += 1
    c('avenues')
    g.write()


def main(which=None):
    for name in which or ('plants', 'props'):
        print('Singapore /', name)
        (plants_main if name == 'plants' else props_main)()
