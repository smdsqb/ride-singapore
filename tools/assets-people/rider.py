"""The player's rider -> public/assets/people/rider.glb: one body in close-up quality, helmet with visor, backpack, hands round a 32 mm grip.
   python rider.py            python rider.py look out.png   (a quick CPU picture of the baked parts)"""
import sys, json, struct, io, os, time
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
import mh, bake, folds, motion as mo
from people import *
from body import BONES, PARENT, ID, qmul
OUT = os.path.abspath(mh.ROOT + '/../../../public/assets/people'); W_, H_ = 2048, 1024
CFG = dict(sk='m', shape=dict(gender=1, age=27, muscle=.56, weight=.42, height=.5, race=(.68, .2, .12)), detail={'head/head-oval': .6, 'nose/nose-hump-incr': .3, 'nose/nose-width2-incr': .2, 'cheek/LR-cheek-bones-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .35, 'chin/chin-prominent-incr': .2, 'mouth/mouth-angles-up': .4},
           curl=(26, 66, 48), hand=dict(close=1., thumb=(-12, -.6)))
COL = {0: ('#a06c46',) * 2, 1: ('#1f5f66', '#d8c9a0'), 2: ('#3a4149', '#6e7780'), 3: ('#1b1d21', '#75787c'), 4: ('#2c211a',) * 2, 5: ('#666c73', '#dedacd'), 6: ('#2a2d33', '#d9772a'), 7: ('#ffffff',) * 2}

def rounded(rings, n=28):   # rings: (half width, half depth, y, z centre), a rounded rectangle at each
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); s = lambda a: np.sign(a) * np.abs(a) ** .55; v = np.concatenate([np.stack([s(np.sin(th)) * w, np.full(n, y), z - s(np.cos(th)) * d], 1) for w, d, y, z in rings]); m = len(rings); t = grid(np.concatenate([v.reshape(m, n, 3), v.reshape(m, n, 3)[:, :1]], 1), False) if 0 else np.array([q for i in range(m - 1) for k in range(n) for a, b, c, d in [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + k, (i + 1) * n + (k + 1) % n)] for q in ((a, b, c), (b, d, c))]); e = len(v); v = np.concatenate([v, [v[:n].mean(0)], [v[-n:].mean(0)]]); t = np.concatenate([t, [(k, e, (k + 1) % n) for k in range(n)], [((m - 1) * n + k, (m - 1) * n + (k + 1) % n, e + 1) for k in range(n)]]); return v, orient(v, t, v.mean(0))
def dominant(v, t): n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); k = np.abs(n).argmax(1); return k * 2 + (n[np.arange(len(n)), k] > 0)
def ribbon(P, side, w, th):
    """closed flat strap along P (n,3), `side` (n,3) across it"""
    w = np.broadcast_to(w, (len(P), 1))
    side = side / np.linalg.norm(side, axis=1, keepdims=True); T = np.gradient(P, axis=0); N = np.cross(T, side); N /= np.linalg.norm(N, axis=1, keepdims=True); R = np.stack([P + side * a * w + N * b * th for a, b in ((-1, 0), (-.8, 1), (.8, 1), (1, 0), (.8, -1), (-.8, -1))], 1); n, m = R.shape[:2]; t = np.array([q for i in range(n - 1) for k in range(m) for a, b, c, d in [(i * m + k, i * m + (k + 1) % m, (i + 1) * m + k, (i + 1) * m + (k + 1) % m)] for q in ((a, b, c), (b, d, c))]); v = R.reshape(-1, 3); c = np.repeat(P, m, 0); f = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); b = (f * (v[t].mean(1) - c[t].mean(1))).sum(1) < 0; t[b] = t[b][:, [0, 2, 1]]; return v, t

def scuffs(x, k=1.):
    """what a year of kerbs, hooks and tank bags leaves on a dark shell: fine scratches in bundles, a few rubbed patches"""
    X, Y, Z = x['p'].T; o = np.zeros(len(X)); rng = np.random.default_rng(11)
    for i in range(46): c = rng.normal(size=3); c /= np.linalg.norm(c); c = np.array([c[0] * .12, 1.64 + c[1] * .11, c[2] * .13]); a = rng.normal(size=3); a /= np.linalg.norm(a); d = x['p'] - c; b = np.cross(a, c - [0, 1.64, 0]); b /= np.linalg.norm(b); o = np.maximum(o, np.exp(-((d @ b) / .00065) ** 2) * sm(.030, .006, np.abs(d @ a)) * sm(.05, .02, np.linalg.norm(d, axis=1)) * (.25 + .6 * rng.random()))
    return np.clip((o + .045 * sm(.0, .5, folds.vn(X * 22 + Z * 9 + 20, Y * 26 + 9, 2) + .6 * folds.vn(X * 70 + 40, Y * 60 + Z * 50 + 40, 5))) * k, 0, 1)
def shell_full(p):
    """closed helmet for the motorbike: chin bar, eye port with a rubber rim, two vents; a tinted visor lies on the port"""
    e = p.eyeL[1]; q, c = head_ring(p, e + .045); r0 = lambda th: hull_radius(q, th); eq = e + .045; fr = lambda th: np.cos(th).clip(0); R = lambda th: r0(th) + .032 + .004 * fr(th); lo = lambda th: e - .134 - .024 * fr(th) ** 2 + .012 * np.exp(-((np.abs((th + np.pi) % (2 * np.pi) - np.pi) - 1.75) / .5) ** 2); mz = p.mouth[2]; nose = c[1] - p.X[(p.F.W[:, 5] > .5) & (np.abs(p.X[:, 0]) < .015)][:, 2].min()
    def rad(th, y):
        th = (np.asarray(th) + np.pi) % (2 * np.pi) - np.pi; d = ((eq - y) / .19).clip(0, 1.2); a = R(th) * (1 - .15 * d ** 2 * (1 - .35 * fr(th))); chin = (nose + .024) / np.maximum(np.cos(th * .80).clip(.25), .25); w = sm(e + .010, e - .060, y) * sm(1.25, .55, np.abs((th + np.pi) % (2 * np.pi) - np.pi)); return a * (1 - w) + np.maximum(a, np.minimum(chin, a + .040) * (1 - .10 * sm(e - .10, e - .16, y))) * w
    rings = [(lambda th: rad(th, lo(th)) - .016, lambda th: lo(th) + .012, c), (lambda th: rad(th, lo(th)) - .013, lambda th: lo(th) + .001, c), (lambda th: rad(th, lo(th)) - .004, lambda th: lo(th) - .003, c)]
    for s_ in np.linspace(0, 1, 15): rings.append((lambda th, s_=s_: rad(th, lo(th) + (eq - lo(th)) * s_), lambda th, s_=s_: lo(th) + (eq - lo(th)) * s_ + 1e-4, c))
    for f in np.radians([10, 22, 35, 48, 60, 71, 80, 86]): rings.append((lambda th, f=f: R(th) * np.cos(f) ** .86, eq + .120 * np.sin(f), c))
    rings.append((.0005, eq + .121, c)); v, t = disc_grid(rings, 72); ctr = np.array([c[0], e, c[1]]); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); fl = (n * (v[t].mean(1) - ctr)).sum(1) < 0; m = len(rings); ring = np.minimum(np.arange(len(v)) // 72, m - 1); t[fl] = t[fl][:, [0, 2, 1]]
    ang = lambda P: np.arctan2(P[:, 0], -(P[:, 2] - c[1])); port = lambda P: (np.abs(ang(P)) / 1.16) ** 3.2 + (np.abs(P[:, 1] - (e + .008) - .006 * np.cos(ang(P))) / .047) ** 3.2 - 1
    g = G(v, t, np.zeros((len(v), 32))).split(1); g = g.cut(np.where(g.v[:, 2] < c[1] + .02, port(g.v), 1.)); d = lambda P: np.clip(port(P), 0, 9)
    def shade(x):
        P = x['p']; Y = P[:, 1]; th = ang(P); rim = np.where(P[:, 2] < c[1] + .02, sm(.30, .22, port(P)), 0); roll = sm(.010, .006, Y - lo(th % (2 * np.pi))); vent = np.maximum(np.exp(-((np.abs(P[:, 0]) - .034) / .013) ** 6 - ((Y - e - .092) / .0042) ** 4) * (P[:, 2] < c[1] - .03), np.exp(-(P[:, 0] / .030) ** 6 - ((Y - e + .098) / .0050) ** 4) * (P[:, 2] < c[1] - .05)); seam = np.exp(-((Y - e + .062 + .02 * np.cos(th)) / .0013) ** 4) * (np.abs(th) > 1.25); inside = (x['n'] * (P - ctr)).sum(1) < 0; k = np.clip(np.maximum.reduce([rim, roll, vent, .7 * seam, inside * 1.]), 0, 1)[:, None]; b = np.repeat((.95 * (.6 + .4 * x['ao']))[:, None], 3, 1); return b * (1 - k) + .22 * k, 1 - scuffs(x, 1.) * (1 - k[:, 0]) * .8
    p.solid('shell', g.v, g.t, 5, shade, 3, (2000,), 1.1, layer=False, ghost=True, grp=2)
    th = np.linspace(-1.27, 1.27, 33); s_ = np.linspace(1.09, -1.09, 9); P = []
    for u in s_: y = e + .008 + .006 * np.cos(th) + .047 * u * (1 - .12 * (np.abs(th) / 1.27) ** 4); r_ = rad(th % (2 * np.pi), y) + .0035; P.append(np.stack([np.sin(th) * r_ + c[0], y, c[1] - np.cos(th) * r_], 1))
    v = np.array(P).reshape(-1, 3); w = len(th); t = np.array([q for i in range(len(s_) - 1) for k in range(w - 1) for a_, b_ in [(i * w + k, (i + 1) * w + k)] for q in ((a_, a_ + 1, b_), (a_ + 1, b_ + 1, b_))]); t = orient(v, t, ctr); p.solid('visor', v, t, 5, lambda x: (np.full((len(x['p']), 3), .08), np.ones(len(x['p']))), 7, (len(t),), .05, layer=False, ghost=True, grp=3)
def helmet(p):
    e = p.eyeL[1]; q, c = head_ring(p, e + .045); r0 = lambda th: hull_radius(q, th); a = lambda th: np.abs((th + np.pi) % (2 * np.pi) - np.pi); lo = lambda th: e + .040 - .140 * sm(np.radians(50), np.radians(74), a(th)) + .012 * sm(np.radians(120), np.radians(180), a(th)); eq = e + .045; R = lambda th: r0(th) + .031 + .004 * np.cos(th).clip(0)
    wall = lambda th, y, k: (R(th) - k) * (1 - .10 * ((eq - y).clip(0) / .11) ** 2); rings = []
    for s in np.linspace(.6, 0, 4): rings.append((lambda th, s=s: wall(th, lo(th) + (eq + .02 - lo(th)) * s, .020 - .008 * (s == 0)), lambda th, s=s: lo(th) + (eq + .02 - lo(th)) * s, c))
    rings.append((lambda th: wall(th, lo(th), .004), lambda th: lo(th) - .004, c))
    for s in np.linspace(0, 1, 7): rings.append((lambda th, s=s: wall(th, lo(th) + (eq - lo(th)) * s, 0), lambda th, s=s: lo(th) + (eq - lo(th)) * s + 1e-4, c))
    for f in np.radians([10, 22, 35, 48, 60, 71, 80, 86]): rings.append((lambda th, f=f: R(th) * np.cos(f) ** .86, eq + .118 * np.sin(f), c))
    rings.append((.0005, eq + .119, c)); v, t = disc_grid(rings, 56); m = len(rings); ring = np.minimum(np.arange(len(v)) // 56, m - 1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); ctr = np.array([c[0], e, c[1]]); inner = ring[t].max(1) <= 3; s = (n * (v[t].mean(1) - ctr)).sum(1); fl = np.where(inner, s > 0, s < 0); t[fl] = t[fl][:, [0, 2, 1]]
    y_ = lambda x: x['p'][:, 1]
    def shade(x):
        X, Y, Z = x['p'].T; th = np.arctan2(X, -(Z - c[1])); d = np.hypot(X, Z - c[1]); L_ = lo(th); lining = (x['n'][:, 0] * np.sin(th) - x['n'][:, 2] * np.cos(th) < -.2) & (Y < eq + .03); edge = np.exp(-((Y - L_ - .004) / .006) ** 4); vent = np.exp(-((np.abs(X) - .034) / .013) ** 6 - ((Y - e - .098) / .0042) ** 4) * (Z < c[1] - .02); b = np.full(len(X), .95) * (.6 + .4 * x['ao']); col = np.repeat(b[:, None], 3, 1); k = np.clip(lining + edge + vent, 0, 1)[:, None]; return col * (1 - k) + .25 * k, 1 - scuffs(x, .9) * (1 - k[:, 0]) * .8
    p.solid('helmet', v, t, 5, shade, 3, (1500,), 1.1, layer=False, ghost=True)
    # chin strap
    hd = p.F.W[:, 5] > .5; skin = (p.X, p.bd.skin[hd[p.bd.skin].all(1)]); o = np.array([0, e - .055, c[1] + .012]); f = np.radians(np.linspace(-108, 108, 31)); d = np.stack([np.sin(f), -np.cos(f), np.full(31, -.10)], 1); x, _ = cast(p.bd, np.broadcast_to(o, d.shape), d, .004, solid=skin); x = np.stack([mo.gaussian_filter1d(x[:, k], 1.2, mode='nearest') for k in range(3)], 1); v, t = ribbon(x, np.broadcast_to([0, 0, 1.], x.shape).copy(), .010, .0015); p.solid('strap', v, t, 5, lambda x: (np.full((len(x['p']), 3), .03) * weave(x, x['p'][:, 0] * 3, x['p'][:, 2] * 3, .3)[:, None], np.ones(len(x['p']))), 7, (300,), .8, layer=False, ghost=True)
def backpack(p):
    J = p.J; solid = p.bd.torso(); y0, y1 = J[1, 1] + .055, J[3, 1] + .15; bk = lambda y: cast(p.bd, np.array([[0, y, J[3, 2]]]), np.array([[0, 0, 1.]]), .0, solid=solid)[0][0, 2]; ys = np.linspace(y0, y1, 11); s = np.linspace(0, 1, 11); base = max(bk(y) for y in ys) + .006
    w = .142 * (1 - .10 * s) * np.array([.90, .985, 1, 1, 1, 1, 1, 1, .985, .90, .62]); d = np.array([.060, .078, .086, .088, .088, .086, .082, .076, .068, .055, .030]); v, t = rounded([(a, b, y, base + b) for a, b, y in zip(w, d, ys)]); g = G(v, t, np.zeros((len(v), 32))).split(1)
    def shade(x):
        X, Y, Z = x['p'].T; n = x['n']; back = n[:, 2] > .35; b = .80 * weave(x, (X + Z) * 1.5, Y * 1.5, .22) * (.45 + .55 * x['ao']); L = lambda d_, w_: np.exp(-(d_ / w_) ** 4); py = y0 + .19; pocket = back * np.maximum(L(Y - py, .004) * (np.abs(X) < .105), L(np.abs(X) - .105, .004) * (Y < py) * (Y > y0 + .03)); zip_ = L((np.abs(X) - .125 + .5 * np.maximum(Y - y1 + .09, 0)), .0035) * (Y > y0 + .06) * (n[:, 2] > -.2) * (np.abs(n[:, 1]) < .9); tab = back * (np.abs(X) < .026) * (np.abs(Y - py - .062) < .014); b = b * (1 - .55 * np.clip(pocket + zip_, 0, 1)); trim = back * L(Y - py - .012, .0045) * (np.abs(X) < .105); return np.repeat(b[:, None], 3, 1), 1 - np.clip(trim + tab, 0, 1)
    p.solid('backpack', g.v, g.t, 3, shade, 6, (900,), 1., uv=unwrap(g, dominant(g.v, g.t)), layer=False, ghost=True)
    for sg in (-1, 1):
        x0 = sg * .098; o = np.array([x0, J[3, 1] - .01, J[3, 2]]); f = np.radians(np.linspace(28, 248, 45)); dirs = np.stack([np.full(45, 0.), np.sin(f), np.cos(f)], 1); x, h = cast(p.bd, np.broadcast_to(o, dirs.shape) + [[0, 0, 0]] * 45, dirs, .007, solid=solid); x = x[h]; x = x[(x[:, 2] > J[3, 2]) | (x[:, 1] > J[2, 1] + .015)]; x[:, 0] += sg * .022 * sm(o[1] + .02, o[1] - .16, x[:, 1]) * (x[:, 2] < J[3, 2])
        g_ = np.radians(np.linspace(48, 128, 15)); yl = np.linspace(x[-1, 1] - .045, y0 + .055, 15); o2 = np.stack([np.zeros(15), yl, np.full(15, J[2, 2])], 1); d2 = np.stack([sg * np.sin(g_), 0 * g_, -np.cos(g_)], 1); x2, _ = cast(p.bd, o2, d2, .006, solid=solid); rr = np.linalg.norm((x2 - o2)[:, [0, 2]], axis=1); lim = np.array([1 / np.hypot(np.sin(q_) / .168, np.cos(q_) / .135) + .08 * float(sm(1.70, 1.35, q_)) for q_ in g_]); x2 = o2 + d2 * np.where(rr > lim, lim, rr)[:, None];   # not over the sleeve
        x = np.concatenate([[[sg * .070, y1 - .035, base + .012]], x, x2, [[sg * .125, y0 + .05, base + .03]]]); L_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]); u = np.linspace(0, L_[-1], 72); x = np.stack([mo.gaussian_filter1d(np.interp(u, L_, x[:, k]), 1.4, mode='nearest') for k in range(3)], 1)
        T = np.gradient(x, axis=0); out_ = x - np.array([0, 0, J[3, 2]]) * [1, 0, 1]; out_[:, 1] = 0; low = sm(J[2, 1] + .03, J[2, 1] - .05, x[:, 1])[:, None]; side = np.array([[1., 0, 0]]) * (1 - low) + np.cross(T, out_) / np.linalg.norm(np.cross(T, out_), axis=1, keepdims=True) * np.sign((np.cross(T, out_) @ [0, 1., 0]))[:, None] * low * np.array([1, 1, 1]); v, t = ribbon(x, side, (.024 - .013 * low), .0035)
        def sh(q): b_ = .72 * weave(q, q['p'][:, 0] * 2, q['p'][:, 1] * 2, .2) * (.5 + .5 * q['ao']); return np.repeat(b_[:, None], 3, 1), np.ones(len(b_))
        p.solid('packstrap' + 'LR'[sg > 0], v, t, 3, sh, 6, (420,), .8, layer=False, ghost=True)

def build():
    t0 = time.time(); p = Person(mh.Base(), CFG); chk = lambda x: 1 - np.clip(.55 * (1 - checks(.052, .80)(x)) + .45 * (1 - checks(.0173, .9)(x)), 0, 1)
    loose_shirt(p, chk, sleeve=.70, puff=.004, split=2, crease=1.1); jeans(p, S6); shoes(p, 5, .85); p.hair('short02', tris=(2200,), tufts=230); helmet(p); shell_full(p); backpack(p); p.skin(**FACE); p.eyes()
    J = p.J; hem = J[1, 1] - .10
    for q in p.parts:
        P = q['p']; n = q['name']; X, Y = np.abs(P[:, 0]), P[:, 1]; f = np.zeros(len(P))
        if n == 'shirt': t = p.arm_t(G(P, q['t'], q['W'])); arm = q['W'][:, 6:20].sum(1) > .5; f = np.where(arm, .15 + .55 * sm(.30, .70, t), .10 + .90 * sm(J[2, 1] + .06, hem + .03, Y))
        elif n == 'trousers': f = .05 + .40 * sm(J[21, 1], .10, Y)
        elif n in ('hair', 'locks'): f = np.full(len(P), .10)
        q['loose'] = f; q['id'] = {'shell': 4, 'helmet': 1, 'strap': 1, 'visor': 2, 'backpack': 3, 'packstrapL': 3, 'packstrapR': 3}.get(n, 0)
    print('dressed', round(time.time() - t0, 1), {q['name']: len(q['t']) for q in p.parts}, flush=True); lods, cell, sc = bake.build(p.parts, W_, H_, lods=(23000,), extra=('loose', 'id')); l = lods[0]; print('baked', round(time.time() - t0, 1), len(l['tri']), len(l['pos']), 'texels/m %.0f' % (sc * 300), flush=True)
    np.savez_compressed(mh.ROOT + '/build/rider.npz', J=p.F.J, grip=full_grip(p), cell=cell.astype(np.float32), **{k: v for k, v in l.items()}); return p
def tunnel(x, fin, near=None):
    """the straight round hole inside a closed hand: centre, axis, radius. x: skin of the hand, fin: which of it is fingers, near: the line of the knuckles"""
    c0 = x[fin].mean(0); i = np.arange(900); z_ = 1 - (i + .5) / 900; ph = i * np.pi * (3 - 5 ** .5); D = np.stack([np.sqrt(1 - z_ ** 2) * np.cos(ph), np.sqrt(1 - z_ ** 2) * np.sin(ph), z_], 1); D = D if near is None else D[np.abs(D @ near) > np.cos(np.radians(26))]; best = (0,)
    gx = np.linspace(-.03, .03, 25); q = np.stack(np.meshgrid(gx, gx), -1).reshape(-1, 2); q = q[np.linalg.norm(q, axis=1) < .03]
    for a in D:
        u = np.cross(a, [0, 1, 0] if abs(a[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); b = np.cross(a, u); y = x - c0; m = np.abs(y @ a) < .032; P = np.stack([y[m] @ u, y[m] @ b], 1)[::2]; d = P[None] - q[:, None]; r = np.linalg.norm(d, axis=2).min(1); an = np.sort(np.arctan2(d[..., 1], d[..., 0]), 1); gap = np.maximum(np.diff(an, axis=1).max(1), an[:, 0] + 2 * np.pi - an[:, -1]); sc = np.where(gap < 2.6, r, 0); k = sc.argmax()
        if sc[k] > best[0]: best = (sc[k], c0 + u * q[k, 0] + b * q[k, 1], a)
    return best
def grips(z):
    """centre, direction and radius of the hole that the fingers leave, per hand, relative to the hand joint in model axes"""
    m = np.array([-1, 1, 1]); g = z['grip']; c, a, r = g[:3], g[3:6], float(g[6])   # both hands are the same hand
    return dict(L=dict(centre=c * m, axis=a * m, radius=r), R=dict(centre=c, axis=a, radius=r))
def tryhand(sets):
    B = mh.Base()
    for cu, ha in sets:
        p = Person(B, {**CFG, 'curl': cu, 'hand': ha}); x = p.F.lower(p.X, p.F.W); W = p.F.W; h = 11; m = W[:, h:h + 2].sum(1) > .7; used = np.zeros(len(x), bool); used[np.unique(p.bd.skin)] = True; m &= used; r, c, a = tunnel(x[m], W[m, h + 1] > .6); U = p.F.lower(p.X, W); np.savez(mh.ROOT + '/build/hand_%d_%d.npz' % (ha['thumb'][0], ha['thumb'][1] * 10), x=U, t=p.bd.skin, c=c, a=a, r=r, J=p.F.J); print(cu, ha, 'hole %.1f mm' % (r * 1e3), 'at', np.round(c - p.F.J[h], 3).tolist(), 'axis', np.round(a, 2).tolist(), flush=True)
def full_grip(p):
    """centre (from the wrist), axis (little finger to forefinger) and radius of the room between palm and fingers, for the right hand"""
    W = p.F.W; X = p.F.lower(p.X, W); h = 18; used = np.zeros(len(X), bool); used[np.unique(p.bd.skin)] = True; m = (W[:, h:h + 2].sum(1) > .7) & used; b = lambda n: p.B.w[:, p.B.bones.index(n + '.R')]; fg = sum(b(f'finger{k}-{i}') for k in (2, 3, 4, 5) for i in (1, 2, 3)) > .5; th = sum(b(f'finger1-{i}') for i in (1, 2, 3)) > .25
    root = [X[(b(f'finger{k}-1') > .5) & used].mean(0) for k in (2, 5)]; k = root[0] - root[1]; k /= np.linalg.norm(k); q = X[m & ~th]; c0 = X[m & fg].mean(0); u = np.cross(k, [0, 1, 0]); u /= np.linalg.norm(u); w = np.cross(k, u); y = q - c0; s = np.abs(y @ k) < .030; P = np.stack([y[s] @ u, y[s] @ w], 1); gx = np.linspace(-.035, .035, 71); g = np.stack(np.meshgrid(gx, gx), -1).reshape(-1, 2); d = P[None] - g[:, None]; r = np.linalg.norm(d, axis=2).min(1); an = np.sort(np.arctan2(d[..., 1], d[..., 0]), 1); gap = np.maximum(np.diff(an, axis=1).max(1), an[:, 0] + 2 * np.pi - an[:, -1]); r = np.where(gap < 2.6, r, 0); i = r.argmax(); return np.concatenate([c0 + u * g[i, 0] + w * g[i, 1] - p.F.J[h], k, [r[i]]])
def glb():
    z = dict(np.load(mh.ROOT + '/build/rider.npz')); J = z['J']; lin = lambda h: hexl(h); col = z['cell'][..., :3]; a = z['cell'][..., 3:]; lum_ = bake.lin(col) if hasattr(bake, 'lin') else np.where(col <= .04045, col / 12.92, ((col + .055) / 1.055) ** 2.4)
    # zone of every texel, from the triangles
    from raster import raster
    idx, _ = raster(z['uv'].astype(np.float64), z['tri'].astype(int), H_, W_); zt = np.where(idx >= 0, z['zone'][z['tri'][idx, 0]], 255); from scipy.ndimage import distance_transform_edt; near = distance_transform_edt(zt == 255, return_distances=False, return_indices=True); zt = zt[tuple(near)]; M = np.array([[lin(c) for c in COL[k]] for k in range(8)]); hair = (zt == 4)[..., None]; m = np.where(hair, 1, a); rgb = lum_ * (M[zt, 0] * m + M[zt, 1] * (1 - m)); srgb = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055); rgba = np.concatenate([srgb(rgb.clip(0, 1)), np.where(hair, a, 1)], 2)
    # small relief from the painted folds, seams and weave: darker lies deeper
    h = np.log(lum_.mean(2).clip(.01)); h = np.clip(h - gaussian_filter(h, 24), -.7, .5); h = gaussian_filter(h, .8) + 1.2 * gaussian_filter(h, 3); k = np.array([.5, 1.5, 1.5, .5, .8, 1.0, 1.5, 0])[zt]; dy, dx = np.gradient(h * 1.0); n = np.stack([-dx * k * 1.6, dy * k * 1.6, np.ones_like(h)], 2); n /= np.linalg.norm(n, axis=2, keepdims=True)
    webp = lambda im, **kw: (lambda b: (Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(b, 'WEBP', method=6, **kw), b.getvalue())[1])(io.BytesIO()); rough = np.array([.62, .90, .88, .30, .70, .72, .86, .5])[zt] + np.where(zt == 3, .45 * (1 - z['cell'][..., 3]), 0); orm = np.stack([np.ones_like(rough), rough, np.zeros_like(rough)], 2)[::4, ::4]
    blob, views, acc = bytearray(), [], []
    def view(b, target=None, stride=0):
        while len(blob) % 4: blob.append(0)
        views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(b), **({'target': target} if target else {}), **({'byteStride': stride} if stride else {}))); blob.extend(b); return len(views) - 1
    T = {np.dtype('int8'): 5120, np.dtype('int16'): 5122, np.dtype('float32'): 5126, np.dtype('uint16'): 5123, np.dtype('uint8'): 5121}
    def put(x, typ, target=None, mm=False, norm=False, stride=0): x = np.ascontiguousarray(x); acc.append(dict(bufferView=view(x.tobytes(), target, stride), componentType=T[x.dtype], count=len(x), type=typ, **({'normalized': True} if norm else {}), **({'min': np.atleast_1d(x.min(0)).tolist(), 'max': np.atleast_1d(x.max(0)).tolist()} if mm else {}))); return len(acc) - 1
    meshes, nodes = [], []
    par = list(PARENT); off = J.copy(); off[1:] = [J[i] - J[par[i]] for i in range(1, 32)]; G_ = grips(z)
    for i, b in enumerate(BONES): nodes.append(dict(name=b, translation=np.round(off[i], 5).tolist(), **({'children': [k for k in range(32) if k and par[k] == i]} if any(k and par[k] == i for k in range(32)) else {})))
    for sd, h_ in (('L', 11), ('R', 18)): g = G_[sd]; nodes[h_]['extras'] = dict(grip=np.round(g['centre'], 4).tolist(), gripAxis=np.round(g['axis'], 3).tolist(), gripRadius=round(g['radius'], 4))
    ib = np.zeros((32, 16), np.float32); ib[:, [0, 5, 10, 15]] = 1; ib[:, 12:15] = -J; skin = dict(name='rider', joints=list(range(32)), skeleton=0, inverseBindMatrices=put(ib, 'MAT4')); ids, info = [], {}
    for k, name in enumerate(('body', 'helmet', 'visor', 'backpack', 'helmet_full')):
        t = z['tri'][z['id'][z['tri'][:, 0]] == k].astype(int); u, i = np.unique(t, return_inverse=True); i = i.reshape(-1, 3); i = pack_order(i, len(u)); w = np.round(z['weights'][u] * 255).astype(int); w[:, 0] += 255 - w.sum(1); jn = z['joints'][u].astype(int); jn[w == 0] = 0; nr = z['nrm'][u]; nr = nr / np.maximum(np.linalg.norm(nr, axis=1, keepdims=True), 1e-9)
        at = dict(POSITION=put(z['pos'][u].astype(np.float32), 'VEC3', 34962, True), NORMAL=put(np.pad(np.round(nr * 127).astype(np.int8), ((0, 0), (0, 1))), 'VEC3', 34962, norm=True, stride=4), JOINTS_0=put(jn.astype(np.uint8), 'VEC4', 34962), WEIGHTS_0=put(w.astype(np.uint8), 'VEC4', 34962, norm=True))
        if k != 2: at['TEXCOORD_0'] = put(np.round(z['uv'][u] / [W_, H_] * 65535).clip(0, 65535).astype(np.uint16), 'VEC2', 34962, norm=True)
        if k == 0: at['_LOOSE'] = put(z['loose'][u].astype(np.float32), 'SCALAR', 34962)
        meshes.append(dict(name=name, primitives=[dict(attributes=at, indices=put(i.astype(np.uint16).ravel(), 'SCALAR', 34963), material=1 if k == 2 else 0)])); nodes.append(dict(name=name, mesh=k, skin=0)); ids.append(len(nodes) - 1); info[name] = (len(i), len(u))
    nodes.append(dict(name='rider', children=[0] + ids, extras=dict(height=1.72, facing='-z', grip={s: np.round(G_[s]['centre'], 4).tolist() for s in 'LR'}))); clips = np.load(mh.ROOT + '/build/clips/m.npz'); ci = json.loads(str(clips['info'])); anims = []; q_ = lambda a, b: qmul(a, b)
    for c in ('idle', 'walk', 'ride_cycle', 'ride_scooter', 'ride_bike', 'ride_classic', 'wave'):
        d = clips[c].astype(float); F = len(d); lp = ci[c]['loop']; ix = np.arange(F + (1 if lp else 0)) % F; r, du = d[ix, :, 0], d[ix, :, 1]; tr = 2 * (r[..., 3:] * du[..., :3] - du[..., 3:] * r[..., :3] + np.cross(r[..., :3], du[..., :3])); Pj = mo.qrot(r, np.broadcast_to(clips['J'], tr.shape)) + tr; tm = put((np.arange(len(ix)) / ci[c]['fps']).astype(np.float32), 'SCALAR', mm=True); sa, ch = [], []
        for b in range(32):
            l = r[:, b] if b == 0 else qmul(mo.qinv(r[:, par[b]]), r[:, b]); s = np.ones(len(l))
            for i in range(1, len(l)): s[i] = np.sign((l[i] * l[i - 1]).sum() + 1e-12) * s[i - 1]
            l = l * s[:, None]
            if np.abs(l - l[0]).max() < 1e-4: l_, t_ = l[:1], None
            else: l_, t_ = l, tm
            if t_ is None: t_ = put(np.zeros(1, np.float32), 'SCALAR', mm=True) if 'z0' not in info else info['z0']; info['z0'] = t_
            sa.append(dict(input=t_, output=put(np.round(l_ * 32767).astype(np.int16), 'VEC4', norm=True))); ch.append(dict(sampler=len(sa) - 1, target=dict(node=b, path='rotation')))
        sa.append(dict(input=tm, output=put(Pj[:, 0].astype(np.float32), 'VEC3'))); ch.append(dict(sampler=len(sa) - 1, target=dict(node=0, path='translation'))); anims.append(dict(name=c, samplers=sa, channels=ch, extras=dict(speed=ci[c]['speed'], origin=ci[c].get('origin', 'ground'))))
    info.pop('z0', None); im = [('color', webp(rgba if hair.any() else rgba[..., :3], quality=88, exact=True)), ('normal', webp(n * .5 + .5, quality=86)), ('orm', webp(orm, quality=80))]; images = [dict(name=a_, mimeType='image/webp', bufferView=view(b)) for a_, b in im]
    mat = [dict(name='rider', pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicRoughnessTexture=dict(index=2), metallicFactor=0., roughnessFactor=1.), normalTexture=dict(index=1), alphaMode='MASK', alphaCutoff=.5, doubleSided=True), dict(name='visor', pbrMetallicRoughness=dict(baseColorFactor=[.03, .032, .036, .55], metallicFactor=0., roughnessFactor=.05), alphaMode='BLEND', doubleSided=True)]
    js = dict(asset=dict(version='2.0', generator='tools/assets-people/rider.py'), extensionsUsed=['EXT_texture_webp', 'KHR_mesh_quantization'], extensionsRequired=['EXT_texture_webp', 'KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=[len(nodes) - 1])], nodes=nodes, meshes=meshes, skins=[skin], materials=mat, textures=[dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(3)], samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], images=images, animations=anims, accessors=acc, bufferViews=views)
    while len(blob) % 4: blob.append(0)
    js['buffers'] = [dict(byteLength=len(blob))]; s = json.dumps(js, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4); open(OUT + '/rider.glb', 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(s) + len(blob)) + struct.pack('<I4s', len(s), b'JSON') + s + struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob))
    print('rider.glb %.0f kB' % (os.path.getsize(OUT + '/rider.glb') / 1e3), info, {a_: len(b) // 1000 for a_, b in im}, 'grip', {s_: (np.round(g['centre'], 3).tolist(), np.round(g['axis'], 2).tolist(), round(g['radius'], 4)) for s_, g in G_.items()})
def pack_order(t, nv):
    import pack; return pack.order(t, nv)
FACE = dict(tex='young_asian_male', brow='eyebrow002', stubble=.4, moustache=.25, mou=.3, brow_k=1.2)
def helmets(out):
    """quick CPU picture of head and helmets"""
    import sheet; p = Person(mh.Base(), CFG); p.hair('short02', tris=(2200,), tufts=230); helmet(p); shell_full(p); p.skin(**FACE); p.eyes(); q = next(q for q in p.parts if q['name'] == 'skin'); k = (p.F.W[q['t']][:, :, 4:6].sum(2) > .5).all(1); q['t'], q['uv'], q['split'] = q['t'][k], q['uv'][k], q['split'][k]
    for q in p.parts: q['id'] = np.full(len(q['p']), {'helmet': 1., 'strap': 1., 'visor': 2., 'shell': 4.}.get(q['name'], 0.))
    l, cell, sc = bake.build(p.parts, 900, 700, lods=(12000,), extra=('id',)); l = l[0]; ims = []; y = p.F.J[5][1] + .055; ids = np.round(l['id'][l['tri'][:, 0]]).astype(int)
    for use, yaws in (((0, 1), (0, 50, 120)), ((0, 4, 2), (0, 50, 120)), ((0, 4), (20,))):
        for yaw in yaws: m = {f'{a}_0': l[a] for a in ('pos', 'nrm', 'zone', 'ao', 'joints', 'weights')}; m['uv_0'] = l['uv'] / np.array([900, 700]); m['tri_0'] = l['tri'][np.isin(ids, use)].astype(int); ims.append(sheet.draw('rider', yaw=yaw, H=520, W=420, box=(0, y, .40), data=(m, cell), pal=[COL[i] for i in range(8)]))
    Image.fromarray(np.concatenate(ims, 1)).save(out); print('helmets', {q['name']: len(q['t']) for q in p.parts}, len(l['tri']))
if __name__ == '__main__':
    if sys.argv[1:2] == ['helmets']: helmets(sys.argv[2]); sys.exit()
    if sys.argv[1:] == ['hand']: tryhand([((32, 50, 32), dict(close=1., thumb=(t, k))) for t, k in ((5, .6), (20, .3), (20, .9), (35, .6), (35, 1.1))]); sys.exit()
    if sys.argv[1:] != ['glb']: build()
    glb()
