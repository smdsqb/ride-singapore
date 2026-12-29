"""Proves that public/world is sound. Reads the published files; from the pipeline's own caches only the places of the sloped median ends.
    python pipeline/verify_ground.py            everything (4 processes, under a minute)
    python pipeline/verify_ground.py tables     roads, decks, water      |  slope   paved ground steeper than 1 in 3   |  tiles 1/3  a third of the tiles   |  ride 1/2  half of the roads, wheel by wheel
Exit code 1 when a check fails."""
from geo import *
import sys, struct, gzip, multiprocessing as mp
import shapely
from shapely import STRtree, LineString, Point, Polygon, box
from ground_maps import read_mesh, height
from scipy.spatial import cKDTree
_n = load('polys').get('nose', []) if os.path.exists(f'{BUILD}/polys.pkl') else []; NOSE = cKDTree(_n[:, :2]) if len(_n) else None
SID = surfaces(); NAME = {v[0]: k for k, v in SID.items()}; RAISE = np.zeros(256)
for _i, _r in SID.values(): RAISE[_i] = _r
ROAD = [SID[k][0] for k in ('asphalt', 'asphalt_old', 'concrete', 'dirt', 'shoulder', 'path')]; HOLE, WATER = SID['hole'][0], SID['water'][0]
# steepest allowed, over at least 3 m of road. Links and steps are listed in docs/research/ground.md
LIMIT = {'trunk': .08, 'primary': .08, 'secondary': .08, 'tertiary': .10, 'link': .08, 'residential': .12, 'service': .12, 'foot': .22}
BUDGET = dict(tri_mean=9000, tri_max=20000, mb=9.0)      # CONTRACTS: triangles near a tile, download for ground + roads + water
rows = []
def say(ok, what, got, want=''): rows.append((ok, what, got, want))

def js(n): return json.load(open(f'{WORLD}/{n}.json'))

_mm = {}
def is_hole(x, z):
    """Cells where the raster says `hole`: no ground exists there (src/core/ground.ts), whatever height.bin holds."""
    x, z = np.ravel(x), np.ravel(z); i, j = np.floor(x / TILE).astype(int), np.floor(z / TILE).astype(int); out = np.zeros(len(x), bool)
    for t in {(int(a), int(b)) for a, b in zip(i, j)}:
        f = f'{WORLD}/surf/t_{t[0]}_{t[1]}.bin'
        if t not in _mm: _mm[t] = np.memmap(f, np.uint8, 'r', shape=(1024, 1024)) if os.path.exists(f) else None
        k = (i == t[0]) & (j == t[1])
        if _mm[t] is not None: out[k] = _mm[t][((z[k] - t[1] * TILE) * 4).astype(int).clip(0, 1023), ((x[k] - t[0] * TILE) * 4).astype(int).clip(0, 1023)] == HOLE
    return out

def tables():
    R, D, g = js('roads'), js('decks'), height()[0]; N, E = R['nodes'], R['edges']; P = [np.array(e['pts'], float) for e in E]; ln = [LineString(p[:, [0, 2]]) for p in P]; L = np.array([l.length for l in ln]); par = list(range(len(N)))
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    drive = [i for i, e in enumerate(E) if e['cls'] != 'foot']
    for i in drive: par[find(E[i]['a'])] = find(E[i]['b'])
    comp = {}
    for i in drive: r = find(E[i]['a']); comp[r] = comp.get(r, 0) + L[i]
    share = max(comp.values()) / sum(comp.values()); say(share > .97, 'largest connected part of the road network', f'{share:.1%} of {sum(comp.values()) / 1000:.0f} km, {len(comp)} parts', '> 97 %')
    # grades
    worst = {}
    for i, e in enumerate(E):
        if e.get('steps') or e['tunnel'] or L[i] < 3: continue
        s = np.r_[0, np.cumsum(np.hypot(np.diff(P[i][:, 0]), np.diff(P[i][:, 2])))]; q = np.linspace(0, s[-1], max(2, int(s[-1] / 3) + 1)); y = np.interp(q, s, P[i][:, 1]); gr = np.abs(np.diff(y)) / (q[1] - q[0]); k = 'deck' if e['bridge'] else e['cls']; m = float(gr.max()) - .012 / (q[1] - q[0])
        if m > worst.get(k, (0,))[0]: worst[k] = (round(m, 3), e['name'], [round(float(v)) for v in P[i][gr.argmax() * (len(P[i]) - 1) // max(len(gr), 1)][[0, 2]]])
    over = {k: v for k, v in worst.items() if k != 'deck' and v[0] > LIMIT[k] + .004}; say(not over, 'steepest road by class', {k: v[0] for k, v in worst.items() if k != 'deck'}, 'limits ' + str(LIMIT) if over else 'within limits')
    if over: print('   over the limit:', over)
    # steps at nodes and between road heights and the raster everything drives on
    st = max(max(abs(P[i][0, 1] - N[e['a']][1]), abs(P[i][-1, 1] - N[e['b']][1])) for i, e in enumerate(E)); say(st <= .03, 'largest step where edges meet', f'{st * 100:.1f} cm', '<= 3 cm')
    dev = []; who = []
    for i, e in enumerate(E):
        if e['bridge'] or e['tunnel'] or e.get('steps'): continue
        d = np.abs(g.at(P[i][:, 0], P[i][:, 2]) - P[i][:, 1]); dev.append(d); who += [i] * len(d)
    dev = np.concatenate(dev); w = int(dev.argmax()); say(dev.max() <= .03, 'road heights against height.bin', f'p99 {np.percentile(dev, 99) * 100:.1f} cm, max {dev.max() * 100:.1f} cm ({E[who[w]]["name"]})', '<= 3 cm')
    # decks
    d2 = [np.array(d['pts'], float) for d in D]; dl = [LineString(p[:, [0, 2]]) for p in d2]; lim = {'foot': .09, 'metro': .045, 'underpass': .065, 'ramp': .102, 'flyover': .062, 'cable': .062}; bad = []; top = {}
    for d, p in zip(D, d2):
        s = np.hypot(np.diff(p[:, 0]), np.diff(p[:, 2])); gr = float((np.abs(np.diff(p[:, 1])) / np.maximum(s, 1e-6))[s > .8].max(initial=0)); stairs = 'edge' in d and E[d['edge']].get('steps'); k = d['kind'] + (' stairs' if stairs else ''); top[k] = max(top.get(k, 0), round(gr, 3))
        if gr > (.65 if stairs else .072 if d['id'].startswith('ramp') else lim[d['kind']] if d['kind'] != 'ramp' else .102): bad.append((d['id'], round(gr, 3)))
    say(not bad, 'steepest deck by kind', top, str(bad[:6]) if bad else 'within limits')
    at = [i for i, e in enumerate(E) if not e['bridge'] and not e['tunnel'] and e['cls'] != 'foot']; tr = STRtree([ln[i] for i in at]); low = []; n = 0
    for d, p, l in zip(D, d2, dl):
        if d['kind'] in ('underpass', 'foot'): continue
        mine = set(d.get('edges', [])); ends = {E[k][q] for k in mine for q in 'ab'}
        for j in tr.query(l, predicate='intersects'):
            i = at[j]; e = E[i]
            if e['a'] in ends or e['b'] in ends or e.get('steps'): continue
            for x in shapely.get_parts(l.intersection(ln[i])):
                x = x.centroid; yd = np.interp(l.project(x), cum(p[:, [0, 2]]), p[:, 1]); yr = np.interp(ln[i].project(x), cum(P[i][:, [0, 2]]), P[i][:, 1]); gap = yd - d['thick'] - yr
                if gap < -2: continue
                n += 1
                if gap < 5.45: low.append((round(float(gap), 2), d['id'], e['name'] or e['cls'], [round(x.x), round(x.y)]))
    low.sort(); big = [v for v in low if v[2] not in ('residential', 'service') and not v[1].startswith('flyover') and not v[1].startswith('ramp')]; say(not big, 'headroom under decks', f'{n} crossings, {len(low)} under 5.45 m, {len(big)} of them on named roads', '>= 5.5 m')
    for v in low[:12]: print('   low:', v)
    # ends of decks
    ends = [(p[q][[0, 2]], p[q][1], k, q) for k, p in enumerate(d2) for q in (0, -1)]; et = STRtree([Point(e[0]) for e in ends]); loose = []; gs = []
    for (o, y, k, q) in ends:
        if D[k]['kind'] == 'metro' or not (abs(o[0]) < 2225 and abs(o[1]) < 2430): continue
        mates = [abs(ends[j][1] - y) for j in et.query(Point(o), predicate='dwithin', distance=1.9 if D[k]['kind'] == 'foot' else 1.2) if ends[j][2] != k]; gr = abs(float(g.at(*o)) - y)
        if mates and min(mates) <= .03 and gr > .03: continue
        gs.append(gr)
        if gr > .03: loose.append((round(gr, 2), D[k]['id'], [round(float(v)) for v in o]))
    loose.sort(reverse=True); say(not loose, 'deck ends meet the ground or another deck', f'{len(gs)} on the ground, worst {max(gs) * 100:.1f} cm; {len(loose)} open', '<= 3 cm')
    for v in loose[:12]: print('   open end:', v)
    # the same across the whole width: ground (with footpaths and kerbs as they lie) against the deck's edge; where decks join, the ground stays below them
    step = []; under = []; hidden = []; cnt = 0
    for (o, y, k, q) in ends:
        d, p = D[k], d2[k]; hw = d['w'] / 2 - .1
        if d['kind'] in ('metro', 'underpass') or not (abs(o[0]) < 2225 and abs(o[1]) < 2430): continue      # a trench has no ground above it, see the check for holes
        out_ = o - p[1 if q == 0 else -2][[0, 2]]; out_ = out_ / max(np.hypot(*out_), 1e-6); n_ = np.array([-out_[1], out_[0]]); lat = np.linspace(-hw, hw, 2 * int(np.ceil(hw / .5)) + 1); joined = any(ends[j][2] != k and D[ends[j][2]]['kind'] != 'metro' for j in et.query(Point(o), predicate='dwithin', distance=1.2)); name = (d['id'], [round(float(v)) for v in o]); cnt += 1
        if joined:
            a = np.arange(.25, 5, .5); yy = np.interp(a, cum(p[:, [0, 2]]) if q == 0 else cum(p[::-1][:, [0, 2]]), p[:, 1] if q == 0 else p[::-1][:, 1]); hi = hid = -9.
            for s, v in zip(a, yy): q_ = o[:, None] - out_[:, None] * s + n_[:, None] * lat; e_ = np.asarray(g.at(*q_)) - v; hl = is_hole(*q_); hi = max(hi, float(e_[~hl].max(initial=-9.))); hid = max(hid, float(e_[hl].max(initial=-9.)))
            if hi > .03: under.append((round(hi, 2), *name))
            if hid > .03: hidden.append((round(hid, 2), *name))
        elif abs(float(g.at(*o)) - y) < .5: r = g.at(*(o[:, None] + out_[:, None] * .1 + n_[:, None] * lat)) - y; step.append((round(float(np.abs(r).max()), 3), *name))
    step.sort(reverse=True); under.sort(reverse=True); badly = [v for v in step if v[0] > .03]; say(not badly and not under, 'deck ends across their whole width', f'{cnt} ends, {len(badly)} with a step over 3 cm, worst {step[0][0] * 100:.1f} cm; ground above a joint of decks at {len(under)} (and at {len(hidden)} under a hole, where the game has no ground, worst {max([v[0] for v in hidden], default=0)} m)', '<= 3 cm')
    for v in badly[:14]: print('   step at a deck end:', v)
    for v in under[:8]: print('   ground above a joint:', v)
    W = js('water'); hj = js('height'); lake = next(w for w in W if w['name'] == 'Durgam Cheruvu'); say(abs(lake['y'] - hj['lakeY']) < 1e-6, 'lake level', f"{hj['lakeY']} m ({560 + hj['lakeY']:.1f} m above sea level), {len(W)} water bodies")
    B = js('bumps'); m = [min(float(ln[at[j]].distance(Point(b[:2]))) for j in tr.query_nearest(Point(b[:2]))) for b in B]; say(len(B) > 0 and max(m, default=9) < .1, 'speed breakers', f'{len(B)}, farthest from a centre line {max(m, default=9):.2f} m')

def ride(part=None):
    """Follows every road edge and deck in both directions in 0.25 m steps with the lookup rule of src/core/ground.ts (highest surface at
    or below hint + 0.6 m, else the lowest). Where the height jumps by over 3 cm more than the road's own slope, a wheel hits a step."""
    R, D, g = js('roads'), js('decks'), height()[0]; mm = {}; SG = []
    def dividing(u, v):                                                   # segments of one deck meet on the line that halves their bend
        if v is None: return u
        x = u + v; c = float(x @ u); return u if c < .2 else x / c
    for k, d in enumerate(D):
        p = [np.array(q, float) for i, q in enumerate(d['pts']) if not i or math.hypot(q[0] - d['pts'][i - 1][0], q[2] - d['pts'][i - 1][2]) > 1e-3]; u = [(b - a)[[0, 2]] / np.hypot(*(b - a)[[0, 2]]) for a, b in zip(p, p[1:])]
        for i in range(len(u)): SG.append([*p[i], *p[i + 1], d['w'] / 2, *dividing(u[i], u[i - 1] if i else None), *dividing(u[i], u[i + 1] if i + 1 < len(u) else None)])
    SG = np.array(SG); st = STRtree(shapely.linestrings(np.stack([SG[:, [0, 2]], SG[:, [3, 5]]], 1))); hmax = SG[:, 6].max() * 1.2
    def surf(x, z):
        i, j = np.floor(x / TILE).astype(int), np.floor(z / TILE).astype(int); out = np.zeros(len(x), np.uint8)
        for t in {(int(a), int(b)) for a, b in zip(i, j)}:
            f = f'{WORLD}/surf/t_{t[0]}_{t[1]}.bin'
            if t not in mm: mm[t] = np.memmap(f, np.uint8, 'r', shape=(1024, 1024)) if os.path.exists(f) else None
            k = (i == t[0]) & (j == t[1])
            if mm[t] is not None: out[k] = mm[t][((z[k] - t[1] * TILE) * 4).astype(int).clip(0, 1023), ((x[k] - t[0] * TILE) * 4).astype(int).clip(0, 1023)]
        return out
    def walk(p):
        c = cum(p[:, [0, 2]]); n = max(2, int(c[-1] / .25) + 1); q = np.linspace(0, c[-1], n); x, y, z = (np.interp(q, c, p[:, k]) for k in range(3)); s = surf(x, z); gy = np.where(s == HOLE, np.nan, g.at(x, z) + RAISE[s]); pi, si = st.query(shapely.points(x, z), predicate='dwithin', distance=hmax); bad = []
        if len(pi):
            q_ = SG[si]; X, Z = x[pi], z[pi]; da = (X - q_[:, 0]) * q_[:, 7] + (Z - q_[:, 2]) * q_[:, 8]; db = (q_[:, 3] - X) * q_[:, 9] + (q_[:, 5] - Z) * q_[:, 10]; dx, dz = q_[:, 3] - q_[:, 0], q_[:, 5] - q_[:, 2]; side = (X - q_[:, 0]) * dz - (Z - q_[:, 2]) * dx
            ok = (da >= -.03) & (db >= -.03) & (da + db >= 1e-3) & (side ** 2 <= q_[:, 6] ** 2 * (dx * dx + dz * dz)); t = np.clip(da / np.maximum(da + db, 1e-3), 0, 1); pi, yy = pi[ok], (q_[:, 1] + (q_[:, 4] - q_[:, 1]) * t)[ok]
        else: yy = np.zeros(0)
        if not len(pi): Y = np.where(np.isnan(gy), g.at(x, z), gy); return [(k, abs(Y[k + 1] - Y[k]) - abs(y[k + 1] - y[k]), 1) for k in np.flatnonzero(np.abs(np.diff(Y) - np.diff(y)) > .03)], x, z
        o = np.argsort(pi, kind='stable'); pi, yy = pi[o], yy[o]; lo = np.searchsorted(pi, np.arange(n)); hi = np.searchsorted(pi, np.arange(n), 'right')
        for sgn in (1, -1):
            rng_ = range(n) if sgn > 0 else range(n - 1, -1, -1); h = y[0 if sgn > 0 else -1]; last = None
            for k in rng_:
                c_ = yy[lo[k]:hi[k]].tolist() + ([] if gy[k] != gy[k] else [gy[k]])
                if not c_: v = float(g.at(x[k], z[k]))
                else: u = [w for w in c_ if w <= h + .6]; v = max(u) if u else min(c_)
                if last is not None and abs((v - h) - (y[k] - y[last])) > .03: bad.append((k, abs(v - h), sgn))
                h = v; last = k
        return bad, x, z
    jobs = [('road ' + (e['name'] or e['cls']) + f' #{i}', np.array(e['pts'], float), e) for i, e in enumerate(R['edges']) if not e.get('steps')] + [('deck ' + d['id'], np.array(d['pts'], float), None) for d in D]; a, b = (int(v) for v in part.split('/')) if part else (1, 1); jobs = jobs[a - 1::b]; worst = []; n = 0; km = 0.
    for name, p, e in jobs:
        if len(p) < 2: continue
        bad, x, z = walk(p); bad = [b for b in bad if b[1] > .25] if e and e['cls'] == 'foot' else bad      # walkers step over kerbs
        km += cum(p[:, [0, 2]])[-1] / 1000
        if bad: n += 1; k, v, sg = max(bad, key=lambda t: t[1]); worst.append((round(float(v), 2), name, [round(float(x[k]), 1), round(float(z[k]), 1)], len(bad)))
    worst.sort(reverse=True, key=lambda t: t[0]); say(n == 0, 'steps under the wheel along roads and decks', f'{n} of {len(jobs)} lines ({km:.0f} km, both ways)' + (f', worst {worst[0][0]} m' if worst else ''), '<= 3 cm in 0.25 m beyond the slope')
    for w in worst[:int(os.environ.get('SHOW', 14))]: print('   step:', *w)

G = {}
def init():
    D = js('decks'); G['g'] = height()[0]; G['rib'] = [LineString(np.array(d['pts'])[:, [0, 2]]).buffer(d['w'] / 2 + .3, cap_style='square' if d['kind'] == 'underpass' else 'flat', join_style='mitre') for d in D if d['kind'] not in ('metro', 'foot')]; G['rt'] = STRtree(G['rib']); W = js('water'); G['wat'] = [(w['y'], shapely.union_all([Polygon(w['rings'][0], w['rings'][1:]).buffer(0)])) for w in W if len(w['rings'][0]) > 2]
def tile(ij):
    i, j = ij; g = G['g']; x0, z0 = i * TILE, j * TILE; f = f'{WORLD}/ground/t_{i}_{j}.bin'; v, t, y0, ys = read_mesh(f); rng = np.random.default_rng(abs(i * 97 + j)); x, z, y = v['x'] / 65535 * 256 + x0, v['z'] / 65535 * 256 + z0, v['y'] * ys + y0; s = v['s'][t[:, 0]]
    o = dict(ij=ij, tris=len(t), gz=len(gzip.compress(open(f, 'rb').read(), 6)), sgz=0); A, B, C = (np.stack([x[t[:, k]], z[t[:, k]]], 1) for k in range(3)); cr = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (B[:, 1] - A[:, 1]); area = np.abs(cr) / 2; face = area < 1e-5; dy = np.ptp(y[t], axis=1); wall = face & (dy > .04); flat = ~face
    o['up'] = int((cr[flat] > 1e-4).sum()); sr = np.fromfile(f'{WORLD}/surf/t_{i}_{j}.bin', np.uint8).reshape(1024, 1024); o['sgz'] = len(gzip.compress(sr.tobytes(), 6)); o['none'] = int((sr == 0).sum()); hole = sr == HOLE; o['area'] = float(area[flat].sum() + hole.sum() / 16 - TILE * TILE); o['hole'] = float(hole.sum() / 16)
    # mesh against bilinear(height) + raise, at three random points in every triangle over 0.02 m2
    k = np.flatnonzero(flat & (area > .02)); r = rng.random((3, len(k), 2)); m = r.sum(2) > 1; r[m] = 1 - r[m]; e = np.zeros(len(k))
    for q in r: u, w = q[:, :1], q[:, 1:]; p = A[k] * (1 - u - w) + B[k] * u + C[k] * w; yy = y[t[k, 0]] * (1 - u - w)[:, 0] + y[t[k, 1]] * u[:, 0] + y[t[k, 2]] * w[:, 0]; e = np.maximum(e, np.abs(yy - RAISE[s[k]] - g.at(p[:, 0], p[:, 1])))
    if NOSE is not None: e[np.isin(s[k], [SID[q][0] for q in ('median', 'median_hard', 'kerb_yb')]) & (NOSE.query((A[k] + B[k] + C[k]) / 3)[0] < 1.6)] = 0      # sloped ends of medians, on purpose lower than their class
    rd = np.isin(s[k], ROAD) | (RAISE[s[k]] > 0); o['eroad'], o['eoff'] = float(e[rd].max(initial=0)), float(e[~rd].max(initial=0)); o['eroad99'], o['eoff99'] = float(np.percentile(e[rd], 99)) if rd.any() else 0, float(np.percentile(e[~rd], 99)) if (~rd).any() else 0
    # cracks: every flat edge is shared by two triangles, or lies on the tile outline or beside a hole
    key = np.unique(np.stack([v['x'], v['z']], 1), axis=0, return_inverse=True)[1].ravel(); T = key[t[~wall]]; ed = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); uq, n = np.unique(ed, axis=0, return_counts=True); pos = np.zeros((key.max() + 1, 2)); pos[key] = np.stack([x, z], 1); lone = uq[n == 1]; a, b = pos[lone[:, 0]], pos[lone[:, 1]]; on = np.zeros(len(lone), bool)
    for ax, lo in ((0, x0), (1, z0)):
        for q in (lo, lo + TILE): on |= (np.abs(a[:, ax] - q) < .003) & (np.abs(b[:, ax] - q) < .003)
    mid = (a + b) / 2; c = np.clip(((mid - [x0, z0]) / .25).astype(int), 1, 1022); near = np.zeros(len(mid), bool)
    for dx in (-1, 0, 1):
        for dz in (-1, 0, 1): near |= hole[c[:, 1] + dz, c[:, 0] + dx]
    o['crack'] = int((~on & ~near & (np.hypot(*(a - b).T) > .02)).sum()); o['over'] = int((n > 2).sum())
    # outline points, compared with the neighbours afterwards
    lim = {}
    for nm, ax, q in (('w', 0, 0), ('e', 0, 65535), ('n', 1, 0), ('s', 1, 65535)): m = (v['x'] if ax == 0 else v['z']) == q; m &= ~np.isin(np.arange(len(v)), t[wall].ravel()); w = np.unique(np.stack([(v['z'] if ax == 0 else v['x'])[m].astype(int), v['s'][m].astype(int), np.rint(y[m] / .002).astype(int)], 1), axis=0); lim[nm] = w
    o['rim'] = lim
    # kerb faces against the raster: cells 0.15 m either side of a face must differ in height
    w = np.flatnonzero(wall)
    if len(w):
        p = np.stack([x[t[w]], z[t[w]]], 2); d = p.max(1) - p.min(1); l = np.maximum(np.hypot(*d.T), 1e-6); nx, nz = v['nx'][t[w, 0]] / 126, v['nz'][t[w, 0]] / 126; nl = np.maximum(np.hypot(nx, nz), 1e-6); nx, nz = nx / nl, nz / nl; mx, mz = p.mean(1).T; big = l > .3
        def rs(dist): q = np.clip(((np.stack([mx + nx * dist, mz + nz * dist], 1) - [x0, z0]) / .25).astype(int), 0, 1023); c = sr[q[:, 1], q[:, 0]]; return np.where(c == HOLE, -9, RAISE[c])
        ok = rs(-.15) > rs(.15) + .05; o['kerb'] = (int((big & ok).sum()), int(big.sum()))
    else: o['kerb'] = (0, 0)
    # every hole cell lies under a deck ribbon
    if hole.any(): c = np.argwhere(hole); P = shapely.points(x0 + (c[:, 1] + .5) * .25, z0 + (c[:, 0] + .5) * .25); near = G['rt'].query(box(x0, z0, x0 + TILE, z0 + TILE)); u = shapely.union_all([G['rib'][q] for q in near]) if len(near) else Polygon(); shapely.prepare(u); o['bare'] = int((~shapely.intersects(u, P)).sum())
    else: o['bare'] = 0
    # water: bed below the level, wherever the raster says water
    c = np.argwhere(sr[::4, ::4] == WATER); o['wet'] = 0.
    if len(c):
        X, Z = x0 + (c[:, 1] * 4 + .5) * .25, z0 + (c[:, 0] * 4 + .5) * .25; best = np.full(len(c), -1e9)
        for yw, pg in G['wat']:
            if pg.intersects(box(x0, z0, x0 + TILE, z0 + TILE)): m = shapely.contains_xy(pg.buffer(.6), X, Z); best[m] = yw
        h = g.at(X, Z); m = best > -1e8; o['wet'] = float((h[m] - best[m]).max(initial=-9)); o['stray'] = int((~m).sum()); o['dry'] = int((h[m] > best[m]).sum()); o['wn'] = int(m.sum())
    pf = f'{WORLD}/paint/t_{i}_{j}.bin'; b = open(pf, 'rb').read(); o['pgz'] = len(gzip.compress(b, 6)); o['pt'] = 0
    if struct.unpack('<I', b[4:8])[0]:
        pv, pt, py0, pys = read_mesh(pf); px, pz, py = pv['x'] / 65535 * 256 + x0, pv['z'] / 65535 * 256 + z0, pv['y'] * pys + py0; o['pt'] = len(pt); m = pv['s'] != 4; bv = py - g.at(px, pz); m &= bv < .03; o['plift'] = (float(bv[m].min(initial=1)), float(bv[m].max(initial=-1)))
    return o

PAVED = [SID[k][0] for k in ('asphalt', 'asphalt_old', 'concrete', 'footpath', 'kerb', 'kerb_bw', 'kerb_yb', 'median_hard', 'path', 'plaza')]
def steep(ij):
    """Paved triangles steeper than 1 in 3 in one tile: x, z, area, slope, surface. Kerb faces are vertical and do not count; neither do slivers under 0.02 m2."""
    i, j = ij; v, t, y0, ys = read_mesh(f'{WORLD}/ground/t_{i}_{j}.bin'); P = np.stack([v['x'] / 65535 * 256 + i * TILE, v['y'] * ys + y0, v['z'] / 65535 * 256 + j * TILE], 1)[t]; s = v['s'][t[:, 0]]
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); flat = np.abs(n[:, 1]) / 2; k = np.isin(s, PAVED) & (flat > .02); m = np.hypot(n[k, 0], n[k, 2]) / np.abs(n[k, 1]); q = m > 1 / 3
    return np.column_stack([P[k].mean(1)[q][:, [0, 2]], flat[k][q], m[q], s[k][q]]), float(flat[k].sum())

def slope():
    """No paved surface steeper than 1 in 3 (nobody can stand or ride there; pavers stretch). Lists the places, largest first."""
    with mp.get_context('spawn').Pool(4) as pool: R = pool.map(steep, tiles(), chunksize=8)
    a = np.concatenate([r[0] for r in R]); total = sum(r[1] for r in R)
    B = STRtree([Polygon(way_xz(b)).buffer(-.3) for b in load_osm('buildings') if b['type'] == 'way' and len(b['geometry']) > 3]); hid = np.zeros(len(a), bool); hid[B.query(shapely.points(a[:, :2]), predicate='intersects')[0]] = True; within = float(a[hid, 2].sum()); a = a[~hid]; lab = np.arange(len(a))      # under a house nobody sees or rides it
    if len(a):
        from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        e = cKDTree(a[:, :2]).query_pairs(8., output_type='ndarray'); lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(a),) * 2), directed=False)[1]
    L = []
    for q in np.unique(lab): w = a[lab == q]; c = np.average(w[:, :2], axis=0, weights=w[:, 2]); u, n = np.unique(w[:, 4].astype(int), return_counts=True); L.append(dict(xz=[round(float(c[0]), 1), round(float(c[1]), 1)], m2=round(float(w[:, 2].sum()), 1), slope=round(float(w[:, 3].max()), 2), surfaces=[NAME[x] for x in u[np.argsort(-n)]][:3]))
    L.sort(key=lambda r: -r['m2']); big = [r for r in L if r['m2'] >= 1]
    json.dump(L, open(ROOT + '/data/build/steep.json', 'w'), indent=0); say(not big, 'paved ground steeper than 1 in 3', f"{sum(r['m2'] for r in L):.0f} m2 of {total / 1e6:.2f} km2, {len(big)} places over 1 m2, worst {max([r['slope'] for r in L] or [0]):.2f}; {within:.0f} m2 more lie inside buildings; all in data/build/steep.json", '0 places')
    for r in big[:40]: print('   ', r['xz'], f"{r['m2']} m2, up to {r['slope']}", ', '.join(r['surfaces']))

def tiles_(part=None):
    T = tiles(); T = T[int(part.split('/')[0]) - 1::int(part.split('/')[1])] if part else T
    with mp.get_context('spawn').Pool(4, init) as pool: R = pool.map(tile, T, chunksize=4)
    t = np.array([r['tris'] for r in R]); say(t.mean() < BUDGET['tri_mean'] and t.max() < BUDGET['tri_max'], 'triangles per tile', f"{len(R)} tiles, mean {t.mean():.0f}, p95 {np.percentile(t, 95):.0f}, max {t.max()}; paint {sum(r['pt'] for r in R)} in all", f"mean < {BUDGET['tri_mean']}, max < {BUDGET['tri_max']}")
    A = np.array([r['area'] for r in R]); say(np.abs(A).max() < 25, 'area accounted for', f"off by {A.sum():+.1f} m2 in {len(R) * .065536:.1f} km2, worst tile {np.abs(A).max():.1f} m2 (holes counted in 0.25 m cells)", '< 25 m2 a tile'); say(sum(r['up'] for r in R) == 0, 'triangles facing down', sum(r['up'] for r in R), '0')
    say(max(r['eroad'] for r in R) <= .03, 'mesh against height.bin on roads', f"p99 {np.median([r['eroad99'] for r in R]) * 100:.1f} cm, max {max(r['eroad'] for r in R) * 100:.1f} cm", '<= 3 cm'); say(max(r['eoff'] for r in R) <= .10, 'mesh against height.bin elsewhere', f"p99 {np.median([r['eoff99'] for r in R]) * 100:.1f} cm, max {max(r['eoff'] for r in R) * 100:.1f} cm", '<= 10 cm')
    say(sum(r['crack'] for r in R) == 0, 'open edges inside tiles', sum(r['crack'] for r in R), '0'); say(sum(r['over'] for r in R) == 0, 'edges shared by more than two triangles', sum(r['over'] for r in R), '0')
    B = {r['ij']: r['rim'] for r in R}; bad = n = 0
    for (i, j), m in B.items():
        for o, a, b in (((i + 1, j), 'e', 'w'), ((i, j + 1), 's', 'n')):
            if o in B: p, q = ({tuple(k) for k in v[:, [0, 2]].tolist()} for v in (m[a], B[o][b])); d = {k for k in p ^ q if not any((k[0] + r, k[1] + s) in (q if k in p else p) for s in (-1, 0, 1) for r in (-2, -1, 0, 1, 2))}; bad += len(d); n += len(p)
    if not part: say(bad == 0, 'points that differ along tile borders', f'{bad} of {n}', '0')
    k = np.array([r['kerb'] for r in R]).sum(0); say(k[0] / max(k[1], 1) > .99, 'kerb faces on the raster edge within 0.15 m', f'{k[0] / max(k[1], 1):.2%} of {k[1]}', '> 99 %')
    h = sum(r['hole'] for r in R); bare = sum(r['bare'] for r in R); say(bare == 0, 'hole cells without a deck', f'{bare} cells ({h:.0f} m2 of hole)', '0'); say(sum(r['none'] for r in R) == 0, 'raster cells without a surface', sum(r['none'] for r in R), '0')
    dry, wn = (sum(r.get(k, 0) for r in R) for k in ('dry', 'wn')); say(dry / max(wn, 1) < .015 and not sum(r.get('stray', 0) for r in R), 'bed under water level', f"{dry / max(wn, 1):.2%} of the water area stands above its level (steep shores, up to {max([r['wet'] for r in R if r['wet']] or [0]):.2f} m), {sum(r.get('stray', 0) for r in R)} samples outside every lake", '< 1.5 %')
    pl = [r['plift'] for r in R if 'plift' in r]
    if pl: say(min(p[0] for p in pl) > -.02, 'paint above the road', f'{min(p[0] for p in pl) * 1000:.0f} to {max(p[1] for p in pl) * 1000:.0f} mm against height.bin')
    if not part:
        g, s, p = (sum(r[q] for r in R) / 1e6 for q in ('gz', 'sgz', 'pgz')); o = sum(len(gzip.compress(open(f'{WORLD}/{f}', 'rb').read(), 6)) for f in ('roads.json', 'water.json', 'decks.json', 'bumps.json', 'height.json')) / 1e6; h = len(gzip.compress(open(f'{WORLD}/height.bin', 'rb').read(), 6)) / 1e6
        say(g + o + h + p <= BUDGET['mb'], 'gzip size: ground + paint + tables + heights', f'{g:.2f} + {p:.2f} + {o:.2f} + {h:.2f} = {g + o + h + p:.2f} MB for the whole city', f"<= {BUDGET['mb']} MB"); say(s / len(R) < .025, 'gzip size: surface raster', f'{s:.2f} MB, {s / len(R) * 1000:.1f} kB a tile', '< 25 kB a tile')

if __name__ == '__main__':
    c = Clock(); a = sys.argv[1:]
    if not a or a[0] == 'tables': tables()
    if not a or a[0] == 'ride': ride(a[1] if len(a) > 1 else None)
    if not a or a[0] == 'slope': slope()
    if not a or a[0] == 'tiles': tiles_(a[1] if len(a) > 1 else None)
    for ok, what, got, want in rows: print(('ok   ' if ok else 'FAIL ') + f'{what}: {got}' + (f'   [{want}]' if want else ''))
    c(f'{sum(not r[0] for r in rows)} of {len(rows)} checks failed'); sys.exit(any(not r[0] for r in rows))
