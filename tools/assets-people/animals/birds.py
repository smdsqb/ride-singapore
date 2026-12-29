"""Pigeon, house crow, common myna, little egret: made here from measurements (no third-party data): lofted bodies, feather-painted textures,
wings that fold by three bones a side (rotations and weights solved so that the open wing lands on the drawn folded shape).
  python birds.py mesh|anim|all <id> ..."""
import sys; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np, cv2
from scipy.optimize import least_squares
from core import *
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); gs = lambda x, c, s: np.exp(-((np.asarray(x) - c) / s) ** 2)
# stations: z, y, half width, half height, bone;  leg: hip, knee, ankle, toe joint;  wing: x, leading edge, trailing edge (chord along the body, + = back)
SP = {
 'pigeon': dict(pitch=20, body=[(-.119, .1795, .0, .0, 'head'), (-.099, .1835, .0055, .0058, 'head'), (-.088, .188, .0115, .0125, 'head'), (-.073, .189, .0142, .0155, 'head'), (-.0625, .174, .0145, .0165, 'neck2'), (-.057, .150, .0205, .0225, 'neck1'), (-.046, .126, .0325, .0330, 'body'), (-.020, .110, .0405, .0420, 'body'), (.022, .099, .0375, .0365, 'body'), (.062, .088, .0250, .0230, 'body'), (.092, .080, .0140, .0100, 'body')],
    neck=[(-.050, .138), (-.060, .160), (-.066, .180)], tail=dict(z0=.078, y0=.0845, len=.112, w0=.013, w1=.026, drop=6), sh=(.024, .028, -.030), span=.30, wx=[0, .055, .115, .175, .24, .30], le=[.005, -.012, -.030, -.016, .014, .060], te=[.085, .090, .092, .086, .084, .080],
    leg=dict(x=.017, hip=(.012, .098), knee=(-.018, .072), ank=(.016, .040), toe=(-.002, .006), r=(.0125, .0042, .0032), toes=.026, hind=.015), fold=(1, 1), eye=(-.080, .1925, .0030)),
 'crow': dict(pitch=22, body=[(-.172, .2265, .0, .0, 'head'), (-.128, .2375, .0070, .0098, 'head'), (-.114, .2445, .0145, .0160, 'head'), (-.093, .2450, .0185, .0195, 'head'), (-.077, .228, .0190, .0215, 'neck2'), (-.069, .200, .0250, .0280, 'neck1'), (-.054, .172, .0370, .0390, 'body'), (-.022, .150, .0460, .0490, 'body'), (.028, .134, .0430, .0420, 'body'), (.076, .117, .0290, .0265, 'body'), (.112, .104, .0170, .0125, 'body')],
    neck=[(-.060, .186), (-.074, .210), (-.084, .232)], tail=dict(z0=.096, y0=.109, len=.160, w0=.016, w1=.036, drop=3), sh=(.027, .034, -.036), span=.385, wx=[0, .075, .150, .225, .305, .385], le=[.0, -.016, -.038, -.032, -.010, .040], te=[.128, .136, .146, .150, .138, .100],
    leg=dict(x=.022, hip=(.014, .130), knee=(-.022, .100), ank=(.022, .062), toe=(-.002, .008), r=(.017, .0062, .0046), toes=.036, hind=.022), fold=(1.24, 1.22), eye=(-.108, .2505, .0036)),
 'myna': dict(pitch=30, body=[(-.079, .1445, .0, .0, 'head'), (-.0605, .1490, .0034, .0044, 'head'), (-.053, .1525, .0085, .0092, 'head'), (-.042, .1535, .0112, .0118, 'head'), (-.0335, .1440, .0118, .0130, 'neck2'), (-.0305, .1280, .0158, .0172, 'neck1'), (-.0230, .1100, .0220, .0230, 'body'), (-.007, .0950, .0262, .0275, 'body'), (.017, .0800, .0235, .0235, 'body'), (.038, .0650, .0155, .0150, 'body'), (.053, .0560, .0088, .0070, 'body')],
    neck=[(-.026, .118), (-.032, .133), (-.037, .1465)], tail=dict(z0=.045, y0=.0610, len=.078, w0=.008, w1=.017, drop=-4), sh=(.015, .017, -.018), span=.185, wx=[0, .035, .072, .110, .150, .185], le=[.0, -.008, -.018, -.013, .003, .032], te=[.056, .061, .064, .064, .060, .052],
    leg=dict(x=.012, hip=(.004, .082), knee=(-.014, .061), ank=(.013, .037), toe=(-.002, .005), r=(.0085, .0030, .0023), toes=.021, hind=.013), fold=(.62, .68), eye=(-.050, .1560, .0021)),
 'egret': dict(pitch=28, body=[(-.215, .528, .0, .0, 'head'), (-.128, .543, .0060, .0072, 'head'), (-.112, .5475, .0118, .0125, 'head'), (-.090, .5475, .0125, .0130, 'head'), (-.071, .528, .0098, .0115, 'neck4'), (-.064, .490, .0092, .0110, 'neck3'), (-.080, .440, .0105, .0125, 'neck2'), (-.098, .395, .0150, .0175, 'neck1'), (-.078, .345, .0300, .0360, 'body'), (-.030, .312, .0440, .0480, 'body'), (.035, .284, .0410, .0420, 'body'), (.090, .252, .0270, .0260, 'body'), (.126, .232, .0150, .0110, 'body')],
    neck=[(-.090, .368), (-.090, .418), (-.070, .465), (-.066, .510), (-.082, .540)], tail=dict(z0=.112, y0=.240, len=.085, w0=.014, w1=.026, drop=0), sh=(.026, .034, -.050), span=.45, wx=[0, .10, .20, .29, .375, .45], le=[.0, -.026, -.054, -.044, -.014, .040], te=[.160, .168, .170, .164, .146, .108],
    leg=dict(x=.021, hip=(.018, .275), knee=(-.028, .228), ank=(.030, .132), toe=(-.002, .010), r=(.0165, .0056, .0048), toes=.052, hind=.030), fold=(1.42, 1.18), eye=(-.112, .5515, .0036)),
}
FOLD = [((.0, .010), (.085, .014)), ((-.010, -.004), (.100, .008)), ((-.016, -.030), (.112, -.002)), ((.014, -.045), (.126, -.010)), ((.080, -.043), (.150, -.018)), ((.150, -.033), (.174, -.026))]
RECT = dict(body=(0, 0, 256, 92), wtop=(0, 94, 196, 82), wbot=(0, 178, 196, 78), ttop=(200, 94, 54, 60), tbot=(200, 156, 54, 44), leg=(200, 202, 54, 24), foot=(200, 228, 54, 26)); SS = 4
class Bird:
    def __init__(s, id):
        s.id = id; s.d = SP[id]; d = s.d; th = np.radians(d['pitch']); s.a = V(0, -np.sin(th), np.cos(th)); s.u = V(0, np.cos(th), np.sin(th)); s.st = np.array([b[:4] for b in d['body']]); s.nk = len(d['neck']) - 1
        nb = [('body', None, V(0, *s._mid()))]; [nb.append((f'neck{i + 1}', f'neck{i}' if i else 'body', V(0, n[1], n[0]))) for i, n in enumerate(d['neck'][:-1])]; nb.append(('head', f'neck{s.nk}', V(0, d['neck'][-1][1], d['neck'][-1][0]))); t = d['tail']; nb.append(('tail', 'body', V(0, t['y0'], t['z0'] - .004)))
        s.S = s.sh_point(); W = d['wx']; L = d['le']
        for S_, k in (('L', -1), ('R', 1)): nb += [(n + S_, p + (S_ if p != 'body' else ''), s.wpt(W[i], L[i] + (.012 if i else .02) * d['span'] / .3) * V(k, 1, 1)) for n, p, i in (('wingA', 'body', 0), ('wingB', 'wingA', 1), ('wingC', 'wingB', 2))]
        l = d['leg']
        for S_, k in (('L', -1), ('R', 1)): nb += [(n + S_, p + (S_ if p != 'body' else ''), V(l['x'] * k, l[q][1], l[q][0])) for n, p, q in (('thigh', 'body', 'hip'), ('shin', 'thigh', 'knee'), ('tars', 'shin', 'ank'), ('toes', 'tars', 'toe'))]
        s.sk = Skel(nb); s.ix = s.sk.ix
    def _mid(s): b = [q for q in s.d['body'] if q[4] == 'body']; return b[1][1], b[1][0]
    def sh_point(s):
        x, up, bk = s.d['sh']; b = [q for q in s.d['body'] if q[4] == 'body'][1]; return V(x, b[1], b[0]) + s.u * up + s.a * bk
    def wpt(s, x, c, up=0.): return s.S + V(1, 0, 0) * x + s.a * c + s.u * up
    # ------------------------------------------------ body loft
    def ring(s, i, K, ph0=0.):
        st = s.st; z, y, w, h = st[i]; p = st[max(i - 1, 0)]; n = st[min(i + 1, len(st) - 1)]; t = norm(V(0, n[1] - p[1], n[0] - p[0])); up = np.cross(t, X); up = up if up[1] > -.2 else -up
        ph = np.arange(K) * 2 * np.pi / K + ph0; flat = .90 if 6 <= i else 1.; return V(0, y, z) + np.outer(np.sin(ph) * w, X) + np.outer(np.cos(ph) * h * np.where(np.cos(ph) < 0, 1.06, flat), up), ph
    def body(s, lod):
        n = len(s.st); eg = n > 11; idx, KS = {0: (list(range(n)), [1, 4] + [6] * (6 if eg else 4) + [8] * (n - 9 if eg else n - 7) + [4]), 1: ([0, 1, 3, 5, 8, 10, 12] if eg else [0, 1, 3, 5, 7, 9, 10], [1, 3, 4, 4, 6, 5, 3] if not eg else [1, 3, 4, 3, 6, 5, 3])}[lod]; KS = KS[:len(idx)]; KS[-1] = 4 if lod == 0 else 3
        P, U, T, J, off, sc = [], [], [], [], [], s.scoord()
        for i, K in zip(idx, KS):
            r, ph = s.ring(i, K); off.append((len(P), K)); [(P.append(r[k]), U.append((sc[i], np.pi - abs(np.pi - ph[k]))), J.append(s.d['body'][i][4])) for k in range(K)]
        for (a, Ka), (b, Kb) in zip(off[:-1], off[1:]): T += zipper(a, Ka, b, Kb)
        a, K = off[-1]; T += [[a, a + k, a + k + 1] for k in range(1, K - 1)]; return np.array(P), np.array(U), T, J
    def scoord(s):  # position along the body strip: the head gets more room than its length
        d = np.r_[0, np.cumsum(np.hypot(np.diff(s.st[:, 0]), np.diff(s.st[:, 1])) * np.where([q[4] == 'head' for q in s.d['body'][1:]], 1.9, 1.) + .004)]; return d / d[-1]
def zipper(a, Ka, b, Kb):
    if Ka == 1: return [[a, b + (k + 1) % Kb, b + k] for k in range(Kb)]
    T, i, j = [], 0, 0
    while i < Ka or j < Kb:
        if j >= Kb or (i < Ka and (i + 1) / Ka <= (j + 1) / Kb + 1e-9 and (i + 1) / Ka < (j + 1) / Kb + .001 and (i + .5) / Ka <= (j + .5) / Kb): T.append([a + i % Ka, a + (i + 1) % Ka, b + j % Kb]); i += 1
        else: T.append([a + i % Ka, b + (j + 1) % Kb, b + j % Kb]); j += 1
    return T
def orient(P, T, centre):
    T = np.array(T); c = P[T].mean(1); n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); f = ((c - centre(c)) * n).sum(1) < 0; T[f] = T[f][:, ::-1]; return T
# ------------------------------------------------------------------------------------------------ folding: find 3 rotations and the weights
def rotvec(v): a = np.linalg.norm(v); return np.append(v / max(a, 1e-9) * np.sin(a / 2), np.cos(a / 2))
def body_x(b, Zp, Up):
    """half width of the body at body-frame coordinates (relative to the shoulder)"""
    st = np.array([q[:4] for q in b.d['body'] if q[4] == 'body']); pt = np.stack([0 * st[:, 0], st[:, 1], st[:, 0]], 1); bz, by = (pt - b.S) @ b.a, (pt - b.S) @ b.u; o = np.argsort(bz); w, h, c = np.interp(Zp, bz[o], st[o, 2]), np.interp(Zp, bz[o], st[o, 3]), np.interp(Zp, bz[o], by[o]); return w * np.sqrt(np.clip(1 - ((Up - c) / (h * 1.12)) ** 2, .02, 1))
def solve_fold(b):
    d = b.d; n = 6; G = np.zeros((n, 3, 3)); Tg = np.zeros((n, 3, 3)); fz, fu = d['fold']; k = d['span'] / .3
    for i in range(n):
        for r, t in enumerate((0, .5, 1)):
            G[i, r] = b.wpt(d['wx'][i], d['le'][i] + (d['te'][i] - d['le'][i]) * t, camber(t, i) * k * .5); a, e = np.array(FOLD[i][0]), np.array(FOLD[i][1]); z, u = (a + (e - a) * t) * (fz, fu); Tg[i, r] = b.wpt(0, z, u); Tg[i, r, 0] = max(body_x(b, z, u) + .0045 * k + .002 * k * np.sin(np.pi * t), .008 * k + .010 * k * (1 - t) * (z < .1 * fz))
    J = [b.sk.rest[b.ix[q]] for q in ('wingAR', 'wingBR', 'wingCR')]; pr = np.zeros((n, 3, 4)); x = np.array(d['wx']) / d['wx'][-1]
    for i in range(n):
        for r in range(3): pr[i, r] = {0: (.45, .55, 0, 0), 1: (.05, .60, .35, 0), 2: (0, .10, .55, .35), 3: (0, 0, .15, .85), 4: (0, 0, 0, 1), 5: (0, 0, 0, 1)}[i]
    G_, T_, P_ = G.reshape(-1, 3), Tg.reshape(-1, 3), pr.reshape(-1, 4)
    def xf(v):
        R = [rotvec(v[3 * i:3 * i + 3]) for i in range(3)]; p1 = J[0]; p2 = p1 + qrot(R[0], J[1] - J[0]); p3 = p2 + qrot(R[1], J[2] - J[1]); return R, [p1, p2, p3]
    def lbs(v, W): R, p = xf(v); Q = np.stack([QI] + R); tr = np.stack([V(0, 0, 0)] + [p[i] - qrot(R[i], J[i]) for i in range(3)]); du = .5 * qmul(np.c_[tr, np.zeros(4)], Q); m = dict(pos=G_, nrm=np.tile(b.u, (18, 1)), joints=np.tile(np.arange(4), (18, 1)), weights=W); return skin(m, Q, du)
    def wts(v): e = np.exp(np.clip(v[9:].reshape(18, 4), -12, 12)); return e / e.sum(1, keepdims=True)
    best = None; lam = .010 * k; ws = np.array([1., 1., 1.] * 6)
    for g in ([0, 0, -1.2, 0, -.6, -.8, 0, -1.4, -.4], [.4, -1.0, -1.0, 0, 1.0, -1.0, 0, -1.6, 0], [0, -.4, -1.2, .4, .4, -1.2, 0, -1.6, -1.0], [0, -.8, -.8, 0, .6, -1.0, .3, -1.2, -.8], [.5, .3, -1.4, .3, -.4, -1.4, .8, -1.2, -1.0]):
        x0 = np.r_[g, np.log(P_ + .02).ravel()]
        def res(v):
            W = wts(v); q, nn = lbs(v, W); Q = np.stack([QI] + [rotvec(v[3 * i:3 * i + 3]) for i in range(3)]); dt = (Q @ Q.T)[np.triu_indices(4, 1)]; tn = norm(q[:, 1:] * 0 + 0 if False else np.stack([np.ones(18), 0 * W[:, 0], 0 * W[:, 0]], 1)); return np.r_[(q - T_).ravel(), lam * (W - P_).ravel(), .012 * k * np.maximum(.25 - (nn * tn).sum(1), 0), .002 * k * v[:9], .25 * k * np.maximum(.12 - dt, 0)]  # the last term keeps all bones within half a turn of each other: no sign flips in the shader
        r = least_squares(res, x0, max_nfev=120)
        if best is None or r.cost < best.cost: best = r
    W = wts(best.x); R, _ = xf(best.x); q, _ = lbs(best.x, W); W = np.where(W < .04, 0, W); W /= W.sum(1, keepdims=True); q, _ = lbs(best.x, W); e = np.linalg.norm(q - T_, axis=1); print(f'{b.id}: folded wing off the drawn shape by {e.mean() * 1000:.1f} mm on average, {e.max() * 1000:.1f} mm at most'); return R, W.reshape(n, 3, 4), G
def camber(t, i): return (.010 * np.sin(np.pi * min(t * 1.25, 1)) + (.006 if t == 0 else 0) - .010 * t) * (1 - .12 * i)
# ------------------------------------------------------------------------------------------------ mesh
def build(id):
    b = Bird(id); d = b.d; k = d['span'] / .3; R, W, G = solve_fold(b); lods = []; sc = lambda r, u, v: np.stack([(RECT[r][0] + 1.5 + np.asarray(u) * (RECT[r][2] - 3)) / 256, (RECT[r][1] + 1.5 + np.asarray(v) * (RECT[r][3] - 3)) / 256], -1); bx = b.ix
    zmin, zmax = min(d['le']), max(d['te'])
    for lod in range(3):
        o = dict(pos=[], nrm=[], uv=[], W=[], ao=[], tri=[]); B = len(b.sk.names)
        def add(P, N, U, w, T, ao): n0 = sum(len(q) for q in o['pos']); [o[a].append(np.asarray(v, float)) for a, v in zip(('pos', 'nrm', 'uv', 'W', 'ao'), (P, N, U, w, np.broadcast_to(ao, len(P))))]; o['tri'].append(np.asarray(T, int) + n0)
        one = lambda n, *bw: np.stack([np.eye(B)[bx[q]] * f for q, f in bw]).sum(0)[None].repeat(n, 0)
        # body
        if lod < 2:
            P, U, T, J = b.body(lod); cl = np.stack([0 * b.st[:, 0], b.st[:, 1], b.st[:, 0]], 1); T = orient(P, T, lambda c: cl[np.linalg.norm(c[:, None] - cl[None], axis=-1).argmin(1)] * V(1, 1, 1)); N = vnormals(P, T); w = np.zeros((len(P), B)); order = [q[4] for q in d['body']]
            for i, n in enumerate(J): w[i, bx[n]] = 1
            # soften the joints of the neck
            chain = ['body'] + [f'neck{i + 1}' for i in range(b.nk)] + ['head']; jp = b.sk.rest[[bx[c] for c in chain[1:]]]
            for i in range(len(P)):
                if J[i].startswith('neck'): c = chain.index(J[i]); w[i] = 0; w[i, bx[J[i]]] = .6; w[i, bx[chain[c - 1]]] = .4
            sel = [i for i in range(len(P)) if J[i] == 'body' and U[i][0] <= b.scoord()[[q[4] for q in d['body']].index('body')] + 1e-6]
            for i in sel: w[i, bx['neck1']] = .35; w[i, bx['body']] = .65
            add(P, N, sc('body', U[:, 0], U[:, 1] / np.pi), w, T, .72 + .28 * ss(-.8, .4, N[:, 1]))
        else:
            st = b.st; q = lambda i, a, e: V(e * st[i, 2], st[i, 1] + a * st[i, 3], st[i, 0]); m = 8 if len(st) <= 11 else 9; t = d['tail']; hd = 3; tip = V(0, st[1, 1], st[1, 0]); end = V(0, t['y0'], t['z0'] + t['len'] * .8); P = np.array([tip, q(m, 1.1, 0), q(m, -.7, 1.15), q(m, -.7, -1.15), end]); T = orient(P, [[0, 1, 2], [0, 2, 3], [0, 3, 1], [4, 2, 1], [4, 3, 2], [4, 1, 3]], lambda c: np.tile(V(0, st[m, 1], st[m, 0]), (len(c), 1))); s_ = b.scoord(); w = np.zeros((5, B)); w[0, bx['head']] = 1; w[1:4, bx['body']] = 1; w[4, bx['tail']] = 1
            add(P, vnormals(P, T), sc('body', [s_[2], s_[m], s_[m], s_[m], .97], [.35, .06, .7, .7, .1]), w, T, [1, 1, .8, .8, 1])
        # tail
        t = d['tail']; dr = np.radians(-d['pitch'] - t['drop']) if False else np.radians(d['pitch'] - t['drop']); ax = V(0, -np.sin(dr), np.cos(dr)); up = V(0, np.cos(dr), np.sin(dr)); o0 = V(0, t['y0'], t['z0'])
        if lod < 2:
            rows = [(0, t['w0'], .10), (.55, (t['w0'] + t['w1']) / 2, .55), (1, t['w1'], 1)] if lod == 0 else [(0, t['w0'], .1), (1, t['w1'], 1)]
            for sg, rn in ((1, 'ttop'), (-1, 'tbot')):
                P = np.array([o0 + ax * t['len'] * f + X * w_ * e + up * (.0022 * k * sg * (1 - .7 * f)) - up * (.10 * t['w1'] * abs(e) * f) for f, w_, _ in rows for e in (-1, 1)]); U = np.array([(.5 + e * .5 * w_ / t['w1'], v_) for f, w_, v_ in rows for e in (-1, 1)]); T = [q for i in range(len(rows) - 1) for q in ([2 * i, 2 * i + 1, 2 * i + 3], [2 * i, 2 * i + 3, 2 * i + 2])]; T = np.array(T); fn = np.cross(P[T[0, 1]] - P[T[0, 0]], P[T[0, 2]] - P[T[0, 0]]); T = T if fn @ up * sg > 0 else T[:, ::-1]; add(P, np.tile(up * sg, (len(P), 1)), sc(rn, U[:, 0], U[:, 1]), one(len(P), ('tail', 1)), T, 1 if sg > 0 else .75)
        # wings
        si = {0: [0, 1, 2, 3, 4, 5], 1: [0, 2, 5], 2: [0, 2, 5]}[lod]; ri = {0: [0, 1, 2], 1: [0, 2], 2: [0, 2]}[lod]
        for S_, kx in (('L', -1), ('R', 1)):
            bn = ['body'] + [f'wing{c}{S_}' for c in 'ABC']; tn = []
            for sg, rn in ((1, 'wtop'), (-1, 'wbot')):
                P, U, w = [], [], []
                for i in si:
                    for r in ri:
                        t_ = r / 2; q = G[i, r] + b.u * sg * k * (.0035 if r == 1 else .0008) * (1 - .15 * i) * (1 if lod == 0 else .5); P.append(q * V(kx, 1, 1)); U.append((d['wx'][i] / d['span'], (d['le'][i] + (d['te'][i] - d['le'][i]) * t_ - zmin) / (zmax - zmin))); v = np.zeros(B); [v.__setitem__(bx[n], v[bx[n]] + f) for n, f in zip(bn, W[i, r])]; w.append(v)
                P = np.array(P); U = np.array(U); m = len(ri); T = []
                for i in range(len(si) - 1):
                    for r in range(m - 1): a, e, c, g = i * m + r, i * m + r + 1, (i + 1) * m + r, (i + 1) * m + r + 1; T += [[a, c, g], [a, g, e]] if lod < 2 or i == 0 else [[a, c, e]]
                if lod == 2: T = [[0, 4, 5], [0, 5, 1]] if False else [[0, 2, 1], [2, 5, 3], [1, 2, 3]][:2] if False else [[0, 2, 4], [0, 4, 1]]
                T = np.array(T)
                if lod == 2: T = np.array([[0, 2, 1], [2, 4, 1]])  # shoulder-wrist-root, wrist-tip-root
                fn = np.cross(P[T[0, 1]] - P[T[0, 0]], P[T[0, 2]] - P[T[0, 0]]); T = T if (fn @ b.u) * sg > 0 else T[:, ::-1]; N = vnormals(P, T) if lod == 0 else np.tile(b.u * sg, (len(P), 1)); add(P, N, sc(rn, U[:, 0], U[:, 1]), np.array(w), T, 1. if sg > 0 else .8)
        # legs
        l = d['leg']
        if lod < 2:
            for S_, kx in (('L', -1), ('R', 1)):
                j = [b.sk.rest[bx[n + S_]] for n in ('thigh', 'shin', 'tars', 'toes')]; K = 3 if lod == 0 else 2; top = j[1] * .55 + j[0] * .45; pts = [(top, l['r'][0], ('thigh', .5), ('shin', .5)), (j[2], l['r'][1], ('shin', .5), ('tars', .5)), (j[3] + V(0, .001, 0), l['r'][2], ('tars', .5), ('toes', .5))]; pts = pts if lod == 0 else [pts[0], pts[2]]; P, U, w, T = [], [], [], []
                for i, (c, r, w1, w2) in enumerate(pts):
                    for q in range(3): a = 2 * np.pi * q / 3 + np.pi / 6; P.append(c + V(np.cos(a) * r, 0, np.sin(a) * r)); U.append((i / 2 if lod == 0 else i, q / 2)); w.append(one(1, (w1[0] + S_, w1[1]), (w2[0] + S_, w2[1]))[0])
                for i in range(len(pts) - 1):
                    for q in range(3): a, e, c, g = i * 3 + q, i * 3 + (q + 1) % 3, i * 3 + 3 + q, i * 3 + 3 + (q + 1) % 3; T += [[a, c, g], [a, g, e]] if lod == 0 else [[a, c, g]][:1] + ([[a, g, e]] if q == 0 else [])
                P = np.array(P); T = orient(P, T, lambda c: np.stack([np.full(len(c), j[2][0]), c[:, 1], np.interp(-c[:, 1], [-top[1], -j[2][1], -j[3][1]], [top[2], j[2][2], j[3][2]]) if lod == 0 else np.interp(c[:, 1], [j[3][1], top[1]], [j[3][2], top[2]])], 1)); add(P, vnormals(P, T), sc('leg', np.array(U)[:, 0], np.array(U)[:, 1]), np.array(w), T, .8)
                if lod == 0:  # toes: three forward, one back, seen from above
                    c = j[3] * V(1, 0, 1); f = l['toes']; wd = l['r'][2] * 1.05; P, U, T = [], [], []
                    for a, L_ in ((0, 1.), (-32, .86), (34, .86), (180, l['hind'] / f)):
                        e = V(np.sin(np.radians(a)), 0, -np.cos(np.radians(a))); sd = V(e[2], 0, -e[0]); n0 = len(P); P += [c + sd * wd + V(0, .0035 * k, 0), c - sd * wd + V(0, .0035 * k, 0), c + e * f * L_ + V(0, .0006, 0)]; U += [(0, .2), (0, .8), (1, .5)]; T.append([n0, n0 + 1, n0 + 2])
                    P = np.array(P); T = np.array(T); fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T[fn[:, 1] < 0] = T[fn[:, 1] < 0][:, ::-1]; add(P, np.tile(Y, (len(P), 1)), sc('foot', np.array(U)[:, 0], np.array(U)[:, 1]), one(len(P), ('toes' + S_, 1)), T, .9)
        m = {a: np.concatenate(v) for a, v in o.items()}; J_, w4 = norm_w(None, m.pop('W')); m |= dict(joints=J_, weights=w4, zone=np.full(len(m['pos']), 7)); lods.append(m); print(id, 'lod', lod, 'tris', len(m['tri']), 'verts', len(m['pos']))
    save_mesh(id, lods); b.sk.save(id); np.savez(BUILD / 'mesh' / f'.fold_{id}.npz', R=np.stack(R)); import birdpaint; (BUILD / 'tex').mkdir(exist_ok=True); cv2.imwrite(str(BUILD / f'tex/{id}.png'), birdpaint.paint(b, RECT))
if __name__ == '__main__':
    mode = sys.argv[1]; ids = sys.argv[2:] or list(SP)
    for id in ids:
        if mode in ('mesh', 'all'): build(id)
        if mode in ('anim', 'all'): import birdanim; birdanim.run(Bird(id))
