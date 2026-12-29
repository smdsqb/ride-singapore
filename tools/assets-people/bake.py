"""Parts of one person -> one atlas cell and four levels of detail.
A part: dict(name, v bind pose, p stage-1 pose, t, W, uv (per corner, any scale), shade(texels) -> (rgb linear, mask), zone, dens, tris=(lod0, lod1), keep)."""
import ctypes, numpy as np, numba as nb, bpy, meshoptimizer as mo, os
from scipy.sparse import coo_matrix
from scipy.spatial import ConvexHull, cKDTree
from scipy.sparse.csgraph import connected_components
from raster import raster, interp, hull_radius

def corner_split(t, uv):
    """(m,3) indices and (m,3,2) corner uvs -> new triangles, map to old vertices, uv per new vertex"""
    k = np.concatenate([t.reshape(-1, 1).astype(np.int64), np.round(uv.reshape(-1, 2) * 20000).astype(np.int64)], 1); u, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); return inv.reshape(-1, 3), t.ravel()[i], uv.reshape(-1, 2)[i]
def comps(n, t): return connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (n, n)))[1]
def area3(v, t): return .5 * np.linalg.norm(np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]), axis=1)
def area2(u, t): a, b = u[t[:, 1]] - u[t[:, 0]], u[t[:, 2]] - u[t[:, 0]]; return .5 * np.abs(a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])
def normals(v, t, weld=True, crease=None):
    if weld: _, k = np.unique(np.round(v * 20000).astype(np.int64), axis=0, return_inverse=True)
    else: k = np.arange(len(v))
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); r = np.zeros((k.max() + 1, 3)); [np.add.at(r, k[t[:, i]], n) for i in range(3)]; r = r[k]; return r / np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-12)

@nb.njit(cache=True)
def _place(occ, m, step):
    H, W = occ.shape; h, w = m.shape
    for y in range(0, H - h + 1, step):
        for x in range(0, W - w + 1, step):
            ok = True
            for i in range(h):
                for j in range(w):
                    if m[i, j] and occ[y + i, x + j]: ok = False; break
                if not ok: break
            if ok:
                for i in range(h):
                    for j in range(w):
                        if m[i, j]: occ[y + i, x + j] = 1
                return y, x
    return -1, -1
def pack(charts, W, H, gut=3, q=4):
    """charts: list of (uv (n,2) in texels at scale 1, tri). Finds the largest common scale; returns per chart new uv in pixels."""
    from scipy.ndimage import binary_dilation
    order = sorted(range(len(charts)), key=lambda i: -np.prod(np.ptp(charts[i][0], axis=0))); w, h = W // q, H // q
    def attempt(s):
        occ = np.zeros((h, w), np.uint8); out = [None] * len(charts)
        for i in order:
            u, t = charts[i]; best = None
            for r in range(4):
                c, d = [(1, 0), (0, 1), (-1, 0), (0, -1)][r]; x = np.stack([u[:, 0] * c - u[:, 1] * d, u[:, 0] * d + u[:, 1] * c], 1) * s; x -= x.min(0); sz = np.ceil((x.max(0) + 2 * gut) / q).astype(int) + 1
                if sz[0] > w or sz[1] > h: continue
                m = raster((x + gut) / q * 2, t, sz[1] * 2, sz[0] * 2)[0] >= 0; m = m.reshape(sz[1], 2, sz[0], 2).any((1, 3)); m = binary_dilation(m, iterations=max(1, int(np.ceil(gut / q)))).astype(np.uint8)
                if not m.any(): m[0, 0] = 1
                o2 = occ.copy(); y0, x0 = _place(o2, m, 1)
                if y0 < 0: continue
                k = (y0 + sz[1]) * w + x0
                if best is None or k < best[0]: best = (k, o2, x + gut + np.array([x0, y0]) * q)
            if best is None: return None
            occ = best[1]; out[i] = best[2]
        return out
    lo, hi, res = 0, None, None; s = 1.
    for _ in range(14):
        r = attempt(s)
        if r is not None: lo, res = s, r; s = s * 1.25 if hi is None else .5 * (lo + hi)
        else: hi = s; s = s * .8 if lo == 0 else .5 * (lo + hi)
        if hi and lo and hi / lo < 1.02: break
    return res, lo

def ao(parts, dist=.22, samples=48):
    """ambient occlusion per vertex, all parts together, in the stage-1 pose"""
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.render.threads_mode = 'FIXED'; s.render.threads = 3; w = bpy.data.worlds.new('w'); s.world = w; w.light_settings.distance = dist; os_ = []
    for p in parts:
        m = bpy.data.meshes.new(p['name']); v = p['p']; m.from_pydata(np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1).tolist(), [], p['t'].tolist()); a = m.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); m.color_attributes.active_color = a; mt = bpy.data.materials.new('m'); m.materials.append(mt); o = bpy.data.objects.new(p['name'], m); s.collection.objects.link(o); os_.append(o); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    for o, p in zip(os_, parts):
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); c = np.zeros(len(p['p']) * 4, np.float32); o.data.color_attributes['ao'].data.foreach_get('color', c); p['ao'] = np.clip(c.reshape(-1, 4)[:, 0], 0, 1)

from meshoptimizer import simplifier as _ms
_f = _ms.lib.meshopt_simplifyWithAttributes; _v, _z = ctypes.c_void_p, ctypes.c_size_t; _f.restype = _z; _f.argtypes = [_v, _v, _z, _v, _z, _z, _v, _z, _v, _z, _v, _z, ctypes.c_float, ctypes.c_uint, _v]
def simplify(pos, tri, attr, w, target, opts=0, err=1., lock=None):
    pos = np.ascontiguousarray(pos, np.float32); attr = np.ascontiguousarray(attr, np.float32); i = np.ascontiguousarray(tri.reshape(-1), np.uint32); d = np.zeros_like(i); e = np.zeros(1, np.float32)
    n = mo.simplify_with_attributes(d, i, pos, attr, np.asarray(w, np.float32), index_count=len(i), vertex_count=len(pos), vertex_positions_stride=12, vertex_attributes_stride=attr.shape[1] * 4, attribute_count=attr.shape[1], vertex_lock=lock, target_index_count=int(target) * 3, target_error=ctypes.c_float(err), options=opts, result_error=e)
    return d[:n].reshape(-1, 3).astype(int)

def dilate(img, m, n):
    """spread colours into the gutters"""
    img = img.copy(); m = m.copy()
    for _ in range(n):
        a = np.zeros_like(img); c = np.zeros(m.shape, np.float32)
        for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            r = np.roll(m, (dy, dx), (0, 1)); a += np.roll(img, (dy, dx), (0, 1)) * r[..., None]; c += r
        k = ~m & (c > 0); img[k] = a[k] / c[k][:, None]; m |= k
    return img, m
def lin(c): c = np.asarray(c, float); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)

def far(parts, cell, total):
    """the third level: shapes first. Skin becomes a stack of rings for the head and tubes for the arms, shoes are hulls, cloth is welded across its texture seams; a triangle that would straddle charts takes one typical texel."""
    CH, CW = cell.shape[:2]; O = []; lumc = lambda a: cell[np.clip(a[:, 1].astype(int), 0, CH - 1), np.clip(a[:, 0].astype(int), 0, CW - 1), :3].mean(1)
    def typical(a): c = lumc(a); return a[np.argsort(c)[len(c) // 2]]
    def add(v, tri, uv, W, zone, ao):
        """uv per corner"""
        n = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]]); r = np.zeros_like(v); [np.add.at(r, tri[:, i], n) for i in range(3)]; r /= np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-9); t, src, u = corner_split(tri, uv / 4096); O.append((v[src], r[src], u * 4096, W[src], np.full(len(src), zone), ao[src], t))
    def tube(rings, W, uvv, ao, zone, cap=True):
        """rings (R,n,3), per-vertex uv; long jumps in uv are flattened"""
        R, n = rings.shape[:2]; v = rings.reshape(-1, 3); t = [];
        for a in range(R - 1):
            for i in range(n): p, q = a * n + i, a * n + (i + 1) % n; t += [(p, q, q + n), (p, q + n, p + n)]
        if cap: t += [((R - 1) * n, (R - 1) * n + i, (R - 1) * n + i + 1) for i in range(1, n - 1)]
        t = np.array(t); c = v[t].mean(1); m = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); mid = rings.mean(1)[np.minimum(t.min(1) // n, R - 1)] * .5 + rings.mean(1)[t.max(1) // n] * .5
        if ((c - mid) * m).sum(1).mean() < 0: t = t[:, [0, 2, 1]]
        u = uvv[t].copy(); sp = np.ptp(u, axis=1).max(1) > 150; dk = lumc(u.reshape(-1, 2)).reshape(-1, 3); a_ = u.reshape(-1, 2); mask = cell[np.clip(a_[:, 1].astype(int), 0, CH - 1), np.clip(a_[:, 0].astype(int), 0, CW - 1), 3].reshape(-1, 3); pick = np.argmax(np.round(mask * 4) * 10 - np.abs(dk - np.median(dk, 1, keepdims=True)), 1);   # the main colour before the pattern's
        u[sp] = u[np.arange(len(u)), pick][sp][:, None]; add(v, t, u, W, zone, ao)
    left = float(total); J = next(p['J'] for p in parts if p['name'] == 'skin')
    def arm_st(J, o, skin):
        a, e, h, f = J[1 + o], J[3 + o], J[5 + o], J[6 + o]; r = [(a + (e - a) * k, e - a) for k in ((.35,) if skin else (.07, .45))] + [(e + (h - e) * k, h - e) for k in (.05,)]; return r + ([(h, f - h), (f + .7 * (f - h), f - h)] if skin else [(e + (h - e) * .9, h - e)])
    def full(q, c0, ax):
        """how far along the axis the outline is still complete: hems are wavy"""
        ax = np.asarray(ax, float) / np.linalg.norm(ax); d = (q - c0) @ ax; a = np.cross(ax, [0, 0, 1.]); a /= np.linalg.norm(a); b = np.cross(ax, a); m = d > d.max() - .10; c = q[m].mean(0); g = np.floor((np.arctan2((q - c) @ a, (q - c) @ b) / np.pi + 1) * 3.999).astype(int); return min(d[(g == k) & m].max() if ((g == k) & m).any() else d.max() for k in range(8)) - .003
    def limb(p, sel, st, n, phase, cap=True, cen=None):
        """tube through the outlines that planes cut out of the part's triangles"""
        x, W, uv, T = p['v'][p['src']], p['W'][p['src']], p['A'], p['T']; T = T[sel[T].any(1)]; ed = np.unique(np.sort(np.concatenate([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); rg, W_, U_, A_ = [], [], [], []; ends = []
        st = list(st)
        for c0, ax in st:
            ax = np.asarray(ax, float) / np.linalg.norm(ax); d = (x[ed] - c0) @ ax; m = (d[:, 0] * d[:, 1] <= 0) & (d[:, 0] != d[:, 1]); q = x[ed[m, 0]] + (x[ed[m, 1]] - x[ed[m, 0]]) * (d[m, 0] / (d[m, 0] - d[m, 1]))[:, None]; ii = np.where(np.abs(d[m, 0]) < np.abs(d[m, 1]), ed[m, 0], ed[m, 1]); far_ = np.linalg.norm(q - c0, axis=1) < (.42 if cen == 'body' else .16 if abs(ax[1]) > .999 else .078); q, ii = q[far_], ii[far_]
            if len(q) < 5:
                if rg:   # the piece ends between two stations: close it at its last outline
                    e_ = full(x[np.unique(T)], c0, ax); c1 = c0 + ax * e_
                    if e_ > -.4 and not ends: ends.append(1); st.append((c1, ax))
                    continue
                continue
            a = np.cross(ax, [0, 0, 1.]); a /= np.linalg.norm(a); b = np.cross(ax, a); q2 = np.stack([(q - c0) @ a, (q - c0) @ b], 1); c = .5 * (q2.min(0) + q2.max(0)); th = np.arange(n) * 2 * np.pi / n + phase; r = hull_radius(q2 - c, th) * (1.04 if n > 5 else 1.08); pt = c0 + np.outer(np.sin(th) * r + c[0], a) + np.outer(-np.cos(th) * r + c[1], b); rg.append(pt)
            for i in range(n): j = ii[((q - pt[i]) ** 2).sum(1).argmin()]; W_.append(W[j]); U_.append(uv[j]); A_.append(p['ao'][p['src']][j])
        if len(rg) < 2: return 0
        tube(np.array(rg), np.array(W_), np.array(U_), np.array(A_), p['zone'], cap); return (len(rg) - 1) * n * 2 + (n - 2) * cap
    for p in parts:
        if p['name'] != 'skin': continue
        x, W, uv, nn = p['v'][p['src']], p['W'][p['src']], p['A'], p['np']; used = np.unique(p['T']); hv = p['headv']; hv = hv[(p['W'][hv][:, 4:6].sum(1) > .5) & (np.abs(p['v'][hv][:, 0]) < .070)]; H = p['farv'][hv]; Hs = p['scalpv'][hv]; Hw = p['W'][hv]; kd = used[(W[used][:, 4:6].sum(1) > .5) & (np.abs(x[used][:, 0]) < .070)]; dark = uv[kd[np.argmax(p['scalpv'][p['src'][kd]] - .3 * p['ao'][p['src'][kd]])]]; top = H[:, 1].max(); eye = p['eye']; ys = [eye[1] - .160, eye[1] - .098, eye[1] - .045, eye[1] + .008, eye[1] + .055, top - .028, top - .002]; th = np.arange(8) * np.pi / 4; rg, W_, U_, A_ = [], [], [], []
        for k, y in enumerate(ys):
            b = H[np.abs(H[:, 1] - y) < (.014 if k < 6 else .012)]; b = b if len(b) > 6 else H; c = np.array([0, .5 * (b[:, 2].min() + b[:, 2].max())]); r = hull_radius(b[:, [0, 2]] - c, th) * (1.04 if k < 6 else .8); q = np.stack([np.sin(th) * r + c[0], np.full(8, y), c[1] - np.cos(th) * r], 1); out_ = np.stack([np.sin(th), np.zeros(8), -np.cos(th)], 1)
            for i in range(8):
                j = ((H - q[i]) ** 2).sum(1).argmin(); W_.append(Hw[j]); A_.append(1.)
                if Hs[j] > .5 or k > 4: U_.append(dark); continue
                cand = kd[(nn[kd] * out_[i]).sum(1) > .25]; cand = cand if len(cand) else kd; j = cand[((x[cand] - q[i]) ** 2).sum(1).argmin()]; U_.append(uv[j])
            rg.append(q)
        tube(np.array(rg), np.array(W_), np.array(U_), np.array(A_), p['zone']); left -= 6 * 16 + 6
        J = p['J']; vis = np.zeros(len(x), bool); vis[used] = True
        def covered(o):   # how far down the arm the sleeve reaches, 0 shoulder, 1 elbow, 2 wrist
            r = 0
            for q in parts:
                if 'sleeves' not in (q.get('far') or ()): continue
                v = q['v'][q['W'][:, [2 + o, 3 + o, 4 + o]].sum(1) > .5]
                if len(v): a, e, h = J[1 + o], J[3 + o], J[5 + o]; f = (v - e) @ (h - e) / ((h - e) @ (h - e)); g_ = (v - a) @ (e - a) / ((e - a) @ (e - a)); r = max(r, 1 + f.max() if f.max() > 0 else g_.max())
            return r
        def skin_st(o):
            c = covered(o); st = arm_st(J, o, 1); a, e, h = J[1 + o], J[3 + o], J[5 + o]
            if c > 1: k = min(c - 1 - .06, .97); return [(e + (h - e) * k, h - e)] + st[2:]
            return [(a + (e - a) * max(c - .08, .3), e - a)] + st[1:]
        for o in (6, 13): left -= limb(p, (W[:, [1 + o, 2 + o, 3 + o, 4 + o, 5 + o, 6 + o]].sum(1) > .5), skin_st(o), 4, .4)
        ft = vis & (W[:, [20, 21, 22, 23, 24, 25, 26, 27]].sum(1) > .5) & (x[:, 1] < .30)
        if ft.sum() > 200 and not any(q.get('hull') for q in parts):   # bare or sandalled feet
            for sd in (-1, 1): u = np.where(ft & (x[:, 0] * sd > 0) & (x[:, 1] < .13))[0]; h = hullmesh(x, u, 18); add(x, h, uv[h] * 0 + typical(uv[u]), W, p['zone'], p['ao'][p['src']]); left -= len(h)
    rest = [p for p in parts if p['name'] != 'skin' and not p.get('near') and not p.get('nofar')]; w = np.array([p['tris'][2] if len(p['tris']) > 2 else p['tris'][1] for p in rest], float)
    for p in rest:
        if p.get('hull'):
            x = p['v'][p['src']]
            for sd in (-1, 1): h = hullmesh(x, np.where(x[:, 0] * sd > 0)[0], 14); add(x, h, p['A'][h] * 0 + typical(p['A']), p['W'][p['src']], p['zone'], p['ao'][p['src']]); left -= len(h)
    for p in rest:   # cloth that follows a tube: trunk (shirts, kurtas, skirts), sleeves, legs
        f = p.get('far')
        if not f: continue
        x, W = p['v'][p['src']], p['W'][p['src']]; arm = W[:, 7:13].sum(1) + W[:, 14:20].sum(1); y0, y1 = -full(x[arm < .3], np.zeros(3), [0, -1., 0]), x[arm < .3][:, 1].max() - .012
        if 'trunk' in f: ys = [y1, min(y1 - .03, J[7, 1] + .005)] + list(np.linspace(J[7, 1] - .10, y0, max(3, int(round((J[7, 1] - .10 - y0) / .22)) + 1))); left -= limb(p, (arm < .8) | (np.abs(x[:, 0]) < abs(J[7, 0]) + .02), [(np.array([0, y, J[1, 2]]), [0, -1., 0]) for y in ys], 8, 0, False, 'body')
        if 'legs' in f:
            hy = min(J[20, 1] - .06, y1 - .02); left -= 0 if y1 < J[20, 1] - .03 else limb(p, np.ones(len(x), bool), [(np.array([0, y, J[1, 2]]), [0, -1., 0]) for y in (y1, hy - .01)], 8, 0, False, 'body')
            for o, sd in ((20, -1), (24, 1)): h, k, a = J[o], J[o + 1], J[o + 2]; ax = np.array([0, -1., 0]); left -= limb(p, x[:, 0] * sd > .001, [(np.array([h[0] * .9, hy + .02, h[2]]), ax), (k, ax), (k + (a - k) * .45, ax), (np.array([a[0], max(y0, a[1] + .0), a[2]]), ax)], 5, 0, False)
        if 'sleeves' in f:
            for o in (6, 13): left -= limb(p, arm > .3, arm_st(J, o, 0), 4, .4, False)
    rest = [p for p in rest if not p.get('far')]; w = np.array([p['tris'][2] if len(p['tris']) > 2 else p['tris'][1] for p in rest], float)
    left = max(left, 90)
    for p, wi in zip(rest, w):
        if p.get('hull'): continue
        x = p['v'][p['src']]; _, first, wl = np.unique(np.round(p['v'] * 20000).astype(np.int64), axis=0, return_index=True, return_inverse=True); V = p['v'][first]; T = wl[p['t']]; ok = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); T = T[ok]; want = max(min(left * wi / w[[not q.get('hull') for q in rest]].sum(), 120), 40); t = simplify(V, T, np.zeros((len(V), 5)), [0.] * 5, want, 8)
        k = comps(len(x), p['T']); by = {}; pw = wl[p['src']]; [by.setdefault(a, {}).setdefault(c, i) for i, (a, c) in enumerate(zip(pw.tolist(), k.tolist()))]; ty = typical(p['A']); uv = np.zeros((len(t), 3, 2))
        for i, (a, b, c) in enumerate(t.tolist()):
            cm = set(by[a]) & set(by[b]) & set(by[c]); g = next(iter(cm), None); uv[i] = [p['A'][by[z][g]] for z in (a, b, c)] if g is not None else ty
        W = p['W'][first]; ao_ = p['ao'][first]; add(V, t, uv, W, p['zone'], ao_)
    o = np.cumsum([0] + [len(a[0]) for a in O]); g = lambda i: np.concatenate([a[i] for a in O]); W = g(3); J = np.argsort(-W, 1)[:, :4]; WW = np.take_along_axis(W, J, 1); WW /= WW.sum(1, keepdims=True)
    return dict(pos=g(0), nrm=g(1), uv=g(2), joints=J, weights=WW, zone=g(4).astype(np.uint8), ao=g(5), tri=np.concatenate([a[6] + o[i] for i, a in enumerate(O)]))
def hullmesh(x, u, n):
    h = ConvexHull(x[u]); q = u[h.simplices]; m = np.cross(x[q[:, 1]] - x[q[:, 0]], x[q[:, 2]] - x[q[:, 0]]); f = (m * (x[q].mean(1) - x[u].mean(0))).sum(1) < 0; q[f] = q[f][:, [0, 2, 1]]; return simplify(x, q, np.zeros((len(x), 5)), [0.] * 5, n, 0)

def build(parts, CW, CH, lods=(6200, 1800, 350), ss=2, aodist=.22, extra=()):
    """returns lods (list of dict pos nrm uv(cell pixels) J W zone ao tri), rgba cell (CH, CW, 4) sRGB float"""
    parts = [p for p in parts if len(p['t'])]; ghost = [p for p in parts if p.get('ghost')]; body_ = [p for p in parts if not p.get('ghost')]; ao(body_, aodist)   # ghosts can be taken off: they cast nothing on the body
    if ghost:
        keep = [p['ao'] for p in body_]
        for gr in sorted({p.get('grp', 0) for p in ghost}): ao(body_ + [p for p in ghost if p.get('grp', 0) == gr], aodist)   # helmets of which only one is worn at a time do not darken each other
        [p.update(ao=a) for p, a in zip(body_, keep)]; [p.update(ao=np.maximum(p['ao'], .8)) for p in ghost if p.get('open_air')]   # locks of hair do not shade themselves black
    charts, own = [], []
    for p in parts:
        k = (p['ao'][p['t']] > .012).any(1) if p['name'] in ('skin', 'eyes') else np.ones(len(p['t']), bool); p['t'], p['uv'] = p['t'][k], p['uv'][k]
        for n in ('split', 'hide'):
            if n in p: p[n] = np.asarray(p[n])[k]

    for p in parts:
        t, src, uv = corner_split(p['t'], p['uv']); p['T'], p['src'], p['UV'] = t, src, uv; p['n'] = normals(p['v'], p['t'])[src]; p['pp'] = p['p'][src]; p['np'] = normals(p['p'], p['t'])[src]; k = comps(len(src), t); a3 = area3(p['v'][src], t); a2 = area2(uv, t); p['A'] = np.zeros((len(src), 2)); dn = p.get('dens', 1.)
        d = np.broadcast_to(dn(p['pp'][t].mean(1)) if callable(dn) else dn, len(t))
        for c in np.unique(k):
            m = k[t[:, 0]] == c
            if not m.any(): continue
            tt = t[m]; ids, l = np.unique(tt, return_inverse=True); s = np.sqrt((a3[m] * d[m]).sum() / max(a2[m].sum(), 1e-12)); x = uv[ids] * s * 300
            best = min(((np.prod(np.ptp(x @ np.array([[np.cos(g), -np.sin(g)], [np.sin(g), np.cos(g)]]), axis=0)), g) for g in np.radians(np.arange(0, 90, 7.5))))[1] if not p.get('upright') else 0; x = x @ np.array([[np.cos(best), -np.sin(best)], [np.sin(best), np.cos(best)]]); charts.append((x, l.reshape(-1, 3))); own.append((p, ids))
    res, sc = pack(charts, CW, CH)
    for (p, ids), x in zip(own, res): p['A'][ids] = x
    H, W = CH * ss, CW * ss; acc = np.zeros((H, W, 4), np.float32); cov = np.zeros((H, W), bool)
    for p in parts:
        idx, bar = raster(p['A'] * ss, p['T'], H, W); m = idx >= 0; g = lambda a: interp(idx, bar, p['T'], a)[m]; ch = {k: g(np.asarray(x, np.float32)[p['src']].reshape(len(p['src']), -1)) for k, x in p.get('ch', {}).items() if k not in ('uv', 'p', 'n', 'ao')}
        tx = dict(uv=g(p['UV'].astype(np.float32)), p=g(p['pp'].astype(np.float32)), n=g(p['np'].astype(np.float32)), ao=g(p['ao'][p['src']].astype(np.float32)[:, None])[:, 0].clip(0, 1), **ch); rgb, a = p['shade'](tx); acc[m, :3] = rgb; acc[m, 3] = a; cov |= m
    acc, c2 = dilate(acc, cov, 6 * ss); w = c2.reshape(CH, ss, CW, ss).sum((1, 3)); cell = (acc * c2[..., None]).reshape(CH, ss, CW, ss, 4).sum((1, 3)) / np.maximum(w, 1)[..., None]; cell, _ = dilate(cell, w > 0, 40); cell[..., :3] = srgb(cell[..., :3])
    flat = set(); flatuv = None
    for p in parts:
        if p.get('hull'):   # a texel of typical brightness
            c = cell[np.clip(p['A'][:, 1].astype(int), 0, CH - 1), np.clip(p['A'][:, 0].astype(int), 0, CW - 1), 0]; flatuv = p['A'][np.argsort(c)[len(c) // 2]]
    # one merged mesh
    off = np.cumsum([0] + [len(p['src']) for p in parts]); pos = np.concatenate([p['v'][p['src']] for p in parts]); nrm = np.concatenate([p['n'] for p in parts]); uv = np.concatenate([p['A'] for p in parts]); w32 = np.concatenate([p['W'][p['src']] for p in parts]); zone = np.concatenate([np.full(len(p['src']), p['zone']) if np.isscalar(p['zone']) else np.asarray(p['zone'])[p['src']] for p in parts]); aov = np.concatenate([p['ao'][p['src']] for p in parts]); out = []
    ex = {k: np.concatenate([np.broadcast_to(np.asarray(p.get(k, 0)), len(p['v']))[p['src']] for p in parts]) for k in extra}
    J = np.argsort(-w32, 1)[:, :4]; WW = np.take_along_axis(w32, J, 1); WW /= WW.sum(1, keepdims=True)
    def emit(tri):
        nonlocal pos
        u, i = np.unique(tri, return_inverse=True); U = uv[u].copy(); f = np.isin(u, list(flat)); 
        if f.any(): U[f] = flatuv
        flat.clear(); out.append(dict(pos=pos[u], nrm=nrm[u], uv=U, joints=J[u], weights=WW[u], zone=zone[u].astype(np.uint8), ao=aov[u], tri=i.reshape(-1, 3), **{k: x[u] for k, x in ex.items()}))
    A = np.concatenate([nrm * .6, uv / 1024 * 1.2], 1)
    def level(l, total, aw, opts):
        """each part (or labelled region of a part) has its own share of triangles"""
        jobs = []
        for i, p in enumerate(parts):
            if l > 0 and p.get('near'): continue
            if l > 1 and p.get('nofar'): continue
            t = p['T'] if l == 0 or 'hide' not in p else p['T'][~p['hide']]; lab = p.get('split'); lab = np.zeros(len(p['T']), int) if lab is None else np.asarray(lab); lab = lab if len(lab) == len(t) else lab[~p['hide']]; tr = p['tris'] if lab.max() > 0 or isinstance(p['tris'][0], tuple) else (p['tris'],)
            lock = np.zeros(len(p['src']), np.uint8); own_ = np.full(len(p['src']), -1)
            if lab.max() > 0:   # vertices where regions meet stay put (by position, so that seams stay closed)
                _, w_ = np.unique(np.round(p['v'][p['src']] * 20000).astype(np.int64), axis=0, return_inverse=True); own_ = np.full(w_.max() + 1, -1); bad = np.zeros(w_.max() + 1, bool)
                for q in range(lab.max() + 1): u = np.unique(w_[t[lab == q]]); bad[u] |= (own_[u] >= 0) & (own_[u] != q); own_[u] = q
                lock = bad[w_].astype(np.uint8)
            if l < 2 and np.isscalar(p['zone']) and p['zone'] in (1, 2, 3) and not p.get('near'):   # hems keep a point every so often, or they come out notched
                x = p['v'][p['src']]; _, w_ = np.unique(np.round(x * 20000).astype(np.int64), axis=0, return_inverse=True); w_ = w_.ravel(); e = np.sort(w_[t[:, [0, 1, 1, 2, 2, 0]]].reshape(-1, 2), 1); e, c = np.unique(e, axis=0, return_counts=True); rim_ = np.unique(e[c == 1]); first = np.zeros(w_.max() + 1, int); first[w_[::-1]] = np.arange(len(w_))[::-1]; X_ = x[first[rim_]]; gap = (.024, .050)[l]; free = np.ones(len(rim_), bool); near_ = cKDTree(X_).query_ball_point(X_, gap) if len(rim_) else []; hold = []
                for k in np.lexsort((X_[:, 0], X_[:, 2], np.round(X_[:, 1], 2))) if len(rim_) else []:
                    if free[k]: hold.append(rim_[k]); free[near_[k]] = False
                if p['zone'] == 1:   # and so does the fold of a collar: without its top the lining shows at the nape
                    y = p['v'][:, 1]; c_ = np.flatnonzero((y > y.max() - .07) & (np.abs(p['v'][:, 0]) < .11)); d_ = p['v'][c_] - p['v'][c_].mean(0); s_ = (np.floor((np.arctan2(d_[:, 0], d_[:, 2]) / (2 * np.pi) % 1) * (18, 12)[l])).astype(int); top_ = [c_[s_ == k][np.argmax(y[c_[s_ == k]])] for k in np.unique(s_)]; hold += np.unique(w_[np.isin(p['src'], top_)]).tolist()
                lock = np.maximum(lock, np.isin(w_, hold).astype(np.uint8))
            for q in range(lab.max() + 1):
                b = tr[min(q, len(tr) - 1)]; jobs.append((i, t[lab == q], b[l] if l < len(b) else b[1] * .22, lock))
        want = np.array([j[2] for j in jobs], float); have = np.array([len(j[1]) for j in jobs])
        for _ in range(6): want *= total / np.minimum(want, have).sum()
        ts = []
        for (i, t, _, lock), w in zip(jobs, want):
            if not len(t): continue
            if l > 1 and parts[i].get('hull'):   # shoes: a plain hull each, in the colour of the part's middle
                p = parts[i]; x = p['v'][p['src']]; md = np.median(p['A'], 0); 
                for sd in (-1, 1):
                    u = np.unique(t[(x[t][:, :, 0].mean(1) * sd) > 0]); h = ConvexHull(x[u]); q = u[h.simplices]; n = np.cross(x[q[:, 1]] - x[q[:, 0]], x[q[:, 2]] - x[q[:, 0]]); f = (n * (x[q].mean(1) - x[u].mean(0))).sum(1) < 0; q[f] = q[f][:, [0, 2, 1]]; q = simplify(x, q, np.zeros((len(x), 5)), [0.] * 5, 14, 0); flat.update((q.ravel() + off[i]).tolist()); ts.append(q + off[i])
                continue
            sl = slice(off[i], off[i + 1]); ps = parts[i]['farv'][parts[i]['src']] if l > 1 and 'farv' in parts[i] else pos[sl]; q = simplify(ps, t, A[sl] * aw, [1] * 5, min(w, len(t)), opts, lock=lock)
            if len(q) > 1.12 * w: q = simplify(ps, t, A[sl] * aw * .6, [1] * 5, min(w, len(t)), 32, lock=lock)
            ts.append(q + off[i])
        return np.concatenate(ts)
    for l, total in enumerate(lods):
        if l == 2: out.append(far(parts, cell, total)); continue
        P0 = pos
        if l > 1: pos = np.concatenate([p.get('farv', p['v'])[p['src']] for p in parts])
        emit(level(l, total, (1, .8, .35)[min(l, 2)], (0, 0, 8)[min(l, 2)])); pos = P0
    return out, cell, sc
