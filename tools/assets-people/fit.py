"""Does anything come through the clothes? Poses the baked meshes over whole clips and measures what lies outside the cloth that should cover it.
   python fit.py [lod] name ...      prints per clip: points outside, the deepest one in millimetres, the frame"""
import sys, json
import numpy as np
import mh, sheet
from raster import rays
FOOT, LEG, HEM = (22, 23, 26, 27), (20, 21, 24, 25), (28, 29, 30, 31)
def outside(p, tri, cloth, feet, legs):
    """points of `feet` and `legs` (vertex ids) that lie outside the cloth at their height; depth in metres"""
    V = p[cloth]; best = []; out = []
    for ids in (feet, legs):
        if not len(ids): continue
        x = p[ids]; y = x[:, 1]; c = np.zeros((len(x), 3)); c[:, 1] = y; T = p[tri[cloth]] if 0 else None
        tv = p[cloth]; lo, hi = tv[:, :, 1].min(1), tv[:, :, 1].max(1); keep = np.zeros(len(x), bool)
        for i, h in enumerate(y):
            m = (lo <= h) & (hi >= h)
            if m.sum() < 8: continue
            q = tv[m].mean(1); g = np.histogram(np.arctan2(q[:, 0] - x[:, 0].mean() * 0 - q[:, 0].mean(), q[:, 2] - q[:, 2].mean()), 8, (-np.pi, np.pi))[0]
            if (g > 0).sum() < 7: continue   # above the hem all round only
            c[i, [0, 2]] = q[:, [0, 2]].mean(0); keep[i] = True
        if not keep.any(): continue
        x, c, k = x[keep], c[keep], ids[keep]; d = x - c; r = np.linalg.norm(d, axis=1); ok = r > .02; x, d, r, k = x[ok], d[ok] / r[ok, None], r[ok], k[ok]
        if not len(x): continue
        fv = p; ft = cloth; a = rays(x, d, fv, ft, .6); b = rays(x, -d, fv, ft, .6); bad = (a > .599) & (b < r); out.append((k[bad], b[bad]))
    return out
def check(name, lod=0, clips=None, n=10):
    m, _ = sheet.load(name); L = lambda k: m[f'{k}_{lod}']; pos, J, W, zone, tri = L('pos').astype(float), L('joints').astype(int), L('weights').astype(float), L('zone'), L('tri').astype(int); import people; sk = people.CAST[name]['sk']; C = np.load(f'{mh.ROOT}/build/clips/{sk}.npz'); info = json.loads(str(C['info']))
    wt = lambda B: np.where(np.isin(J, B), W, 0).sum(1); hem = wt(HEM); zs = [z for z in (1, 2, 3) if (hem[zone == z] > .2).any()]; cl = tri[np.isin(zone[tri[:, 0]], zs) & (wt(HEM + LEG)[tri] > .1).any(1)]; used = np.unique(cl); inner = np.setdiff1d(np.unique(tri), used); inner = inner[~np.isin(zone[inner], zs)]; feet = inner[wt(FOOT)[inner] > .5]; legs = inner[(wt(LEG)[inner] > .5)]; tot = {}
    for c in clips or [k for k in info if k.startswith(('walk', 'stop', 'carry', 'jog', 'idle', 'stand', 'run'))]:
        if c not in info: continue
        d = C[c]; w = (0, 0., 0)
        for f in np.unique(np.linspace(0, len(d) - 1, n).astype(int)):
            dq = np.zeros((32, 2, 4)); dq[:, 0, 3] = 1; dq[:d.shape[1]] = d[f]; p, _ = sheet.skin(pos, pos, J, W, dq); o = outside(p, tri, cl, feet, legs); k = sum(len(a) for a, _ in o); dm = max([b.max() for a, b in o if len(b)] or [0]); w = (max(w[0], k), max(w[1], dm), f if dm >= w[1] and k else w[2])
        tot[c] = w
    print(f'{name:13s} lod{lod} feet {len(feet)} legs {len(legs)}', '  '.join(f'{c}: {a} pts {b * 1e3:.0f} mm @{f}' for c, (a, b, f) in tot.items()), flush=True); return tot
if __name__ == '__main__':
    a = sys.argv[1:]; lod = int(a.pop(0)) if a and a[0].isdigit() else 0; [check(n, lod) for n in a]
