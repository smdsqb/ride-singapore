"""Garments that MakeHuman does not have: cut from the body hull or lofted round it, then draped with Blender's cloth solver.
Works in the stage-1 pose (legs closed, arms at 45 degrees), metres, front = -z. theta 0 = front, 90 deg = right side (+x)."""
import numpy as np, mathutils, bpy
from scipy.spatial import cKDTree
from raster import rays, nearest_tri, hull_radius
from body import ID

class G:
    """triangle mesh with skin weights and free per-vertex channels"""
    def __init__(s, v, t, W, **ch): s.v, s.t, s.W = np.asarray(v, float), np.asarray(t, int), np.asarray(W, float); s.ch = {k: np.asarray(x, float) for k, x in ch.items()}
    def copy(s): return G(s.v.copy(), s.t.copy(), s.W.copy(), **{k: x.copy() for k, x in s.ch.items()})
    def compact(s):
        u, i = np.unique(s.t, return_inverse=True); return G(s.v[u], i.reshape(-1, 3), s.W[u], **{k: x[u] for k, x in s.ch.items()})
    def cut(s, f):
        """keep the part where f > 0, with exact edges"""
        f = np.where(np.abs(f) < 1e-7, 1e-7, f); v, W, ch, t = [s.v], [s.W], {k: [x] for k, x in s.ch.items()}, []; n = len(s.v); new = {}
        def mid(a, b):
            nonlocal n; k = (min(a, b), max(a, b))
            if k not in new:
                r = f[k[0]] / (f[k[0]] - f[k[1]]); g = lambda x: (x[k[0]] * (1 - r) + x[k[1]] * r)[None]; v.append(g(s.v)); W.append(g(s.W)); [ch[c].append(g(s.ch[c])) for c in ch]; new[k] = n; n += 1
            return new[k]
        for a, b, c in s.t.tolist():
            p = [f[a] > 0, f[b] > 0, f[c] > 0]; k = sum(p)
            if k == 3: t.append((a, b, c)); continue
            if k == 0: continue
            while not (p[0] and not p[2] if k == 1 else not p[0]) or (k == 1 and p[1]) : a, b, c = b, c, a; p = p[1:] + p[:1]
            if k == 1: t.append((a, mid(a, b), mid(a, c)))
            else: x, y = mid(a, b), mid(a, c); t += [(x, b, c), (x, c, y)]
        return G(np.concatenate(v), np.array(t), np.concatenate(W), **{k: np.concatenate(x) for k, x in ch.items()}).compact()
    def split(s, n=1):
        for _ in range(n):
            e = np.sort(np.concatenate([s.t[:, [0, 1]], s.t[:, [1, 2]], s.t[:, [2, 0]]]), 1); u, i = np.unique(e, axis=0, return_inverse=True); i = i.reshape(3, -1) + len(s.v); g = lambda x: np.concatenate([x, .5 * (x[u[:, 0]] + x[u[:, 1]])]); a, b, c = s.t.T
            s = G(g(s.v), np.concatenate([np.stack(k, 1) for k in ((a, i[0], i[2]), (i[0], b, i[1]), (i[2], i[1], c), (i[0], i[1], i[2]))]), g(s.W), **{k: g(x) for k, x in s.ch.items()})
        return s
    def edges(s): e = np.sort(np.concatenate([s.t[:, [0, 1]], s.t[:, [1, 2]], s.t[:, [2, 0]]]), 1); return np.unique(e, axis=0, return_counts=True)
    def smooth(s, n=5, k=.5, fix=None, chan=None):
        e, c = s.edges(); x = s.v.copy() if chan is None else chan.copy(); bd = np.zeros(len(s.v), bool); bd[e[c == 1].ravel()] = True; fix = np.zeros(len(s.v), bool) if fix is None else fix
        be = e[c == 1]; d = np.zeros(len(s.v)); np.add.at(d, e.ravel(), 1); db = np.zeros(len(s.v)); np.add.at(db, be.ravel(), 1)
        for _ in range(n):
            a = np.zeros_like(x); np.add.at(a, e[:, 0], x[e[:, 1]]); np.add.at(a, e[:, 1], x[e[:, 0]]); b = np.zeros_like(x); np.add.at(b, be[:, 0], x[be[:, 1]]); np.add.at(b, be[:, 1], x[be[:, 0]])
            m = np.where(bd[:, None], b / np.maximum(db, 1)[:, None], a / np.maximum(d, 1)[:, None]); x = np.where(fix[:, None], x, x + k * (m - x))
        return x
    def normals(s, v=None):
        v = s.v if v is None else v; n = np.cross(v[s.t[:, 1]] - v[s.t[:, 0]], v[s.t[:, 2]] - v[s.t[:, 0]]); r = np.zeros_like(v); [np.add.at(r, s.t[:, i], n) for i in range(3)]; return r / np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-12)
    def border(s): e, c = s.edges(); return np.unique(e[c == 1])
def join(*gs):
    v, t, W, o = [], [], [], 0; ks = set.intersection(*[set(g.ch) for g in gs])
    for g in gs: v.append(g.v); t.append(g.t + o); W.append(g.W); o += len(g.v)
    return G(np.concatenate(v), np.concatenate(t), np.concatenate(W), **{k: np.concatenate([g.ch[k] for g in gs]) for k in ks})

ARM = [ID[b + s] for b in ('uparm', 'uptwist', 'fore', 'fortwist', 'hand', 'fing') for s in 'LR']
class Body:
    """the dressed body so far, in the stage-1 pose"""
    def __init__(s, B, F):
        s.B, s.F = B, F; s.X = F.stage1(F.v, F.W); s.J = F.J1; f = B.f[B.group('body')]; s.skin = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]][f[:, 3] >= 0]])
        ft = B.f[B.group('helper-tights')]; s.tights = np.concatenate([ft[:, [0, 1, 2]], ft[:, [0, 2, 3]][ft[:, 3] >= 0]]); s.arm = F.W[:, ARM].sum(1); s.layers = [(s.X, s.skin)]
        s.trunk = np.unique(np.concatenate([s.skin.ravel(), s.tights.ravel()])); s.trunk = s.trunk[s.arm[s.trunk] < .25]
    def add(s, g): s.layers.append((g.v, g.t))
    def solid(s): v, t, o = [], [], 0; [(v.append(a), t.append(b + sum(map(len, v[:-1])))) for a, b in s.layers]; return np.concatenate(v), np.concatenate(t)
    def torso(s):
        """trunk, legs and garments only: what a band is laid over"""
        k = (s.arm[s.skin] < .25).all(1) & (s.X[s.skin][:, :, 1] < s.J[4, 1] + .02).all(1); v, t, o = [s.X], [s.skin[k]], len(s.X)
        for a, b in s.layers[1:]: v.append(a); t.append(b + o); o += len(a)
        return np.concatenate(v), np.concatenate(t)
    def patch(s, ease=.004):
        g = G(s.X, s.tights, s.F.W).compact(); g.v = g.v + g.normals() * ease; return g
    def ring(s, y, th, band=.02):
        p = s.X[s.trunk]; p = p[np.abs(p[:, 1] - y) < band]; c = p[:, 2].min() * .5 + p[:, 2].max() * .5; return hull_radius(p[:, [0, 2]] - [0, c], th), c
    def weights(s, v, arms=True, k=None):
        """skin weights from the nearest point of the body"""
        T, b, _ = nearest_tri(v, s.X, s.skin); t = s.skin[T]; W = s.F.W[t[:, 0]] * (1 - b.sum(1))[:, None] + s.F.W[t[:, 1]] * b[:, :1] + s.F.W[t[:, 2]] * b[:, 1:]
        if not arms: W = W.copy(); a = W[:, ARM].sum(1); W[:, ARM] = 0; W[:, ID['chest']] += a
        return W

def grid(P, close=False):
    """rows x cols of points -> triangles; close joins the last column to the first"""
    r, c = P.shape[:2]; i = np.arange(r * c).reshape(r, c); a = i[:-1, :-1]; b = i[:-1, 1:]; d = i[1:, :-1]; e = i[1:, 1:]
    if close: a = i[:-1]; b = np.roll(i, -1, 1)[:-1]; d = i[1:]; e = np.roll(i, -1, 1)[1:]
    return np.concatenate([np.stack([a, b, e], -1).reshape(-1, 3), np.stack([a, e, d], -1).reshape(-1, 3)])

def skirt_weights(bd, v, y_knee_full=None):
    """weights for cloth below the hips: hips, then thighs, then the four hem panels"""
    J = bd.J; yh, yk = J[20, 1], J[21, 1]; W = np.zeros((len(v), 32)); y = v[:, 1]; s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    leg = bd.weights(v, False)[:, 20:28].sum(1)   # the cloth goes with the skin under it, so that a seated person's lap and hips stay covered
    near = cKDTree(v).query(v, k=min(14, len(v)))[1]
    for _ in range(3): leg = leg[near].mean(1)
    leg = np.maximum(leg, s(yh - .10, yh - .28, y)); pan = s(yk + .10, yk - .06, y); r = s(-.07, .07, v[:, 0]); W[:, 0] = 1 - leg; W[:, 20] = leg * (1 - pan) * (1 - r); W[:, 24] = leg * (1 - pan) * r
    d = v[:, [0, 2]] - np.stack([np.zeros(len(v)), np.interp(y, [J[22, 1], yk, yh], [J[22, 2], J[21, 2], J[20, 2]])], 1); d[:, 0] *= .65; d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); a = d ** 2 * (leg * pan)[:, None]
    W[:, 28] = np.where(d[:, 1] < 0, a[:, 1], 0); W[:, 29] = np.where(d[:, 1] >= 0, a[:, 1], 0); W[:, 30] = np.where(d[:, 0] < 0, a[:, 0], 0); W[:, 31] = np.where(d[:, 0] >= 0, a[:, 0], 0); return W

def loft(bd, ys, th, ease, extra=None, taper=.97, ry=None):
    """tube round trunk and legs; cloth never narrows faster than `taper` a row. extra(th, y) adds pleats."""
    P = np.zeros((len(ys), len(th), 3)); last = None
    for i, y in enumerate(ys):
        r, c = bd.ring(y, th); r = r + ease(y)
        if last is not None: r = np.maximum(r, last * taper)
        k = np.ones(9) / 9; r = np.convolve(np.concatenate([r[-8:], r, r[:8]]), k, 'same')[8:-8] * .7 + r * .3; last = r; q = r + (extra(th, y) if extra else 0); P[i] = np.stack([np.sin(th) * q, np.full(len(th), y), c - np.cos(th) * q], 1)
    v = P.reshape(-1, 3); g = G(v, grid(P, True), skirt_weights(bd, v), u=np.tile(th, len(ys)), row=np.repeat(np.arange(len(ys)), len(th)).astype(float)); return g

def cast(bd, o, d, off, solid=None):
    """outermost surface point seen from o along d, plus an offset"""
    v, t = solid if solid is not None else bd.solid(); d = d / np.linalg.norm(d, axis=-1, keepdims=True); far = 1.2; p = (o + d * far).reshape(-1, 3); r = rays(p, -d.reshape(-1, 3), v, t, far); hit = r < far - 1e-6; x = p - d.reshape(-1, 3) * (r - off)[:, None]; return x.reshape(o.shape), hit.reshape(o.shape[:-1])

def strip(bd, keys, ns, nt, off=.012, relax=30, solid=None):
    """cloth band laid over the body. keys: list of (s, origin(t), direction(t)) for t in 0..1 across. Pulled tight between its high points."""
    S = np.linspace(0, 1, ns); T = np.linspace(0, 1, nt); K = [k[0] for k in keys]; O = np.array([[k[1](t) for t in T] for k in keys]); D = np.array([[k[2](t) for t in T] for k in keys], float); D /= np.linalg.norm(D, axis=-1, keepdims=True)
    ip = lambda A: np.stack([np.stack([np.interp(S, K, A[:, j, c]) for c in range(3)], -1) for j in range(nt)], 1); o, d = ip(O), ip(D); d /= np.linalg.norm(d, axis=-1, keepdims=True); sol = solid if solid is not None else bd.torso(); P, hit = cast(bd, o, d, off, sol); miss = ~hit
    P[miss] = np.nan
    for j in range(nt):
        m = np.isnan(P[:, j, 0]); 
        if m.any() and not m.all(): P[m, j] = np.stack([np.interp(S[m], S[~m], P[~m, j, c]) for c in range(3)], 1)
    for it in range(relax):     # shorten along the band, never into the body
        Q = P.copy(); Q[1:-1] = .5 * P[1:-1] + .25 * (P[:-2] + P[2:]); Q[:, 1:-1] = .7 * Q[:, 1:-1] + .15 * (Q[:, :-2] + Q[:, 2:]); a = ((Q - o) * d).sum(-1); 
        if it % 3 == 2 or it == relax - 1: C, h = cast(bd, Q - d * a[..., None], d, off, sol); b = ((C - Q) * d).sum(-1); Q = np.where((h & (b > 0))[..., None], C, Q)
        P = Q
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P[:, nt // 2], axis=0), axis=1))]); return P, L

def drape(g, bd, pin, frames=45, shrink=0., bend=.8, mass=.25, stiff=15, thick=.004, quality=7, air=1.0, solid=None, grav=1.0, sew=None):
    """Blender cloth from the given shape. pin: weight per vertex 0..1. Returns the mesh with new positions."""
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.gravity = (0, 0, -9.81 * grav); z = lambda v: np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
    v, t = solid if solid is not None else bd.solid(); m = bpy.data.meshes.new('b'); m.from_pydata(z(v).tolist(), [], t.tolist()); o = bpy.data.objects.new('b', m); s.collection.objects.link(o); o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = thick; o.collision.thickness_inner = .02; o.collision.cloth_friction = 8; o.collision.use_culling = True
    m = bpy.data.meshes.new('g'); m.from_pydata(z(g.v).tolist(), [], g.t.tolist()); q = bpy.data.objects.new('g', m); s.collection.objects.link(q); vg = q.vertex_groups.new(name='pin')
    for i, w in enumerate(pin):
        if w > 0: vg.add([i], float(w), 'REPLACE')
    c = q.modifiers.new('cloth', 'CLOTH'); st = c.settings; st.quality = quality; st.mass = mass; st.tension_stiffness = st.compression_stiffness = stiff; st.shear_stiffness = stiff * .5; st.bending_stiffness = bend; st.air_damping = air; st.vertex_group_mass = 'pin'; st.pin_stiffness = 1; st.shrink_min = shrink; c.collision_settings.distance_min = thick; c.collision_settings.collision_quality = 3; c.collision_settings.use_self_collision = False
    c.point_cache.frame_start = 1; c.point_cache.frame_end = frames; s.frame_start = 1; s.frame_end = frames
    for f in range(1, frames + 1): s.frame_set(f)
    e = q.evaluated_get(bpy.context.evaluated_depsgraph_get()); r = np.zeros(len(g.v) * 3); e.data.vertices.foreach_get('co', r); r = r.reshape(-1, 3); h = g.copy(); h.v = np.stack([r[:, 0], r[:, 2], -r[:, 1]], 1); return h
def outside(g, bd, gap=.004, solid=None):
    """pushes stray vertices back out of the body"""
    v, t = solid if solid is not None else (bd.X, bd.skin); n = G(v, t, np.zeros((len(v), 1))).normals(); T, b, d = nearest_tri(g.v, v, t); q = t[T]; p = v[q[:, 0]] * (1 - b.sum(1))[:, None] + v[q[:, 1]] * b[:, :1] + v[q[:, 2]] * b[:, 1:]; m = n[q[:, 0]] + n[q[:, 1]] + n[q[:, 2]]; m /= np.linalg.norm(m, axis=1, keepdims=True); s = ((g.v - p) * m).sum(1); k = (s < gap) & (d < .06); g.v[k] += m[k] * (gap - s[k])[:, None]; return g
