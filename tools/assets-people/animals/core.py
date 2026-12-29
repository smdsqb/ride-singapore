"""Shared parts of the animal maker: quaternions (xyzw), skeletons, dual-quaternion skinning (same as the game shader), IK, files, a small CPU rasteriser."""
import json, sys
from pathlib import Path
import numpy as np, cv2
ROOT = Path(__file__).resolve().parents[3]
RAW = ROOT / 'data/raw/people'; BUILD = RAW / 'build'; PREV = BUILD / 'preview'
V = lambda *a: np.array(a, float)
# ---------------------------------------------------------------- quaternions
def qmul(a, b):
    a, b = np.broadcast_arrays(np.asarray(a, float), np.asarray(b, float)); ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
def qinv(q): return np.asarray(q) * np.array([-1, -1, -1, 1.])
def qrot(q, v):
    q = np.asarray(q, float); v = np.asarray(v, float); u = q[..., :3]; w = q[..., 3:]; t = 2 * np.cross(u, v); return v + w * t + np.cross(u, t)
def norm(v): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def aa(axis, deg): h = np.radians(deg) / 2; return np.append(norm(axis) * np.sin(h), np.cos(h))
X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1); QI = V(0, 0, 0, 1)
def eul(rx=0, ry=0, rz=0): return qmul(aa(Y, ry), qmul(aa(X, rx), aa(Z, rz)))  # yaw about y last, then pitch about x, roll about z; +rx = nose up
def qbetween(a, b):
    a, b = norm(a), norm(b); d = float(a @ b)
    if d < -0.99999: c = np.cross(a, X if abs(a[0]) < .9 else Y); return np.append(norm(c), 0.)
    return norm(np.append(np.cross(a, b), 1 + d))
def qframe(a0, b0, a1, b1):
    """rotation that takes direction a0 to a1 and, as well as it can, b0 to b1"""
    def fr(a, b): a = norm(a); c = norm(np.cross(a, b)); return np.stack([a, np.cross(c, a), c], 1)
    return mat2q(fr(a1, b1) @ fr(a0, b0).T)
def mat2q(m):
    t = np.trace(m)
    if t > 0: s = np.sqrt(t + 1) * 2; q = [(m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s, s / 4]
    else:
        i = int(np.argmax(np.diag(m))); j, k = (i + 1) % 3, (i + 2) % 3; s = np.sqrt(max(1e-12, 1 + m[i, i] - m[j, j] - m[k, k])) * 2; q = [0, 0, 0, 0]
        q[i] = s / 4; q[j] = (m[j, i] + m[i, j]) / s; q[k] = (m[k, i] + m[i, k]) / s; q[3] = (m[k, j] - m[j, k]) / s
    return norm(np.array(q))
def nlerp(a, b, t):
    a, b = np.asarray(a, float), np.asarray(b, float); b = np.where((a * b).sum(-1, keepdims=True) < 0, -b, b); return norm(a + (b - a) * t)
def slerp(a, b, t):
    a, b = norm(a), norm(b); d = float(a @ b)
    if d < 0: b, d = -b, -d
    if d > .9995: return norm(a + (b - a) * t)
    th = np.arccos(d); return (np.sin((1 - t) * th) * a + np.sin(t * th) * b) / np.sin(th)
# ---------------------------------------------------------------- skeleton
class Skel:
    def __init__(s, items):  # (name, parent name or None, joint position)
        s.names = [i[0] for i in items]; s.ix = {n: i for i, n in enumerate(s.names)}; s.par = [-1 if i[1] is None else s.ix[i[1]] for i in items]; s.rest = np.array([i[2] for i in items], float)
        assert len(items) <= 32 and all(p < i for i, p in enumerate(s.par))
    def off(s, a, b): return s.rest[s.ix[b]] - s.rest[s.ix[a]]
    def fk(s, rot, trans):
        """local quats (F,B,4), root position (F,3) -> global quats, joint positions"""
        F, B = rot.shape[:2]; G = np.zeros((F, B, 4)); P = np.zeros((F, B, 3))
        for b in range(B):
            p = s.par[b]
            if p < 0: G[:, b] = rot[:, b]; P[:, b] = trans
            else: G[:, b] = qmul(G[:, p], rot[:, b]); P[:, b] = P[:, p] + qrot(G[:, p], s.rest[b] - s.rest[p])
        return G, P
    def local(s, G):
        R = G.copy()
        for b, p in enumerate(s.par):
            if p >= 0: R[:, b] = qmul(qinv(G[:, p]), G[:, b])
        for f in range(1, len(R)): R[f] = np.where((R[f] * R[f - 1]).sum(-1, keepdims=True) < 0, -R[f], R[f])
        return norm(R)
    def dq(s, rot, trans):
        G, P = s.fk(rot, trans); t = P - qrot(G, s.rest); d = .5 * qmul(np.concatenate([t, np.zeros_like(t[..., :1])], -1), G); return G, d
    def save(s, id):
        p = BUILD / 'skel'; p.mkdir(parents=True, exist_ok=True); json.dump(dict(bones=s.names, parents=s.par, rest=[[round(float(x), 5) for x in r] for r in s.rest]), open(p / f'{id}.json', 'w'))
def skin(m, R, D):
    """m: dict pos nrm joints weights; R, D (B,4) of one frame"""
    j, w = m['joints'], m['weights']; r = R[j]; d = D[j]; sg = np.where((r * r[:, :1]).sum(-1, keepdims=True) < 0, -1., 1.) * w[..., None]
    r = (r * sg).sum(1); d = (d * sg).sum(1); L = np.linalg.norm(r, axis=1, keepdims=True); r /= L; d /= L; t = 2 * qmul(d, qinv(r))[:, :3]
    return qrot(r, m['pos']) + t, qrot(r, m['nrm'])
# ---------------------------------------------------------------- IK
def ik2(a, l1, l2, target, pole):
    """two-bone IK: returns the middle joint and the reached end. pole = direction the middle joint bends to"""
    d = target - a; L = np.linalg.norm(d); Lc = min(max(L, abs(l1 - l2) * 1.001 + 1e-6), (l1 + l2) * .9995); u = d / max(L, 1e-9); x = (l1 * l1 - l2 * l2 + Lc * Lc) / (2 * Lc)
    h = np.sqrt(max(l1 * l1 - x * x, 0)); p = pole - u * (pole @ u); return a + u * x + norm(p) * h, a + u * Lc, L - Lc
# ---------------------------------------------------------------- files
def norm_w(joints, weights, n=4):
    """dense (V,B) weights or (joints, weights) -> 4 best"""
    W = weights; o = np.argsort(-W, 1)[:, :n]; w = np.take_along_axis(W, o, 1); w = np.where(w < .02, 0, w); w = w / w.sum(1, keepdims=True); return np.where(w > 0, o, 0).astype(np.uint8), w.astype(np.float32)
def save_mesh(id, lods):
    p = BUILD / 'mesh'; p.mkdir(parents=True, exist_ok=True); o = {}
    for k, m in enumerate(lods):
        n = len(m['pos']); assert m['tri'].max() < n and abs(m['weights'].sum(1) - 1).max() < 1e-4 and np.isfinite(m['pos']).all() and np.isfinite(m['nrm']).all(), k
        o |= {f'pos_{k}': m['pos'].astype('f4'), f'nrm_{k}': norm(m['nrm']).astype('f4'), f'uv_{k}': m['uv'].astype('f4'), f'joints_{k}': m['joints'].astype('u1'), f'weights_{k}': m['weights'].astype('f4'),
              f'zone_{k}': m['zone'].astype('u1'), f'ao_{k}': m['ao'].astype('f4'), f'tri_{k}': m['tri'].astype('i4')}
    np.savez_compressed(p / f'{id}.npz', **o)
def load_mesh(id):
    z = np.load(BUILD / 'mesh' / f'{id}.npz'); k = 0; out = []
    while f'pos_{k}' in z: out.append({n: z[f'{n}_{k}'] for n in ('pos', 'nrm', 'uv', 'joints', 'weights', 'zone', 'ao', 'tri')}); k += 1
    return out
def load_skel(id):
    d = json.load(open(BUILD / 'skel' / f'{id}.json')); return Skel([(n, None if p < 0 else d['bones'][p], r) for n, p, r in zip(d['bones'], d['parents'], d['rest'])])
def save_clip(id, name, rot, trans, loop, speed=0.):
    p = BUILD / 'clips' / id; p.mkdir(parents=True, exist_ok=True); np.savez_compressed(p / f'{name}.npz', rot=norm(rot).astype('f4'), trans=np.asarray(trans).astype('f4'), fps=30, loop=int(loop), speed=float(speed))
def load_clip(id, name): z = np.load(BUILD / 'clips' / id / f'{name}.npz'); return {k: z[k] for k in z.files}
# ---------------------------------------------------------------- mesh helpers
def vnormals(p, t):
    n = np.zeros_like(p); fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    for k in range(3): np.add.at(n, t[:, k], fn)
    return norm(n)
# ---------------------------------------------------------------- rasteriser
S2L = (np.arange(256) / 255.) ** 2.2
def lin(c): return (np.asarray(c, float) / 255.) ** 2.2
class Cam:
    """orthographic-ish camera with a long lens: az 0 looks at the face (from -z), 90 looks at the right side (+x)"""
    def __init__(s, az, el, center, height, w, h, persp=6.):
        a, e = np.radians(az), np.radians(el); s.d = V(np.sin(a) * np.cos(e), np.sin(e), -np.cos(a) * np.cos(e)); s.r = norm(np.cross(Y, s.d)) if abs(s.d[1]) < .999 else V(1, 0, 0); s.u = np.cross(s.d, s.r)
        s.c = np.asarray(center, float); s.k = h / height; s.w, s.h = w, h; s.dist = persp * height
    def __call__(s, p):
        q = p - s.c; z = q @ s.d; f = s.dist / (s.dist - z); return np.stack([s.w / 2 + (q @ s.r) * s.k * f, s.h / 2 - (q @ s.u) * s.k * f, z], -1)
def raster(cam, items, ss=2, bg=(196, 188, 178), ground=True, sun=(.5, .8, -.45)):
    """items: (pos, nrm, uv, tri, tex rgba uint8, tint(8,2,3) linear, zone, ao). returns BGR uint8"""
    W, H = cam.w * ss, cam.h * ss; zb = np.full((H, W), -1e9); col = np.zeros((H, W, 3)); col[:] = lin(bg)[::1]; L = norm(sun)
    if ground:
        yy = (np.arange(H) + .5) / ss; dv = cam.d
        if dv[1] > .02:  # ground plane y=0 with a 0.25 m grid
            xs = ((np.arange(W) + .5) / ss - cam.w / 2) / cam.k; ys = (cam.h / 2 - yy) / cam.k; o = cam.c + cam.r * xs[None, :, None] + cam.u * ys[:, None, None]; eye = cam.c + cam.d * cam.dist; dr = o - eye; t = -eye[1] / np.where(abs(dr[..., 1]) < 1e-9, -1e-9, dr[..., 1])
            g = eye + dr * t[..., None]; ok = (t > 0) & (t < 4); gc = np.where(((np.floor(g[..., 0] / .25) + np.floor(g[..., 2] / .25)) % 2)[..., None] > 0, .30, .34) * np.array([1, .97, .92]); col[ok] = gc[ok]
            zg = (g - cam.c) @ cam.d; zb[ok] = zg[ok] - 1e-3
            # flat shadow
            sh = np.zeros((H, W), np.uint8)
            for it in items:
                p = it[0]; q = p - L * (np.maximum(p[:, 1], 0) / L[1])[:, None]; s2 = cam(q)[:, :2] * ss; cv2.fillPoly(sh, [], 0)
                for tr in it[3]: cv2.fillConvexPoly(sh, np.round(s2[tr] * 8).astype(np.int32), 255, shift=3)
            sh = cv2.GaussianBlur(sh, (0, 0), 1.5 * ss) / 255.; col *= (1 - .55 * sh * ok)[..., None]
    for pos, nrm, uv, tri, tex, tint, zone, ao in items:
        sp = cam(pos); sx = sp[:, 0] * ss; sy = sp[:, 1] * ss; th, tw = tex.shape[:2]
        for t in tri:
            x, y = sx[t], sy[t]; ar = (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0])
            if ar >= -1e-9: continue  # back face (screen y is down)
            x0, x1 = max(int(np.floor(x.min())), 0), min(int(np.ceil(x.max())) + 1, W); y0, y1 = max(int(np.floor(y.min())), 0), min(int(np.ceil(y.max())) + 1, H)
            if x0 >= x1 or y0 >= y1: continue
            gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); b1 = ((gx - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (gy - y[0])) / ar; b2 = ((x[1] - x[0]) * (gy - y[0]) - (gx - x[0]) * (y[1] - y[0])) / ar; b0 = 1 - b1 - b2
            z = b0 * sp[t[0], 2] + b1 * sp[t[1], 2] + b2 * sp[t[2], 2]; m = (b0 >= 0) & (b1 >= 0) & (b2 >= 0) & (z > zb[y0:y1, x0:x1])
            if not m.any(): continue
            B = np.stack([b0[m], b1[m], b2[m]], -1); zb[y0:y1, x0:x1][m] = z[m]; u = B @ uv[t]; n = norm(B @ nrm[t]); a = B @ ao[t]
            tx = np.clip(u[:, 0] * tw - .5, 0, tw - 1.001); ty = np.clip(u[:, 1] * th - .5, 0, th - 1.001); ix, iy = tx.astype(int), ty.astype(int); fx, fy = (tx - ix)[:, None], (ty - iy)[:, None]
            ix1, iy1 = np.minimum(ix + 1, tw - 1), np.minimum(iy + 1, th - 1)
            s = (tex[iy, ix] * (1 - fx) + tex[iy, ix1] * fx) * (1 - fy) + (tex[iy1, ix] * (1 - fx) + tex[iy1, ix1] * fx) * fy
            tn = tint[zone[t[0]]]; c = lin(s[:, :3]) * (tn[1] + (tn[0] - tn[1]) * (s[:, 3:] / 255.)); nl = np.maximum(n @ L, 0); sky = .5 + .5 * n[:, 1]
            col[y0:y1, x0:x1][m] = c * ((nl * 1.05)[:, None] * np.array([1, .96, .88]) + (a * (.16 + .34 * sky))[:, None] * np.array([.9, .97, 1.08]))
    im = np.clip(col, 0, 1) ** (1 / 2.2) * 255; im = cv2.resize(im.astype(np.float32), (cam.w, cam.h), interpolation=cv2.INTER_AREA); return im[..., ::-1].clip(0, 255).astype(np.uint8)
def label(im, s, y=14): cv2.putText(im, s, (4, y), 0, .42, (0, 0, 0), 3, cv2.LINE_AA); cv2.putText(im, s, (4, y), 0, .42, (255, 255, 255), 1, cv2.LINE_AA); return im
def grid(ims, cols):
    h, w = ims[0].shape[:2]; r = (len(ims) + cols - 1) // cols; o = np.zeros((r * h, cols * w, 3), np.uint8)
    for i, a in enumerate(ims): o[i // cols * h:i // cols * h + h, i % cols * w:i % cols * w + w] = a
    return o
WHITE = np.ones((8, 2, 3))
def palette(z0main, z0second):
    p = WHITE.copy(); p[0, 0] = lin(z0main); p[0, 1] = lin(z0second); return p
