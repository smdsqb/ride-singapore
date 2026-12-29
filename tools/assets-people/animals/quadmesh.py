"""Dog and cow meshes. Source models (CC BY, see animals-credits.json) are reshaped, re-meshed, re-rigged, re-mapped and repainted here.
  python quadmesh.py dog|cow   ->  build/mesh/<id>.npz, build/tex/<id>.png, build/skel/<id>.json"""
import sys, glob; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np, cv2, bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from core import *; import glb
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
gs = lambda x, c, s: np.exp(-((np.asarray(x) - c) / s) ** 2)
SPEC = {
 'dog': dict(src='167', scale=.5 / .725, voxel=.0045, tris=(1200, 400, 90)),
 'cow': dict(src='244', scale=1.25 / 12.4, voxel=.013, tris=(1740, 484, 104)),
}
# ---------------------------------------------------------------- skeletons (model space, metres, facing -z)
def leg(n, side, pts, parent): s = 1 if side == 'R' else -1; out = []; par = parent; [out.append((n[i] + side, (par := par if i == 0 else n[i - 1] + side), V(p[0] * s, p[1], p[2]))) for i, p in enumerate(pts)]; return out
F, H = ('scap', 'arm', 'fore', 'wrist', 'paw'), ('thigh', 'shin', 'hock', 'toe')
def skel_dog():
    b = [('hips', None, V(0, .435, .165)), ('spine1', 'hips', V(0, .440, .040)), ('spine2', 'spine1', V(0, .430, -.075)), ('neck', 'spine2', V(0, .455, -.215)), ('neck2', 'neck', V(0, .510, -.270)), ('head', 'neck2', V(0, .560, -.318)),
         ('jaw', 'head', V(0, .530, -.355)), ('earL', 'head', V(-.055, .598, -.318)), ('earR', 'head', V(.055, .598, -.318)), ('tail1', 'hips', V(0, .432, .250)), ('tail2', 'tail1', V(0, .385, .292)), ('tail3', 'tail2', V(0, .305, .300)), ('tail4', 'tail3', V(0, .230, .282))]
    b += leg(F, 'L', [(.045, .440, -.165), (.045, .335, -.222), (.045, .238, -.185), (.045, .088, -.186), (.045, .022, -.200)], 'spine2') + leg(F, 'R', [(.045, .440, -.165), (.045, .335, -.222), (.045, .238, -.185), (.045, .088, -.186), (.045, .022, -.200)], 'spine2')
    b += leg(H, 'L', [(.058, .400, .190), (.060, .262, .150), (.060, .137, .226), (.060, .022, .212)], 'hips') + leg(H, 'R', [(.058, .400, .190), (.060, .262, .150), (.060, .137, .226), (.060, .022, .212)], 'hips'); return Skel(b)
def skel_cow():
    b = [('hips', None, V(0, 1.00, .78)), ('spine1', 'hips', V(0, 1.02, .38)), ('spine2', 'spine1', V(0, 1.00, .02)), ('neck', 'spine2', V(0, 1.02, -.40)), ('neck2', 'neck', V(0, 1.14, -.58)), ('head', 'neck2', V(0, 1.29, -.74)),
         ('jaw', 'head', V(0, 1.20, -.80)), ('earL', 'head', V(-.095, 1.31, -.775)), ('earR', 'head', V(.095, 1.31, -.775)), ('tail1', 'hips', V(0, 1.12, 1.00)), ('tail2', 'tail1', V(0, .93, 1.045)), ('tail3', 'tail2', V(0, .72, 1.055)), ('tail4', 'tail3', V(0, .52, 1.06))]
    f = [(.13, 1.03, -.16), (.145, .80, -.36), (.150, .625, -.21), (.150, .335, -.235), (.150, .085, -.245)]; h = [(.145, .98, .84), (.155, .70, .70), (.160, .455, .965), (.160, .085, .955)]
    b += leg(F, 'L', f, 'spine2') + leg(F, 'R', f, 'spine2') + leg(H, 'L', h, 'hips') + leg(H, 'R', h, 'hips') + [('dewlap', 'neck', V(0, .86, -.50))]; return Skel(b)
SK = dict(dog=skel_dog, cow=skel_cow)
# ---------------------------------------------------------------- bpy helpers
def to_obj(p, t, name='m'):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(q) for q in p], [], [tuple(int(i) for i in f) for f in t]); m.update(); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; [x.select_set(False) for x in bpy.data.objects]; o.select_set(True); return o
def from_obj(o):
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.to_mesh(); m.calc_loop_triangles(); p = np.zeros(len(m.vertices) * 3); m.vertices.foreach_get('co', p); t = np.zeros(len(m.loop_triangles) * 3, int); m.loop_triangles.foreach_get('vertices', t); return p.reshape(-1, 3), t.reshape(-1, 3)
def weld(p, t, uv=None, eps=1e-4):
    k = np.round(p / eps).astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); t = inv[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; return p[i], t, i
def sample(p, t, n, rng):
    a = p[t]; ar = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1); f = rng.choice(len(t), n, p=ar / ar.sum()); r = rng.random((n, 2)); s = np.sqrt(r[:, 0]); b = np.stack([1 - s, s * (1 - r[:, 1]), s * r[:, 1]], 1); return f, b, np.einsum('nk,nkj->nj', b, a[f])
def remesh(p, t, vox, smooth=2):
    o = to_obj(p, t); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m.adaptivity = 0; q, u = from_obj(o); bpy.data.objects.remove(o)
    e = np.unique(np.sort(np.r_[u[:, [0, 1]], u[:, [1, 2]], u[:, [2, 0]]], 1), axis=0); d = np.bincount(e.ravel(), minlength=len(q))[:, None]
    for _ in range(smooth):  # Taubin, does not shrink
        for l in (.5, -.52): s = np.zeros_like(q); np.add.at(s, e[:, 0], q[e[:, 1]]); np.add.at(s, e[:, 1], q[e[:, 0]]); q = q + l * (s / d - q)
    # keep the biggest piece
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    c = cc(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(q),) * 2))[1]; k = c == np.bincount(c).argmax(); m = -np.ones(len(q), int); m[k] = np.arange(k.sum()); return q[k], m[u[k[u].all(1)]]
def decimate(p, t, n, infl):
    """collapse to n triangles, infl 0..1 per vertex: 1 = keep detail; symmetric in x"""
    if len(t) > 16000: o = to_obj(p, t); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 12000 / len(t); m.use_symmetry = True; q, t = from_obj(o); bpy.data.objects.remove(o); infl = infl[cKDTree(p).query(q)[1]]; p = q
    o = to_obj(p, t); g = o.vertex_groups.new(name='k'); lv = np.round(np.clip(infl, 0, .9) * 20).astype(int)
    for v in np.unique(lv): g.add([int(i) for i in np.nonzero(lv == v)[0]], float(v / 20), 'REPLACE')
    m = o.modifiers.new('d', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.use_symmetry = True; m.symmetry_axis = 'X'; m.vertex_group = 'k'; m.invert_vertex_group = True; m.vertex_group_factor = 1.; lo, hi = n / len(t) * .1, min(1, n / len(t) * 3); best = None
    for _ in range(18):
        m.ratio = (lo + hi) / 2; bpy.context.view_layer.update(); q, u = from_obj(o)
        if len(u) > n: hi = m.ratio
        else: lo = m.ratio; best = (q, u)
        if best is not None and n * .985 < len(best[1]) <= n: break
    bpy.data.objects.remove(o); return best
# ---------------------------------------------------------------- charts: one deterministic map (part, position) -> uv, shared by every LOD
def charts(id, sk):
    R = lambda n: sk.rest[sk.ix[n]]
    if id == 'dog':
        yc = lambda z: np.interp(z, [-.50, -.40, -.33, -.26, -.18, .0, .25], [.515, .545, .56, .50, .40, .41, .42]); W, hh, front = .10, .05, lambda z: ss(-.38, -.49, z)
        rect = dict(trunk=(0, 0, 512, 312), hindO=(0, 316, 216, 98), hindI=(0, 416, 216, 96), foreO=(220, 316, 216, 64), foreI=(220, 382, 216, 64), tail=(220, 450, 216, 60), earF=(440, 316, 70, 96), earB=(440, 416, 70, 96)); ear = .05
    else:
        yc = lambda z: np.interp(z, [-1.15, -.95, -.75, -.55, -.35, .0, 1.0], [1.03, 1.17, 1.25, 1.10, .98, .92, .98]); W, hh, front = .28, .14, lambda z: ss(-.95, -1.15, z)
        rect = dict(trunk=(0, 0, 512, 300), hindO=(0, 304, 216, 104), hindI=(0, 410, 216, 102), foreO=(220, 304, 216, 66), foreI=(220, 372, 216, 66), tail=(220, 440, 216, 30), horn=(220, 474, 216, 36), earF=(440, 304, 70, 102), earB=(440, 410, 70, 100)); ear = .13
    def raw(part, p):
        x = np.abs(p[..., 0]); y, z = p[..., 1], p[..., 2]
        if part == 'trunk': k = np.maximum(W - x, 0); return np.stack([z - .8 * front(z) * k, -(y + np.tanh((y - yc(z)) / hh) * .7 * k)], -1)
        if part[:4] in ('hind', 'fore'): c = R(('shin' if part[0] == 'h' else 'fore') + 'R')[0]; k = np.abs(x - c); return np.stack([-y, z + 0 * k], -1)
        if part == 'tail': a = np.arctan2(x, -(z - np.interp(y, *TAILZ[id]))) ; return np.stack([-y, a / np.pi * .06 * (1 if id == 'dog' else 2)], -1)
        if part == 'horn': b = HORN[0]; return np.stack([y, z], -1)
        e = R('earR'); return np.stack([x - e[0], -(y - e[1])], -1) if id == 'dog' else np.stack([x - e[0], z - e[2]], -1)
    return raw, rect
TAILZ = {}; HORN = [None]
class Chart:
    def __init__(s, id, sk): s.raw, s.rect = charts(id, sk); s.fit = {}; s.mid = .0 if id == 'dog' else .3
    def fitto(s, part, p): r = s.raw(part, p); lo, hi = r.min(0), r.max(0); s.fit[part] = (lo - (hi - lo) * .015, hi + (hi - lo) * .015)
    def uv(s, part, p):  # 0..1 of the 512 texture, kept 2.5 px inside its rectangle
        lo, hi = s.fit[part]; x, y, w, h = s.rect[part]; r = np.clip((s.raw(part, p) - lo) / (hi - lo), 0, 1); return np.stack([x + 2.5 + r[..., 0] * (w - 5), y + 2.5 + r[..., 1] * (h - 5)], -1) / 512
def tri_parts(id, sk, p, t, W, n):
    """part of each triangle from its bone weights and the side it faces"""
    g = {'ear': ['earL', 'earR'], 'tail': ['tail1', 'tail2', 'tail3', 'tail4'], 'fore': [a + s for a in ('fore', 'wrist', 'paw') for s in 'LR'], 'hind': [a + s for a in ('shin', 'hock', 'toe') for s in 'LR']}
    s = {k: W[:, [sk.ix[b] for b in v]].sum(1)[t].mean(1) for k, v in g.items()}; s['fore'] += .55 * W[:, [sk.ix['armL'], sk.ix['armR']]].sum(1)[t].mean(1); s['hind'] += .55 * W[:, [sk.ix['thighL'], sk.ix['thighR']]].sum(1)[t].mean(1)
    K = np.array(['trunk'] + list(s)); m = np.stack([np.full(len(t), .5)] + list(s.values())); part = K[m.argmax(0)].astype('U6'); fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); c = p[t].mean(1); out = fn[:, 0] * np.sign(c[:, 0]) > 0
    for q in ('fore', 'hind'): part[(part == q) & out] = q + 'O'; part[part == q] = q + 'I'
    f = fn[:, 2] < 0 if id == 'dog' else fn[:, 1] < 0  # hollow side of the ear
    part[(part == 'ear') & f] = 'earF'; part[part == 'ear'] = 'earB'; return part
def far_ears(m, sk, ch, id):
    for s_ in (-1, 1):
        q = np.array([(.030, .605, -.335), (.074, .600, -.312), (.066, .652, -.325)] if id == 'dog' else FAR_EAR) * V(s_, 1, 1)
        nn = norm(np.cross(q[1] - q[0], q[2] - q[0])); f = nn if nn[2] < 0 else -nn
        for part, no in (('earF', f), ('earB', -f)):
            t = [0, 1, 2] if nn @ no > 0 else [0, 2, 1]; n0 = len(m['pos']); j = np.zeros((3, 4), int); j[:, 0] = sk.ix['earR' if s_ > 0 else 'earL']; w = np.zeros((3, 4)); w[:, 0] = 1
            for k_, v in dict(pos=q, nrm=np.repeat(norm(no + V(0, .5, 0))[None], 3, 0), uv=ch.uv(part, q), joints=j, weights=w, ao=np.ones(3), zone=np.zeros(3, int), tri=np.array([t]) + n0).items(): m[k_] = np.concatenate([m[k_], v])
    return m
FAR_EAR = None
def ao_of(p, n, bvh, dist, rng, rays=72):
    o = np.zeros(len(p)); d = norm(rng.normal(size=(rays, 3)))
    for i in range(len(p)):
        dd = d * np.sign(d @ n[i])[:, None]; w = dd @ n[i]; q = Vector(p[i] + n[i] * dist * .03); hit = np.array([bvh.ray_cast(q, Vector(v), dist)[0] is not None for v in dd]); o[i] = 1 - (w * hit).sum() / w.sum()
        if p[i, 1] < dist: o[i] *= 1  # the ground is not baked in, the game shades contact itself
    return o
# ---------------------------------------------------------------- the dog
def load_src(id):
    sp = SPEC[id]; g = glb.load(glob.glob(str(RAW / f"objaverse/glb/{sp['src']}-*.glb"))[0]); p = g['parts'][0]; P = p['pos'] * sp['scale'] * np.array([-1, 1, -1]); P[:, 1] -= P[:, 1].min(); return g, p, P
def dog_shape(P, W, names):
    b = lambda *n: W[:, [i for i, q in enumerate(names) if any(k in q for k in n)]].sum(1); P = P.copy()
    jaw = b('Jaw_bone'); a = np.radians(7) * jaw; o = V(0, .505, -.395); d = P - o; P[:, 1], P[:, 2] = np.where(jaw > 0, o[1] + d[:, 1] * np.cos(a) - d[:, 2] * np.sin(a), P[:, 1]), np.where(jaw > 0, o[2] + d[:, 1] * np.sin(a) + d[:, 2] * np.cos(a), P[:, 2])  # shut the mouth
    P[:, 0] *= 1 - .10 * b('Spine', 'Pelvis')  # leaner trunk
    nk = b('Neck'); c = np.stack([0 * P[:, 0], np.interp(P[:, 2], [-.36, -.18], [.545, .42]), P[:, 2]], 1); P = P + (c - P) * (.10 * nk)[:, None]; P[:, 0] *= 1 - .06 * nk
    # tail: thin, short haired
    t = b('Tail'); zc = np.interp(P[:, 1], [.14, .20, .27, .34, .40, .44], [.28, .272, .292, .303, .283, .25]); P[:, 2] += (zc - P[:, 2]) * .34 * t; P[:, 0] *= 1 - .32 * t
    # flat belly tucks up behind the ribs
    m = b('Spine1', 'Spine2') * ss(.42, .33, P[:, 1]) * gs(P[:, 2], .09, .09); P[:, 1] += .016 * m
    # ears: a bit larger, tips fold forward and out
    e = b('Ear'); s = np.sign(P[:, 0]); base = np.stack([s * .062, 0 * s + .605, 0 * s - .322], 1); d = P - base; P = np.where((e > .5)[:, None], base + d * V(1.05, 1.28, 1.1), P)
    fold = .648; k = np.maximum(P[:, 1] - fold, 0) * (e > .3); ang = np.clip(k / .012, 0, 1) * np.radians(128); r = np.where(k > 0, k, 0)
    P[:, 1] = np.where(k > 0, fold + r * np.cos(ang) + .004 * np.sin(np.minimum(ang, np.pi / 2)), P[:, 1]); P[:, 2] = np.where(k > 0, P[:, 2] - r * np.sin(ang) - .003 * np.sin(ang), P[:, 2]); P[:, 0] += s * .25 * r; return P
def dog():
    g, p, P = load_src('dog'); names = [g['json']['nodes'][j]['name'] for j in p['skin'][2]]; jj, ww, _ = p['skin']; Ws = np.zeros((len(P), len(names))); [np.add.at(Ws, (np.arange(len(P)), jj[:, k]), ww[:, k]) for k in range(4)]
    sk = SK['dog'](); B = len(sk.names); M = np.zeros((len(names), B)); m = dict(Pelvis='hips', Spine2='spine1', Spine3='spine2', Head='head', Snout='head', Mandible='head', Jaw='jaw', Tail1='tail1', Tail3='tail2', Tail4='tail3', Tail6='tail4', rootJoint='hips')
    for i, n in enumerate(names):
        sd = 'L' if '_l_' in n else 'R'
        for k, v in m.items():
            if k in n: M[i, sk.ix[v]] = 1
        for k, v in dict(Ear='ear', Scapula='scap', Humerus='arm', Ulna='fore', Metacarpus='wrist', Claw='paw', Femur='thigh', Knee='shin', Ankle='hock', Toe='toe').items():
            if k in n: M[i, sk.ix[v + sd]] = 1
        for k, (a, b_) in dict(Spine1=('hips', 'spine1'), Tail2=('tail1', 'tail2'), Tail5=('tail3', 'tail4')).items():
            if k in n: M[i, sk.ix[a]] = M[i, sk.ix[b_]] = .5
        if 'Neck' in n: M[i, sk.ix['neck']] = 1
    W = Ws @ M; q = ss(-.235, -.285, P[:, 2] - .35 * (P[:, 1] - .49)); n = W[:, sk.ix['neck']].copy(); W[:, sk.ix['neck']] = n * (1 - q); W[:, sk.ix['neck2']] += n * q
    D = dog_shape(P, Ws, names); im = g['img'](p['img'])[:, :, 2::-1].astype(float) / 255
    return sk, D, p['tri'], p['uv'], im, W
def tex_at(im, uv): h, w = im.shape[:2]; return im[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)]
def lookup(tr, sn, col, p, n, k=14, sig=.0016):
    """colour of the source at surface points p with normals n: near samples that face the same way (not the inside of the mouth)"""
    d, i = tr.query(p, k=k, workers=2); w = np.exp(-(d / (sig + d[:, :1])) ** 2) * np.maximum((sn[i] * n[:, None]).sum(-1) - .25, 1e-4) ** 2; return (col[i] * w[..., None]).sum(1) / w.sum(1, keepdims=True)
def smooth_w(p, t, W, it):
    e = np.unique(np.sort(np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]], 1), axis=0); d = np.bincount(e.ravel(), minlength=len(p))[:, None]
    for _ in range(it): s = np.zeros_like(W); np.add.at(s, e[:, 0], W[e[:, 1]]); np.add.at(s, e[:, 1], W[e[:, 0]]); W = .5 * W + .5 * s / d
    return W
def bake(ch, hp, ht, hn, part, attrs, rng, n=2600000):
    """splats surface samples of the fine mesh into the charts; returns 512x512 maps of attrs (V,k), part index and coverage"""
    f, b, q = sample(hp, ht, n, rng); k = q[:, 0] >= 0; f, b, q = f[k], b[k], q[k]; A = np.einsum('nk,nkj->nj', b, attrs[ht[f]]);  # the charts are mirrored, so paint them from the right half only
    acc = np.zeros((512, 512, A.shape[1])); cnt = np.zeros((512, 512)); pid = np.full((512, 512), -1); names = list(ch.rect)
    for i, k in enumerate(names):
        m = part[f] == k
        if not m.any(): continue
        u = ch.uv(k, q[m]) * 512; x, y = np.clip(u[:, 0].astype(int), 0, 511), np.clip(u[:, 1].astype(int), 0, 511); np.add.at(acc, (y, x), A[m]); np.add.at(cnt, (y, x), 1)
        rx, ry, rw, rh = ch.rect[k]; pid[ry:ry + rh, rx:rx + rw] = i
    # second choice: where a chart is empty, take surface of the neighbouring parts that faces the same way (coarse LODs reach over the borders)
    N = np.einsum('nk,nkj->nj', b, hn[ht[f]]); out = N[:, 0] * np.sign(q[:, 0]); a2 = np.zeros_like(acc); c2 = np.zeros_like(cnt)
    for k, m in (('trunk', out > -.2), ('foreO', out > 0), ('foreI', out < 0), ('hindO', out > 0), ('hindI', out < 0)):
        lo, hi = ch.fit[k]; m = m & (part[f] != k) & ~np.isin(part[f], ['earF', 'earB', 'tail', 'horn']) & (((q[:, 2] < ch.mid) == (k[0] == 'f')) | (k == 'trunk')); r = ch.raw(k, q[m]); ok = ((r > lo) & (r < hi)).all(1); u = ch.uv(k, q[m][ok]) * 512; x, y = u[:, 0].astype(int), u[:, 1].astype(int)
        e = cnt[y, x] == 0; np.add.at(a2, (y[e], x[e]), A[m][ok][e]); np.add.at(c2, (y[e], x[e]), 1)
    acc += a2; cnt += c2
    M = np.where(cnt[..., None] > 0, acc / np.maximum(cnt, 1)[..., None], 0)
    for i, k in enumerate(names):  # fill holes inside each rectangle from the nearest filled texel
        rx, ry, rw, rh = ch.rect[k]; c = cnt[ry:ry + rh, rx:rx + rw] > 0
        if not c.any(): continue
        from scipy.ndimage import distance_transform_edt as edt
        _, ix = edt(~c, return_indices=True); s = M[ry:ry + rh, rx:rx + rw]; s[:] = s[ix[0], ix[1]]; w = c.astype(float)[..., None]
        for sg in (2, 5):  # far from the filled part take a smooth average, not one stray texel
            bl = blur(s * 1., sg); s[:] = np.where(c[..., None], s, .5 * s + .5 * bl.reshape(s.shape))
    return M, pid, names, cnt > 0
blur = lambda a, s: cv2.GaussianBlur(a.astype(np.float32), (0, 0), s).astype(float)
EYE = (-.4035, .5645)
def dog_paint(M, pid, names, rng):
    rgb, pos, low = M[..., :3], M[..., 3:6], M[..., 9:12]; L = V(.3, .59, .11); lum = rgb @ L; ll = low @ L; sat = (low.max(-1) - low.min(-1)) / np.maximum(low.max(-1), .05); x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]
    n1 = blur(rng.normal(size=(512, 512)), 2.2) * 5; white = ss(.235, .125, sat + .012 * n1) * ss(.38, .54, ll); nx, ny = M[..., 6], M[..., 7]; lg = ss(.020, .030, x) * ss(.345, .325, y) * ss(.35, .15, -ny * (y > .25)); white = white * (1 - lg * (1 - ss(-.25, -.65, nx))); white = np.maximum(white, ss(.052, .030, y + .004 * n1))  # cream belly, inner legs, cheeks, toes
    det = np.clip(lum / np.maximum(ll, .05), .5, 1.3); v = .80 * det * np.clip(ll / np.where(white > .5, .72, .50), .74, 1.14) ** .5; v *= 1 + .05 * n1 * .6 + .035 * rng.normal(size=v.shape)
    yl = np.interp(z, [-.488, -.45, -.405], [.502, .4955, .4965]); fr = ss(-.396, -.408, z); lip = ss(.0050, .0018, np.abs(y - yl)) * fr; near = ss(.018, .006, np.abs(y - yl)) * fr  # shut mouth: a thin dark line, a little grey around it
    hd = ss(-.37, -.40, z) * ss(.455, .475, y); v = np.where(hd > 0, v * (1 - hd) + hd * np.clip(v, .62, 1), v); v = v * (1 - .28 * near) * (1 - .82 * lip)
    d = np.sqrt(x ** 2 + ((y - .523) * 1.05) ** 2 + ((z + .492) * .9) ** 2); nose = ss(.0225, .0175, d); v = v * (1 - nose) + nose * .085
    ez, ey = EYE; e = np.sqrt((z - ez) ** 2 + ((y - ey - .28 * (z - ez)) * 1.5) ** 2) + 9 * (x < .015); rim = ss(.0125, .0092, e); eye = ss(.0082, .0064, e); v = v * (1 - .22 * ss(.024, .012, e)); v = v * (1 - .85 * rim) + rim * .85 * .09
    c = np.repeat(np.clip(v, 0, 1)[..., None], 3, -1) * V(1., .985, .965); c = c * (1 - eye[..., None]) + eye[..., None] * V(.17, .095, .05); pu = ss(.0050, .0036, np.hypot(z - ez, y - ey)) * (x > .015); c = c * (1 - pu[..., None]) + pu[..., None] * .02
    gl = ss(.0024, .0010, np.hypot(z - ez + .0018, y - ey - .0026)) * (x > .015); c = c * (1 - gl[..., None]) + gl[..., None] * .85
    a = 1 - white; a = np.maximum(a, np.maximum(nose, rim)); inn = pid == names.index('earF'); c = np.where(inn[..., None], c * V(.86, .70, .64), c); a = np.where(inn, .45, a); return np.dstack([np.clip(c, 0, 1), a])
if __name__ == '__main__':
    id = sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); rng = np.random.default_rng(3)
    if id == 'cow': import cowmesh; from cowmesh import cow, cow_paint
    sk, P, T, UV, im, W = (dog if id == 'dog' else cow)()
    # join vertices that were one point in the source, so that seams between separately moved parts stay shut
    Kp = load_src(id)[2]; _, inv = np.unique(np.round(Kp / 1e-4).astype(np.int64), axis=0, return_inverse=True); inv = inv.ravel(); n = np.bincount(inv)[:, None]; wp = np.zeros((len(n), 3)); np.add.at(wp, inv, P); wp /= n; P = wp[inv]; wt = inv[T]; wt = wt[(wt[:, 0] != wt[:, 1]) & (wt[:, 1] != wt[:, 2]) & (wt[:, 0] != wt[:, 2])]
    hp, ht = remesh(wp, wt, SPEC[id]['voxel']); print('fine mesh', len(hp), len(ht), hp.min(0).round(3), hp.max(0).round(3))
    hp[:, 1] -= hp[:, 1].min()
    f, b, q = sample(P, T, 400000, rng); col = tex_at(im, np.einsum('nk,nkj->nj', b, UV[T[f]])) if UV is not None else np.zeros((len(q), 3)); fn = norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])); sn = fn[f]; tr = cKDTree(q); d, i = tr.query(hp, k=6); sw = np.einsum('nk,nkj->nj', b, W[T[f]])
    hw = smooth_w(hp, ht, sw[i].mean(1), 6 if id == 'dog' else 10); hw /= hw.sum(1, keepdims=True); hn = vnormals(hp, ht); hc = lookup(tr, sn, col, hp, hn, 40, .006); hc = smooth_w(hp, ht, hc, 8 if id == 'dog' else 3)
    TAILZ[id] = (lambda tl: (tl[:, 1], tl[:, 2]))(sk.rest[[sk.ix[f'tail{k}'] for k in (4, 3, 2, 1)]])
    extra = []  # horns
    if id == 'cow': from cowmesh import horns
    if id == 'dog': m = (np.abs(q[:, 0]) > .015) & (np.abs(q[:, 1] - .565) < .018) & (np.abs(q[:, 2] + .40) < .025); w_ = np.maximum(.22 - col[m] @ V(.3, .59, .11), 0); print('eye at', np.average(np.abs(q[m]), 0, w_).round(4)); EYE = (-float(np.average(-q[m, 2], 0, w_)), float(np.average(q[m, 1], 0, w_)))
    ch = Chart(id, sk); hpart = tri_parts(id, sk, hp, ht, hw, hn); print({k: int((hpart == k).sum()) for k in np.unique(hpart)})
    for k in np.unique(hpart): ch.fitto(k, hp[ht[hpart == k]].reshape(-1, 3))
    bvh = BVHTree.FromPolygons([tuple(v) for v in hp], [tuple(int(j) for j in t) for t in ht]); lods = []
    # texture: colours come straight from dense samples of the fine surface
    A = np.c_[hc, hp, hn, hc]; M, pid, names, cov = bake(ch, hp, ht, hn, hpart, A, rng)
    if id == 'dog':  # sharper colour: look every texel's surface point up in the source samples
        M[..., :3] = lookup(tr, sn, col, M[..., 3:6].reshape(-1, 3), norm(M[..., 6:9].reshape(-1, 3)), 12, .0006).reshape(512, 512, 3)
    tex = (dog_paint if id == 'dog' else cow_paint)(M, pid, names, rng)
    I = lambda *n: hw[:, [sk.ix[k] for k in n]].sum(1)
    if id == 'dog': infl = np.clip(.40 + .60 * I('head', 'jaw', 'earL', 'earR') + .1 * I(*[k + s for k in ('fore', 'shin', 'hock', 'arm') for s in 'LR']) - .12 * I(*[k + s for k in ('paw', 'toe') for s in 'LR']) + .32 * I('tail1', 'tail2', 'tail3', 'tail4'), 0, 1)
    else: infl = np.clip(.40 + .45 * I('head', 'jaw', 'earL', 'earR') + .12 * I(*[k + s for k in ('fore', 'shin', 'hock', 'wrist') for s in 'LR']) + .1 * I('dewlap'), 0, 1)
    tr2 = cKDTree(hp)
    for k, n in enumerate(SPEC[id]['tris']):
        if k == 2:
            ew = I('earL', 'earR'); keep = ew < .35; core = cKDTree(hp[keep]); bp = hp.copy(); bp[~keep] = hp[keep][core.query(hp[~keep], k=60)[1]].mean(1); in_ = np.clip(.45 * I('head', 'jaw') + .45 * I(*[a_ + b_ for a_ in ('fore', 'wrist', 'paw', 'hock', 'toe') for b_ in 'LR']) + .2, 0, 1); rp, rt = remesh(bp, ht, SPEC[id]['voxel'] * 1.3, 1); lp, lt = decimate(rp, rt, n - 4, in_[tr2.query(rp)[1]])
        else: lp, lt = decimate(hp, ht, n, infl)
        nn = tr2.query(lp, k=5)[1]; ln = norm(hn[nn].mean(1)); 
        if k == 2: ln = norm(ln * .5 + vnormals(lp, lt) * .5)
        lw = hw[nn].mean(1); J, w4 = norm_w(None, lw); part = tri_parts(id, sk, lp, lt, lw, ln); a = ao_of(lp, ln, bvh, .12 if id == 'dog' else .3, rng)
        o = dict(pos=[], nrm=[], uv=[], joints=[], weights=[], ao=[], tri=[]); nv = 0
        for q_ in np.unique(part):
            tt = lt[part == q_]; vi, inv = np.unique(tt, return_inverse=True); o['pos'].append(lp[vi]); o['nrm'].append(ln[vi]); o['uv'].append(ch.uv(q_, lp[vi])); o['joints'].append(J[vi]); o['weights'].append(w4[vi]); o['ao'].append(a[vi]); o['tri'].append(inv.reshape(-1, 3) + nv); nv += len(vi)
        m = {k2: np.concatenate(v) for k2, v in o.items()}; m['zone'] = np.zeros(nv, int)
        if k == 2: m = far_ears(m, sk, ch, id)
        if id == 'cow': m = horns(m, k, sk, ch, bvh, rng)
        print('lod', k, 'tris', len(m['tri']), 'verts', len(m['pos'])); lods.append(m)
    if id == 'cow': from cowmesh import horn_paint; tex = horn_paint(tex, ch)
    save_mesh(id, lods); sk.save(id); (BUILD / 'tex').mkdir(exist_ok=True); cv2.imwrite(str(BUILD / f'tex/{id}.png'), (np.clip(tex, 0, 1)[..., [2, 1, 0, 3]] * 255 + .5).astype(np.uint8))
