"""Common skeleton, weights on it, and the step that brings every body to the same joints and the same bind pose."""
import json, os
import numpy as np
import mh

BONES = 'hips spine1 spine2 chest neck head claviL uparmL uptwistL foreL fortwistL handL fingL claviR uparmR uptwistR foreR fortwistR handR fingR thighL shinL footL toeL thighR shinR footR toeR skirtF skirtB skirtL skirtR'.split()
ID = {b: i for i, b in enumerate(BONES)}
PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 7, 9, 9, 11, 3, 13, 14, 14, 16, 16, 18, 0, 20, 21, 22, 0, 24, 25, 26, 0, 0, 0, 0]
SOLE = .018   # shoe sole under the bare foot, m

# ---------- quaternions, xyzw ----------
def qmul(a, b):
    ax, ay, az, aw = np.moveaxis(a, -1, 0); bx, by, bz, bw = np.moveaxis(b, -1, 0)
    return np.stack([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz], -1)
def qinv(q): return q * np.array([-1, -1, -1, 1.])
def qrot(q, v):
    u = q[..., :3]; w = q[..., 3:]; t = 2 * np.cross(u, v); return v + w * t + np.cross(u, t)
def qaxis(ax, ang):
    ax = np.asarray(ax, float); ax = ax / np.linalg.norm(ax, axis=-1, keepdims=True); ang = np.asarray(ang)[..., None]; return np.concatenate([ax * np.sin(ang / 2), np.cos(ang / 2) * np.ones_like(ax[..., :1])], -1)
def qbetween(a, b):
    a = a / np.linalg.norm(a, axis=-1, keepdims=True); b = b / np.linalg.norm(b, axis=-1, keepdims=True)
    q = np.concatenate([np.cross(a, b), 1 + (a * b).sum(-1, keepdims=True)], -1); return q / np.maximum(np.linalg.norm(q, axis=-1, keepdims=True), 1e-9)
def qnorm(q): return q / np.linalg.norm(q, axis=-1, keepdims=True)
def qmat(q):
    x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)
def dq(q, p, j):
    """dual quaternion of x -> q (x - j) + p"""
    t = p - qrot(q, j); d = .5 * qmul(np.concatenate([t, np.zeros_like(t[..., :1])], -1), q); return q, d
def dqs(v, W, q, d, n=None):
    """dual-quaternion skinning of v (n,3) with weights W (n,b)"""
    k = np.argmax(W, 1); s = np.sign((q[None] * q[k][:, None]).sum(-1)); s[s == 0] = 1; w = W * s
    r = w @ q; e = w @ d; L = np.linalg.norm(r, axis=1, keepdims=True); r /= L; e /= L
    t = 2 * (r[:, 3:] * e[:, :3] - e[:, 3:] * r[:, :3] + np.cross(r[:, :3], e[:, :3])); o = qrot(r, v) + t
    return o if n is None else (o, qrot(r, n))

def bone_map(name):
    s = 'L' if name.endswith('.L') else 'R' if name.endswith('.R') else ''; n = name.split('.')[0]
    if n in ('root', 'pelvis'): return [('hips', 1)]
    if n == 'spine05': return [('hips', .5), ('spine1', .5)]
    if n in ('spine04', 'spine03'): return [('spine1', 1)]
    if n == 'spine02': return [('spine2', 1)]
    if n in ('spine01', 'breast'): return [('chest', 1)]
    if n.startswith('neck'): return [('neck', 1)]
    if n == 'clavicle': return [('clavi' + s, 1)]
    if n == 'shoulder01': return [('clavi' + s, .45), ('uparm' + s, .55)]
    if n.startswith('upperarm'): return [('uparm' + s, 1)]
    if n.startswith('lowerarm'): return [('fore' + s, 1)]
    if n == 'wrist' or n.startswith('metacarpal'): return [('hand' + s, 1)]
    if n.startswith('finger1'): return [('hand' + s, .75), ('fing' + s, .25)]
    if n.startswith('finger'): return [('fing' + s, 1)]
    if n.startswith('upperleg'): return [('thigh' + s, 1)]
    if n.startswith('lowerleg'): return [('shin' + s, 1)]
    if n == 'foot': return [('foot' + s, 1)]
    if n.startswith('toe'): return [('toe' + s, 1)]
    return [('head', 1)]

def joints(B, v, y0):
    o = lambda b, e='head': mh.out(B.joint(v, b, e)[None], y0)[0]; J = np.zeros((32, 3))
    J[1] = o('spine04'); J[2] = o('spine02'); J[3] = o('spine01'); J[4] = o('neck01'); J[5] = o('head')
    for s in 'LR':
        i = lambda n: ID[n + s]; f = lambda b, e='head': o(f'{b}.{s}', e)
        J[i('clavi')] = f('clavicle'); J[i('uparm')] = f('upperarm01'); J[i('fore')] = f('lowerarm01'); J[i('hand')] = f('wrist')
        J[i('uptwist')] = .5 * (J[i('uparm')] + J[i('fore')]); J[i('fortwist')] = .45 * J[i('fore')] + .55 * J[i('hand')]
        J[i('fing')] = np.mean([f(f'finger{k}-1') for k in (2, 3, 4, 5)], 0)
        J[i('thigh')] = f('upperleg01'); J[i('shin')] = f('lowerleg01'); J[i('foot')] = f('foot'); J[i('toe')] = f('toe2-1')
    h = .5 * (J[20] + J[24]); J[0] = [0, h[1] + .01, h[2]]
    J[28:32] = J[0]; return J

TAIL = {0: 1, 1: 2, 2: 3, 3: 4, 4: 5, 6: 7, 7: 9, 8: 9, 9: 11, 10: 11, 11: 12, 13: 14, 14: 16, 15: 16, 16: 18, 17: 18, 18: 19, 20: 21, 21: 22, 22: 23, 24: 25, 25: 26, 26: 27}
def weights32(B, v, J, y0):
    """weights of all base vertices on the common skeleton, with twist bones"""
    W = np.zeros((len(v), 32))
    for j, b in enumerate(B.bones):
        for n, k in bone_map(b): W[:, ID[n]] += B.w[:, j] * k
    p = mh.out(v, y0)
    for a, t, e in ((7, 8, 9), (14, 15, 16), (9, 10, 11), (16, 17, 18)):   # share upper arm and forearm between the plain and the twisting half
        d = J[e] - J[a]; u = ((p - J[a]) @ d) / (d @ d); lo, hi = (.25, .8) if a in (7, 14) else (.2, .85)
        k = np.clip((u - lo) / (hi - lo), 0, 1); k = k * k * (3 - 2 * k); W[:, t] = W[:, a] * k; W[:, a] *= 1 - k
    return W / np.maximum(W.sum(1, keepdims=True), 1e-9)

def curl(B, v, deg, close=.75, thumb=(14, .35)):
    """Bends the fingers with the full finger rig before anything else. deg: degrees for (root, middle, tip) joints, thumb gets a third."""
    v = v.copy()
    for s, sg in (('L', 1), ('R', -1)):
        kn = [B.joint(v, f'finger{k}-1.{s}') for k in (2, 5)]; across = kn[1] - kn[0]; across /= np.linalg.norm(across)
        mid = B.joint(v, f'finger3-2.{s}') - B.joint(v, f'finger3-1.{s}'); mid /= np.linalg.norm(mid); nrm = np.cross(mid, across); nrm /= np.linalg.norm(nrm)
        for k in (1, 2, 3, 4, 5):
            names = [f'finger{k}-{i}.{s}' for i in (1, 2, 3)]; J = [B.joint(v, n) for n in names]; tip = B.joint(v, names[2], 'tail')
            d = J[1] - J[0]; d /= np.linalg.norm(d); ax = across if k > 1 else np.cross(d, across) * 0 + across
            ax = ax - d * (ax @ d); ax /= np.linalg.norm(ax); fl = d - nrm * (d @ nrm); an = np.arctan2(np.cross(fl, mid) @ nrm, fl @ mid); acc = qaxis(nrm, an * close if k > 1 else np.sign(an) * np.radians(thumb[0])); ax = qrot(acc, ax);   # fingers side by side
            off = np.zeros(3); ids = [B.bones.index(n) for n in names]; Q, P, R = [], [], []
            pj = J[0]
            for i in range(3):
                a = np.radians(deg[i]) * (1 if k > 1 else thumb[1]) * sg
                p = pj if i == 0 else P[-1] + qrot(Q[-1], J[i] - J[i - 1]); acc = qmul(qaxis(ax, a), acc); Q.append(acc); P.append(p)
            w = B.w[:, ids]; m = w.sum(1) > 0; x = v[m]; w = w[m]; r = x * (1 - w.sum(1, keepdims=True))
            for i in range(3): r += w[:, i:i + 1] * (qrot(Q[i], x - J[i]) + P[i])
            v[m] = r
    return v

class Fit:
    """One body on the common skeleton. stage1: own joints -> common joints, legs closed (garments are made in this pose).
    lower: arms brought down to the bind pose. put = both. File-space vertices come in, bind-pose metres go out."""
    def __init__(s, B, v, canon, legs=2.0, arm=15., drop=5.):
        s.B, s.v = B, v; bf = B.f[B.group('body')]; s.y0 = v[bf[bf >= 0]][:, 1].min() - SOLE * 10
        s.Jp = joints(B, v, s.y0); s.J0 = canon if canon is not None else s.Jp; s.W = weights32(B, v, s.Jp, s.y0)
        q = np.tile([0, 0, 0, 1.], (32, 1)); J = s.J0; p = J.copy()
        for sd, x in (('L', -1), ('R', 1)):
            i = lambda n: ID[n + sd]
            a = J[i('foot')] - J[i('thigh')]; L = np.linalg.norm(a); b = np.array([x * np.sin(np.radians(legs)), -np.cos(np.radians(legs)), 0]); r = qbetween(a, b)
            q[i('thigh')] = q[i('shin')] = r; p[i('shin')] = J[i('thigh')] + qrot(r, J[i('shin')] - J[i('thigh')]); p[i('foot')] = J[i('thigh')] + qrot(r, a); p[i('toe')] = p[i('foot')] + J[i('toe')] - J[i('foot')]
        p[:, 1] += -(p[22, 1] + p[26, 1]) / 2 + (J[22, 1] + J[26, 1]) / 2    # straighter legs are longer: keep the ankles at their height
        s.q1, s.d1 = dq(q, p, J); J = s.J1 = p; q = np.tile([0, 0, 0, 1.], (32, 1)); p = J.copy()
        for sd, x in (('L', -1), ('R', 1)):
            i = lambda n: ID[n + sd]; c = qaxis([0, 0, 1], -x * np.radians(drop)); q[i('clavi')] = c; S = p[i('uparm')] = J[i('clavi')] + qrot(c, J[i('uparm')] - J[i('clavi')])
            a = J[i('hand')] - J[i('uparm')]; flat = np.hypot(a[0], a[1]); r = qbetween(a, np.array([x * flat * np.sin(np.radians(arm)), -flat * np.cos(np.radians(arm)), a[2]]))
            for n in ('uparm', 'uptwist', 'fore', 'fortwist', 'hand', 'fing'): q[i(n)] = r; p[i(n)] = S + qrot(r, J[i(n)] - J[i('uparm')])
        s.q2, s.p2, s.J = q, p, p; s.d2 = dq(q, p, J)[1]
    def conform(s, x, W):
        o = np.zeros_like(x)
        for b in range(28):
            w = W[:, b:b + 1]
            if not (w > 0).any(): continue
            d0 = s.J0[b] - s.Jp[b]; t = 0; d1 = d0
            if b in TAIL: e = s.Jp[TAIL[b]] - s.Jp[b]; t = np.clip(((x - s.Jp[b]) @ e) / (e @ e), 0, 1)[:, None]; d1 = s.J0[TAIL[b]] - s.Jp[TAIL[b]]
            o += w * (d0 * (1 - t) + d1 * t)
        return x + o
    def stage1(s, v, W): return dqs(s.conform(mh.out(v, s.y0), W), W, s.q1, s.d1)
    def lower(s, x, W):
        """mostly plain blending here: it narrows the shoulder as a lowered arm does, dual quaternions would bulge it"""
        k = W[:, 28:].sum(1, keepdims=True); l = x * k   # hems on the skirt panels do not move with the arms
        for b in range(28):
            w = W[:, b:b + 1]
            if (w > 0).any(): l += w * (qrot(s.q2[b], x - s.J1[b]) + s.p2[b])
        return .75 * l + .25 * np.where(k > .02, l, dqs(x, W, s.q2, s.d2))
    def put(s, v, W): return s.lower(s.stage1(v, W), W)
