"""Zebu: reshapes an openly licensed dairy cow (CC BY, Josue Boisvert) into a lean Indian humped cow and paints a new coat."""
import sys
import numpy as np
from core import *
qm = sys.modules['__main__']; ss, gs, blur = qm.ss, qm.gs, qm.blur
from scipy.interpolate import PchipInterpolator as Pc
import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
YM = Pc([-.2, 0, .08, .30, .50, .90, 1.39, 1.7], [-.19, 0, .076, .345, .575, .90, 1.225, 1.50])
PIV = V(0, 1.25, -.84)
def zmap(z): return np.where(z > -.45, .84 * z, -.378 + (z + .45))
def warp(p, head=None, bump=True):
    """source space (metres, dairy cow) -> zebu"""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; h = ss(-.72, -.86, z) if head is None else np.maximum(head, ss(-.74, -.86, z)); lift = .150 * ss(-.36, -.84, z)
    tx = x * (.76 - .10 * ss(-.35, -.75, z) + .04 * ss(.5, .3, y)); ty = YM(y) + lift; tz = zmap(z)
    if bump: b = np.exp(-((z + .16) / np.where(z < -.16, .20, .15)) ** 2) * ss(1.02, 1.37, y) * np.exp(-(x / .15) ** 2); ty = ty + .15 * b; tz = tz + .045 * b
    ty = ty - .05 * ss(.95, 1.25, z) * ss(1.1, 1.3, y)  # sloping rump
    c = V(0, YM(PIV[1]) + .150, zmap(PIV[2])); a = np.radians(-4); dy, dz = (y - PIV[1]) * .87, (z - PIV[2]) * 1.0
    hx, hy, hz = x * (.83 - .06 * ss(-1.0, -1.25, z)), c[1] + dy * np.cos(a) - dz * np.sin(a), c[2] + dy * np.sin(a) + dz * np.cos(a); return np.stack([tx + (hx - tx) * h, ty + (hy - ty) * h, tz + (hz - tz) * h], -1)
J = dict(hips=(0, 1.20, .92), spine1=(0, 1.17, .50), spine2=(0, 1.12, .05), neck=(0, 1.14, -.38), neck2=(0, 1.17, -.62), head=(0, 1.26, -.86), jaw=(0, 1.10, -.90), ear=(.135, 1.345, -.87), scap=(.17, 1.20, -.14), arm=(.20, .90, -.40), fore=(.20, .68, -.18), wrist=(.20, .325, -.265), paw=(.20, .10, -.27),
    thigh=(.17, 1.05, .98), shin=(.20, .72, .85), hock=(.20, .47, 1.185), toe=(.20, .10, 1.19))
TAIL = [(0, 1.085, 1.005), (0, .90, 1.050), (0, .70, 1.062), (0, .52, 1.066)]
def skeleton():
    g = lambda n, s=1: warp(np.array(J[n], float)) * V(s, 1, 1); b = [('hips', None, g('hips')), ('spine1', 'hips', g('spine1')), ('spine2', 'spine1', g('spine2')), ('neck', 'spine2', g('neck')), ('neck2', 'neck', g('neck2')), ('head', 'neck2', g('head')), ('jaw', 'head', g('jaw')), ('earL', 'head', g('ear', -1)), ('earR', 'head', g('ear'))]
    b += [(f'tail{i + 1}', f'tail{i}' if i else 'hips', V(*q)) for i, q in enumerate(TAIL)]
    for ch, root in ((qm.F, 'spine2'), (qm.H, 'hips')):
        for s, k in (('L', -1), ('R', 1)): b += [(n + s, ch[i - 1] + s if i else root, g(n, k)) for i, n in enumerate(ch)]
    return Skel(b + [('dewlap', 'neck', V(0, .84, -.50))])
def cow():
    g, p, P = qm.load_src('cow'); T, UV = p['tri'], p['uv']; key = np.round(np.c_[P, UV] / 1e-4).astype(int); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); t = inv[T]; n = inv.max() + 1; e = np.r_[t[:, [0, 1]], t[:, [1, 2]]]; C = cc(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)))[1][inv]
    ear, fore, hind, headc, ud, tail = (np.isin(C, k) for k in ([1, 9], [3, 10], [4, 8], [5], [6], [7])); S = P.copy(); x, y, z = P.T
    P = P.copy(); P[ud, 1] = .67 + (P[ud, 1] - .67) * .30; P[ud, 0] *= .8  # a small udder
    D = warp(P, head=(headc | ear).astype(float))
    # ears: longer, leaf shaped, hanging out and down
    for s in (-1, 1):
        m = ear & (np.sign(x) == s); b = warp(np.array(J['ear'])) * V(s, 1, 1); d = (D[m] - b) * V(s, 1, 1); d[:, 0] = d[:, 0] * 1.30; d[:, 2] *= 1.28; a = np.radians(-38) * ss(-.02, .05, d[:, 0]); a2 = np.radians(-22) * ss(.06, .2, d[:, 0]); a = a + a2
        d = np.stack([d[:, 0] * np.cos(a) - d[:, 1] * np.sin(a), d[:, 0] * np.sin(a) + d[:, 1] * np.cos(a), d[:, 2]], 1); D[m] = b + d * V(s, 1, 1)
    # tail: hangs straight, tuft at the end
    zc = np.poly1d(np.polyfit(y[tail], z[tail], 3)); u = np.clip((1.19 - y[tail]) / .65, 0, 1); ny = 1.085 - u * .70; nz = np.interp(ny, [q[1] for q in TAIL[::-1]], [q[2] for q in TAIL[::-1]]); th = 1 + .55 * gs(u, .86, .12)
    D[tail] = np.stack([x[tail] * .72 * th, ny, nz + (z[tail] - zc(y[tail])) * .62 * th], 1)
    # dewlap: thin fold from the throat to between the front legs
    yc = np.interp(D[:, 2], [-.95, -.75, -.55, -.38, -.2], [1.12, 1.10, .98, .82, .70]); w = ss(-.92, -.74, D[:, 2]) * ss(-.14, -.36, D[:, 2]) * ss(.05, -.17, D[:, 1] - yc) * np.exp(-(D[:, 0] / .055) ** 2) * ~(ear | fore | hind); wob = 1 + .10 * np.sin(D[:, 2] * 34) + .06 * np.sin(D[:, 2] * 71)
    D[:, 1] -= np.interp(D[:, 2], [-.75, -.55, -.36], [.125, .115, .055]) * w * wob; D[:, 2] -= .035 * w; D[:, 0] *= 1 - .45 * w
    # weights: chain by chain, smoothed later on the fine mesh
    sk = skeleton(); W = np.zeros((len(P), len(sk.names))); ix = sk.ix; body = ~(ear | fore | hind | tail | headc)
    sl = z - .35 * (y - 1.15) * (z < -.3); r = [ss(.82, .58, z), ss(.42, .10, z), ss(-.30, -.46, sl), ss(-.54, -.68, sl), ss(-.78, -.88, sl)]; ch = ['hips', 'spine1', 'spine2', 'neck', 'neck2', 'head']; rest = np.ones(len(P))
    for i, n in enumerate(ch): nx = r[i] if i < 5 else 0 * z; W[:, ix[n]] = rest * (1 - nx); rest = rest * nx
    for s, k in (('L', -1), ('R', 1)):
        sd = np.sign(x) == k; ax = np.abs(x)
        a = sd * body * .92 * gs(z, 1.0, .25) * ss(1.16, .86, y) * ss(.08, .19, ax); W *= 1 - a[:, None]; W[:, ix['thigh' + s]] += a
        a = sd * body * .80 * gs(z, -.15, .15) * ss(.12, .24, ax) * ss(.78, .92, y) * ss(1.34, 1.2, y); W *= 1 - a[:, None]; W[:, ix['scap' + s]] += a
        a = sd * body * .85 * gs(z, -.28, .17) * ss(.09, .2, ax) * ss(.98, .84, y); W *= 1 - a[:, None]; W[:, ix['arm' + s]] += a
        for m, c, cut in ((fore & sd, qm.F[1:], (.68, .33, .10)), (hind & sd, qm.H, (.70, .47, .10))):
            W[m] = 0; rr = np.ones(m.sum())
            for i, n in enumerate(c): nx = ss(cut[i] + .045, cut[i] - .045, y[m]) if i < 3 else 0; W[m, ix[n + s]] = rr * (1 - nx); rr = rr * nx
        W[ear & sd] = 0; W[ear & sd, ix['ear' + s]] = 1
    j = headc * ss(-.98, -1.04, z) * ss(1.055, 1.015, y - .33 * (z + 1.30) * -1 - .0) ; jl = 1.02 + (z + 1.30) * -.10  # lower jaw: below a line from the lips to the cheek
    j = headc * ss(-.93, -1.0, z) * ss(.012, -.012, y - jl); W *= 1 - j[:, None]; W[:, ix['jaw']] += j
    W[tail] = 0; rr = np.ones(tail.sum())
    for i in range(4): nx = ss(TAIL[i + 1][1] + .05, TAIL[i + 1][1] - .05, ny) if i < 3 else 0; W[tail, ix[f'tail{i + 1}']] = rr * (1 - nx); rr = rr * nx
    dw = .85 * w; W *= 1 - dw[:, None]; W[:, ix['dewlap']] += dw; im = g['img'](p['img'])[:, :, 2::-1].astype(float) / 255; e = headc & (np.abs(z + 1.05) < .06) & (np.abs(y - 1.23) < .05)
    global EYE; EYE = D[e & (np.abs(x) > .1)].mean(0) if e.any() else None; q = warp(np.array([.125, 1.235, -1.055]), head=1.); EYE = q; print('eye', q.round(3), 'joints', {n: sk.rest[i].round(3).tolist() for n, i in ix.items() if n[-1] != 'L'}); qm.HORN[0] = 1
    base = warp(np.array([.062, 1.385, -.955]), head=1.); global HB; HB = base; qm.FAR_EAR = [tuple(sk.rest[ix['earR']] + V(*q)) for q in ((-.02, .02, -.03), (-.02, .0, .05), (.15, -.13, .01))]; return sk, D, T, UV, im, W
def horns(m, k, sk, ch, bvh, rng):
    c = np.array([(-.015, -.012, .004), (.045, .030, .004), (.078, .085, -.006), (.082, .165, -.030)]) + HB; r = [.027, .022, .015, .003]; K, use = ((6, [0, 1, 2, 3]), (4, [0, 2, 3]), (3, [0, 3]))[k]; o = dict(pos=[], nrm=[], uv=[], tri=[]); nv = 0
    for s in (-1, 1):
        P, N = [], []
        for i in use:
            t = norm(c[min(i + 1, 3)] - c[max(i - 1, 0)]); a = norm(np.cross(t, Z)); b = np.cross(t, a)
            for q in range(K): d = a * np.cos(2 * np.pi * q / K) + b * np.sin(2 * np.pi * q / K); P.append(c[i] + d * r[i]); N.append(d)
        P, N = np.array(P) * V(s, 1, 1), np.array(N) * V(s, 1, 1); T = [[i * K + q, i * K + (q + 1) % K, (i + 1) * K + q, (i + 1) * K + q, i * K + (q + 1) % K, (i + 1) * K + (q + 1) % K] for i in range(len(use) - 1) for q in range(K)]; T = np.array(T).reshape(-1, 3)
        # tip ring is tiny: drop its second triangles by merging to a point
        tip = (len(use) - 1) * K; T = np.where(T >= tip, tip, T); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]; P = P[:tip + 1]; N = N[:tip + 1]; P[tip] = c[3] * V(s, 1, 1); fn = np.cross(P[T[0, 1]] - P[T[0, 0]], P[T[0, 2]] - P[T[0, 0]])
        if fn @ N[T[0, 0]] < 0: T = T[:, ::-1]
        x0, y0, w, h = ch.rect['horn']; L = np.repeat(np.linspace(0, 1, len(use)), K)[:tip + 1]; an = np.tile(np.abs(np.linspace(-1, 1, K, endpoint=False)), len(use))[:tip + 1]
        o['pos'].append(P); o['nrm'].append(N); o['uv'].append(np.stack([(x0 + 3 + L * (w - 6)) / 512, (y0 + 3 + an * (h - 6)) / 512], 1)); o['tri'].append(T + nv + len(m['pos'])); nv += len(P)
    o = {a: np.concatenate(b) for a, b in o.items()}; j = np.zeros((nv, 4), int); j[:, 0] = sk.ix['head']; w4 = np.zeros((nv, 4)); w4[:, 0] = 1; o |= dict(joints=j, weights=w4, ao=np.ones(nv), zone=np.full(nv, 7)); return {a: np.concatenate([m[a], o[a]]) for a in m}
def cow_paint(M, pid, names, rng):
    src, pos, nrm, low = M[..., :3], M[..., 3:6], M[..., 6:9], M[..., 9:12]; x, y, z = np.abs(pos[..., 0]), pos[..., 1], pos[..., 2]; f = lambda s, k: blur(rng.normal(size=(512, 512)), s) * k
    n1, n2, n3 = f(1.0, 3.2), f(4, 13), f(14, 45); hair = blur(rng.normal(size=(512, 512)), .7) * 2; hair = cv2.blur(hair, (1, 5)); v = .86 * (1 + .035 * hair + .02 * n2 + .02 * n3)
    ny = nrm[..., 1]; hump = gs(z, -.10, .20) * ss(1.05, 1.25, y); neck = ss(-.22, -.50, z) * ss(-1.0, -.85, z); face = ss(-.95, -1.10, z); low_leg = ss(.62, .30, y) * .8; rump = .35 * ss(.75, 1.0, z) * ss(.7, .95, y)
    second = np.clip(.75 * hump + .50 * neck + .75 * face + low_leg * .55 + rump + .10 * n2 + .12 * n3, 0, 1); a = 1 - second
    v = v * (1 - .10 * ss(.75, .55, y) * (ny < -.2)); col = np.repeat(v[..., None], 3, -1) * V(1, .985, .955)
    dust = ss(.42, .08, y) * (.45 + .15 * n2) + .18 * ss(.72, .62, y) * ss(.1, -.5, ny); dust = np.clip(dust, 0, .6)[..., None]; col = col * (1 - dust) + col * V(.80, .66, .50) * dust
    # ribs, folds of the neck, hip hollow: soft lines a lean cow shows
    rib = ss(.05, .15, z) * ss(.62, .50, z) * ss(.70, .78, y) * ss(1.10, 1.02, y); col *= (1 - .045 * rib * (.5 + .5 * np.sin((z + .25 * (y - .9)) * 88)))[..., None]; fold = neck * ss(1.06, .95, y) * (.5 + .5 * np.sin((z * .8 + y * .9) * 75)); col *= (1 - .06 * fold)[..., None]; col *= (1 - .10 * gs(z, .70, .06) * gs(y, 1.05, .08))[..., None]
    def dark(m, c): nonlocal col, a; m = np.clip(m, 0, 1)[..., None]; col = col * (1 - m) + m * np.array(c); a = np.maximum(a, m[..., 0] * .5 + a * .5)
    head = z < -.80
    mz = MUZ; muz = ss(-.0, -.045, (z - mz) + .10 * n1 * .05) * head; dark(muz * .90, (.16, .145, .14)); 
    d = np.hypot((z - EYE[2]), (y - EYE[1]) * 1.35) + 9 * (x < .05); dark(.55 * ss(.075, .030, d), (.30, .26, .24)); dark(ss(.030, .023, d), (.055, .045, .04)); gl = ss(.006, .003, np.hypot(z - EYE[2] + .006, y - EYE[1] - .008)) * (x > .05); col = col * (1 - gl[..., None]) + gl[..., None] * .75
    no = np.hypot((z - (NOS[2])) * 1.0, (y - NOS[1]) * 1.3) + 9 * (x < .012); dark(ss(.024, .013, no), (.03, .025, .025)); lip = gs(y - (LIP + (z + 1.25) * -.10), 0, .006) * ss(-1.06, -1.09, z); dark(.8 * lip, (.05, .045, .045))
    dark(ss(.078, .066, y + .006 * n2) * .92, (.17, .15, .135)); i = names.index('tail'); dark((pid == i) * ss(.60, .53, y + .02 * n2) * .93, (.10, .085, .075)); i = names.index('earF'); inn = (pid == i)[..., None]; col = np.where(inn, col * V(.80, .62, .56), col); return np.dstack([np.clip(col, 0, 1), np.clip(a, 0, 1)])
MUZ = -1.16; NOS = V(.045, 1.0, -1.25); LIP = .95
def horn_paint(tex, ch):
    x0, y0, w, h = ch.rect['horn']; u = np.linspace(0, 1, w)[None, :, None]; c = V(.40, .36, .32) * (1 - ss(.0, .75, u)) + V(.10, .09, .085) * ss(.0, .75, u); c = c * (1 + .10 * np.sin(u * 60) * (1 - u)); tex[y0:y0 + h, x0:x0 + w, :3] = np.repeat(c, h, 0); tex[y0:y0 + h, x0:x0 + w, 3] = 1; return tex
