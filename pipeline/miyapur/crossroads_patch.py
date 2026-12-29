"""Corrects the shipped Miyapur world round X Roads, along the flyover works and at
Sai Ranga without a new bake.

The heights raster and the satellite picture that the full bake needs are not in
the repository. This reads the baked files and changes only what belongs to these
places: soft ground of the plot at the crossing, street furniture that was
invented, planting, one guessed house where the footbridge comes down, and the
manifest. Roads, kerbs, paths and the median are not touched. It may be run again
and again: the second run writes the same bytes. Run it again after a merge that
took these files from another branch, and after nh65_works.py.

    data/.venv/bin/python pipeline/miyapur/crossroads_patch.py
"""
import gzip
import hashlib
import json
import math
import os
import re
import struct
import sys
from pathlib import Path

os.environ['HYD_DISTRICT'] = 'miyapur'
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
from shapely import LineString, Polygon, box, contains_xy
from shapely.ops import unary_union

from miyapur import junction

ROOT = Path(__file__).resolve().parents[2]
W = ROOT / 'public/miyapur/world'
SRC = ROOT / 'src/districts/miyapur/landmarks'
KINDS = (ROOT / 'src/core/kinds.ts').read_text()
PLANT = {k: (int(i), float(h)) for i, k, h in re.findall(r"id: (\d+), key: '(\w+)', h: ([\d.]+)", KINDS)}
PROP = {k: 100 + i for i, k in enumerate(re.findall(r"'(\w+)'", KINDS[KINDS.index('export const PROPS = ['):KINDS.index('] as const')]))}
SURF = {k: (int(i), float(r)) for i, k, r in re.findall(r"id: (\d+), key: '(\w+)', raise: ([\d.]+)", (ROOT/'src/core/surfaces.ts').read_text())}
VERT = np.dtype([('x', '<u2'), ('z', '<u2'), ('y', '<u2'), ('s', 'u1'), ('rest', 'u1', 5)])
touched = set()


def unzip(path):
    b = (W/path).read_bytes()
    return gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b


def save(path, raw):
    """Writes only what really differs, so that a file that is right keeps its bytes."""
    if unzip(path) == raw:
        return False
    packed = (W/path).read_bytes()[:2] == b'\x1f\x8b'
    (W/path).write_bytes(gzip.compress(raw, 9, mtime=0) if packed else raw)
    touched.add(path)
    return True


class Ground:
    def __init__(self):
        m = self.m = json.loads((W/'height.json').read_text())
        self.h = np.frombuffer(unzip(m.get('file', 'height.bin')), '<i2').reshape(m['nz'], m['nx']) / 100
        self.tiles = {}
        self.up = np.zeros(256)
        for i, r in SURF.values():
            self.up[i] = r

    def base(self, x, z):
        m = self.m
        u, v = (x-m['x0'])/m['step'], (z-m['z0'])/m['step']
        i, j = int(u), int(v)
        a, b, h = u-i, v-j, self.h
        return (h[j, i]*(1-a)+h[j, i+1]*a)*(1-b)+(h[j+1, i]*(1-a)+h[j+1, i+1]*a)*b

    def surface(self, x, z):
        k = math.floor(x/256), math.floor(z/256)
        if k not in self.tiles:
            self.tiles[k] = np.frombuffer(unzip(f'surf/t_{k[0]}_{k[1]}.bin'), np.uint8).reshape(1024, 1024)
        return int(self.tiles[k][int((z-k[1]*256)*4), int((x-k[0]*256)*4)])

    def y(self, x, z):
        return self.base(x, z) + self.up[self.surface(x, z)]


def soften(region, to='scrub', soft=('path', 'plaza', 'plot', 'soil', 'grass')):
    """Gives the open ground inside a region another surface: whole triangles of the mesh and the cells of the raster."""
    old, new, n = [SURF[k][0] for k in soft], SURF[to][0], 0
    x0, z0, x1, z1 = region.bounds
    for i in range(math.floor(x0/256), math.floor(x1/256)+1):
        for j in range(math.floor(z0/256), math.floor(z1/256)+1):
            name = f't_{i}_{j}.bin'
            a = np.frombuffer(unzip('surf/'+name), np.uint8).reshape(1024, 1024).copy()
            X, Z = np.meshgrid(i*256+(np.arange(1024)+.5)/4, j*256+(np.arange(1024)+.5)/4)
            m = np.isin(a, old) & contains_xy(region, X, Z)
            n += int(m.sum())
            a[m] = new
            save('surf/'+name, a.tobytes())
            b = unzip('ground/'+name)
            nv, ni = struct.unpack_from('<II', b, 4)
            v = np.frombuffer(b, VERT, nv, 20).copy()
            wide = '<u2' if nv <= 65535 else '<u4'
            t = np.frombuffer(b, wide, ni, 20+12*nv).reshape(-1, 3)
            tail = b[20+12*nv+ni*int(wide[2]):]
            s = v['s'][t]
            mid = np.stack([v['x'][t].mean(1)/65535*256+i*256, v['z'][t].mean(1)/65535*256+j*256], 1)
            hit = np.isin(s, old).all(1) & contains_xy(region, mid[:, 0], mid[:, 1])
            mine = np.unique(t[hit])
            shared = np.intersect1d(mine, np.unique(t[~hit]))
            t = t.astype(np.int64).copy()
            if len(shared):  # corners that a neighbour outside the region uses too are doubled
                again = np.arange(nv, nv+len(shared))
                where = dict(zip(shared.tolist(), again.tolist()))
                part = t[hit]
                t[hit] = np.vectorize(lambda k: where.get(k, k))(part)
                v = np.concatenate([v, v[shared]])
                mine = np.unique(t[hit])
            if len(mine) and (v['s'][mine] != new).any():
                v['s'][mine] = new
                assert len(v) <= 65535 or wide == '<u4'
                save('ground/'+name, b[:4]+struct.pack('<II', len(v), ni)+b[12:20]+v.tobytes()+t.astype(wide).tobytes()+tail)
    print('ground:', n/16, 'm2 given the surface', to)


def props(gone):
    """Takes away the things for which gone(kind, x, z) is true. Every other line stays as it is."""
    d = unzip('scatter/props.bin')
    n, nt = struct.unpack_from('<II', d, 4)
    tiles = [struct.unpack_from('<hhI', d, 12+8*k) for k in range(nt)]
    o = 12+8*nt
    cols = [np.frombuffer(d, '<f4', n, o)]
    o += 4*n
    for t in ('<u2',)*3+('<i2',)+('<u2',)*3+('<i2',):
        cols.append(np.frombuffer(d, t, n, o))
        o += 2*n
    assert o == len(d)
    ti = np.repeat([t[0] for t in tiles], [t[2] for t in tiles])
    tj = np.repeat([t[1] for t in tiles], [t[2] for t in tiles])
    x, z = (ti+cols[2]/65535)*256, (tj+cols[3]/65535)*256
    name = {v: k for k, v in PROP.items()}
    keep = np.array([not gone(name[int(k)], float(a), float(b)) for k, a, b in zip(cols[1], x, z)])
    out = [name[int(k)] for k in cols[1][~keep]]
    at = np.cumsum([0]+[t[2] for t in tiles])
    left = [(i, j, int(keep[at[k]:at[k+1]].sum())) for k, (i, j, _) in enumerate(tiles)]
    save('scatter/props.bin', b'PRP1'+struct.pack('<II', int(keep.sum()), nt)+b''.join(struct.pack('<hhI', *t) for t in left)
         + b''.join(c[keep].tobytes() for c in cols))
    print('things taken away:', len(out), {k: out.count(k) for k in sorted(set(out))})


def planting(gone, more, g):
    """Takes plants away and adds others; their cells are sorted anew, tallest first, all others stay as they are."""
    d = unzip('scatter/plants_all.bin')
    n = struct.unpack_from('<I', d, 4)[0]
    x0, z0, w, h = struct.unpack_from('<4f', d, 8)
    nx, nz = round(w/32), round(h/32)
    count = np.frombuffer(d, '<u2', nx*nz, 24)
    o = 24+2*nx*nz
    P = [np.frombuffer(d, np.uint8, n, o+k*n).astype(int) for k in range(7)]
    tail = d[o+7*n:]
    assert b'LOP1' not in tail, 'numbers of plants are used behind the list: not handled here'
    cell = np.repeat(np.arange(nx*nz), count)
    q = P[2] | P[3] << 8
    y = np.cumsum(np.where(q & 1, -(q+1 >> 1), q >> 1))
    name = {i: k for k, (i, _) in PLANT.items()}
    x, z = x0+(cell % nx)*32+(P[0]+.5)/8, z0+(cell//nx)*32+(P[1]+.5)/8
    keep = np.array([not gone(name[k], a, b) for k, a, b in zip(P[4].tolist(), x.tolist(), z.tolist())])
    rows = [list(r) for r in zip(cell[keep].tolist(), P[0][keep].tolist(), P[1][keep].tolist(), y[keep].tolist(), P[4][keep].tolist(), P[5][keep].tolist(), P[6][keep].tolist())]
    dirty = set()
    for m, (kind, a, b, s) in enumerate(more):
        c = int((b-z0)//32)*nx+int((a-x0)//32)
        turn = (m*37 % 256) & 0xF0
        rows.append([c, int((a-x0) % 32*8), int((b-z0) % 32*8), round(g.y(a, b)*50), PLANT[kind][0], turn, max(1, min(127, round(s*25)))])
        dirty.add(c)
    high = {i: v for i, v in PLANT.values()}
    order = sorted(range(len(rows)), key=lambda k: (rows[k][0], -high[rows[k][4]]*(rows[k][6] & 127) if rows[k][0] in dirty else 0, *((rows[k][1], rows[k][2], rows[k][4], rows[k][6]) if rows[k][0] in dirty else (0, 0, 0, 0)), k))
    r = np.array([rows[k] for k in order])
    e = np.diff(r[:, 3], prepend=0)
    e = np.where(e < 0, -2*e-1, 2*e)
    assert e.max() < 65536
    raw = (d[:4]+struct.pack('<I', len(r))+d[8:24]+np.bincount(r[:, 0], minlength=nx*nz).astype('<u2').tobytes()
           + b''.join(v.astype(np.uint8).tobytes() for v in (r[:, 1], r[:, 2], e & 255, e >> 8, r[:, 4], r[:, 5], r[:, 6]))+tail)
    print('plants:', int((~keep).sum()), 'taken away,', len(more), 'set,', len(r), 'in all')
    save('scatter/plants_all.bin', raw)


def bare(rings):
    """No weeds and no grass on these strips: the model lays its own sand there. Rings of other places stay."""
    d = unzip('scatter/plants_all.bin')
    n = struct.unpack_from('<I', d, 4)[0]
    w, h = struct.unpack_from('<2f', d, 16)
    o = 24+2*round(w/32)*round(h/32)+7*n+288*320
    k = struct.unpack_from('<H', d, o)[0]
    p, kept = o+2, []
    mine = unary_union(rings).buffer(30)
    for _ in range(k):
        m = struct.unpack_from('<H', d, p)[0]
        ring = d[p:p+4+8*m]
        q = np.frombuffer(ring, '<f4', 2*m, 4).reshape(-1, 2)
        if not contains_xy(mine, *q.mean(0)):
            kept.append(ring)
        p += len(ring)
    for r in rings:
        q = np.array(r.exterior.coords[:-1], '<f4')
        kept.append(struct.pack('<HH', len(q), 1)+q.tobytes())
    save('scatter/plants_all.bin', d[:o]+struct.pack('<H', len(kept))+b''.join(kept)+d[p:])


def houses(ids):
    """Strikes buildings out of the list, one line of text each; the rest of the file keeps its bytes."""
    text = (W/'buildings/all.json').read_text()
    for k in ids:
        rec = next((b for b in json.loads(text) if b['id'] == k), None)
        if rec is None:
            continue
        s = json.dumps(rec, separators=(',', ':'), ensure_ascii=False)
        assert text.count(s) == 1, k+' is written in another way'
        a = text.index(s)
        text = text[:a].rstrip().rstrip(',')+text[a+len(s):] if text[a+len(s)] != ',' else text[:a]+text[a+len(s)+1:].lstrip()
        json.loads(text)
        print('house struck out:', k)
    save('buildings/all.json', text.encode())


def manifest():
    f = W/'manifest.json'
    text = f.read_text()
    files = json.loads(text)['files']
    for path in files:
        b = (W/path).read_bytes()
        now = [len(b), hashlib.sha1(b).hexdigest()[:12]]
        if files[path] != now:
            old = re.compile(r'("'+re.escape(path)+r'":\s*\[\s*)\d+(\s*,\s*)"[0-9a-f]+"')
            text, k = old.subn(lambda m: f'{m[1]}{now[0]}{m[2]}"{now[1]}"', text)
            assert k == 1, path
    f.write_text(text)


def main():
    g = Ground()
    stations = json.loads((SRC/'highway/median.json').read_text())
    # Stretches of the works, as SITES in highway/works.ts has them.
    sites = [(float(a), float(b)) for a, b in re.findall(r'from:(-\d+),to:(-\d+)', (SRC/'highway/works.ts').read_text())]
    assert len(sites) == 6
    def strip(a, b, more=.3):
        q = [s for s in stations if a <= s[0] <= b]
        return Polygon([(s[0]+s[2]*(s[4]+more), s[1]+s[3]*(s[4]+more)) for s in q]
                       + [(s[0]-s[2]*(s[4]+more), s[1]-s[3]*(s[4]+more)) for s in q[::-1]])
    works = [strip(a, b) for a, b in sites]
    dug, median = unary_union(works), strip(-224, -70)
    # Decks and stairs of the two footbridges (highway/footbridge.ts).
    west = unary_union([LineString(p).buffer(1.6) for p in ([(-1216.3, 125.5), (-1222, 84.2)], [(-1216.3, 125.5), (-1201.8, 124)], [(-1222, 84.2), (-1204.9, 80.5)])])
    spans = unary_union([junction.BRIDGE, west])
    a = math.radians(-105.813)
    c, s = math.cos(a), math.sin(a)
    front = Polygon([(-240.30+c*u-s*v, -46.45+s*u+c*v) for u, v in ((-26, 11), (32.5, 11), (32.5, 17), (-26, 17))])
    around = Polygon([(-240.30+c*u-s*v, -46.45+s*u+c*v) for u, v in ((-23, -17), (12, -17), (12, -11.5), (-23, -11.5))])
    plot = junction.PLOT.difference(box(-45.5, -200, 0, 0))

    soften(plot)
    # The theatre's yard is stained concrete, not paving blocks (its own photo).
    soften(Polygon([(-238.6, -77.6), (-216.4, -23.6), (-250.2, -16.4), (-265.8, -68.2)]).buffer(.4), 'concrete', ('plaza',))
    lamps = {'lamp_bow2', 'lamp_twin', 'wire', 'manhole', 'manhole_sq'}
    street = {'lamp_single', 'sign_nopark', 'wire', 'manhole', 'manhole_sq', 'pole_psc', 'pole_tube'}
    def odd(kind, x, z):
        if contains_xy(plot, x, z) and kind not in street:
            return True
        if contains_xy(dug, x, z) and kind not in lamps:
            return True
        if contains_xy(median, x, z) and kind in ('rangoli_a', 'rangoli_b', 'rangoli_c', 'letter_box', 'bin_pair'):
            return True
        if contains_xy(spans, x, z) and kind not in ('wire', 'manhole', 'manhole_sq'):
            return True
        if kind in ('tea_stall', 'mirchi_cart', 'banana_table', 'bin_pair', 'stool', 'crate', 'lamp_lane') and -148 < x < -132 and -139 < z < -130:
            return True
        if kind == 'juice_stand' and math.hypot(x+240.3, z+46.45) < 40:
            return True
        return bool(contains_xy(front, x, z)) and kind in ('bin_pair', 'bin_wet', 'lamp_lane')
    props(odd)
    more = [*junction.grove(), *junction.theatre()]
    # Those set by an earlier run go first, also where one stands on the very edge of its area.
    there = {(k, i, j) for k, x, z, _ in more for i in (math.floor(x), math.ceil(x)) for j in (math.floor(z), math.ceil(z))}
    def again(k, x, z):
        return any((k, i, j) in there for i in (math.floor(x), math.ceil(x)) for j in (math.floor(z), math.ceil(z))) and any(
            k == q[0] and abs(x-q[1]) < .13 and abs(z-q[2]) < .13 for q in more)
    planting(lambda k, x, z: again(k, x, z) or bool(contains_xy(plot, x, z) or contains_xy(dug, x, z) or contains_xy(spans.buffer(.6), x, z)
                                  or contains_xy(front, x, z) or contains_xy(around, x, z)), more, g)
    bare(works)
    houses(['v080473aaf0'])
    manifest()
    print('files written:', *(f'{p} {(W/p).stat().st_size}' for p in sorted(touched)) if touched else ['none, all right already'])


if __name__ == '__main__':
    main()
