"""Smooth correction of the fitted ground from laser ground points (ICESat-2, data/survey/ground_points.csv), as a Gaussian process on
laser minus ground. `python pipeline/terrain_laser.py` tests it on passes that were held back."""
from geo import *
import csv
SIG, REACH, NUG = 1.6, 90.0, 1.1         # metres: size and reach of the error of the radar ground, and what one point cannot tell. 90 m won the held-back test; 260 m and more made far places worse

def points():
    """x, z, y, sd, pass number. Leaves out water, and single passes that disagree with everything else (building sites)."""
    P, ps = [], {}
    for r in csv.DictReader(l for l in open(f'{ROOT}/data/survey/ground_points.csv') if not l.startswith('#')):
        if 'water' in r['note'] or 'one pass' in r['note']: continue
        k = ps.setdefault((r['source'], r['date']), len(ps)); x, z = ll2xz(float(r['lat']), float(r['lon'])); P.append((float(x), float(z), float(r['asl_m']) - Y0_ASL, max(float(r['sd_m']), .3), k))
    return np.array(P)

def runs_(P, gap=25., step=.8):
    """Neighbouring points of one pass that agree in height: a number for each point."""
    lab = np.arange(len(P)); o = np.lexsort((P[:, 1], P[:, 4]))
    for i, j in zip(o, o[1:]):
        if P[i, 4] == P[j, 4] and np.hypot(*(P[i, :2] - P[j, :2])) < gap and abs(P[i, 2] - P[j, 2]) < step: lab[lab == lab[j]] = lab[i]
    return lab

def streets():
    """Mapped main roads on the ground, as wide as their class."""
    import shapely; W = {'motorway': 7, 'trunk': 6, 'primary': 6, 'secondary': 5.5, 'tertiary': 4}
    return shapely.STRtree([shapely.LineString(way_xz(e)).buffer(W[e['tags']['highway']]) for e in load_osm('roads') if e['tags'].get('highway') in W and not e['tags'].get('bridge') and not e['tags'].get('tunnel') and len(e['geometry']) > 1])

def sure(P, r):
    """Points to use: those near the radar ground, and runs that lie up to 8 m from it but with two points or more on a main road. A road is neither roof nor pit: there the
    radar ground is wrong (junction at T-Works: eight points at y 20.4 to 21.0, the sheet at 15 to 16)."""
    import shapely; k = np.abs(r) < OUT; T = streets(); hit = np.zeros(len(P), bool); Q = shapely.points(P[:, :2]); hit[T.query(Q, predicate='intersects')[0]] = True
    up = shapely.STRtree([shapely.LineString(way_xz(e)).buffer(12) for e in load_osm('roads') if e['tags'].get('highway') and (e['tags'].get('bridge') or e['tags'].get('embankment')) and len(e['geometry']) > 1]); hit[up.query(Q, predicate='intersects')[0]] = False      # may lie on a deck
    lab = runs_(P); more = np.zeros(len(P), bool)
    for l in np.unique(lab[hit & ~k]):
        m = lab == l
        if (hit & m).sum() >= 2 and np.abs(r[m]).max() < 8: more |= m & ~k
    return k | more, more

def on_roads(E, bare, deck):
    """Laser points on the asphalt of roads at grade: (edge, metres along it, height, weight 1), only runs of two points or more. For the solver of the road heights."""
    import shapely; P = points(); lab = runs_(P); at = [i for i, e in enumerate(E) if not deck(e) and e['cls'] not in ('foot', 'service')]; ln = [shapely.LineString(E[i]['p']) for i in at]; T = shapely.STRtree(ln); Q = shapely.points(P[:, :2])
    D = shapely.STRtree([shapely.LineString(e['p']).buffer(e['w'] / 2 + 5) for e in E if deck(e)]); over = np.zeros(len(P), bool); over[D.query(Q, predicate='intersects')[0]] = True; best = {}
    for a, b in zip(*T.query(Q, predicate='dwithin', distance=8)):
        d = ln[b].distance(Q[a])
        if d < E[at[b]]['w'] / 2 + .3 and not over[a] and (a not in best or d < best[a][0]): best[a] = (d, b)
    n = np.bincount(lab[list(best)], minlength=len(P)); out = []
    for a, (d, b) in best.items():
        if n[lab[a]] >= 2 and abs(P[a, 2] - bare.at(P[a, 0], P[a, 1])) < 4: out.append((at[b], float(ln[b].project(Q[a])), float(P[a, 2]), 0.))      # weight 0: a reading, see at_grade
    return out

OUT = 4.5      # metres: a point further than this from the radar ground is a roof, a pit or a building site, not an error of the ground

def kern(A, B, sig, reach): d = np.hypot(A[:, None, 0] - B[None, :, 0], A[:, None, 1] - B[None, :, 1]) / reach; return sig ** 2 * (1 + math.sqrt(3) * d) * np.exp(-math.sqrt(3) * d)
def fit(P, r, sig=SIG, reach=REACH, nug=NUG):
    K = kern(P, P, sig, reach) + np.diag(P[:, 3] ** 2 + nug ** 2 * 1.0); same = (P[:, None, 4] == P[None, :, 4]) & (np.hypot(P[:, None, 0] - P[None, :, 0], P[:, None, 1] - P[None, :, 1]) < 45); K += same * .5 * nug ** 2      # points of one pass share part of their error
    return np.linalg.solve(K, r)
def correction(P, r, X, Z, **k):
    a = fit(P, r, **k); out = np.zeros(X.size); Q = np.stack([X.ravel(), Z.ravel()], 1)
    for i in range(0, len(Q), 4000): out[i:i + 4000] = kern(Q[i:i + 4000], P, k.get('sig', SIG), k.get('reach', REACH)) @ a
    return out.reshape(X.shape)

if __name__ == '__main__':
    P = points(); g = Grid(load('dem')['sheet']); r = P[:, 2] - g.at(P[:, 0], P[:, 1]); k = np.abs(r) < OUT; print(f'left out as roofs or building sites: {(~k).sum()} of {len(P)}'); P, r = P[k], r[k]; fold = (P[:, 4] * 7919 % 5).astype(int); print(len(P), 'points,', len(set(P[:, 4])), 'passes; laser minus ground p25/50/75', np.round(np.percentile(r, [25, 50, 75]), 2), 'rms %.2f' % np.sqrt((r ** 2).mean()))
    best = []
    for reach in (40, 90, 150, 260):
        for sig, nug in ((1.0, 1.1), (1.6, 1.1)):
            e = np.zeros(len(P)); near = np.zeros(len(P))
            for f in range(5):
                t = fold == f; a = fit(P[~t], r[~t], sig, reach, nug); e[t] = r[t] - kern(P[t], P[~t], sig, reach) @ a; near[t] = np.sqrt(((P[t][:, None, :2] - P[~t][None, :, :2]) ** 2).sum(2)).min(1)
            b = [(near >= lo) & (near < hi) for lo, hi in ((0, 25), (25, 60), (60, 150), (150, 400), (400, 9e9))]; rm = lambda v: float(np.sqrt((v ** 2).mean())) if len(v) else 0; print(f'reach {reach:3d} sig {sig} nug {nug}: held-back rms {rm(r):.2f} -> {rm(e):.2f}, mean abs {np.abs(r).mean():.2f} -> {np.abs(e).mean():.2f} | by distance to the nearest fitted point:', '  '.join(f'{rm(r[k]):.2f}->{rm(e[k]):.2f} ({k.sum()})' for k in b), '| p25/50/75', np.round(np.percentile(e, [25, 50, 75]), 2))
