"""Folds of MakeHuman's clothes: their normal maps turned back into heights, for the shape of the mesh and for the painted light."""
import glob, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
import mh
N = 1024
_h = {}
def height(rel):
    """height in pixels of a 1024 map (metres = this * metres per uv / 1024), without what is wider than a hand; None when there is no map"""
    if rel in _h: return _h[rel]
    f = mh.CACHE + '/fold_' + rel.replace('/', '__') + '.npy'
    if not os.path.exists(f):
        q = glob.glob(f'{mh.ROOT}/packs/{rel}*_normal.png')
        if not q: _h[rel] = None; return None
        a = np.asarray(Image.open(q[0]).convert('RGB').resize((N, N), Image.BOX), np.float32) / 255 * 2 - 1; l = np.linalg.norm(a, axis=2); bad = (l < .75) | (l > 1.3) | (a[..., 2] < .35); a[bad] = (0, 0, 1); gx = -a[..., 0] / a[..., 2]
        sf = lambda q: gaussian_filter(q, 3); gx_ = sf(gx); k = lambda g: ((np.gradient(gx_, axis=0) - np.gradient(sf(g), axis=1)) ** 2).mean() ** .5; up = a[..., 1] / a[..., 2]; gy = up if k(up) < k(-up) else -up; print('folds', rel, 'green points', 'up' if gy is up else 'down', 'curl %.4f / %.4f' % (k(up), k(-up)), flush=True)   # the right sign is the one that belongs to a surface
        fx, fy = np.fft.fftfreq(N)[None] * 2j * np.pi, np.fft.fftfreq(N)[:, None] * 2j * np.pi; d = (fx * np.conj(fx) + fy * np.conj(fy)).real; d[0, 0] = 1; h = np.fft.ifft2((np.conj(fx) * np.fft.fft2(gx) + np.conj(fy) * np.fft.fft2(gy)) / d).real; h -= gaussian_filter(h, 34); np.save(f, h.astype(np.float32))
    _h[rel] = np.load(f); return _h[rel]
_f = {}
def fine(rel):
    """the narrow part (seams, creases up to 2 cm), in standard deviations"""
    if rel not in _f:
        h = height(rel)
        if h is None: _f[rel] = None
        else: q = h - gaussian_filter(h, 7); _f[rel] = np.clip(q / max(q[np.abs(q) > 1e-3].std(), 1e-6), -3, 3)[..., None]
    return _f[rel]
def look(a, uv):
    H, W = a.shape[:2]; x = (uv[:, 0] % 1.00001) * W - .5; y = (1 - uv[:, 1] % 1.00001) * H - .5; i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - i, y - j; g = lambda p, q: a[np.clip(q, 0, H - 1), np.clip(p, 0, W - 1)].reshape(-1)
    return (g(i, j) * (1 - fx) + g(i + 1, j) * fx) * (1 - fy) + (g(i, j + 1) * (1 - fx) + g(i + 1, j + 1) * fx) * fy
def weld(v): return np.unique(np.round(v * 20000).astype(np.int64), axis=0, return_inverse=True)[1].ravel()
def mean(w, x): n = np.bincount(w); return np.stack([np.bincount(w, c) / n for c in x.reshape(len(x), -1).T], 1)[w]
def normals(g):
    """vertex normals across uv seams"""
    n = g.normals(); m = np.cross(g.v[g.t[:, 1]] - g.v[g.t[:, 0]], g.v[g.t[:, 2]] - g.v[g.t[:, 0]]); r = np.zeros_like(g.v); [np.add.at(r, g.t[:, i], m) for i in range(3)]; r = mean(weld(g.v), r); l = np.linalg.norm(r, axis=1, keepdims=True); return np.where(l > 1e-12, r / np.maximum(l, 1e-12), n)
def rim(g):
    """distance of every vertex to the open edges of the cloth (seams of the uv map are closed)"""
    w = weld(g.v); e = np.sort(w[g.t[:, [0, 1, 1, 2, 2, 0]]].reshape(-1, 2), 1); e, c = np.unique(e, axis=0, return_counts=True); b = np.isin(w, e[c == 1].ravel()); return cKDTree(g.v[b]).query(g.v)[0] if b.any() else np.full(len(g.v), 9.)
def press(g, rel, gain=1., n=1, top=.011, more=None):
    """gives the mesh the folds that its normal map promises; channel `lit`: how much more a spot looks up than the plain garment"""
    H = height(rel); g = g.split(n)
    if H is None:
        if more is None: g.ch['lit'] = np.zeros((len(g.v), 1)); return g
        return bend(g, more(g))
    a = g.v[g.t]; u = g.ch['uv'][g.t]; a3 = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1).sum(); e, f = u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]; a2 = np.abs(e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]).sum(); s = np.sqrt(a3 / a2) / N
    w = weld(g.v); h = mean(w, look(H, g.ch['uv'])[:, None])[:, 0] * s * gain; h = top * np.tanh((h if more is None else h * more.keep(g) + more(g)) / top); d = np.clip((rim(g) - .005) / .025, 0, 1); h = h * (.10 + .90 * d * d * (3 - 2 * d)); m = normals(g);   # a hem is two layers of cloth: hardly any folds there, or one comes through the other
    g.v = g.v + m * (h + .25 * h.std())[:, None]; g.ch['lit'] = (normals(g)[:, 1] - m[:, 1])[:, None]; g.ch['fold'] = h[:, None]
    print('  pressed', rel.split('/')[-1], 'metres per uv %.2f' % (s * N), 'folds sd %.1f mm, most %.1f mm' % (h.std() * 1e3, np.abs(h).max() * 1e3), len(g.t), flush=True); return g
def bend(g, h):
    """moves the cloth by h along its normals and notes how its light changes"""
    m = normals(g); g.v = g.v + m * h[:, None]; g.ch['lit'] = (normals(g)[:, 1] - m[:, 1])[:, None]; g.ch['fold'] = h[:, None]; return g
class Creases:
    """What wearing does to cloth and no map holds: puffs with sharp valleys between them at elbow, armpit, waist and knee, soft pipes towards a loose hem.
    J: joints in the pose in which clothes are made (arms 45 degrees out); k: strength; waist, hem, legs: which parts take part. Metres."""
    def __init__(s, J, k=1., waist=1., pipes=1., seed=0, size=1.): s.J, s.k, s.waist, s.pipes, s.seed, s.size = J, k, waist, pipes, seed, size
    def keep(s, g): y = g.v[:, 1]; t = np.clip((y - s.J[4, 1] + .055) / .035, 0, 1); near = np.abs(g.v[:, 0]) < .11; return 1 - near * t * t * (3 - 2 * t)   # a collar is two layers thick: folds would push one through the other
    def __call__(s, g):
        J, v, n = s.J, g.v, normals(g); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G_ = lambda x, w: np.exp(-(x / w) ** 2); puff = lambda a, b, q: 2.2 * np.abs(vn(a + 50, b + 50, s.seed + q)) - .62; h = np.zeros(len(v)); front = sm(-.35, .6, -n[:, 2])
        arm = g.W[:, 6:20].sum(1); arm_ = g.W[:, 7:13].sum(1) + g.W[:, 14:20].sum(1)
        for a, e, w in ((7, 9, 11), (14, 16, 18)):
            d = J[w] - J[a]; L = np.linalg.norm(d); d = d / L; q = v - J[a]; t = q @ d; te = (J[e] - J[a]) @ d; b1 = np.array([0, 0, -1.]) - d * -d[2]; b1 /= np.linalg.norm(b1); b2 = np.cross(d, b1); an = np.arctan2(q @ b2, q @ b1); ro = 1.2 * np.sin(an) + .5 * np.cos(an); side = (np.sign(v[:, 0]) == np.sign(J[a][0])) * sm(.2, .6, arm_)
            h += side * (.0052 * G_(t - te, .075) * (.30 + .70 * front) * puff((t + .010 * np.sin(an + .6)) / (.021 * s.size), ro * .85 / s.size, 1) + .0026 * sm(te + .02, te + .16, t) * puff(t / (.030 * s.size) + .5 * np.sin(an), ro * .9 / s.size, 2) + .0030 * G_(t - .05, .07) * puff(t / (.026 * s.size) + .7 * np.cos(an), ro * .9 / s.size, 3))
        tr = 1 - sm(.15, .5, arm); th = np.arctan2(v[:, 0], -(v[:, 2] - J[2, 2])); y = v[:, 1]; hip = J[1, 1]
        if s.waist: h += tr * s.waist * .0038 * G_(y - hip - .075, .070) * (.45 + .55 * np.abs(np.sin(th)) + .35 * (np.cos(th) < 0)) * puff((y + .012 * np.sin(2 * th + .4)) / (.030 * s.size), (v[:, 0] * 10 + v[:, 2] * 7) / s.size, 4)
        for sd in (7, 14): q = v - (J[sd] - [0, .10, 0]); r = np.linalg.norm(q, axis=1); h += tr * .0026 * G_(r, .10) * puff(np.arctan2(q[:, 1], -q[:, 0] * np.sign(J[sd][0])) * 3.2, r / .06, 5)
        leg = g.W[:, 20:28].sum(1)
        if s.pipes: h += tr * s.pipes * .0036 * sm(J[2, 1] + .02, hip - .06, y) * (1 - sm(.6, .9, leg) * (s.pipes < .5)) * vn(v[:, 0] * 23 + 30, v[:, 2] * 23 + y * 2.2 + 9, s.seed + 6)
        return np.clip(h * s.k * s.keep(g), -.006, .009)
class LegCreases(Creases):
    """trousers: behind the knee, at the groin, and piled up on the shoe"""
    def keep(s, g): return np.ones(len(g.v))
    def __call__(s, g):
        J, v, n = s.J, g.v, normals(g); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); G_ = lambda x, w: np.exp(-(x / w) ** 2); puff = lambda a, b, q: 2.2 * np.abs(vn(a + 50, b + 50, s.seed + q)) - .62; y = v[:, 1]; sd = np.where(v[:, 0] > 0, 24, 20); an = np.arctan2(v[:, 0] - J[sd + 1, 0], -(v[:, 2] - J[sd + 1, 2])); ro = 1.2 * np.sin(an) + .5 * np.cos(an) + .37 * (v[:, 0] > 0); back = sm(-.3, .6, n[:, 2]); yk, ya, yh = J[21, 1], J[22, 1], J[20, 1]
        h = .0046 * G_(y - yk - .01, .075) * (.30 + .70 * back) * puff((y + .010 * np.cos(an)) / .026, ro * .9, 1) + .0030 * G_(y - yh + .05, .07) * (1 - .6 * back) * puff((y - .35 * np.abs(v[:, 0])) / .028, ro, 2) + .0042 * sm(ya + .20, ya + .03, y) * (.45 + .55 * (1 - back)) * puff((y + .012 * np.sin(an)) / .024, ro * .8, 3) + .0016 * sm(ya + .1, yk, y) * vn(ro * 2 + 9, y * 5 + 9, s.seed + 7); return np.clip(h * s.k, -.005, .008)
def vn(u, v, seed=0):
    """smooth noise, one cell per unit, -1..1"""
    r = np.random.RandomState(seed).rand(64, 64) * 2 - 1; i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u - i, v - j; f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); a = lambda p, q: r[p % 64, q % 64]; return (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - g) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * g
