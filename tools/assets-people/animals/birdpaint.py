"""256 px bird textures, painted feather by feather at four times the size."""
import numpy as np, cv2
from scipy.interpolate import PchipInterpolator as Pc
from core import V, norm
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); gs = lambda x, c, s: np.exp(-((np.asarray(x) - c) / s) ** 2)
A = lambda *c: np.array(c, float)
# colour of a feather: (base, tip, bar colour or None, bar from, bar to)
WT = {
 'pigeon': dict(prim=(A(126, 129, 139), A(80, 82, 91), None, 0, 0), sec=(A(163, 167, 176), A(150, 154, 163), A(52, 54, 62), .62, .90), gc=(A(172, 176, 185), A(170, 174, 183), A(50, 52, 60), .60, 1.0), mc=(A(170, 174, 184), A(176, 180, 189), None, 0, 0), lc=(A(162, 166, 177), A(172, 176, 186), None, 0, 0), edge=.90),
 'crow': dict(prim=(A(30, 30, 37), A(24, 23, 27), None, 0, 0), sec=(A(33, 33, 44), A(28, 28, 36), None, 0, 0), gc=(A(37, 37, 49), A(32, 32, 41), None, 0, 0), mc=(A(40, 40, 51), A(34, 34, 44), None, 0, 0), lc=(A(38, 38, 47), A(34, 34, 42), None, 0, 0), edge=1.35),
 'myna': dict(prim=(A(236, 232, 224), A(34, 28, 27), A(34, 28, 27), .42, 1.0), sec=(A(70, 50, 40), A(46, 35, 31), None, 0, 0), gc=(A(104, 71, 49), A(88, 60, 43), None, 0, 0), mc=(A(114, 78, 53), A(100, 69, 48), None, 0, 0), lc=(A(116, 80, 55), A(106, 73, 50), None, 0, 0), edge=.85, pc=A(238, 234, 226)),
 'egret': dict(prim=(A(243, 243, 240), A(238, 238, 236), None, 0, 0), sec=(A(244, 244, 241), A(240, 240, 238), None, 0, 0), gc=(A(246, 246, 243), A(243, 243, 241), None, 0, 0), mc=(A(247, 247, 245), A(244, 244, 242), None, 0, 0), lc=(A(248, 248, 246), A(246, 246, 244), None, 0, 0), edge=.90),
}
UT = {
 'pigeon': dict(prim=(A(176, 179, 187), A(120, 123, 132), None, 0, 0), sec=(A(196, 199, 205), A(140, 143, 151), None, 0, 0), gc=(A(214, 216, 220), A(208, 210, 215), None, 0, 0), mc=(A(222, 224, 227), A(218, 220, 224), None, 0, 0), lc=(A(222, 224, 227), A(218, 220, 224), None, 0, 0), edge=.92),
 'crow': dict(prim=(A(58, 57, 61), A(40, 39, 42), None, 0, 0), sec=(A(54, 53, 57), A(42, 41, 44), None, 0, 0), gc=(A(44, 43, 46), A(40, 39, 42), None, 0, 0), mc=(A(40, 39, 42), A(37, 36, 39), None, 0, 0), lc=(A(40, 39, 42), A(37, 36, 39), None, 0, 0), edge=1.2),
 'myna': dict(prim=(A(232, 228, 220), A(66, 56, 52), A(66, 56, 52), .45, 1.0), sec=(A(96, 80, 70), A(70, 58, 52), None, 0, 0), gc=(A(226, 221, 212), A(220, 214, 204), None, 0, 0), mc=(A(228, 223, 214), A(222, 216, 206), None, 0, 0), lc=(A(150, 122, 98), A(140, 112, 88), None, 0, 0), edge=.90),
 'egret': WT['egret'],
}
def feather(im, base, tip, w, c, rng, edge, curve=0., rnd=.5):
    base, tip = np.asarray(base, float), np.asarray(tip, float); d = tip - base; L = np.linalg.norm(d); d /= L; n = np.array([-d[1], d[0]]); t = np.linspace(0, 1, 15); prof = np.minimum(1, (1 - t) / .10) ** rnd * (.55 + .45 * np.minimum(1, t / .25)); mid = base + np.outer(t, d * L) + np.outer(curve * L * np.sin(np.pi * t), n)
    a, b = mid + np.outer(prof * w / 2, n), mid - np.outer(prof * w / 2, n); m = 1 + rng.normal() * .035
    for i in range(14):
        tt = (t[i] + t[i + 1]) / 2; col = c[0] + (c[1] - c[0]) * tt
        if c[2] is not None and c[3] <= tt <= c[4]: col = c[2]
        q = np.round(np.array([a[i], a[i + 1], b[i + 1], b[i]]) * 16).astype(np.int32); cv2.fillConvexPoly(im, q, tuple(float(x) for x in np.clip(col * m, 0, 255)), cv2.LINE_AA, 4)
    # one dark vane edge and the shaft
    f = lambda k: np.round(k * 16).astype(np.int32).reshape(-1, 1, 2); mc = lambda e: tuple(float(x) for x in np.clip((c[0] * .4 + c[1] * .6) * m * e, 0, 255))
    if c[2] is None or c[4] < .99: cv2.polylines(im, [f(b[2:])], False, mc(edge * (.80 if edge < 1 else 1)), 1, cv2.LINE_AA, 4)
    else: cv2.polylines(im, [f(b[8:])], False, tuple(float(x) for x in c[1] * .7), 1, cv2.LINE_AA, 4)
    cv2.polylines(im, [f(mid[1:-1])], False, mc(1.08 if edge < 1 else 1.25), 1, cv2.LINE_AA, 4)
def wing(b, w, h, tab, rng, top):
    d = b.d; sp = d['span']; x = np.array(d['wx']); LE, TE = Pc(x, d['le']), Pc(x, d['te']); z0, z1 = min(d['le']), max(d['te']); S = lambda X_, c: (X_ / sp * w, (c - z0) / (z1 - z0) * h); im = np.zeros((h, w, 3), np.float32); im[:] = tab['sec'][0] * .5 + tab['prim'][1] * .5; pxm = w / sp; pz = h / (z1 - z0); k = sp / .3; wr = x[2]; ch = lambda X_, f: LE(X_) + (TE(X_) - LE(X_)) * f
    im[:, :int(w * .45)] = tab['sec'][1]; np_, ns = 10, 11
    tips = []
    for i in range(np_):  # primaries, i = 0 innermost
        f = i / (np_ - 1); bx = wr - .01 * k + (x[4] - wr) * .72 * f; bc = ch(bx, .30 - .10 * f); a = ss(0, 1, f) * .35 + f * .65; tx = wr + .022 * k + (sp - wr - .022 * k) * a ** .92; tc = TE(min(tx, sp)) if f < .8 else ch(sp, 1 - (f - .8) / .2 * .75); tips.append((bx, bc, tx, tc))
    for bx, bc, tx, tc in tips[::-1]: feather(im, S(bx, bc), S(tx * 1.005, tc + .002 * k), (sp - wr) / np_ * 2.1 * pxm, tab['prim'], rng, tab['edge'], curve=.05)
    for i in range(ns)[::-1]:
        f = i / (ns - 1); bx = .004 * k + (wr - .002 * k) * f; feather(im, S(bx, ch(bx, .30)), S(bx + .010 * k, TE(min(bx + .010 * k, sp)) + .002 * k), wr / ns * 1.9 * pxm, tab['sec'], rng, tab['edge'])
    def row(f0, f1, n, c, x1, wd, pc=None):
        for i in range(n)[::-1]:
            f = (i + .3 + .15 * rng.normal()) / n; bx = x1 * f; c_ = c
            if pc is not None and bx > wr * .92: c_ = (pc, pc * .97, None, 0, 0)
            feather(im, S(bx, ch(bx, f0)), S(min(bx + .006 * k, sp * .97), ch(min(bx + .006 * k, sp), f1)), x1 / n * wd * pxm, c_, rng, tab['edge'], rnd=.7)
    row(.24, .60 if top else .52, 16, tab['gc'], x[3], 1.8, tab.get('pc')); row(.12, .42, 18, tab['mc'], x[3] * 1.05, 1.8, tab.get('pc')); row(.02, .27, 24, tab['lc'], x[4] * .98, 1.9); row(-.08, .13, 30, tab['lc'], x[4] * 1.02, 1.9)
    return im
def paint(b, RECT, S=4):
    id = b.id; rng = np.random.default_rng(11); d = b.d; T = np.zeros((256 * S, 256 * S, 3), np.float32); T[:] = 128
    def put(r, im): x, y, w, h = RECT[r]; T[y * S:(y + h) * S, x * S:(x + w) * S] = im
    size = lambda r: (RECT[r][2] * S, RECT[r][3] * S)
    put('wtop', wing(b, *size('wtop'), WT[id], rng, True)); put('wbot', wing(b, *size('wbot'), UT[id], rng, False))
    # ---- tail
    TC = {'pigeon': (A(150, 154, 164), A(140, 144, 154), A(48, 50, 57), .70, .94), 'crow': (A(32, 32, 41), A(26, 26, 32), None, 0, 0), 'myna': (A(38, 31, 29), A(32, 27, 26), A(236, 232, 224), .86, 1.), 'egret': (A(244, 244, 241), A(238, 238, 236), None, 0, 0)}[id]
    for r, m in (('ttop', 1.), ('tbot', 1.04)):
        w, h = size(r); im = np.zeros((h, w, 3), np.float32); im[:] = TC[0]; n = 12
        for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)): f = (i - (n - 1) / 2) / ((n - 1) / 2); c = TC if id != 'myna' or abs(f) > .15 else (TC[0], TC[1], TC[2], .94, 1.); feather(im, (w / 2 + f * w * .16, -h * .05), (w / 2 + f * w * .46, h * 1.03), w / n * 2.0, c, rng, WT[id]['edge'], rnd=.35)
        put(r, im * m)
    # ---- legs and feet
    LC = {'pigeon': (A(150, 154, 164), A(178, 72, 66)), 'crow': (A(58, 55, 55), A(34, 32, 33)), 'myna': (A(112, 78, 55), A(216, 164, 42)), 'egret': (A(243, 243, 240), A(38, 37, 39))}[id]; w, h = size('leg'); u = np.linspace(0, 1, w)[None, :, None]; c = LC[0] + (LC[1] - LC[0]) * ss(.34, .46, u); sc = 1 + .10 * (np.sin(u * w / 5.) > .6) * (u > .45) * -1; put('leg', np.repeat(c * sc, h, 0) * (1 + .03 * rng.normal(size=(h, w, 1))))
    FC = A(206, 186, 62) if id == 'egret' else LC[1]; w, h = size('foot'); u = np.linspace(0, 1, w)[None, :, None]; put('foot', np.repeat((FC * (1 - .12 * (np.sin(u * 40) > .5))) * (1 - ss(.80, .92, u)) + A(40, 36, 34) * ss(.80, .92, u), h, 0))
    # ---- body strip
    w, h = size('body'); u = (np.arange(w) + .5) / w; ph = (np.arange(h) + .5) / h * np.pi; s = b.scoord(); st = b.st; z, y, rw, rh = (np.interp(u, s, st[:, i])[None] for i in range(4)); C, Sn = np.cos(ph)[:, None], np.sin(ph)[:, None]; i = np.arange(len(st)); dz, dy = np.gradient(st[:, 0]), np.gradient(st[:, 1]); up = np.stack([0 * dz, dz, -dy], 1); up = norm(np.where(up[:, 1:2] > -.2 * np.linalg.norm(up, axis=1, keepdims=True), up, -up)); uy, uz = np.interp(u, s, up[:, 1])[None], np.interp(u, s, up[:, 2])[None]
    py = y + C * rh * uy; pz = z + C * rh * uz; U = np.broadcast_to(u[None], py.shape); si = lambda k: s[k]; n = len(st); nm = [q[4] for q in d['body']]; i_h = nm.index('neck2') if n <= 11 else nm.index('neck4'); i_n1 = nm.index('neck1'); i_b = nm.index('body'); base = np.zeros((h, w, 3)); up_ = ss(-.25, .35, C); lo_ = 1 - up_
    def mix(c, m): nonlocal base; m = np.clip(np.broadcast_to(m, py.shape), 0, 1)[..., None]; base = base * (1 - m) + np.asarray(c, float) * m
    N = lambda sg, a: cv2.GaussianBlur(rng.normal(size=(h, w)).astype(np.float32), (0, 0), sg) * a * sg * 3.5; past = lambda k, sf=.03: ss(si(k) - sf, si(k) + sf, U); wob = N(9, .010)
    if id == 'pigeon':
        base[:] = A(104, 111, 124); mix(A(124, 128, 142), past(i_b, .05)); mix(A(160, 165, 175), past(i_b, .05) * up_); mix(A(146, 149, 160), past(i_b + 2, .06) * lo_); mix(A(212, 214, 219), ss(si(-3), si(-2), U) * up_)
        ne = ss(si(i_h) - .035, si(i_h) + .02, U + wob) * (1 - ss(si(i_b) + .0, si(i_b) + .055, U + wob)); mix(A(64, 112, 96), ne * .85); mix(A(116, 78, 116), ne * ss(si(i_n1) - .01, si(i_b) + .02, U + .03 * C) * .85); mix(A(84, 128, 108), ne * gs(np.sin(U * 210 + C * 4), 1, .6) * .35)
    elif id == 'crow':
        base[:] = A(62, 58, 57); mix(A(48, 46, 50), past(i_b + 1, .06) * up_); mix(A(32, 31, 37), past(i_b + 3, .05) * up_); mix(A(140, 131, 122), ss(si(i_h) - .025, si(i_h) + .035, U + .04 * (C - .1) + wob) * (1 - ss(si(i_b) + .02, si(i_b + 1) + .03, U + wob - .04 * C))); mix(A(26, 25, 30), 1 - ss(si(i_h) - .025, si(i_h) + .03, U + .045 * (C - .1) + wob)); mix(A(28, 27, 31), ss(-.35, -.75, C) * (1 - ss(si(i_n1) - .02, si(i_n1) + .06, U + wob)))
    elif id == 'myna':
        base[:] = A(122, 84, 57); mix(A(102, 70, 48), past(i_b, .05) * up_); mix(A(24, 22, 24), 1 - ss(si(i_n1) + .01, si(i_b) + .05, U + wob + .03 * (1 - up_) * -1)); mix(A(234, 229, 218), lo_ * ss(si(-4) + .02, si(-2), U + wob)); mix(A(60, 42, 34), up_ * ss(si(-2) - .02, si(-1), U))
    else:
        base[:] = A(247, 247, 244); mix(A(232, 234, 236), lo_ * past(i_b + 1, .08) * .8)
    # scale-like feather rows
    fr = 52 if id != 'egret' else 40; ru = U * fr; row = np.floor(ru); vv = (ph[:, None] * 7 + .5 * (row % 2)) % 1; e = (ru - row) - .32 * (1 - (2 * vv - 1) ** 2); shade = 1 + (.055 if id not in ('crow', 'egret') else .10 if id == 'crow' else .022) * (gs(e, .62, .22) * -1.3 + gs(e, .25, .25)) * past(i_h, .02); base *= (shade * (1 + N(1.2, .010) + N(5, .006)))[..., None]
    # bill, eye, bare skin
    BC = {'pigeon': A(66, 60, 64), 'crow': A(26, 25, 27), 'myna': A(236, 182, 44), 'egret': A(34, 33, 36)}[id]; mix(BC, 1 - ss(si(1) - .012, si(1) + .008, U)); gape = gs(C, -.12, .05) * (1 - ss(si(1) - .005, si(1) + .008, U)); mix(BC * .55, gape * .8)
    if id == 'pigeon': mix(A(214, 210, 206), gs(U, si(1) - .022, .016) * ss(.0, .3, C))
    ez, ey, er = d['eye']; D = np.hypot(pz - ez, py - ey) / er; face = U < si(i_h)
    if id == 'myna': m = np.hypot((pz - ez - .0035) / 1.9, (py - ey + .0015) / 1.05) / er; mix(A(238, 184, 40), ss(1.75, 1.45, m) * face)
    if id == 'egret': mix(A(168, 164, 120), ss(si(1) - .005, si(1) + .004, U) * (1 - ss(si(2) - .005, si(2) + .012, U)) * gs(C, .05, .45))
    ring, iris = {'pigeon': (A(196, 190, 186), A(222, 112, 36)), 'crow': (A(20, 19, 22), A(52, 38, 32)), 'myna': (A(210, 150, 30), A(120, 70, 44)), 'egret': (A(170, 164, 110), A(232, 206, 84))}[id]; mix(ring, ss(1.5, 1.25, D) * face); mix(iris, ss(1.12, .95, D) * face); mix(A(10, 10, 10), ss(.66, .52, D) * face); mix(A(250, 250, 250), ss(.24, .12, np.hypot(pz - ez + er * .3, py - ey - er * .35) / er) * face)
    put('body', base); T = np.clip(T, 0, 255); o = cv2.resize(T, (256, 256), interpolation=cv2.INTER_AREA); return np.dstack([o[..., ::-1], np.full((256, 256), 255.)]).round().astype(np.uint8)
