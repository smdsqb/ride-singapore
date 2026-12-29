"""The cast. Each function dresses one person; CAST lists bodies, faces and colours (palettes)."""
import sys, json, os, time
import numpy as np
from dress import *

S1, S3, S4, S6, EL, FC = [f'system/clothes/{n}/{n}' for n in ('male_casualsuit01', 'male_casualsuit03', 'male_casualsuit04', 'male_casualsuit06', 'male_elegantsuit01', 'female_casualsuit01')]
shoe = lambda n: f'system/clothes/shoes0{n}/shoes0{n}'
RACE = (.62, .23, .15)

# ---- shared pieces -------------------------------------------------------------------------------------------
def sporty(p, base):
    J = p.J; heel, toe = J[22, 2] + .055, J[23, 2] - .075
    def f(x):
        X, Y, Z = x['p'].T; c = np.where(X > 0, J[26, 0], J[22, 0]); d = np.abs(X - c); u = (Z - heel) / (toe - heel); y = Y - .008 * sm(.75, 1.05, u); sole = 1 - sm(.026, .029, y); line = np.exp(-((y - .031) / .0016) ** 4) + sole * np.exp(-((y - .015) / .0012) ** 4) * .5; cap = np.exp(-((u - .80 - .06 * (d / .035) ** 2) / .012) ** 4) * (1 - sole); heelp = np.exp(-((u - .20 + .5 * (Y - .05)) / .012) ** 4) * (1 - sole); tongue = sm(.026, .020, d) * sm(.30, .36, u) * sm(.74, .68, u) * (x['n'][:, 1] > .25); lace = tongue * (np.abs((u / .085) % 1 - .5) < .20)
        b = base * (1 - .55 * line.clip(0, 1)) * (1 - .22 * cap) * (1 - .18 * heelp) * (1 - .14 * tongue) * (1 + .30 * lace) * (1 + .04 * noise(X * 60, Z * 60 + Y * 40, 1)) * (.55 + .45 * x['ao']) * (.80 + .30 * np.clip(x['n'][:, 1], -.2, 1)); return np.repeat(np.clip(b, 0, 1)[:, None], 3, 1), 1 - np.maximum(sole, lace * .9)
    return f
def shoes(p, n=3, base=.62, tris=(330, 90)):
    p.mhc(shoe(n), 'shoes', None, 5, sporty(p, .86) if n == 5 else mhcloth(shoe(n), (.05, .05, .95, .85), .55, base, use_ao=False), tris, 1.1, cuts=[lambda g: .135 - g.v[:, 1]], hull=True)
def jeans(p, src=S3, belt=None, tris=(800, 260), cuts=()):
    reg = {S3: (.12, .45, .7, .95), S6: (.05, .1, .7, .5), FC: (.05, .1, .7, .5)}[src]; p.mhc(src, 'trousers', {S3: lambda c, u: (u[:, 1] > .40) & (u[:, 0] > .055) & (u[:, 0] < .825) & (c[:, 1] < 1.02) & (np.abs(c[:, 0]) < .24) & ~s3shirt(c, u), S6: lambda c, u: (u[:, 1] < .565) & (u[:, 0] < .77), FC: lambda c, u: (u[:, 1] < .565) & (u[:, 0] < .755)}[src], 2, mhcloth(src, reg, .55, .66, denim=True), tris, 1., cuts=list(cuts), more=p.legfolds(.8), far=('legs',))
def s3shirt(c, u): return False
def comp_split(p, src, top):
    """True for faces of the upper garment, by connected piece"""
    c = mh.Clo(f'{mh.ROOT}/packs/{src}.mhclo'); k = bake.comps(len(c.v0), c.tri); y = p.F.stage1(c.fit(p.F.v), c.weights(p.F.W)); lab = {i: y[k == i][:, 1].mean() for i in np.unique(k)}; m = np.array([lab[i] for i in k[c.tri[:, 0]]]); return m > np.mean(sorted(set(lab.values()))[-2:]) if top else m <= np.mean(sorted(set(lab.values()))[-2:])
def mh_piece(p, src, top, **k):
    m = comp_split(p, src, top); p.mhc(src, k.pop('name'), lambda c, u: m, **k)
def trousers(p, src=EL, belt=False, tris=(640, 210), k=.5, base=.72):
    if src == EL: mh_piece(p, EL, False, name='trousers', zone=2, shade=mhcloth(EL, (.05, .05, .7, .4), k, base, plain=True), tris=tris, more=p.legfolds(1.), far=('legs',))
    else: p.mhc(S1, 'trousers', lambda c, u: (u[:, 0] > .355) & (u[:, 0] < .72), 2, mhcloth(S1, (.40, .1, .68, .4), .0 if belt == 'formal' else .7, base, use_ao=True, plain=belt == 'formal', pattern=lambda x: 1 - sm(p.beltline(x) - .002, p.beltline(x) + .002, x['p'][:, 1])), tris, more=p.legfolds(1.), far=('legs',))
def beltline(s, x): return s.J[1, 1] + .003 - .10 * (x['p'][:, 2] - s.J[1, 2]) * 0
Person.beltline = beltline
def tucked_shirt(p, pattern=None, tris=(1200, 400), sleeve=None, base=.80, puff=0., extra=None):
    reg = (.02, .1, .3, .6); cuts = [] if sleeve is None else [lambda g: sleeve - p.arm_t(g)]
    p.mhc(S1, 'shirt', lambda c, u: ((u[:, 0] < .355) & (u[:, 1] < .69)) | ((u[:, 0] > .72) & (u[:, 1] < .795)), 1, over(mhcloth(S1, reg, .55, base, pattern=pattern), extra), tris, 1.15, cuts=cuts, puff=puff, more=p.creases(1., 1.1, 0.), far=('trunk', 'sleeves'))
def loose_shirt(p, pattern=None, sleeve=None, tris=(1000, 330), base=.80, puff=0., extra=None, name='shirt', zone=1, **k):
    mh_piece(p, S3, True, name=name, zone=zone, shade=over(mhcloth(S3, (.3, .1, .5, .4), 0, base, plain=True, pattern=pattern), extra), tris=tris, dens=1.1, cuts=[] if sleeve is None else [lambda g: sleeve - p.arm_t(g)], puff=puff, edit=closed_front(p), fold=1.5, more=p.creases(k.pop('crease', 1.), .8, 1.2, 1.7), far=('trunk', 'sleeves'), **k)
def closed_front(p):
    """the two fronts of a shirt share their bones along the buttons, or they gape at the first step"""
    def f(g):
        J = p.J; x, y, z = g.v.T; front = (z < J[3, 2] - .01) & (y < J[4, 1] + .02); near = front & (np.abs(x) < .06); W = g.W.copy(); W[:, 6:20] = 0; W[:, 0] += 1e-3; W /= W.sum(1, keepdims=True); i = np.flatnonzero(near); o = i[np.argsort(y[i])]; ys = np.linspace(y[o].min(), y[o].max(), 60); K = np.exp(-((ys[:, None] - y[o][None]) / .025) ** 2) + 1e-9; T = K @ W[o] / K.sum(1, keepdims=True); k = (sm(.115, .045, np.abs(x)) * front)[:, None]; M = np.stack([np.interp(y, ys, T[:, b]) for b in range(32)], 1); g.W = g.W * (1 - k) + M * k; return g
    return f
def tee(p, src=S6, pattern=None, tris=(1000, 330), base=.80, extra=None, puff=0., sleeve=None):
    mh_piece(p, src, True, name='tee', zone=1, shade=over(mhcloth(src, (.05, .65, .9, .95), 0, base, plain=True, pattern=pattern), extra), tris=tris, dens=1.1, puff=puff, cuts=[] if sleeve is None else [lambda g: sleeve - p.arm_t(g)], more=p.creases(.9, .7, .8, 1.5), far=('trunk', 'sleeves'))
def over(f, extra):
    """extra(x) -> (k, rgb, mask) painted on top"""
    if extra is None: return f
    def g(x):
        c, a = f(x)
        for k, col, m in extra(x): k = k[:, None]; c = c * (1 - k) + np.asarray(col) * (x['ao'][:, None] * .5 + .5) * k; a = a * (1 - k[:, 0]) + m * k[:, 0]
        return c, a
    return g
def sandals(p, col='#3a2417', kind='toe'):
    """soles as solids, straps painted on the feet"""
    X, W = p.X, p.F.W
    for sd in 'LR':
        i = ID['foot' + sd]; j = ID['toe' + sd]; m = (W[:, i] + W[:, j] > .6) & (X[:, 1] < .045); m &= np.isin(np.arange(len(X)), np.unique(p.bd.skin)); q = X[m][:, [0, 2]]; c = q.mean(0); th = np.linspace(0, 2 * np.pi, 28, endpoint=False); r = hull_radius(q - c, th) + .005; o = np.stack([np.sin(th) * r + c[0], -np.cos(th) * r + c[1]], 1); v = np.concatenate([np.stack([o[:, 0], np.full(28, y), o[:, 1]], 1) for y in (.0205, .0)] + [[[c[0], .0205, c[1]]]]); t = [(k, (k + 1) % 28, 28 + k) for k in range(28)] + [((k + 1) % 28, 28 + (k + 1) % 28, 28 + k) for k in range(28)] + [((k + 1) % 28, k, 56) for k in range(28)]; t = np.array(t)[:, [0, 2, 1]] if 0 else np.array(t); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); ce = v[t].mean(1) - [c[0], .01, c[1]]; bad = (n * ce).sum(1) < 0; t[bad] = t[bad][:, [0, 2, 1]]
        w = np.zeros((len(v), 32)); w[:, i] = 1; tw = sm(X[j_ := 0, 0] * 0 + p.J[j, 2] + .03, p.J[j, 2] - .02, v[:, 2]); w[:, j] = tw; w[:, i] = 1 - tw
        p.solid('sole' + sd, v, t, i, lambda x: (np.repeat(shaded(x, np.full(len(x['p']), .55))[:, None], 3, 1), np.ones(len(x['p']))), 5, (70, 26), .8, W=w, layer=False, near=True)
    def paint(s, pt, n):
        k = np.zeros(len(pt))
        for sd in 'LR':
            f, t = s.J[ID['foot' + sd]], s.J[ID['toe' + sd]]; u = (pt[:, 2] - f[2]) / (t[2] - f[2]); near = (np.abs(pt[:, 0] - f[0]) < .075) & (pt[:, 1] < .115)
            band = lambda a, w: np.exp(-((u - a) / w) ** 6); up = sm(.024, .032, pt[:, 1]); k = np.maximum(k, near * up * np.maximum(band(.72 + 0 * u, .13), band(.0, .07) * (pt[:, 1] < .085) if kind != 'slip' else 0))
        return k, hexl(col) * .9
    return paint
def disc_grid(rings, n=24):
    """rings: list of (radius_fn(th), height, centre xz) -> v, t; closes the last ring with a point"""
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); v = []
    for r, y, c in rings: r = r(th) if callable(r) else np.full(n, r); yy = y(th) if callable(y) else np.full(n, y); v.append(np.stack([np.sin(th) * r + c[0], yy, -np.cos(th) * r + c[1]], 1))
    P = np.array(v); t = grid(P, True); return P.reshape(-1, 3), t
def orient(v, t, c): n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); b = (n * (v[t].mean(1) - c)).sum(1) < 0; t = t.copy(); t[b] = t[b][:, [0, 2, 1]]; return t
def head_ring(p, y): q = p.X[(p.F.W[:, 5] > .6) & (np.abs(p.X[:, 1] - y) < .012)]; c = np.array([0, .5 * (q[:, 2].min() + q[:, 2].max())]); return q[:, [0, 2]] - c, c
def peaked_cap(p, zone=3):
    y0 = p.eyeL[1] + .058; q, c = head_ring(p, y0); top = p.X[p.F.W[:, 5] > .6][:, 1].max(); r0 = lambda th: hull_radius(q, th) + .009; tilt = lambda th: y0 + .004 - .012 * -np.cos(th) * 0 + .016 * np.cos(th)
    rings = [(lambda th: r0(th) - .002, lambda th: tilt(th), c), (r0, lambda th: tilt(th) + .001, c), (r0, lambda th: tilt(th) + .036, c), (lambda th: r0(th) + .022, lambda th: tilt(th) + .062 + .012 * np.cos(th), c), (lambda th: r0(th) + .016, lambda th: tilt(th) + .073 + .014 * np.cos(th), c), (lambda th: r0(th) * .55, lambda th: tilt(th) + .080 + .008 * np.cos(th), c), (lambda th: r0(th) * .02, lambda th: tilt(th) + .082, c)]
    v, t = disc_grid(rings, 28); t = orient(v, t, np.array([c[0], y0 + .03, c[1]])); y1 = y0
    def shade(x): h = x['p'][:, 1] - y0 - .016 * -(x['p'][:, 2] - c[1]) / .1; b = shaded(x, np.full(len(h), .82) * weave(x, x['p'][:, 0], x['p'][:, 2], .04)); band = sm(.039, .036, h); bd_ = np.exp(-((x['p'][:, 0] / .016) ** 2 + ((h - .024) / .016) ** 2) ** 3) * (x['p'][:, 2] < c[1]); col = np.repeat(b[:, None], 3, 1) * (1 - bd_[:, None]) + hexl('#c9a94e') * bd_[:, None]; return col, np.clip(1 - band - bd_, 0, 1) * 1.
    p.solid('cap', v, t, 5, shade, zone, (260, 90), 2., layer=False)
    a = np.linspace(-1.15, 1.15, 15); r = r0(a); i = np.stack([np.sin(a) * r + c[0], tilt(a) + .004, -np.cos(a) * r + c[1]], 1); o = np.stack([np.sin(a) * (r + .052 * np.cos(a * 1.25).clip(0) ** .5) + c[0], tilt(a) + .004 - .024 * np.cos(a * 1.25).clip(0) ** .5, -np.cos(a) * (r + .052 * np.cos(a * 1.25).clip(0) ** .5) + c[1]], 1); P = np.array([i, .5 * (i + o) + [0, .003, 0], o, .5 * (i + o) - [0, .003, 0], i - [0, .004, 0]]); v = P.reshape(-1, 3); t = grid(P); t = orient(v, t, v.mean(0) - [0, .0, 0]); p.solid('visor', v, t, 5, lambda x: (np.tile([.012, .012, .014], (len(x['p']), 1)), np.zeros(len(x['p'])) + 1), 7, (60, 24), 1.5, layer=False, near=True)
def hard_hat(p):
    y0 = p.eyeL[1] + .052; q, c = head_ring(p, y0); r0 = lambda th: hull_radius(q, th) + .020; T = lambda th: y0 + .010 * np.cos(th); rings = [(lambda th: r0(th) + .022 + .018 * np.cos(th).clip(0) ** 2, lambda th: T(th) - .004, c), (lambda th: r0(th) + .024 + .02 * np.cos(th).clip(0) ** 2, lambda th: T(th) + .001, c), (lambda th: r0(th) + .002, lambda th: T(th) + .010, c)]
    for a in np.linspace(.12, 1.45, 6): rings.append((lambda th, a=a: r0(th) * np.cos(a) ** .8 * (1 + .02 * (np.abs(np.sin(th)) < .16)), lambda th, a=a: T(th) + .012 + .125 * np.sin(a) + .006 * (np.abs(np.sin(th)) < .16), c))
    rings.append((.001, y0 + .012 + .127, c)); v, t = disc_grid(rings, 32); t = orient(v, t, np.array([c[0], y0 - .06, c[1]])); p.solid('hardhat', v, t, 5, lambda x: (np.repeat(shaded(x, np.full(len(x['p']), .85))[:, None], 3, 1), np.ones(len(x['p']))), 3, (300, 90), 1.5, layer=False)
def vest(p, zone=3, ease=.022):
    J = p.J; g = p.top(.012, J[20, 1] + .02, .10, dict(front=.20, back=.035, w=.088, vee=1.), cuts=[]); g.v = g.v + g.normals() * (ease - .012) + 0; g = outside(g, p.bd, .012, p.bd.torso()); lab = p.panels(g)
    def pat(x): X, Y = np.abs(x['p'][:, 0]), x['p'][:, 1]; h = np.exp(-((Y - J[1, 1] - .02) / .026) ** 8) + np.exp(-((X - .088) / .020) ** 8) * (Y > J[1, 1] + .03); zip_ = np.exp(-(x['p'][:, 0] / .006) ** 4) * (x['p'][:, 2] < J[3, 2]); return 1 - np.clip(h + zip_ * .8, 0, 1)
    p.part('vest', g, unwrap(g, lab), cloth(.86, pat), zone, (560, 170), 1.)

# ---- people --------------------------------------------------------------------------------------------------
def office_m(p):
    tucked_shirt(p, p.cfg.get('pat')); trousers(p, S1, 'formal'); shoes(p, 3); p.hair(p.cfg.get('hairdo', 'short04')); p.skin(**p.cfg['face']); p.eyes()
def tee_jeans(p):
    tee(p, S6, extra=p.cfg.get('print') and p.cfg['print'](p)); jeans(p, S6); p.tuck('trousers', 'tee', margin=.05, pull=.012); shoes(p, 5, .85); p.hair(p.cfg.get('hairdo', p.cfg.get('hair', 'short01'))); p.skin(**p.cfg['face']); p.eyes()
def office_heavy(p):
    loose_shirt(p, checks(.045, .86, 'uv'), sleeve=.36, puff=.003); trousers(p, EL); p.tuck('trousers', 'shirt', margin=.05, pull=.014); shoes(p, 4); p.hair(p.cfg.get('hairdo', 'short04')); p.skin(**p.cfg['face']); p.eyes()
def kurta_m(p):
    J = p.J; nk = dict(front=.055, back=.03, w=.068); jeans(p, S6); g = p.tunic(hem=.60, sleeve=.80, neck=nk, ease=.014, slit=.55); y0 = J[4, 1]
    def pat(x): X, Y, Z = x['p'].T; f = Z < J[3, 2] - .02; pl = np.exp(-((X) / .016) ** 8) * (Y > y0 - .30) * f; col = np.abs(p.neckline(G(x['p'], np.zeros((0, 3), int), np.zeros((len(X), 32))), **nk)) < .16; return 1 - np.clip(pl * .75 + col * 1., 0, 1)
    p.part('kurta', g, unwrap(g, p.panels(g)), cloth(.80, pat, .07), 1, (1500, 470), 1., far=('trunk', 'sleeves')); p.tuck('trousers', 'kurta', .55); st = sandals(p); p.hair(p.cfg.get('hairdo', 'short01')); p.skin(straps=st, **p.cfg['face']); p.eyes()
def salwar(p):
    J = p.J; nk = dict(front=.10, back=.05, w=.075); ea = lambda y: .005 + .036 * sm(.12, .24, y) * sm(.42, .31, y); g = p.legs(ea, hem=.095, crease=1.1); p.part('salwar', g, unwrap(g, p.panels(g)), cloth(.80, None, .05), 2, (620, 190), .8, far=('legs',)); g = p.tunic(hem=.40, sleeve=.52, neck=nk, ease=.011, slit=.62); y0 = J[4, 1]
    def pat(x): X, Y, Z = x['p'].T; U, V = np.arctan2(X, -(Z - J[1, 2])) * .17, Y; c = ((U / .055 + .5 * (np.floor(V / .055) % 2)) % 1 - .5) ** 2 + ((V / .055) % 1 - .5) ** 2; m = (c < .022) * 1.; hem = sm(.462, .456, Y) + np.exp(-((Y - .475) / .003) ** 4); yoke = np.exp(-((X) / (.055)) ** 8) * (Y > y0 - .24) * (Z < J[3, 2] - .02) * .7; return 1 - np.clip(m * .9 + hem + yoke * (tri(X / .012) * .3 + .7), 0, 1)
    p.part('kameez', g, unwrap(g, p.panels(g)), cloth(.80, pat, .05), 1, (1450, 440), 1., far=('trunk', 'sleeves')); p.tuck('salwar', 'kameez', .62); dupatta(p); p.follow('dupatta', 'kameez', .45, .60); st = sandals(p, '#5a3a1e', 'slip'); p.combed(**p.cfg.get('hair', {})); p.skin(straps=st, **p.cfg['face']); p.eyes()
def dup_keys(p, dip=.0):
    J = p.J; ys, xs = J[7, 1], abs(J[7, 0]); w = xs * .52; yc = J[3, 1] + .015 - dip; A = []
    half = [(0, L([.03, .62, 0], [.21, .62, 0]), L([.1, 0, 1], [.35, 0, 1])), (.16, L([.045, ys - .16, 0], [.16, ys - .16, 0]), L([.05, 0, 1], [.2, 0, 1])), (.255, L([w * .80, ys - .06, -.0], [w * 1.62, ys - .06, 0]), L([.05, .35, 1], [.12, .35, 1])), (.29, L([w * .80, ys - .06, -.01], [w * 1.62, ys - .06, -.01]), L([0, 1, 0], [.1, 1, 0])), (.325, L([w * .78, ys - .06, -.0], [w * 1.6, ys - .06, 0]), L([0, .3, -1], [.1, .3, -1])), (.41, L([w * .5, yc + .045, 0], [w * 1.15, yc - .10, 0]), L([.08, 0, -1], [.12, 0, -1]))]
    mir = lambda f: (lambda t: f(t) * np.array([-1, 1, 1])); return half + [(.5, L([0, yc, 0], [0, yc - .17, 0]), L([0, 0, -1], [0, 0, -1]))] + [(1 - s, mir(a), mir(d)) for s, a, d in reversed(half)]
def dupatta(p, tris=(620, 200), pat=None, zone=3):
    g = p.band(dup_keys(p), 96, 16, .012, .009, 5); g.v = g.smooth(2, .4); g = outside(g, p.bd, .006, p.bd.torso()); g.v = g.v + g.normals() * np.where(g.normals()[:, 2] > 0, 1, -1)[:, None] * (.010 * sm(p.J[1, 1] + .10, p.J[1, 1] - .05, g.v[:, 1]) * (g.v[:, 2] > p.J[1, 2]))[:, None]; g.W = p.bd.weights(g.v, False); low = sm(.80, .62, g.v[:, 1])[:, None]; g.W = g.W * (1 - .0 * low)
    Lm = float(g.ch['ln'].max()); f = pat or (lambda x: (lambda e, s_: 1 - np.clip(sm(.06, .05, s_) + sm(.012, .016, e) * sm(.030, .026, e) + sm(.040, .043, e) * sm(.052, .049, e), 0, 1))(np.minimum(x['ln'][:, 0], Lm - x['ln'][:, 0]), np.minimum(x['ac'][:, 0], 1 - x['ac'][:, 0]))); p.part('dupatta', g, p.band_uv(g, .30), cloth(.84, f, .05), zone, tris, .8)
def saree(p):
    c = p.cfg; J = p.J; yw = J[1, 1] + .02; a = np.radians; th = a(np.concatenate([np.linspace(-32, 24, 57), np.linspace(24, 328, 78)[1:-1]])); vs = c.get('saree', {})
    bl = p.top(.004, J[3, 1] - .115, vs.get('sleeve', .32), dict(front=.105, back=.09, w=.088)); p.part('blouse', bl, unwrap(bl, p.panels(bl)), cloth(.80, lambda x: 1 - sm(vs.get('sleeve', .32) - .035, vs.get('sleeve', .32) - .03, p.arm_t(G(x['p'], np.zeros((0, 3), int), np.repeat((np.abs(x['p'][:, :1]) > .16) * 1., 32, 1)))), .04), 2, (420, 130), .9, far=('trunk', 'sleeves'))
    def pl(t, y): d = np.degrees(np.where(t > np.pi, t - 2 * np.pi, t)); w = sm(-30, -24, d) * sm(22, 16, d); return w * (.003 + .009 * sm(.9, .6, y)) * tri((d + 30) / 8) + w * .010
    sk = p.skirtg(yw, .072, lambda y: .008 + .012 * float(sm(.9, .5, y)), th, pl); sk.v = sk.smooth(2, .45); motif = vs.get('motif', 'buti'); bw = vs.get('border', .075)
    def body_pat(u, v):
        if motif == 'buti': q = ((u / .075 + .5 * (np.floor(v / .075) % 2)) % 1 - .5) ** 2 + (((v / .075) % 1 - .5) * 1.2) ** 2; return (q < .016) * .9
        if motif == 'lines': return .8 * (np.abs((v / .055) % 1 - .5) < .09) + .5 * (np.abs((u / .11) % 1 - .5) < .03)
        if motif == 'print': return .75 * (noise(u * 1.6, v * 1.6, 1) + .6 * noise(u * 3 + .3, v * 3, 1) > .22)
        return np.zeros(len(u))
    def sp(x): Y = x['p'][:, 1]; b = sm(bw + .072, bw + .070, Y); s2 = np.exp(-((Y - bw - .085) / .0035) ** 4); return 1 - np.clip(b * (.75 + .25 * (np.abs((x['uv'][:, 0] / .02) % 1 - .5) < .3)) + s2 + (1 - b) * body_pat(x['uv'][:, 0], x['uv'][:, 1]), 0, 1)
    p.part('saree', sk, p.tube_uv(sk), cloth(.82, sp, .05), 1, (1500, 470), .85, far=('trunk',)); ys, xs_ = J[7, 1], abs(J[7, 0]); xs = L([-xs_ * .47, ys - .05, -.02], [-xs_ * .92, ys - .05, -.02]); h = J[3, 1] - 1.041
    Yk = lambda y: y + h * sm(.85, 1.1, y)
    keys = [(0, L([0, Yk(1.05), 0], [0, Yk(.845), 0]), L([.8, 0, .6], [.75, 0, .7])), (.08, L([0, Yk(1.055), 0], [0, Yk(.85), 0]), L([1, 0, -.1], [1, 0, .05])), (.20, L([0, Yk(1.085), 0], [0, Yk(.865), 0]), L([.6, 0, -.9], [.6, 0, -.9])), (.32, L([0, Yk(1.15), 0], [-.01, Yk(.91), 0]), L([0, 0, -1], [0, 0, -1])), (.43, L([-.05, Yk(1.205), 0], [-.09, Yk(1.02), 0]), L([-.05, 0, -1], [-.4, 0, -1])), (.53, xs, L([0, .35, -1], [-.2, .35, -1])), (.58, xs, L([0, 1, -.05], [-.15, 1, -.05])), (.63, xs, L([0, .35, 1], [-.1, .35, 1])), (.74, L([-.03, Yk(1.05), 0], [-.17, Yk(1.05), 0]), L([0, 0, 1], [0, 0, 1])), (1, L([0, .56, 0], [-.24, .56, 0]), L([0, 0, 1], [0, 0, 1]))]
    g = p.band(keys, 100, 28, .012, .010, 7, lambda a: 1 - .5 * (1 - sm(.50, .70, a)) if a < .6 else 1.); g.v = g.smooth(1, .4); rx = abs(J[14, 0]) * .93; fl_ = (g.v[:, 1] < ys - .03) & (g.v[:, 0] > 0); g.v[fl_, 0] = np.minimum(g.v[fl_, 0], rx + .15 * (g.v[fl_, 0] - rx).clip(0)); g.v = g.smooth(3, .5); g = outside(g, p.bd, .005, p.bd.torso()); W = p.bd.weights(g.v, False); am = g.v[:, 0] > -.02; W[am, 3] += W[am][:, 6:20].sum(1); W[np.ix_(am, np.arange(6, 20))] = 0   # the cloth under the right arm belongs to the chest
    b = sm(J[20, 1] + .05, J[20, 1] - .10, g.v[:, 1])[:, None]; W2 = skirt_weights(p.bd, g.v); g.W = W * (1 - b) + W2 * b
    def pp(x): c_, l = x['ac'][:, 0], x['al'][:, 0]; e = np.minimum(c_, 1 - c_); b = sm(.115, .11, e); end = sm(.90, .905, l); ln = np.exp(-((e - .15) / .010) ** 4) + np.exp(-((l - .875) / .006) ** 4); return 1 - np.clip(np.maximum(b, end) * (.75 + .25 * (np.abs((x['ln'][:, 0] / .02) % 1 - .5) < .3)) + ln + (1 - np.maximum(b, end)) * body_pat(x['ln'][:, 0], c_ * .9), 0, 1)
    if c.get('over'): c['over'](p)   # the pallu is tucked away under the vest
    else: p.part('pallu', g, p.band_uv(g, .55), cloth(.82, pp, .05), 1, (1000, 330), .85)
    st = sandals(p, '#3b2a1c', 'slip'); p.hid |= (p.F.W[:, 20:28].sum(1) > .5) & (p.X[:, 1] > .17); p.combed(**c.get('hair', {})); p.skin(straps=st, **c['face']); p.eyes()

def at_arm(p, x, lim=.165): return p.arm_t(G(x['p'], np.zeros((0, 3), int), np.repeat((np.abs(x['p'][:, :1]) > lim) * 1., 32, 1)))
def uniform(p, badge='#23252b'):
    """shoulder straps, pocket flaps, name plate, arm patch"""
    J = p.J
    def f(x):
        X, Y, Z = x['p'].T; n = x['n']; f_ = Z < J[3, 2]; t = at_arm(p, x); ax = np.abs(X); sh = (n[:, 1] > .55) * sm(.085, .09, ax) * sm(.175, .17, ax) * (np.abs(Z - J[7, 2]) < .022); y = J[3, 1] + .035
        flap = f_ * (np.abs(ax - .083) < .046) * (np.abs(Y - y) < .012 + .004 * (1 - np.abs(ax - .083) / .046)); edge = flap * (np.abs(Y - y) > .0095); plate = f_ * (np.abs(X - .083) < .032) * (np.abs(Y - y - .024) < .0065); patch_ = (t > .16) * (t < .34) * (np.abs(Z - J[7, 2]) < .030) * (np.abs(n[:, 0]) > .5)
        return [(sh * 1., .8, 0.), (edge * .35, .45, 1.), (plate * 1., hexl(badge), 1.), (patch_ * 1., .8, 0.)]
    return f
def guard(p):
    tucked_shirt(p, sleeve=.40, extra=uniform(p)); trousers(p, S1, 'formal'); shoes(p, 4, .35); peaked_cap(p); p.hair(p.cfg.get('hairdo', 'short04')); p.skin(**p.cfg['face']); p.eyes()
def delivery(p):
    J = p.J
    def mark(x):   # an invented brand: a ring with two slanted strokes
        X, Y, Z = x['p'].T; f_ = Z < J[3, 2]; yk = J[3, 1] + .075 - .16 * np.abs(X); sh = np.maximum(sm(yk, yk + .004, Y), sm(.185, .189, np.abs(X))); y = Y - J[2, 1] - .06; r = np.hypot(X, y); back = (~f_) * (((r < .085) & (r > .070)) | ((np.abs(X + .014 - y * .5) < .012) & (r < .055)) | ((np.abs(X - .020 - y * .5) < .008) & (r < .05))); r2 = np.hypot(X - .075, Y - J[3, 1] - .01); fr = f_ * (((r2 < .020) & (r2 > .014)) | (r2 < .006)); return [(sh * 1., .8, 0.), (back * 1., .85, 0.), (fr * 1., .85, 0.)]
    tee(p, S4, extra=mark); jeans(p, S6); p.tuck('trousers', 'tee', margin=.05, pull=.012); shoes(p, 5, .6); p.hair(p.cfg.get('hairdo', 'short02')); p.skin(**p.cfg['face']); p.eyes()
def builder(p):
    loose_shirt(p, sleeve=.88); trousers(p, EL); vest(p); p.under('shirt', 'vest'); shoes(p, 4, .45); hard_hat(p); p.hair(p.cfg.get('hairdo', 'short04')); p.skin(**p.cfg['face']); p.eyes()
def wrapped(p, pat, hem, waist=0., sleeve=.40, shirt=None):
    """veshti or lungi under a loose shirt"""
    J = p.J; deg = lambda t: np.degrees(np.where(t > np.pi, t - 2 * np.pi, t)); fold = lambda t, y: .012 * sm(-26, -20, deg(t)) * sm(34, 28, deg(t)) + .006 * tri(deg(t) / 11) * sm(-24, -18, deg(t)) * sm(12, 8, deg(t)) + .004 * np.sin(np.round(9.) * t + y * 5) * sm(.9, .4, y); g = p.skirtg(J[1, 1] - .02 + waist, hem, lambda y: .010 + .030 * float(sm(.95, .5, y)), None, fold, .99); g.v = g.smooth(1, .4)
    p.part('wrap', g, p.tube_uv(g), cloth(.84, pat, .05), 2, (950, 300), .8, far=('trunk',)); loose_shirt(p, shirt, sleeve=sleeve, puff=.008); p.tuck('wrap', 'shirt', margin=.05, pull=.012); p.hid |= (p.F.W[:, 20:28].sum(1) > .5) & (p.X[:, 1] > hem + .14)   # legs nobody sees must not come through a thin cloth
def elder(p):
    bd = lambda x: 1 - np.clip(np.exp(-((x['p'][:, 1] - .115) / .014) ** 8) + np.exp(-((np.degrees(np.arctan2(x['p'][:, 0], -(x['p'][:, 2] - p.J[1, 2]))) - 24) / 3.2) ** 8) * (x['p'][:, 2] < p.J[1, 2]), 0, 1); wrapped(p, bd, .085); st = sandals(p); p.hair(p.cfg.get('hairdo', 'short04')); p.skin(straps=st, **p.cfg['face']); p.eyes(); p.glasses()
def vendor(p):
    wrapped(p, lambda x: checks(.085, .72)(x) * (.75 + .25 * checks(.0283, .85)(x)), .15, shirt=stripes(0, .022, .75)); st = sandals(p); p.hair(p.cfg.get('hairdo', 'short01')); p.skin(straps=st, **p.cfg['face']); p.eyes()
def kurti(p):
    J = p.J; nk = dict(front=.085, back=.04, w=.070); g = p.legs(lambda y: .0045, hem=.085); p.part('leggings', g, unwrap(g, p.panels(g)), cloth(.74, None, .03), 2, (560, 180), .7, far=('legs',)); g = p.tunic(hem=.52, sleeve=.80, neck=nk, ease=.012, slit=.55); y0 = J[4, 1]
    def pat(x):   # a border print: a row of diamonds between lines above a plain hem, small dots in the cloth, a stitched placket with buttons, a band at the cuffs
        X, Y, Z = x['p'].T; U = np.arctan2(X, -(Z - J[1, 2])) * .19; tr = np.abs(X) < .25; ln = lambda y0_, w=.0022: np.exp(-((Y - y0_) / w) ** 4); fr = Z < J[3, 2] - .02; cell = lambda a, p: np.abs((a / p) % 1 - .5) * p; row = np.floor(Y / .052) % 2
        hem_ = sm(.541, .538, Y) + ln(.549) + (np.abs(cell(U, .034) / .0135) + np.abs(Y - .574) / .0165 < 1) + ln(.599) + ln(.606, .0016); dots = (np.hypot(cell(U + .026 * row, .052), cell(Y, .052)) < .0042) * (Y > .635) * (Y < y0 - .05); pl_ = fr * (Y > y0 - .215) * (np.exp(-((np.abs(X) - .021) / .0022) ** 4) + (np.hypot(X, cell(Y - y0, .036)) < .0045)) + fr * (np.abs(X) < .021) * ln(y0 - .213); t_ = at_arm(p, x, .2); cuff = np.exp(-((t_ - .755) / .014) ** 6) + np.exp(-((t_ - .715) / .005) ** 4)
        return 1 - np.clip(tr * (hem_ + .85 * dots * (np.abs(X) > .03) + .9 * pl_) + ~tr * cuff * .9, 0, 1)
    p.part('kurti', g, unwrap(g, p.panels(g)), cloth(.80, pat, .05), 1, (1400, 430), 1., far=('trunk', 'sleeves')); p.tuck('leggings', 'kurti', .55); st = sandals(p, '#4a3020', 'slip'); p.combed(**p.cfg.get('hair', {})); p.skin(straps=st, **p.cfg['face']); p.eyes()
def jeans_f(p):
    tee(p, FC, extra=lambda x: [((np.abs(x['p'][:, 1] - p.J[3, 1] + .02) < .012) * (np.abs(x['p'][:, 0]) < .075) * (x['p'][:, 2] < p.J[3, 2]) * 1., .8, 0.)]); jeans(p, FC); p.tuck('trousers', 'tee', margin=.05, pull=.010); shoes(p, 5, .85); p.combed(**p.cfg.get('hair', {})); p.skin(**p.cfg['face']); p.eyes()
def formal_f(p):
    loose_shirt(p, stripes(0, .012, .82), sleeve=.80); trousers(p, EL); p.tuck('trousers', 'shirt', margin=.05, pull=.014); shoes(p, 1, .4); p.combed(**p.cfg.get('hair', {})); p.skin(**p.cfg['face']); p.eyes(); p.glasses()
def abaya(p):
    J = p.J; g = p.tunic(hem=.045, sleeve=1.02, neck=dict(front=.03, back=.02, w=.07), ease=.018, flare=2.6, slit=0, loose=.05, sim=24); p.part('abaya', g, unwrap(g, p.panels(g)), cloth(.80, lambda x: 1 - np.clip(np.exp(-((at_arm(p, x, .2) - .93) / .035) ** 8), 0, 1), .05), 1, (1900, 620), .85, far=('trunk', 'sleeves')); p.hijab(); p.follow('hijab', 'abaya', J[4, 1] + .005, J[4, 1] - .035); shoes(p, 1, .4); W = p.F.W   # closed shoes: a bare foot flashes through dark cloth at every step
    p.hid |= (W[:, 20:28].sum(1) > .5) & (p.X[:, 1] > .075) | (W[:, [1, 2, 3, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17]].sum(1) > .5) & (at_arm(p, dict(p=p.X)) < .90); p.skin(scalp=0, **p.cfg['face']); p.eyes()

def head(p):
    """the head alone, for quick looks"""
    if p.cfg['fn'] is abaya: p.hijab(); p.skin(scalp=0, **p.cfg['face'])
    else: (p.combed(**p.cfg['hair']) if 'hair' in p.cfg else p.hair(p.cfg.get('hairdo', 'short04'))); p.skin(**p.cfg['face'])
    p.eyes()

CAST = {
    'office_m': dict(fn=office_m, sk='m', shape=dict(gender=1, age=28, muscle=.5, weight=.42, height=.45, race=RACE), detail={'head/head-oval': .5, 'nose/nose-volume-incr': .3}, face=dict(tex='young_caucasian_male', brow='eyebrow002', stubble=.5, brow_k=1.1)),
    'saree_silk': dict(fn=saree, sk='f', shape=dict(gender=0, age=42, muscle=.42, weight=.66, height=.42, race=RACE), detail={'head/head-round': .5}, saree=dict(motif='buti', border=.075, sleeve=.34), hair=dict(style='bun'), face=dict(tex='middleage_caucasian_female', brow='eyebrow001', bindi='#7a0f18', kajal=1., bangles='#c08a2a')),
    'kurta_m': dict(fn=kurta_m, sk='m', shape=dict(gender=1, age=34, muscle=.55, weight=.5, height=.5, race=(.7, .2, .1)), detail={'head/head-square': .4, 'nose/nose-hump-incr': .4}, face=dict(tex='young_caucasian_male', brow='eyebrow004', beard=.95, stubble=1., moustache=.9)),
    'salwar': dict(fn=salwar, sk='f', shape=dict(gender=0, age=31, muscle=.42, weight=.52, height=.42, race=RACE), detail={'head/head-oval': .6}, face=dict(tex='young_caucasian_female', brow='eyebrow001', bindi='#8a1020', kajal=1., bangles='#b88a34')),
}
CAST.update({
    'tee_jeans': dict(fn=tee_jeans, sk='m', shape=dict(gender=1, age=23, muscle=.55, weight=.40, height=.52, race=RACE), detail={'head/head-triangular': .4, 'nose/nose-width2-incr': .4}, face=dict(tex='young_asian_male', brow='eyebrow004', stubble=.35)),
    'office_heavy': dict(fn=office_heavy, sk='m', shape=dict(gender=1, age=46, muscle=.42, weight=.78, height=.40, race=(.6, .25, .15)), detail={'head/head-round': .6, 'head/head-fat-incr': .3, 'nose/nose-volume-incr': .5}, face=dict(tex='middleage_caucasian_male', brow='eyebrow004', moustache=1., stubble=.5, age=.4)),
})
FT = 'young_caucasian_female'; FM = 'middleage_caucasian_female'
CAST.update({
    'guard': dict(fn=guard, sk='m', shape=dict(gender=1, age=50, muscle=.48, weight=.58, height=.44, race=(.6, .28, .12)), detail={'head/head-rectangular': .4, 'nose/nose-hump-incr': .3}, face=dict(tex='middleage_caucasian_male', brow='eyebrow004', moustache=1., stubble=.4, age=.5)),
    'police': dict(fn=guard, sk='m', shape=dict(gender=1, age=41, muscle=.6, weight=.62, height=.55, race=RACE), detail={'head/head-square': .5}, face=dict(tex='middleage_asian_male', brow='eyebrow002', moustache=.95, stubble=.3, age=.2)),
    'delivery': dict(fn=delivery, sk='m', shape=dict(gender=1, age=25, muscle=.5, weight=.36, height=.44, race=(.6, .28, .12)), detail={'head/head-oval': .5, 'nose/nose-width1-incr': .4}, face=dict(tex='young_asian_male', brow='eyebrow002', stubble=.6, moustache=.45)),
    'builder': dict(fn=builder, sk='m', shape=dict(gender=1, age=36, muscle=.62, weight=.36, height=.40, race=(.5, .38, .12)), detail={'head/head-diamond': .4}, face=dict(tex='middleage_asian_male', brow='eyebrow004', moustache=.8, stubble=.7, age=.3)),
    'elder': dict(fn=elder, sk='m', shape=dict(gender=1, age=70, muscle=.36, weight=.42, height=.42, race=RACE), detail={'head/head-age-incr': .4, 'nose/nose-volume-incr': .4}, face=dict(tex='old_caucasian_male', brow='eyebrow004', brow_k=.8, moustache=1., stubble=.4, grey=.9, age=1.)),
    'vendor': dict(fn=vendor, sk='m', shape=dict(gender=1, age=48, muscle=.5, weight=.66, height=.38, race=(.55, .33, .12)), detail={'head/head-fat-incr': .3}, face=dict(tex='middleage_caucasian_male', brow='eyebrow002', moustache=1., stubble=.8, age=.5)),
    'saree_cotton': dict(fn=saree, sk='f', shape=dict(gender=0, age=31, muscle=.45, weight=.46, height=.44, race=(.6, .28, .12)), detail={'head/head-oval': .6}, saree=dict(motif='lines', border=.05, sleeve=.42), hair=dict(style='braid', length=.44), face=dict(tex=FT, brow='eyebrow001', bindi='#8a1020', kajal=.9, bangles='#7c1f2b')),
    'kurti': dict(fn=kurti, sk='f', shape=dict(gender=0, age=24, muscle=.45, weight=.40, height=.46, race=RACE), detail={'head/head-triangular': .3}, hair=dict(style='tail', length=.34), face=dict(tex=FT, brow='eyebrow001', kajal=.9)),
    'jeans_f': dict(fn=jeans_f, sk='f', shape=dict(gender=0, age=22, muscle=.45, weight=.42, height=.48, race=RACE), detail={'head/head-round': .4}, hair=dict(style='tail', length=.26), face=dict(tex='young_asian_female', brow='eyebrow001', kajal=.8)),
    'formal_f': dict(fn=formal_f, sk='f', shape=dict(gender=0, age=32, muscle=.45, weight=.55, height=.45, race=(.68, .2, .12)), detail={'head/head-square': .2}, hair=dict(style='bun'), face=dict(tex=FT, brow='eyebrow001', kajal=.7)),
    'sweeper': dict(fn=saree, sk='f', shape=dict(gender=0, age=52, muscle=.5, weight=.5, height=.38, race=(.5, .38, .12)), detail={'head/head-age-incr': .3}, saree=dict(motif='print', border=.06, sleeve=.36), over=lambda p: vest(p, 3, .024), hair=dict(style='bun'), face=dict(tex=FM, brow='eyebrow001', bindi='#8a1020', kajal=.6, bangles='#2f6b3a', age=.5)),
    'abaya': dict(fn=abaya, sk='f', shape=dict(gender=0, age=29, muscle=.45, weight=.5, height=.45, race=(.72, .18, .10)), detail={'head/head-oval': .5}, face=dict(tex=FT, brow='eyebrow001', kajal=1.)),
})
# ---- one head each: all invented, mixed from MakeHuman's sliders ("c." cheek, "e." eyes, "a." ears: both sides)
# ---- children: MakeHuman's own proportions of that age, blown up to skeleton f; `scale` in people.json brings them down again to their real height
# heights: about 1.25 m at eight and 1.47 m at twelve, middle of the growth charts for Indian children (guess: read off, not measured here)
def tie(p):
    J = p.J
    def f(x):
        X, Y, Z = x['p'].T; f_ = Z < J[3, 2] - .01; t = (J[4, 1] - .035 - Y) / .27; w = np.where(t < .09, .015, .010 + .015 * t); k = f_ * (t > 0) * (t < 1) * (np.abs(X) < w * np.clip((1.04 - t) / .07, 0, 1)); st = k * (np.abs(((Y + X * .8) / .042) % 1 - .5) < .10); pk = f_ * (np.abs(X - .070) < .030) * (np.abs(Y - J[3, 1] + .005) < .036); e = pk * ((np.abs(X - .070) > .0275) | (np.abs(Y - J[3, 1] - .026) < .004)); b = f_ * (np.hypot(X - .070, Y - J[3, 1] + .008) < .011)
        return [(e * .5, .55, 1.), (b * 1., .7, 0.), (k * 1., .72, 0.), (st * 1., .92, 1.)]
    return f
def socks(p, top=.23):
    g = p.bd.patch(.0032).split(1); g = g.cut(top - g.v[:, 1]); g = g.cut(g.v[:, 1] - .05); g.v = g.v - g.normals() * .0058 * sm(.112, .084, g.v[:, 1])[:, None]; p.hid |= (p.F.W[:, 20:28].sum(1) > .5) & (p.X[:, 1] < top - .03); p.part('socks', g, unwrap(g, p.panels(g)), lambda x: (np.repeat(((.88 - .10 * (np.abs((np.arctan2(x['p'][:, 0] - np.sign(x['p'][:, 0]) * .08, x['p'][:, 2]) * 9) % 1 - .5) < .2)) * (.5 + .5 * x['ao']))[:, None], 3, 1), np.zeros(len(x['p']))), 5, (170, 60), .6)
def school_b(p):
    tucked_shirt(p, sleeve=.38, extra=tie(p), puff=.002); trousers(p, S1, 'formal'); shoes(p, 4, .35); p.hair(p.cfg.get('hairdo', 'short04')); p.skin(**p.cfg['face']); p.eyes()
def school_g(p):
    J = p.J; yw = J[1, 1] + .025; hem = J[21, 1] - .035; tucked_shirt(p, sleeve=.34, extra=tie(p), puff=.003); d_ = lambda t: np.degrees(t) / 18; pl = lambda t, y: .009 * sm(yw, yw - .10, y) * (np.abs((d_(t) % 1) - .5) < .36) + .003 * np.sin(5 * t)
    sk = p.skirtg(yw, hem, lambda y: .012 + .036 * float(sm(yw, hem, y)), None, pl); p.tuck_in('shirt', yw); p.part('skirt', sk, p.tube_uv(sk), cloth(.80, lambda x: 1. - 0 * x['p'][:, 0], .05), 2, (760, 230), .85, far=('trunk',)); socks(p); shoes(p, 4, .35); p.combed(**p.cfg.get('hair', {})); p.skin(**p.cfg['face']); p.eyes()
def casual_b(p):
    J = p.J; tee(p, S6, extra=lambda x: [((np.abs(((x['p'][:, 1] - J[3, 1]) / .075) % 1 - .5) < .16) * (x['p'][:, 1] < J[3, 1] + .04) * (np.abs(x['p'][:, 0]) < .19) * 1., .80, 0.)]); jeans(p, S6, cuts=[lambda g: g.v[:, 1] - J[21, 1] + .03]); p.tuck('trousers', 'tee', margin=.05, pull=.012); st = sandals(p); p.hair(p.cfg.get('hairdo', 'short02')); p.skin(straps=st, **p.cfg['face']); p.eyes()
IQ = lambda **k: dict(stubble=0., age=0., **k)
CAST.update({
    'school_g8': dict(fn=school_g, sk='f', size=.80, tall=1.24, shape=dict(gender=0, age=8, muscle=.5, weight=.45, height=.5, race=(.58, .26, .16)), detail={'head/head-round': .5, 'eyes/LR-eye-scale-incr': .6, 'cheek/LR-cheek-volume-incr': .5, 'nose/nose-scale-vert-decr': .2, 'mouth/mouth-lowerlip-volume-incr': .3}, hair=dict(style='braid', length=.24, pair=.062), face=IQ(tex=FT, brow='eyebrow001', kajal=.35, brow_k=.65, bindi='#1a1012', stud=1, lips=.7)),
    'casual_b8': dict(fn=casual_b, sk='f', size=.80, tall=1.25, shape=dict(gender=1, age=8, muscle=.5, weight=.42, height=.5, race=(.52, .30, .18)), detail={'head/head-round': .5, 'eyes/LR-eye-scale-incr': .55, 'cheek/LR-cheek-volume-incr': .5, 'ears/LR-ear-wing-incr': .4, 'nose/nose-base-up': .3}, hairdo='short02', face=IQ(tex='young_asian_male', brow='eyebrow004', brow_k=.65, lips=.6)),
    'school_b12': dict(fn=school_b, sk='f', size=.93, tall=1.47, shape=dict(gender=1, age=12, muscle=.5, weight=.40, height=.5, race=(.62, .24, .14)), detail={'head/head-round': .45, 'eyes/LR-eye-scale-incr': .55, 'cheek/LR-cheek-volume-incr': .45, 'nose/nose-scale-vert-decr': .25, 'ears/LR-ear-wing-incr': .35, 'chin/chin-prominent-decr': .3}, hairdo='short02', face=IQ(tex='young_asian_male', brow='eyebrow002', brow_k=.8, lips=.6)),
    'casual_g12': dict(fn=kurti, sk='f', size=.93, tall=1.47, shape=dict(gender=0, age=12, muscle=.5, weight=.44, height=.5, race=(.60, .22, .18)), detail={'head/head-oval': .3, 'eyes/LR-eye-scale-incr': .5, 'cheek/LR-cheek-volume-incr': .35, 'mouth/mouth-upperlip-volume-incr': .2}, hair=dict(style='tail', length=.24), face=IQ(tex='young_asian_female', brow='eyebrow001', kajal=.45, brow_k=.7, stud=1, lips=.75)),
})
def heads_(**H):
    full = dict(c='cheek/LR-cheek-', e='eyes/LR-eye-', a='ears/LR-ear-', h='head/head-', n='nose/nose-', m='mouth/mouth-', j='chin/chin-', f='forehead/forehead-', b='eyebrows/eyebrows-', k='neck/neck-')
    for name, (race, face, d) in H.items():
        c = CAST[name]; c['shape'] = {**c['shape'], 'race': race}; c['detail'] = {full[k[0]] + k[2:]: float(v) for k, v in (q.rsplit('=', 1) for q in d.split())}; c['face'] = {**c['face'], **face.pop('face', {})}; c.update(face)
        if c['sk'] == 'f': up = lambda k, v: c['detail'].__setitem__(k, min(1., c['detail'].get(k, 0) + v)); c['face'].setdefault('brow_k', .8); up('eyes/LR-eye-scale-incr', .30); up('eyebrows/eyebrows-trans-up', .30); up('mouth/mouth-angles-up', .25)
        else: c['detail']['mouth/mouth-angles-up'] = min(1., c['detail'].get('mouth/mouth-angles-up', 0) + .40)
G_ = '#c9952f'
heads_(
    office_m=((.66, .20, .14), dict(hairdo='short04', face=dict(stubble=.45, moustache=0., beard=0., brow_k=1.25)), 'h.oval=.7 n.hump-incr=.35 n.scale-vert-incr=.35 n.point-width-incr=.3 j.prominent-incr=.35 j.width-incr=.2 m.lowerlip-volume-incr=.3 m.angles-up=.35 e.height2-decr=.2 c.bones-incr=.3'),
    saree_silk=((.62, .24, .14), dict(jewel=dict(drop=True, sindoor='#a01018'), face=dict(age=.35, kajal=.8, stud=1)), 'h.round=.9 c.volume-incr=.6 n.volume-incr=.35 n.scale-vert-decr=.25 k.double-incr=.45 m.lowerlip-volume-incr=.5 m.upperlip-volume-incr=.3 m.angles-up=.4 e.bag-incr=.3'),
    kurta_m=((.70, .16, .14), dict(hairdo='short01', face=dict(beard=1., stubble=.9, moustache=1., mou=.7, brow_k=1.5)), 'h.square=.7 n.hump-incr=.8 n.scale-depth-incr=.4 n.scale-horiz-incr=.2 b.trans-down=.4 j.width-incr=.4 e.trans-in=.2 m.angles-up=.35 f.temple-decr=.3'),
    salwar=((.54, .30, .16), dict(jewel=dict(drop=True), face=dict(kajal=.95, stud=1)), 'h.oval=.5 h.triangular=.35 m.lowerlip-volume-incr=.6 m.upperlip-volume-incr=.5 e.scale-incr=.45 n.point-up=.25 n.scale-vert-decr=.2 c.bones-incr=.3 m.angles-up=.5'),
    tee_jeans=((.46, .26, .28), dict(hairdo='short02', face=dict(stubble=.28, moustache=.3, mou=.35, brow_k=1.15)), 'h.triangular=.6 h.scale-vert-incr=.25 n.width2-incr=.5 n.base-up=.3 c.bones-incr=.45 m.scale-horiz-incr=.25 m.upperlip-volume-incr=.4 a.wing-incr=.4 m.angles-up=.35 e.epicanthus-in=.25'),
    office_heavy=((.60, .27, .13), dict(hairdo='short04', face=dict(moustache=1., mou=.75, stubble=.35, age=.4, brow_k=1.3)), 'h.round=1 h.fat-incr=.7 k.double-incr=.8 n.volume-incr=.7 n.width3-incr=.4 c.volume-incr=.7 e.bag-incr=.5 m.scale-horiz-incr=.2 a.lobe-incr=.5 j.prominent-decr=.3 m.angles-up=.4'),
    guard=((.56, .32, .12), dict(face=dict(moustache=1., mou=1.15, stubble=.35, age=.55, brow_k=1.35)), 'h.rectangular=.8 n.hump-incr=.45 n.point-down=.5 n.scale-vert-incr=.3 c.inner-decr=.6 c.volume-decr=.4 a.scale-incr=.4 m.laugh-lines-in=.5 b.trans-down=.3 m.angles-up=.2'),
    police=((.68, .22, .10), dict(face=dict(moustache=1., mou=1., stubble=.2, age=.3, brow_k=1.4)), 'h.square=.95 j.width-incr=.6 j.cleft-incr=.4 n.greek-incr=.4 n.scale-depth-incr=.3 n.width1-incr=.3 b.trans-down=.4 k.scale-horiz-incr=.3 c.volume-incr=.2 m.angles-up=.25'),
    delivery=((.48, .32, .20), dict(hairdo='short02', face=dict(stubble=.55, beard=.45, moustache=.7, mou=.45)), 'h.invertedtriangular=.5 n.width1-incr=.45 n.flaring-incr=.4 j.height-decr=.3 e.scale-incr=.25 m.lowerlip-height-incr=.3 c.volume-decr=.35 a.wing-incr=.3 m.angles-up=.35'),
    builder=((.44, .44, .12), dict(face=dict(moustache=.95, mou=.7, stubble=.6, age=.4)), 'h.diamond=.8 c.bones-incr=.8 c.volume-decr=.7 n.width3-incr=.6 n.volume-incr=.4 m.upperlip-volume-incr=.5 e.height2-decr=.3 f.nubian-incr=.3 m.angles-up=.3'),
    elder=((.70, .18, .12), dict(face=dict(grey=.95, moustache=1., mou=.9, beard=.95, stubble=.5, age=1., brow_k=.9)), 'h.age-incr=.8 h.oval=.5 c.volume-decr=.8 n.point-down=.6 n.scale-vert-incr=.5 n.scale-horiz-incr=.2 a.lobe-incr=.9 a.scale-incr=.5 e.bag-incr=.7 m.laugh-lines-in=.6 m.upperlip-volume-decr=.4 m.angles-up=.3'),
    vendor=((.52, .36, .12), dict(hairdo='short01', face=dict(moustache=1., mou=1.25, stubble=.7, age=.5, brow_k=1.45)), 'h.round=.45 h.fat-incr=.4 n.flaring-incr=.7 n.scale-vert-decr=.35 n.base-up=.2 j.jaw-drop-incr=.3 c.volume-incr=.3 b.angle-down=.3 m.scale-horiz-incr=.4 m.angles-up=.35'),
    saree_cotton=((.56, .32, .12), dict(jewel=dict(drop=False, sindoor='#a01018'), face=dict(kajal=.75, age=.2)), 'h.rectangular=.45 c.bones-incr=.5 n.hump-incr=.3 n.scale-vert-incr=.2 m.lowerlip-volume-incr=.4 e.trans-out=.2 j.prominent-incr=.3 m.angles-up=.4'),
    kurti=((.64, .16, .20), dict(jewel=dict(drop=True), face=dict(kajal=.85)), 'h.oval=.9 j.triangle=.5 n.scale-horiz-decr=.4 n.point-width-decr=.3 e.scale-incr=.35 m.cupidsbow-incr=.4 m.lowerlip-volume-incr=.4 c.trans-up=.3 m.angles-up=.55'),
    jeans_f=((.50, .22, .28), dict(jewel=dict(drop=False), face=dict(kajal=.7)), 'h.triangular=.4 h.round=.35 n.point-up=.45 n.scale-vert-decr=.3 n.width2-incr=.3 m.lowerlip-volume-incr=.6 m.upperlip-volume-incr=.4 c.volume-incr=.35 e.epicanthus-in=.2 m.angles-up=.5'),
    formal_f=((.72, .16, .12), dict(jewel=dict(drop=False), face=dict(kajal=.6, age=.12)), 'h.rectangular=.4 j.prominent-incr=.35 j.width-incr=.2 n.scale-vert-incr=.4 n.greek-incr=.3 b.angle-up=.3 m.scale-horiz-incr=.2 m.angles-up=.35'),
    sweeper=((.46, .42, .12), dict(jewel=dict(drop=False, sindoor='#a01018'), face=dict(kajal=.45, stud=1, age=.7)), 'h.age-incr=.5 h.diamond=.5 c.volume-decr=.5 c.bones-incr=.5 n.width3-incr=.4 n.volume-incr=.3 e.bag-incr=.6 m.laugh-lines-in=.5 m.angles-up=.35'),
    abaya=((.76, .12, .12), dict(face=dict(kajal=1.)), 'h.oval=.7 n.hump-incr=.3 n.scale-vert-incr=.2 e.scale-incr=.4 m.lowerlip-volume-incr=.35 c.bones-incr=.3 m.angles-up=.4'))
KICKS = (('#e2e0da', '#cfcabd'), ('#23242a', '#dad7cd'), ('#6c6f75', '#e0ddd3'))   # upper and sole
def looks(name, tags, skins, tops, lowers, drapes=None, shoes=('#2a1c14', '#111111'), hair='#17120f', bags=('#23252b',), n=6):
    """n palettes; each list entry is a colour or a (main, second) pair"""
    c = CAST[name]; c['tags'] = [c['sk']] + tags; pick = lambda l, i: l[i % len(l)]; c['palettes'] = [[pick(skins, i), pick(tops, i), pick(lowers, i), pick(drapes or tops, i), hair if isinstance(hair, str) else pick(hair, i), pick(shoes, i), pick(bags, i), '#ffffff'] for i in range(n)]
SK = ['#ba855d', '#a87450', '#cb9a76', '#9b6747', '#b27d58', '#8d5e43']   # guess: L* 44 to 68, on the face 41 to 63 after the skin's own texture (pack.py evens that out); no survey was at hand
F = ['#26282e', '#2f3850', '#57585c', '#6a5a45', '#8c7a5c']; DN = [('#323c4e', '#5c697e'), ('#48566c', '#75859b'), ('#1f2126', '#3b3f47'), ('#5f6e82', '#8d9aaa')]   # the game's evening light makes any blue stronger
looks('office_m', ['office', 'formal'], SK, ['#e9ebee', '#a9c3dd', '#d9d3ea', '#6d8db8', '#e7dcc8', '#c4d6c6'], F)
looks('office_heavy', ['office', 'formal', 'vendor'], SK[1:], [('#e6e8ea', '#5f7fa8'), ('#dfe5d8', '#6b7f55'), ('#efe3d2', '#a0563d'), ('#cfd8e4', '#39476a'), ('#f0ede4', '#8a7a4a')], F, n=5)
looks('tee_jeans', ['student', 'casual', 'rider'], SK, ['#1d1e21', '#e4e2dc', '#2c3c63', '#8d2b2d', '#4b5a49', '#c08a2b'], DN, shoes=KICKS)
looks('kurta_m', ['festive', 'casual', 'shopper'], SK[::-1], [('#dcd3bd', '#b7a77f'), ('#7f93ad', '#5b6f8c'), ('#e9e9e6', '#c9c9c4'), ('#8b9a6b', '#6d7b50'), ('#a4582f', '#82421f'), ('#33416a', '#25304f')], DN)
looks('salwar', ['office', 'shopper', 'student', 'family'], SK[::-1], [('#b3264a', '#e8c46a'), ('#1f6f6b', '#e9dcc0'), ('#2f3f86', '#d9a43a'), ('#d98a1f', '#7c2b2b'), ('#e7dcc5', '#a7293e'), ('#7c2b6b', '#e6c7d6')], ['#e7dcc5', '#23232b', '#d9a43a', '#7c2b2b', '#a7293e', '#e6c7d6'], [('#e8c46a', '#b3264a'), ('#e9dcc0', '#1f6f6b'), ('#d9a43a', '#2f3f86'), ('#7c2b2b', '#d98a1f'), ('#a7293e', '#e7dcc5'), ('#e6c7d6', '#7c2b6b')], shoes=('#4a3020', '#8a6a4a'))
looks('saree_silk', ['family', 'shopper', 'elder', 'festive'], SK, [('#8c1f3a', '#d9a43a'), ('#1f5f4b', '#d6a83c'), ('#3b2f7a', '#c9a24a'), ('#c9562a', '#7c1d2b'), ('#d9b03a', '#8a1f3a'), ('#1f4f7a', '#d3a94a')], [('#d9a43a', '#8c1f3a'), ('#7c1d2b', '#d6a83c'), ('#c9a24a', '#3b2f7a'), ('#2f4a2a', '#c9562a'), ('#8a1f3a', '#d9b03a'), ('#a7293e', '#d3a94a')], shoes=('#4a3020', '#6b4a2a'))
looks('guard', ['guard'], SK[1:], [('#7f93ad', '#1f2a44'), ('#8b8f6c', '#33361f'), ('#c9cdd2', '#23262d')], ['#20242f', '#33361f', '#23262d'], [('#20242f', '#111319'), ('#4a4e30', '#1c1e12'), ('#23262d', '#7a1a1f')], shoes=('#0f0e0d',), hair='#37302b', n=3)
looks('police', ['police'], SK[:5], [('#e9e7df', '#a98f5f')], ['#a98f5f', '#a0875a'], [('#eceae4', '#15161c')], shoes=('#0f0e0d', '#3a1c12'), n=3)
looks('delivery', ['rider', 'delivery'], SK[1:], [('#1d1e21', '#d9481c'), ('#e8e6df', '#1f7a4c'), ('#e0a52a', '#5b2c83')], ['#1d2027', '#2c3b56', '#23252b'], [('#d9481c', '#1d1e21'), ('#1f7a4c', '#e8e6df'), ('#5b2c83', '#e0a52a')], shoes=KICKS[1:], bags=('#d9481c', '#1f7a4c', '#5b2c83'), n=3)
looks('builder', ['builder'], SK[3:] + SK[1:2], ['#7e8c9c', '#9a8a6c', '#8f4a3a', '#5c6f5a'], ['#43352a', '#4a4d52', '#5c5142'], [('#c8d820', '#d9dcd8'), ('#e5641a', '#d9dcd8'), ('#e8c21a', '#d9dcd8'), ('#c8d820', '#d9dcd8')], shoes=('#3a2a1c', '#23211e'), n=4)
looks('elder', ['elder', 'family'], [(c, '#ffffff') for c in SK], ['#ecebe5', '#d9e0e6', '#e6dcc6'], [('#efeee8', '#2f6b3a'), ('#ece9df', '#8a6a1f'), ('#efeee8', '#7a1f2b')], shoes=('#3a2417', '#1c1713'), hair=('#9c9791', '#85807a', '#b3afa9'), n=3)
looks('vendor', ['vendor', 'worker'], SK[1:], [('#c9c3b2', '#8f8a7a'), ('#9fb0bd', '#6f8291'), ('#d8cdb8', '#a5765a')], [('#2f4a7a', '#d9dcd8'), ('#7a2430', '#d9c9a0'), ('#2f5f4a', '#d8d2b8')], shoes=('#2a1c14', '#4a3020'), hair='#2c211a', n=3)
looks('saree_cotton', ['family', 'shopper', 'office'], SK[::-1], [('#d8cdb0', '#7a2f3a'), ('#5f7f9f', '#e6dcc0'), ('#b5563c', '#efe0c0'), ('#6f8f5a', '#e8dcb4'), ('#8a5f8f', '#ecdcc8')], [('#7a2f3a', '#d8cdb0'), ('#2a3f5a', '#e6dcc0'), ('#5a1f1f', '#efe0c0'), ('#3a2f1f', '#e8dcb4'), ('#3f2a4a', '#ecdcc8')], shoes=('#4a3020', '#3a2a20'), n=5)
looks('kurti', ['student', 'office', 'shopper'], SK, [('#3f6f8a', '#e9dcc0'), ('#c9a03a', '#5a2f1f'), ('#d9d3c6', '#3f5f7f'), ('#8f3f5a', '#ecd6b0'), ('#4f6f4a', '#e6dcb8'), ('#2a2c33', '#c0503a')], ['#e6e2d6', '#23232b', '#2c3b56', '#23232b', '#e0d6bc', '#7a2430'], shoes=('#8a6a4a', '#3a2417'))
looks('jeans_f', ['student', 'casual'], SK[::-1], [('#e6e5e0', '#2c3c63'), ('#1d1e21', '#d9d5ca'), ('#b7596a', '#f0e6dc'), ('#2f6f73', '#e6e0cc'), ('#c98a2b', '#2a221a'), ('#5b3f72', '#e6dcec')], DN, shoes=KICKS)
looks('formal_f', ['office', 'formal'], SK, [('#e9ebee', '#9fb4cc'), ('#c7a6b0', '#a5808c'), ('#d9e2ea', '#6f8fb0'), ('#e6dcc6', '#b59a6a')], ['#23252b', '#2c3550', '#4a4d55'], shoes=('#15130f', '#4a3020'), n=4)
looks('sweeper', ['sweeper'], SK[3:], [('#3f6f4a', '#d9c23a'), ('#7a2f6a', '#e0b04a'), ('#a5432a', '#e6d6a0')], ['#8a2430', '#2f4a2a', '#23232b'], [('#e5641a', '#d9dcd8'), ('#e5641a', '#d9dc4a'), ('#d8d820', '#d9dcd8')], hair='#3a322c', n=3)
looks('abaya', ['family', 'shopper', 'student', 'office'], SK, [('#15151a', '#8a7a4a'), ('#1c1f2a', '#6f7f9f'), ('#2a1f2a', '#a58a9a'), ('#15151a', '#15151a')], ['#15151a'], ['#15151a', '#5a6a8a', '#8a5f6a', '#7d7264'], shoes=('#1a1512',), n=4)
SC = [('#eceef0', '#23305a'), ('#a9c3dd', '#26282e'), ('#eceef0', '#6d1f2b'), ('#efe6cf', '#1f4a34')]; SL = ['#23305a', '#57585c', '#6d1f2b', '#1f4a34']; SS = [('#141312', '#eeeeea')]
looks('school_g8', ['child', 'child8', 'school'], SK[:5], SC, [(c, r) for c, r in zip(SL, ('#c8343c', '#eeeeea', '#eeeeea', '#d9a43a'))], shoes=SS, n=4)
looks('school_b12', ['child', 'child12', 'school'], SK[1:], SC, SL, shoes=SS, n=4)
looks('casual_b8', ['child', 'child8', 'casual'], SK, [('#d9a43a', '#2c3b56'), ('#8d2b2d', '#e4e2dc'), ('#2f6f73', '#e9dcc0'), ('#e4e2dc', '#c0503a')], DN, shoes=('#3a2417', '#23242a'), n=4)
looks('casual_g12', ['child', 'child12', 'casual'], SK[2:] + SK[:2], [('#b7596a', '#f0e6dc'), ('#3f6f8a', '#e9dcc0'), ('#d98a1f', '#7c2b2b'), ('#7c2b6b', '#e6c7d6')], ['#e6e2d6', '#23232b', '#7c2b2b', '#e0d6bc'], shoes=('#8a6a4a', '#3a2417'), n=4)
for q, c in CAST.items():
    if 'size' in c: c['tags'][0] = 'girl' if c['shape']['gender'] < .5 else 'boy'   # not 'm' or 'f': whoever looks for a grown-up must not get a child
for q in ('elder', 'vendor', 'saree_silk', 'saree_cotton', 'sweeper', 'abaya'): CAST[q]['tags'].append('wrapped')   # cloth wound round both legs: not for sitting astride
CELL = (1024, 768)
def make(name, B=None):
    t = time.time(); CAST[name].setdefault('detail', {}).setdefault('mouth/mouth-angles-up', .35); p = Person(B or mh.Base(), CAST[name]); CAST[name]['fn'](p); print(name, 'dressed', round(time.time() - t, 1), {q['name']: len(q['t']) for q in p.parts}, flush=True)
    for q in p.parts:
        if q['name'] == 'skin':   # skin under hair and collars is needed only up close
            pass
    lods, cell, sc = bake.build(p.parts, *CELL); print(name, 'baked', round(time.time() - t, 1), [len(l['tri']) for l in lods], [len(l['pos']) for l in lods], 'texels/m %.0f' % (sc * 300), flush=True)
    os.makedirs(mh.ROOT + '/build/mesh', exist_ok=True); os.makedirs(mh.ROOT + '/build/tex', exist_ok=True); d = {}
    for k, l in enumerate(lods):
        for a, n in (('pos', 'pos'), ('nrm', 'nrm'), ('joints', 'joints'), ('weights', 'weights'), ('zone', 'zone'), ('ao', 'ao'), ('tri', 'tri')): d[f'{n}_{k}'] = l[a].astype(np.float32) if l[a].dtype.kind == 'f' else l[a]
        d[f'uv_{k}'] = (l['uv'] / np.array(CELL)).astype(np.float32)
    np.savez_compressed(f'{mh.ROOT}/build/mesh/{name}.npz', **d); Image.fromarray((np.clip(cell, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{mh.ROOT}/build/tex/{name}.png'); return p
if __name__ == '__main__':
    B = mh.Base()
    for n in (sys.argv[1:] or CAST): make(n, B)
