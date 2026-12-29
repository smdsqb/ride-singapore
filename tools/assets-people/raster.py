"""Small numba helpers: triangle rasteriser, hull radius, nearest points."""
import numpy as np, numba as nb
@nb.njit(cache=True)
def raster(p, tri, H, W, z=None):
    """p (n,2) pixels. Returns the triangle id (or -1) and barycentrics per pixel centre. With z (n,) the smallest z wins."""
    idx = np.full((H, W), -1, np.int32); bar = np.zeros((H, W, 2), np.float32); zb = np.full((H, W), 1e9, np.float32)
    for t in range(len(tri)):
        a, b, c = p[tri[t, 0]], p[tri[t, 1]], p[tri[t, 2]]
        d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(d) < 1e-12: continue
        x0 = max(int(np.floor(min(a[0], b[0], c[0]) - .5)), 0); x1 = min(int(np.ceil(max(a[0], b[0], c[0]) + .5)), W - 1); y0 = max(int(np.floor(min(a[1], b[1], c[1]) - .5)), 0); y1 = min(int(np.ceil(max(a[1], b[1], c[1]) + .5)), H - 1)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px, py = x + .5, y + .5; u = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d; v = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d
                if u < -1e-4 or v < -1e-4 or u + v > 1.0001: continue
                if z is not None:
                    q = z[tri[t, 0]] * (1 - u - v) + z[tri[t, 1]] * u + z[tri[t, 2]] * v
                    if q >= zb[y, x]: continue
                    zb[y, x] = q
                idx[y, x] = t; bar[y, x, 0] = u; bar[y, x, 1] = v
    return idx, bar
def interp(idx, bar, tri, a):
    """attribute a (n,k) at the pixels of a raster; zeros outside"""
    m = idx >= 0; t = tri[idx[m]]; u, v = bar[m][:, 0:1], bar[m][:, 1:2]; o = np.zeros(idx.shape + a.shape[1:], np.float32); o[m] = a[t[:, 0]] * (1 - u - v) + a[t[:, 1]] * u + a[t[:, 2]] * v; return o
def hull_radius(pts, th):
    """distance from the origin to the convex hull of 2D points in the directions th"""
    from scipy.spatial import ConvexHull
    h = pts[ConvexHull(pts).vertices]; d = np.stack([np.sin(th), -np.cos(th)], 1); a, b = h, np.roll(h, -1, 0); e = b - a; r = np.zeros(len(th))
    for i, k in enumerate(d):
        den = k[0] * e[:, 1] - k[1] * e[:, 0]; ok = np.abs(den) > 1e-12; t = np.where(ok, (a[:, 0] * e[:, 1] - a[:, 1] * e[:, 0]) / np.where(ok, den, 1), -1); s = np.where(ok, (a[:, 0] * k[1] - a[:, 1] * k[0]) / np.where(ok, den, 1), -1); g = (t > 0) & (s >= -1e-6) & (s <= 1 + 1e-6); r[i] = t[g].max() if g.any() else 0
    return r
_bvh = {}
def tree(v, tri):
    from mathutils.bvhtree import BVHTree
    k = (id(v), id(tri), len(v), len(tri), float(v[0].sum()), float(v[-1].sum()))
    if k not in _bvh:
        if len(_bvh) > 12: _bvh.clear()
        _bvh[k] = (BVHTree.FromPolygons(v.tolist(), tri.tolist()), v, tri)
    return _bvh[k][0]
def nearest_tri(q, v, tri):
    """closest point on a mesh: triangle, barycentrics of its 2nd and 3rd corner, distance"""
    b = tree(v, tri); T = np.zeros(len(q), int); P = np.zeros((len(q), 3)); D = np.zeros(len(q))
    for i, x in enumerate(q.tolist()): l, _, T[i], D[i] = b.find_nearest(x); P[i] = l
    a, e1, e2 = v[tri[T, 0]], v[tri[T, 1]] - v[tri[T, 0]], v[tri[T, 2]] - v[tri[T, 0]]; r = P - a; d00, d01, d11, d1, d2 = [(x * y).sum(1) for x, y in ((e1, e1), (e1, e2), (e2, e2), (e1, r), (e2, r))]; den = np.maximum(d00 * d11 - d01 * d01, 1e-18); u = np.clip((d11 * d1 - d01 * d2) / den, 0, 1); w = np.clip((d00 * d2 - d01 * d1) / den, 0, 1 - u); return T, np.stack([u, w], 1), D
def rays(o, d, v, tri, far):
    """distance of the first hit of each ray, or far"""
    b = tree(v, tri); R = np.full(len(o), float(far))
    for i, (x, y) in enumerate(zip(o.tolist(), d.tolist())):
        l, _, _, t = b.ray_cast(x, y, far)
        if l is not None: R[i] = t
    return R
