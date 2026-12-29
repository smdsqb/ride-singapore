"""Recorded motion -> loops on the common skeletons. Sources: ACCAD Open Motion Project (CC BY 3.0), 100STYLE (CC BY 4.0).
Everything is kept as global rotations q (F,32,4) relative to the bind pose, and the position p of the hips."""
import json, os, sys
import numpy as np
import mh, bvh
from body import *
from scipy.ndimage import gaussian_filter1d

M = mh.ROOT + '/mocap/'
ACC = dict(hips='Hips', spine1='Spine', spine2='Spine1', chest='Spine1', neck='Neck', head='Head', clavi='Shoulder', uparm='Arm', fore='ForeArm', hand='Hand', thigh='UpLeg', shin='Leg', foot='Foot', toe='ToeBase')
STY = dict(hips='Hips', spine1='Chest2', spine2='Chest3', chest='Chest4', neck='Neck', head='Head', clavi='Collar', uparm='Shoulder', fore='Elbow', hand='Wrist', thigh='Hip', shin='Knee', foot='Ankle', toe='Toe')
Y180 = np.array([-1, 1, -1, 1.])
def path(n): return M + (f'accad/{n.split("_")[0]}/{n}.bvh' if n[:4] in ('Male', 'Fema') else f'100style/100STYLE/{n.rsplit("_", 1)[0]}/{n}.bvh')
STAND = dict(Female1=('Female1_A01_Stand', 10, 80), Male1=('Male1_A1_Stand', 10, 130), Male2=('Male2_A1_Stand', 5, 110), STY=('Neutral_ID', 240, 790))
_c = {}
def src(name):
    if name in _c: return _c[name]
    f = path(name); b = bvh.load(f, 1); step = max(1, int(round(1 / 30 / b['dt']))) ; b['R'], b['P'] = b['R'][::step], b['P'][::step]; b['dt'] *= step
    sty = '100style' in f; m = STY if sty else ACC; idx = {}
    for i, n in enumerate(BONES[:28]):
        s = n[-1] if n[-1] in 'LR' else ''; k = n[:-1] if s else n
        if k in m: idx[i] = b['names'].index(({'L': 'Left', 'R': 'Right', '': ''}[s]) + m[k])
    b['idx'] = idx; b['actor'] = 'STY' if sty else name.split('_')[0]; b['R'] = b['R'] * Y180; b['P'] = b['P'] * np.array([-1, 1, -1]); b['off'] = b['off'] * np.array([-1, 1, -1]) * .01
    a, c = idx[20], idx[24]; pos = lambda j: b['off'][j] + (pos(b['par'][j]) if b['par'][j] >= 0 else -b['off'][j]); lr = pos(c) - pos(a); r = np.arctan2(-lr[2], lr[0])   # some files are built facing another way
    b['R'] = qmul(b['R'], np.broadcast_to(qaxis([0, 1, 0], r), b['R'].shape)); b['off'] = qrot(np.broadcast_to(qaxis([0, 1, 0], -r), (len(b['off']), 4)), b['off']); b['rest_yaw'] = float(np.degrees(r))
    _c[name] = b; return b
def yaw(q):
    f = qrot(q, np.broadcast_to(np.array([0, 0, -1.]), q.shape[:-1] + (3,))); return np.arctan2(-f[..., 0], -f[..., 2])   # turn about y that carries -z onto the facing
def qy(a): return qaxis(np.broadcast_to(np.array([0., 1, 0]), np.shape(a) + (3,)), np.asarray(a))
def mean_q(q):
    q = q * np.sign((q * q[:1]).sum(-1, keepdims=True)); return qnorm(q.mean(0))
LIMB = {'uparm': 'fore', 'fore': 'hand', 'hand': 'fing', 'thigh': 'shin', 'shin': 'foot'}
_st = {}
def limb_fix(actor, J):
    """Male1 and Male2 have no T-pose in their files: read their limb axes off the neutral stand instead, with the roll of the 100STYLE stand"""
    k = (actor, J.tobytes())
    if k in _st: return _st[k]
    ref = take('Neutral_ID', J, *STAND['STY'][1:]); yr = np.unwrap(yaw(ref['q'][:, 0])).mean(); n, a, b = STAND[actor]; s = src(n); ya = np.unwrap(yaw(s['R'][a:b, s['idx'][0]])).mean(); c = calib(actor)[0]; o = {}
    P = qrot(np.broadcast_to(qy(-ya), s['P'][a:b].shape[:2] + (4,)), s['P'][a:b]).mean(0)
    for i, j in s['idx'].items():
        nm = BONES[i]
        if nm[:-1] not in LIMB: continue
        Q = qmul(qy(-yr), mean_q(ref['q'][:, i])); e = ID[LIMB[nm[:-1]] + nm[-1]]
        if e in s['idx']: Q = qmul(qbetween(qrot(Q, J[e] - J[i]), P[s['idx'][e]] - P[j]), Q)
        o[i] = qmul(qinv(c[i]), Q)
    _st[k] = o; return o
_cal = {}
def calib(actor):
    """what the recorded person's neutral stand looks like: maps onto the bind pose"""
    if actor in _cal: return _cal[actor]
    n, a, b = STAND[actor]; s = src(n); y = yaw(s['R'][a:b, s['idx'][0]]); y = np.unwrap(y).mean(); u = qy(-y)
    c = {i: qmul(u, mean_q(s['R'][a:b, j])) for i, j in s['idx'].items()}; hip = s['P'][a:b, s['idx'][0], 1].mean()
    P = s['P'][a:b].mean(0); leg = np.linalg.norm(P[s['idx'][20]] - P[s['idx'][21]]) + np.linalg.norm(P[s['idx'][21]] - P[s['idx'][22]]); _cal[actor] = (c, hip, leg); return _cal[actor]

def fk(q, p, J):
    P = np.zeros(q.shape[:-1] + (3,)); P[:, 0] = p
    for i in range(1, 28): k = PARENT[i]; P[:, i] = P[:, k] + qrot(q[:, k], np.broadcast_to(J[i] - J[k], P[:, 0].shape))
    return P
def swing_twist(q, ax):
    d = (q[..., :3] * ax).sum(-1, keepdims=True); t = np.concatenate([d * ax, q[..., 3:]], -1); t = t / np.maximum(np.linalg.norm(t, axis=-1, keepdims=True), 1e-9); return qmul(q, qinv(t)), t
def qpow(q, k):
    q = q * np.sign(q[..., 3:] + 1e-12); a = 2 * np.arccos(np.clip(q[..., 3], -1, 1)); s = np.sin(a / 2); ax = q[..., :3] / np.maximum(s, 1e-6)[..., None]; return np.where(s[..., None] < 1e-5, q, qaxis(np.where(s[..., None] < 1e-5, [1., 0, 0], ax), a * k))
def slerp(a, b, k): return qmul(a, qpow(qmul(qinv(a), b), k))

def twists(q, J):
    """spread the roll of upper arm and forearm over their two bones"""
    for c, u, ut, f, ft, h in ((6, 7, 8, 9, 10, 11), (13, 14, 15, 16, 17, 18)):
        ax = J[f] - J[u]; ax = ax / np.linalg.norm(ax); L = qmul(qinv(q[:, c]), q[:, ut]); s, t = swing_twist(L, ax); q[:, u] = qmul(q[:, c], qmul(s, qpow(t, .35)))
        ax = J[h] - J[f]; ax = ax / np.linalg.norm(ax); L = qmul(qinv(q[:, ut]), q[:, f]); s, t = swing_twist(L, ax); full = q[:, f].copy(); q[:, f] = qmul(q[:, ut], qmul(s, qpow(t, .45)))
        H = qmul(qinv(full), q[:, h]); s, t = swing_twist(H, ax); q[:, ft] = qmul(full, qpow(t, .6))
    return q

def take(name, J, a=0, b=None, keep_yaw=False):
    """Recorded frames a..b on skeleton J: q, p. The hips are moved to scale; heading is measured, not removed."""
    s = src(name); c, hip, leg = calib(s['actor']); b = b or len(s['R']); R = s['R'][a:b]; F = len(R); q = np.zeros((F, 32, 4)); q[..., 3] = 1
    for i, j in s['idx'].items():
        n = BONES[i]
        if n[:-1] in LIMB and s['actor'] in ('Male1', 'Male2'): q[:, i] = qmul(R[:, j], np.broadcast_to(limb_fix(s['actor'], J)[i], (F, 4)))
        elif n[:-1] in LIMB:
            k = [i for i, p in enumerate(s['par']) if p == j]; t = s['off'][k[0]] if k else np.array([-1. if n[-1] == 'L' else 1, 0, 0]); e = LIMB[n[:-1]] + n[-1]
            A = qbetween(J[ID[e]] - J[i], t)
            if n[:-1] in ('thigh', 'shin'): A = qbetween(J[ID['foot' + n[-1]]] - J[ID['thigh' + n[-1]]], t)
            q[:, i] = qmul(R[:, j], np.broadcast_to(A, (F, 4)))
        else: q[:, i] = qmul(R[:, j], np.broadcast_to(qinv(c[i]), (F, 4)))
    for sd in 'LR':
        i = lambda n: ID[n + sd]; q[:, i('uptwist')] = q[:, i('uparm')]; q[:, i('fing')] = q[:, i('hand')]; q[:, i('fortwist')] = q[:, i('fore')]
    L = np.linalg.norm(J[20] - J[21]) + np.linalg.norm(J[21] - J[22]); k = L / leg; p = s['P'][a:b, s['idx'][0]] * k; p[:, 1] = J[0, 1] + (s['P'][a:b, s['idx'][0], 1] - hip) * k
    return dict(q=q, p=p, J=J, fps=30)

def turn(m, ang, about=None):
    r = qy(np.broadcast_to(ang, (len(m['p']),))); m['q'] = qmul(r[:, None], m['q']); m['p'] = qrot(r, m['p']); return m
def feat(m):
    """pose in the walker's own frame, for finding loop points"""
    y = np.unwrap(yaw(m['q'][:, 0])); P = fk(m['q'], m['p'], m['J']); u = qy(-y); X = qrot(u[:, None], P - P[:, :1] * [1, 0, 1])[:, [0, 3, 5, 9, 11, 12, 16, 18, 19, 21, 22, 23, 25, 26, 27]]; V = np.gradient(X, axis=0) * 6
    return np.concatenate([X, V], 1).reshape(len(X), -1), y
def loop(m, n0, n1, fade=8, a0=None, a1=None, straight=True):
    """cut the best seamless loop with n0..n1 frames, cross-fading the last `fade` frames into the run-up"""
    f, y = feat(m); F = len(f); best = None; a0 = fade if a0 is None else max(a0, fade); a1 = a1 or F
    for n in range(n0, n1 + 1):
        a = np.arange(a0, min(a1, F) - n)
        if len(a) < 1: break
        d = ((f[a] - f[a + n]) ** 2).sum(1) + (30 * (y[a + n] - y[a]) ** 2 if straight else 0) - 1e-5 * n
        if straight: d += np.array([8 * np.ptp(gaussian_filter1d(y[i:i + n], 6)) ** 2 for i in a])
        i = d.argmin()
        if best is None or d[i] < best[0]: best = (d[i], a[i], n)
    c, a, n = best; q, p = m['q'], m['p']; y0 = gaussian_filter1d(y, 5)
    # straighten: remove heading drift and travel
    s = slice(a - fade, a + n); t = np.arange(-fade, n); dy = (y0[a + n] - y0[a]) / n; base = y[a:a + n].mean() + dy * (t - (n - 1) / 2) if straight else np.full(len(t), y[a:a + n].mean())
    u = qy(-base); q = qmul(u[:, None], q[s]); vel = np.zeros((len(t), 3)); vel[1:] = qrot(u[1:], np.diff(p[s], axis=0)); x = np.cumsum(vel, 0); h = p[s][:, 1]
    v = (x[fade + n - 1] - x[fade]) / (n - 1); x = x - np.outer(t, v); x -= x[fade:].mean(0); x[:, 1] = h
    k = np.zeros(n); k[-fade:] = np.linspace(0, 1, fade + 1)[1:] * n / (n + 0); k = np.clip(k, 0, 1); k = k * k * (3 - 2 * k) if fade > 0 else k
    q1, x1 = q[fade:].copy(), x[fade:].copy(); k[-1] = min(k[-1], 1)
    for i in range(n - fade, n):
        j = i - n + fade; w = (i - (n - fade) + 1) / (fade + 1); w = w * w * (3 - 2 * w); q1[i] = slerp(q[fade + i], q[j], w); x1[i] = x[fade + i] * (1 - w) + x[j] * w
    return dict(q=q1, p=x1, J=m['J'], fps=m['fps'], loop=1, speed=float(-v[2] * m['fps']), drift=float(v[0] * m['fps']), cost=float(c), cut=(int(a), int(n)))

def leg_ik(m, target):
    """moves the ankles to target (F,2,3), keeping knees in their plane and feet as they were"""
    q, J = m['q'], m['J']; P = fk(q, m['p'], J)
    for s, (h, k, a) in enumerate(((20, 21, 22), (24, 25, 26))):
        H, K, T = P[:, h], P[:, k], target[:, s]; l1 = np.linalg.norm(J[k] - J[h]); l2 = np.linalg.norm(J[a] - J[k]); d = T - H; D = np.linalg.norm(d, axis=1, keepdims=True); Dm = np.minimum(D, (l1 + l2) * .9995); d /= D; T = H + d * Dm
        hint = qrot(slerp(q[:, h], q[:, k], .5), np.broadcast_to([0, 0, -1.], d.shape)); e = hint - d * (hint * d).sum(1, keepdims=True); e /= np.maximum(np.linalg.norm(e, axis=1, keepdims=True), 1e-6)
        x = (l1 * l1 - l2 * l2 + Dm * Dm) / (2 * Dm); y = np.sqrt(np.maximum(l1 * l1 - x * x, 0)); K1 = H + d * x + e * y
        for b, o, w in ((h, K - H, K1 - H), (k, P[:, a] - K, T - K1)): q[:, b] = qmul(qbetween(o, w), q[:, b])
    return m
def contacts(m, speed, hz=.035, vz=.45):
    P = fk(m['q'], m['p'], m['J']); F = len(P); out = []
    for t in (23, 27):
        x = P[:, t].copy(); g = np.percentile(x[:, 1], 8); v = np.gradient(np.concatenate([x[-3:], x, x[:3]]) if m.get('loop') else np.pad(x, ((3, 3), (0, 0)), 'edge'), axis=0)[3:-3] * m['fps']; v[:, 2] -= speed
        c = (x[:, 1] < g + hz) & (np.linalg.norm(v[:, [0, 2]], axis=1) < vz); out.append(c)
    return P, np.array(out)
def plant(m, speed=None, fit=True, still=False):
    """sets the clip speed from the feet on the ground, then locks those feet"""
    F = len(m['p']); fps = m['fps']; sp = m['speed'] if speed is None else speed
    for _ in range(2):
        P, c = contacts(m, sp)
        if still: c[:] = True
        if fit and not still:
            z = [(np.diff(P[:, t, 2]) * fps)[c[i][1:] & c[i][:-1]] for i, t in enumerate((23, 27))]; sp = float(np.median(np.concatenate(z)))
    m['p'][:, 1] -= np.mean([P[c[i], t, 1].mean() - m['J'][t, 1] for i, t in enumerate((23, 27)) if c[i].any()]); P = fk(m['q'], m['p'], m['J']); T = P[:, [22, 26]].copy(); slide = []
    for i, (a, t) in enumerate(((22, 23), (26, 27))):
        W = P[:, t].copy(); W[:, 2] -= sp / fps * np.arange(F)   # on the ground
        off = np.full((F, 3), np.nan); k = 0; runs = []; cc = c[i]
        if cc.all(): runs = [np.arange(F)]
        else:
            st = np.argmin(cc) if m.get('loop') else 0; idx = (np.arange(F) + st) % F if m.get('loop') else np.arange(F); r = []
            for j in list(idx) + [None]:
                if j is not None and cc[j]: r.append(j)
                else:
                    if len(r) >= 3: runs.append(np.array(r))
                    r = []
        for r in runs:
            x = W[r].copy(); w = np.where(r < r[0], 1, 0); x[:, 2] -= sp / fps * F * w   # run over the seam
            mid = np.median(x, 0) if not cc.all() else x.mean(0); mid[1] = m['J'][t, 1]; slide.append(np.ptp(x[:, [0, 2]], axis=0).max()); off[r] = mid - x
        if np.isnan(off).all(): continue
        n = np.arange(F); g = ~np.isnan(off[:, 0]); kx = n[g]
        if m.get('loop'): kx = np.concatenate([kx - F, kx, kx + F]); ky = np.concatenate([off[g]] * 3)
        else: ky = off[g]
        o = np.stack([np.interp(n, kx, ky[:, j]) for j in range(3)], 1); o3 = gaussian_filter1d(o, 1.2, axis=0, mode='wrap' if m.get('loop') else 'nearest'); o = np.where(g[:, None], o, o3); T[:, i] += o
    T[:, :, 1] = np.maximum(T[:, :, 1], m['J'][22, 1] - .03); leg_ik(m, T); m['speed'] = sp; m['slide_before'] = float(max(slide) if slide else 0)
    P = fk(m['q'], m['p'], m['J']); e = []
    for i, t in enumerate((23, 27)):
        v = np.diff(P[:, t], axis=0) * fps; v[:, 2] -= sp; k = c[i][1:] & c[i][:-1]; e.append(np.linalg.norm(v[k][:, [0, 2]], axis=1).mean() / fps * 1000 if k.any() else 0)
    m['slide_mm'] = float(max(e)); m['contact'] = c; return m

def arm_ik(m, side, target, elbow, hand_q=None, w=1.):
    """hand joint to target (F,3); elbow: hint direction (F,3); hand_q: global hand rotation (F,4). Call before twists()."""
    q, J = m['q'], m['J']; o = 0 if side == 'L' else 7; h, ut, k, ft, a, fi = 7 + o, 8 + o, 9 + o, 10 + o, 11 + o, 12 + o; q0 = q.copy(); P = fk(q, m['p'], J); H = P[:, h]; l1 = np.linalg.norm(J[k] - J[h]); l2 = np.linalg.norm(J[a] - J[k])
    d = target - H; D = np.linalg.norm(d, axis=1, keepdims=True); Dm = np.minimum(D, (l1 + l2) * .999); d = d / D; e = elbow - d * (elbow * d).sum(1, keepdims=True); e /= np.linalg.norm(e, axis=1, keepdims=True)
    x = (l1 * l1 - l2 * l2 + Dm * Dm) / (2 * Dm); y = np.sqrt(np.maximum(l1 * l1 - x * x, 0)); K = H + d * x + e * y; T = H + d * Dm
    # upper arm: bone direction, and roll so that the forearm folds in the arm's own hinge plane
    def frame(u, f):
        u = u / np.linalg.norm(u, axis=-1, keepdims=True); n = np.cross(u, f); n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6); return np.stack([u, n, np.cross(u, n)], -1)
    from scipy.spatial.transform import Rotation as Ro
    B = frame(J[k] - J[h], J[a] - J[k]); G = frame(K - H, T - K); q[:, h] = Ro.from_matrix(G @ B.T).as_quat()
    B = frame(J[a] - J[k], J[h] - J[k]); G = frame(T - K, H - K); q[:, k] = Ro.from_matrix(G @ B.T).as_quat()
    if hand_q is not None: q[:, a] = hand_q; q[:, fi] = hand_q
    else: q[:, a] = q[:, k]; q[:, fi] = q[:, k]
    q[:, ut] = q[:, h]; q[:, ft] = q[:, k]
    if np.ndim(w) or w < 1:
        w = np.broadcast_to(w, (len(q),))
        for b in (h, ut, k, ft, a, fi): q[:, b] = slerp(q0[:, b], q[:, b], w[:, None] if 0 else w)
    return m

def skirt(q, p, J, loop=True):
    """four rigid panels round the legs at knee height that the hems hang on. Front and back turn towards the leading leg, lie on the knees and lean
    out far enough to clear every part of the foot at the height where it is; the side panels go with their own leg."""
    P = fk(q, p, J); F = len(P); kn = P[:, [21, 25]]; an = P[:, [22, 26]]; k0, zk0, za0 = J[21, 1], J[21, 2], J[22, 2]; rx = rz = .10; mode = 'wrap' if loop else 'nearest'; g1 = lambda x, w: gaussian_filter1d(x, w, axis=0, mode=mode); smax = lambda a: np.log(np.exp(a / .025).sum(1)) * .025 - np.log(2) * .025 * np.exp(-((a[:, 0] - a[:, 1]) / .05) ** 2)
    at = lambda b, v: P[:, b] + qrot(q[:, b], np.broadcast_to(np.array(v, float), (F, 3))); front = lambda A, T: [at(T, (0, .035, 0)), at(T, (0, .02, -.045)), at(T, (0, .005, -.085)), .5 * (at(A, (0, .02, -.02)) + at(T, (0, .035, 0))), at(A, (0, .02, -.045)), at(A, (0, .16, -.045))]; back = lambda A, T: [at(A, (0, -.045, .065)), at(A, (0, .02, .060)), at(A, (0, .09, .060)), at(A, (0, .2, .070))]
    x, xc = kn[..., 0], kn[..., 0].mean(1); wide = np.maximum(x[:, 1] - x[:, 0], .12); U0, U, R = [], [], []
    for s, body in ((-1, front), (1, back)):
        sl = np.clip(.55 * .5 * ((kn[:, 1, 2] - kn[:, 0, 2]) + (an[:, 1, 2] - an[:, 0, 2])) / wide, -.62, .62); top = smax(s * (kn[..., 2] - sl[:, None] * (x - xc[:, None]))); w = np.exp(s * kn[..., 2] / .035); w /= w.sum(1, keepdims=True); yk = (kn[..., 1] * w).sum(1); lean = np.full(F, -.05)
        for A, T in ((22, 23), (26, 27)):
            for pt in body(A, T): g = np.clip((pt[:, 1] - .045) / .05, 0, 1); need = np.arctan2(s * (pt[:, 2] - sl * (pt[:, 0] - xc)) - top - rz + (.03, .05)[s > 0], np.maximum(yk - pt[:, 1], .10)); lean = np.maximum(lean, g * np.clip(need, -.05, (.66, .68)[s > 0]) + (1 - g) * -.05)
        U0.append([0, k0, zk0 + s * rz]); sl, lean = g1(sl, 1.), g1(np.maximum(lean, g1(lean, 1.)), .8); U.append(g1(np.stack([xc, yk, s * (top + rz)], 1), 1.)); yaw = qaxis(np.array([0, 1., 0]), -np.arctan(sl)); R.append(qmul(yaw, qaxis(np.array([1., 0, 0]), -s * lean)))
    for i, s in enumerate((-1, 1)):   # left, right
        xs = s * np.maximum(s * kn[:, i, 0], .03); xd = s * np.clip(s * an[:, i, 0] - s * xs, -.12, .12); mix = lambda a: a[:, i, 2] * .7 + a[..., 2].mean(1) * .3; zm = mix(kn); dz = np.clip(mix(an) - zm - (za0 - zk0), -.28, .28)
        U0.append([s * (abs(J[21, 0]) + rx), k0, zk0]); U.append(g1(np.stack([xs + s * rx, kn[:, i, 1], zm], 1), 1.)); d = g1(np.stack([xd, -np.sqrt(np.maximum(.16 - dz ** 2 - xd ** 2, .02)), dz], 1), 1.); R.append(qbetween(np.broadcast_to([0, -1., 0], d.shape), d))
    return np.stack(R, 1), np.stack(U, 1), np.array(U0)

def finish(m):
    twists(m['q'], m['J']); r, U, U0 = skirt(m['q'], m['p'], m['J'], bool(m.get('loop'))); m['q'][:, 28:] = r; m['sk'] = (U, U0); return m
def duals(m):
    """(F,32,2,4) rest -> posed dual quaternions, signs continuous in time"""
    J = m['J'].copy(); P = fk(m['q'], m['p'], J); U, U0 = m['sk']; P[:, 28:] = U; J = J.copy(); J[28:] = U0; r, d = dq(m['q'], P, np.broadcast_to(J, P.shape)); s = np.ones(r.shape[:2])
    s[0] = np.sign(r[0, :, 3] + 1e-9)
    for i in range(1, len(r)): s[i] = np.sign((r[i] * r[i - 1]).sum(-1)) * s[i - 1]
    return np.stack([r * s[..., None], d * s[..., None]], 2)

# ---- posed by inverse kinematics on top of recorded sway ------------------------------------------------------
from scipy.spatial.transform import Rotation as Ro
def _frame(u, f):
    u = u / np.linalg.norm(u, axis=-1, keepdims=True); n = np.cross(u, f); n = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-6); return np.stack([u, n, np.cross(u, n)], -1)
def aim(u0, f0, u, f): """rotation that carries direction u0 onto u, and f0 as near as it goes onto f"""; return Ro.from_matrix(_frame(np.asarray(u, float), np.asarray(f, float)) @ _frame(np.asarray(u0, float), np.asarray(f0, float)).T).as_quat()
def hand(J, side, fingers, palm):
    """global hand rotation from the directions of fingers and palm; at rest the palms look at the thighs"""
    o = 0 if side == 'L' else 7; F = np.atleast_2d(np.asarray(fingers, float)); return aim(J[12 + o] - J[11 + o], [1. if side == 'L' else -1, 0, 0], F, np.broadcast_to(np.asarray(palm, float), F.shape))
def leg_to(m, side, ankle, pole, foot):
    """thigh and shin to the ankle position (F,3); pole: where the knee points; foot: global rotation"""
    q, J = m['q'], m['J']; o = 20 if side == 'L' else 24; h, k, a, t = o, o + 1, o + 2, o + 3; H = fk(q, m['p'], J)[:, h]; l1 = np.linalg.norm(J[k] - J[h]); l2 = np.linalg.norm(J[a] - J[k]); d = ankle - H; D = np.linalg.norm(d, axis=1, keepdims=True); Dm = np.minimum(D, (l1 + l2) * .998); d = d / D
    pole = np.broadcast_to(np.asarray(pole, float), d.shape); e = pole - d * (pole * d).sum(1, keepdims=True); e /= np.linalg.norm(e, axis=1, keepdims=True); x = (l1 * l1 - l2 * l2 + Dm * Dm) / (2 * Dm); K = H + d * x + e * np.sqrt(np.maximum(l1 * l1 - x * x, 0)); T = H + d * Dm
    q[:, h] = aim(J[k] - J[h], [0, 0, -1.], K - H, e); q[:, k] = aim(J[a] - J[k], [0, 0, -1.], T - K, e); q[:, a] = foot; q[:, t] = foot; return m
def lean(a): """nod forward by a radians (scalar or per frame)"""; a = np.asarray(a, float); return qaxis(np.broadcast_to([1., 0, 0], a.shape + (3,)), -a)
def sway(base, k=1.):
    """what a recorded stand does around its mean, for the trunk: (F,6,4)"""
    q = base['q'][:, :6]; me = np.stack([mean_q(q[:, i]) for i in range(6)]); return qpow(qmul(q, qinv(np.broadcast_to(me, q.shape))), k)
def seated(J, base, hip, lean_, hands=None, feet=None, knees=((-.25, .5, -1), (.25, .5, -1)), toes=(0., 0.), amount=.6, elbows=((-.5, -1, .5), (.5, -1, .5)), grips=None, pitch=0.):
    """hip: joint position of the hips; lean_: forward angle of hips, spine1, spine2, chest, neck, head; hands, feet: (left, right) targets"""
    s = sway(base, amount); F = len(s); q = np.zeros((F, 32, 4)); q[..., 3] = 1; L = [lean(x) for x in lean_]
    for i in range(6): q[:, i] = qmul(s[:, i], np.broadcast_to(L[i], (F, 4)))
    q[:, 0] = L[0]
    for i in range(6, 20): q[:, i] = q[:, 3]
    m = dict(q=q, p=np.broadcast_to(np.asarray(hip, float), (F, 3)).copy(), J=J, fps=base['fps'], loop=1, speed=0., seat=1)
    for i, sd in enumerate('LR'):
        if feet is not None: leg_to(m, sd, np.broadcast_to(np.asarray(feet[i], float), (F, 3)), knees[i], qmul(qy(np.broadcast_to(toes[i], (F,))), lean(np.broadcast_to(pitch, (F,)))))
        if hands is not None: g = grips[i] if grips is not None else None; arm_ik(m, sd, np.broadcast_to(np.asarray(hands[i], float), (F, 3)), np.broadcast_to(np.asarray(elbows[i], float), (F, 3)).copy(), None if g is None else np.broadcast_to(g, (F, 4)))
    return m
def skirt_seated(m):
    """the hem panels of a sitting person: over the thighs and down the shins"""
    J = m['J']; P = fk(m['q'], m['p'], J); F = len(P); kn, an = P[:, [21, 25]], P[:, [22, 26]]; k0 = J[21, 1]; q = np.zeros((F, 4, 4)); mk, ma = kn.mean(1), an.mean(1); U0 = np.array([[0, k0, J[21, 2] - .10], [0, k0, J[21, 2] + .10], [J[21, 0] - .10, k0, J[21, 2]], [J[25, 0] + .10, k0, J[21, 2]]]); d = ma - mk; d /= np.linalg.norm(d, axis=1, keepdims=True); r = qbetween(np.broadcast_to([0, -1., 0], d.shape), d); fw = qrot(r, np.broadcast_to([0, 0, -1.], d.shape)); U = np.stack([mk + fw * .075, mk - fw * .075, kn[:, 0] + [-.07, 0, 0], kn[:, 1] + [.07, 0, 0]], 1); return np.repeat(r[:, None], 4, 1), U, U0
def seal(m):
    twists(m['q'], m['J'])
    if m.get('seat'): r, U, U0 = skirt_seated(m)
    else: r, U, U0 = skirt(m['q'], m['p'], m['J'], bool(m.get('loop')))
    m['q'][:, 28:] = r; m['sk'] = (U, U0); return m
def resample(d, loop, fps0, fps1):
    """dual quaternions at another frame rate; loops keep an exact period"""
    F = len(d); n = max(2, int(round(F * fps1 / fps0))) if loop else max(2, int(round((F - 1) * fps1 / fps0)) + 1); x = np.arange(n) * (F / n if loop else (F - 1) / (n - 1)); i = np.floor(x + 1e-9).astype(int); f = (x - i)[:, None, None, None]; e = d[:1] * np.sign((d[0, :, 0] * d[-1, :, 0]).sum(-1))[None, :, None, None] if loop else d[-1:]; D = np.concatenate([d, e]); o = D[i] * (1 - f) + D[np.minimum(i + 1, F)] * f; return o / np.linalg.norm(o[:, :, :1], axis=-1, keepdims=True)
