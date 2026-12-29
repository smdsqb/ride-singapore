"""Faces: landmarks measured on the finished head (lid edges, line between the lips, ear lobes) and the painting that hangs on them.
   python face.py out.png name ...    (heads alone, a quick CPU picture)"""
import sys, numpy as np
from scipy.ndimage import maximum_filter, gaussian_filter1d as gf
import mh, bake
from raster import rays
from garment import G, grid
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
bump = lambda x, w, p=2: np.exp(-np.abs(x / w) ** p)

class Face:
    def __init__(s, P):
        s.P = P; X = P.X; W = P.F.W; T = P.bd.skin; hd = T[(W[T][:, :, 5] > .4).all(1)]; s.eye = []; s.e0 = (P.eyeL + P.eyeR) / 2; c = mh.Clo(f'{mh.SYS}/eyes/low-poly/low-poly.mhclo'); Wc = c.weights(W); We = np.zeros_like(Wc); We[:, 5] = 1; ev = P.F.stage1(c.fit(P.F.v), We); s.ev, s.ec = ev, c
        near = lambda q, r: hd[(np.abs(X[hd].mean(1) - q)[:, :2] < r).all(1) & (X[hd].mean(1)[:, 2] < q[2] + .03)]
        for e in (P.eyeL, P.eyeR):
            k = np.sign(ev[:, 0]) == np.sign(e[0]); et = c.tri[k[c.tri].all(1)]; b = ev[k]; A = np.c_[2 * b, np.ones(len(b))]; q = np.linalg.lstsq(A, (b ** 2).sum(1), rcond=None)[0]; ctr = q[:3]; R = np.sqrt(q[3] + (ctr ** 2).sum()); gx = np.arange(-.020, .0201, .0008) + e[0]; gy = np.arange(-.012, .0121, .0004) + e[1]; o = np.stack([np.repeat(gx, len(gy)), np.tile(gy, len(gx)), np.full(len(gx) * len(gy), e[2] - .06)], 1); d = np.tile([0, 0, 1.], (len(o), 1)); st = near(e, .035)
            zs = rays(o, d, X, st, .12); ze = rays(o, d, ev, et, .12); vis = ((ze < zs - 1e-5) & (ze < .119)).reshape(len(gx), len(gy)); ok = vis.sum(1) > 1; up = np.where(ok, [gy[r].max() if r.any() else 0 for r in vis], np.nan); lo = np.where(ok, [gy[r].min() if r.any() else 0 for r in vis], np.nan); x = gx[ok]; up, lo = gf(up[ok], 1.5), gf(lo[ok], 1.5)
            s.eye.append(dict(x=x, up=up, lo=lo, c=ctr, R=R, side=np.sign(e[0]), z=e[2]))
        my, mz = P.mouth[1], P.mouth[2]; gx = np.arange(-.030, .0301, .002); gy = np.arange(-.014, .0141, .0004) + my; o = np.stack([np.repeat(gx, len(gy)), np.tile(gy, len(gx)), np.full(len(gx) * len(gy), mz - .06)], 1); z = rays(o, np.tile([0, 0, 1.], (len(o), 1)), X, near(np.array([0, my, mz]), .05), .12).reshape(len(gx), len(gy)); z = gf(np.minimum(z, .119), 1.2, axis=1); dent = z - gf(z, 7, axis=1); dent[:, np.abs(gy - my) > .007] = -1; s.mx, s.my = gx, gf(gy[dent.argmax(1)], 1.6)
        q = X[(W[:, 5] > .5) & (np.abs(X[:, 0]) < .012) & (X[:, 1] < s.e0[1] - .012) & (X[:, 1] > my + .012)]; s.nose = q[q[:, 2].argmin()]
        lobe = lambda sd: (lambda i, d: X[i[np.linalg.norm(d, axis=1).argsort()[-6:]]].mean(0))(*mh.target(f'ears/{sd}-ear-lobe-incr')); a, b = lobe('l'), lobe('r'); s.lobe = sorted((a, b), key=lambda v: v[0])
        n = lambda sd: (lambda i, d: X[i[np.linalg.norm(d, axis=1).argsort()[-8:]]])(*mh.target('nose/nose-flaring-incr')); v = n(0); s.ala = v[v[:, 0].argmin()]
    # ---- paint --------------------------------------------------------------------------------------------
    def lids(s, X, Y, Z):
        """height over the upper lid edge and under the lower one, share along the opening (-1 inner corner .. 1 outer), per point; the nearer eye"""
        k = (X > 0).astype(int); U, D, A = np.zeros(len(X)), np.zeros(len(X)), np.zeros(len(X))
        for i, e in enumerate(s.eye):
            m = k == (e['side'] > 0); x = np.clip(X[m], e['x'][0], e['x'][-1]); U[m] = Y[m] - np.interp(x, e['x'], e['up']); D[m] = np.interp(x, e['x'], e['lo']) - Y[m]; h = .5 * (e['x'][-1] - e['x'][0]); A[m] = (X[m] - .5 * (e['x'][-1] + e['x'][0])) / h * e['side']
        return U, D, A
    def paint(s, over, x, tgt, opt, hairc, noise, brow, hover):
        P, p, n = s.P, x['p'], x['n']; X, Y, Z = p.T; ax = np.abs(X); e0 = s.e0; my = P.mouth[1]; ey = e0[1]; J = P.J; head = (Y > J[4, 1] - .02) & (P_head(P, p)); f = head * (Z < P.ear_z() + .03); front = head * sm(.03, -.35, n[:, 2]); ez = P.ear_z(); male = P.cfg['shape']['gender'] > .5; age = opt['age']; mz = P.mouth[2]
        fine = noise(X * 23 + Z * 7, Y * 23, 3); hairs = noise(X * 34 + Z * 21, Y * 7, 3); mul = lambda k, c: over(k, None, np.asarray(c, float))
        # blood near the surface, oil on the high places, darker round eyes and mouth
        mul(f * bump(np.hypot((ax - .040) / .024, (Y - ey + .042) / .020), 1.) * .30, [1., .84, .80]); nt = s.nose; mul(front * bump(np.hypot((X - nt[0]) / .014, (Y - nt[1]) / .012), 1.) * .32, [1., .82, .78]); mul(head * sm(.066, .074, ax) * .35, [1., .80, .74])
        mul(front * bump(np.hypot(X / .036, (Y - my) / .024), 1.) * .20, [.80, .74, .74]); mul(front * bump(np.hypot((ax - .031) / .024, (Y - ey) / .016), 1.) * (.30 + .15 * age), [.66, .55, .52]); mul(front * bump(np.hypot(X / .038, (Y - ey - .045) / .016), 1.) * .5, [1.13, 1.12, 1.10]); mul(front * bump(X, .006) * sm(nt[1], nt[1] + .012, Y) * sm(ey + .012, ey - .004, Y) * .5, [1.14, 1.13, 1.11]); mul(f * bump(np.hypot((ax - .046) / .014, (Y - ey + .026) / .009), 1.) * .5, [1.10, 1.09, 1.07]); mul(head * np.clip(.5 + fine, 0, 1) * .10, [.72, .66, .64])
        # nostrils, fold from the nose to the corner of the mouth, chin crease
        mul(front * bump(np.hypot((ax - .0068) / .0042, (Y - nt[1] + .0085) / .0030), 1., 4) * (n[:, 1] < .1) * .55, [.25, .18, .16]); t = np.clip((nt[1] + .001 - Y) / (nt[1] - my + .006), 0, 1); mul(front * bump(ax - .0175 - .013 * t, .0022 + .0016 * t) * (t > 0) * (t < 1) * (.16 + .55 * age), [.58, .50, .48]); mul(front * bump(np.hypot(X / .016, (Y - my + .0165) / .0030), 1.) * .22, [.62, .54, .52])
        if age > .35:   # forehead lines, crow's feet, hollow cheeks
            for k in range(3): mul(front * bump(Y - ey - .034 - .0095 * k - .10 * X ** 2 / .05 + .0012 * np.sin(X * 170 + k), .0011) * sm(.042, .026, ax) * age * .42, [.62, .54, .50])
            U, D, A = s.lids(X, Y, Z); a = np.arctan2(Y - ey, ax - .046); mul(f * sm(.048, .052, ax) * sm(.066, .058, ax) * bump((a * 2.4 + .5) % 1 - .5, .16) * (np.abs(a) < .8) * age * .40, [.62, .54, .50])
        # lips: the line where they meet, a fuller colour above and below it
        lx = np.interp(X, s.mx, s.my); w = opt.get('lipw', .0245); q = np.sqrt(np.clip(1 - (ax / w) ** 2, 0, 1)); u = Y - lx; bow = .0052 - .0011 * bump(X, .0035) + .0006 * bump(ax - .006, .004); inup = sm(bow * q + .0007, bow * q - .0007, u) * (u >= 0); indn = sm(.0078 * q + .0009, .0078 * q - .0009, -u) * (u < 0); lip = front * (ax < w) * np.maximum(inup, indn) * (Z < mz + .02); k = opt['lips']; mul(lip * (.70 if male else .80) * k, [.72, .46, .46] if male else [.76, .42, .43]); mul(lip * (u < 0) * bump(u + .0040, .0016) * .4, [1.25, 1.22, 1.22]); mul(front * (ax < w + .001) * bump(u, .00085) * (Z < mz + .02) * (.80 if male else .66), [.22, .11, .11]); mul(front * bump(np.hypot((ax - w) / .0022, u / .0016), 1.) * (.4 if male else .2), [.35, .22, .22])
        # hair of the face, hair by hair
        if opt['stubble'] or opt['beard']:
            v = np.clip((Z - mz) / max(ez - mz, .03), -.3, 1.2); top = my + np.interp(v, [0, .22, .55, .78, .90, 1], [.012, .000, .002, .010, .030, .062]); bot = my + np.interp(v, [-.1, .15, .5, 1], [-.066, -.076, -.066, -.030]); edge = .004 if opt['beard'] > .7 else .010; j = sm(top + edge, top - edge, Y + .006 * hairs) * sm(bot - .014, bot + .010, Y + .008 * hairs) * sm(1.05, .90, v); mou = sm(bow + .0005, bow + .002, u) * sm(nt[1] - .010, nt[1] - .014, Y) * sm(.040, .028, ax) * (Z < mz + .022); hole = front * (ax < w + .002) * sm(.0095 * q + .002, .0095 * q, -u) * (u < bow); k = np.clip(np.maximum(j, mou) - hole, 0, 1) * head; mul(k * opt['stubble'] * (.35 if opt.get('white') else 1.) * (.50 + .75 * np.abs(hairs + fine)), [.40, .37, .37]); hover(np.clip(k * opt['beard'] * (.93 + .9 * hairs), 0, .97), hairc(1.0, hairs))
        if opt['moustache']:
            th = opt.get('mou', 1.); base = bow + .0014 + .0008 * th; hgt = (.0062 + .0036 * th) * (1.05 - ax * 11).clip(.30); lim = .030 + .010 * th; v = u + sm(.016, .040, ax) * .0075; k = sm(base - .0016, base + .0005, v + .002 * hairs) * sm(base + hgt + .0015, base + hgt - .0012, v + .003 * hairs) * sm(lim, lim - .010, ax) * (1 - .5 * bump(X, .0016) * (v > .004)) * (Z < mz + .022) * front * sm(nt[1] - .004, nt[1] - .009, Y); hover(np.clip(k * opt['moustache'] * (.95 + .8 * hairs), 0, .97), hairc(1., hairs))
        # brows: the scan's hairs, thickened, set a little lower than where MakeHuman has them
        H, Wd = brow.shape; dy = opt.get('brow_y', -.0016 if male else -.0012) + (.075 if male else .03) * (.034 - ax); u_ = (X - e0[0]) / .20 + .5; w_ = (ey + .06 - (Y - dy)) / .12; kk = (u_ > 0) & (u_ < 1) & (w_ > 0) & (w_ < 1) & (n[:, 2] < -.1) & (Z < e0[2] + .02); b = np.zeros(len(p)); b[kk] = brow[(w_[kk] * H).astype(int), (u_[kk] * Wd).astype(int)]; hover(np.clip(b * opt['brow_k'] * (.98 + .7 * hairs), 0, .94), hairc(1., hairs))
        # lids: lash line, thicker outwards; the crease over the eye; a wet rim below
        U, D, A = s.lids(X, Y, Z); inn = front * (np.abs(A) < 1.25); K = opt['kajal']; wide = np.clip(1.12 - np.abs(A), 0, 1) ** .35
        mul(inn * bump(U - .0046 * wide - .0006, .0012) * (np.abs(A) < 1.1) * (.42 + .2 * age), [.50, .40, .37]); mul(inn * sm(.0045, .0005, U) * (U > -.002) * .28, [.72, .60, .57]); mul(inn * bump(D - .0008, .0009) * wide * .30, [1.16, 1.02, 1.0]); mul(inn * bump(D - .0105 * wide, .0022) * (np.abs(A) < .95) * (.18 + .45 * age), [.66, .56, .54])
        lash = bump(np.clip(U, -.003, 1) - .0002, .0013 + .0007 * K + .0006 * sm(-.2, .9, A), 4) * sm(1.18 + .12 * K, 1.02, np.abs(A)); over(inn * np.clip(lash * (.72 + .28 * K), 0, .96), np.array([.012, .009, .008])); low = bump(D - .0002, .0008 + .0008 * K, 4) * sm(1.12, .96, np.abs(A)); over(inn * np.clip(low * (.25 + .65 * K), 0, .92), np.array([.016, .011, .010]))
        if opt['bindi']: r = opt.get('bindi_r', .0044); d = np.hypot(X, Y - ey - .021); over((d < r) * (n[:, 2] < -.5) * 1., bake.lin(np.array(hx(opt['bindi']))))
        if opt.get('stud'): d = np.linalg.norm(p - s.ala, axis=1); over(sm(.0022, .0014, d), np.array([.95, .72, .30]))
    def relief(s, X, n, mou, beard, size=1.):
        """how far beard and moustache stand off the skin"""
        P = s.P; my, mz, ez = P.mouth[1], P.mouth[2], P.ear_z(); ax = np.abs(X[:, 0]); Y, Z = X[:, 1], X[:, 2]; u = Y - np.interp(X[:, 0], s.mx, s.my) + sm(.016, .040, ax) * .0075; m = sm(.0035, .0075, u) * sm(.0155 + .003 * size, .0115 + .003 * size, u) * sm(.032 + .010 * size, .022 + .01 * size, ax) * (Z < mz + .022) * .0034 * min(mou, 1) * size
        v = np.clip((Z - mz) / max(ez - mz, .03), -.3, 1.2); top = my + np.interp(v, [0, .22, .55, .78, .90, 1], [.004, -.004, -.003, .004, .022, .050]); bot = my + np.interp(v, [-.1, .15, .5, 1], [-.080, -.088, -.076, -.040]); j = sm(top + .008, top - .010, Y) * sm(bot - .014, bot + .014, Y) * (v < .95) * (P.F.W[:, 5] > .4) * (1 - np.exp(-(np.hypot(X[:, 0] / .027, (Y - my + .002) / .012)) ** 4)) * .010 * max(beard - .3, 0); return n * np.maximum(m, j)[:, None]
    def eye_shade(s, x, iris=('#1c0f08', '#4a2a16')):
        """painted eyeball: iris with a dark rim, pupil, the lid's shadow and a point of light, so that it lives without a mirror-like material"""
        p = x['p']; c = np.zeros((len(p), 3)); a_, b_ = [bake.lin(np.array(hx(h))) for h in iris]
        for e in s.eye:
            m = np.sign(p[:, 0]) == e['side']; q = p[m]; cx = e['c'][0] + e['side'] * .0002; cy = .56 * np.interp(cx, e['x'], e['up']) + .44 * np.interp(cx, e['x'], e['lo']) + .0004; dx, dy = q[:, 0] - cx, q[:, 1] - cy; r = np.hypot(dx, dy); xx = np.clip(q[:, 0], e['x'][0], e['x'][-1]); up = np.interp(xx, e['x'], e['up']) - q[:, 1]; w = .5 * (e['x'][-1] - e['x'][0]); co = np.clip(np.abs(q[:, 0] - .5 * (e['x'][-1] + e['x'][0])) / w, 0, 1.2)
            col = np.array([.50, .455, .42]) * (1 - .34 * sm(.55, 1.05, co))[:, None] * np.stack([np.ones(len(q)), 1 - .22 * sm(.6, 1.1, co), 1 - .26 * sm(.6, 1.1, co)], 1); g = sm(.0022, .0056, r) * (.55 + .45 * sm(.004, -.004, dy)); ir = a_ * (1 - g[:, None]) + b_ * g[:, None]; ir = ir * (1 - .75 * sm(.0050, .0060, r))[:, None]; k = sm(.0064, .0057, r)[:, None]; col = col * (1 - k) + ir * k; k = sm(.0027, .0021, r)[:, None]; col = col * (1 - k) + .006 * k; col *= (.40 + .60 * sm(-.0003, .0036, up))[:, None]
            k = sm(.0014, .0008, np.hypot(dx - .0019, dy - .0021))[:, None]; col = col * (1 - k) + .98 * k; k = .20 * sm(.0018, .0009, np.hypot(dx + .0019, dy + .0025))[:, None]; col = col * (1 - k) + .8 * k; c[m] = col
        return c, np.ones(len(p))
    # ---- things worn on the head ---------------------------------------------------------------------------
    def ball(s, c, r, W, n=6, sq=(1, 1, 1)):
        a = np.arange(n) * 2 * np.pi / n; P = np.array([[[np.sin(b) * np.sin(q), np.cos(b), -np.sin(b) * np.cos(q)] for q in a] for b in np.linspace(.35, np.pi - .35, 4)]) * r * np.array(sq) + c; v = P.reshape(-1, 3); return v, grid(P, True)
    def jewels(s, gold='#c9952f', drop=True, sindoor=None, hair=None):
        P = s.P; v, t, o = [], [], 0
        for l, sd in zip(s.lobe, (-1, 1)):
            for c, r, q in (((sd * .0030, -.0030, -.0005), .0030, (.7, 1, 1)),) + ((((sd * .0030, -.0125, 0), .0055, (1, .85, 1)),) if drop else ()): a, b = s.ball(l + np.array(c), r, None, 6, q); v.append(a); t.append(b + o); o += len(a)
        v, t = np.concatenate(v), np.concatenate(t); c = np.array(hx(gold)); P.solid('jewels', v, t, 5, lambda x: (bake.lin(c) * (.45 + .9 * np.clip(x['n'][:, 1:2] * .5 + .5, 0, 1)), np.ones(len(x['p']))), 7, (len(t), 1), .8 * 4, layer=False, near=True, nofar=True, ghost=True, uv=np.stack([v[t][:, :, 2] * 2 + v[t][:, :, 0], v[t][:, :, 1] * 2], -1))
        if sindoor and hair is not None:   # the red line in the parting
            q = hair.v[np.abs(hair.v[:, 0]) < .010]; z0 = q[(q[:, 1] > s.e0[1] + .03)][:, 2].min(); zz = np.linspace(z0 + .001, z0 + .040, 9); tr = hair.t[(np.abs(hair.v[hair.t][:, :, 0]) < .03).all(1)]; o_ = np.stack([0 * zz, np.full(9, s.e0[1] + .20), zz], 1); r = rays(o_, np.tile([0, -1., 0], (9, 1)), hair.v, tr, .3); y = o_[:, 1] - r + .0012; ok = r < .29; zz, y = zz[ok], y[ok]; y = y + .0008; w = .0024 * np.linspace(1.15, .5, len(zz)); v = np.stack([np.stack([-w, y, zz], 1), np.stack([w, y, zz], 1)], 1).reshape(-1, 3); n_ = len(zz); t = np.array([f for i in range(n_ - 1) for f in ((2 * i, 2 * i + 2, 2 * i + 1), (2 * i + 1, 2 * i + 2, 2 * i + 3))]); m_ = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])[:, 1] < 0; t[m_] = t[m_][:, [0, 2, 1]]; c2 = np.array(hx(sindoor)); P.solid('sindoor', v, t, 5, lambda x: (np.tile(bake.lin(c2), (len(x['p']), 1)), np.ones(len(x['p']))), 7, (len(t), 1), 6., layer=False, near=True, nofar=True, ghost=True, uv=np.stack([v[t][:, :, 0], v[t][:, :, 2]], -1))
def hx(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def P_head(P, p): return p[:, 1] > P.J[4, 1] - .02

def heads(out, names, size=640):
    """bakes the head only, in the resolution it has in the atlas, and draws it"""
    import people, sheet, time
    from PIL import Image
    B = mh.Base(); rows = []
    for n in names:
        t0 = time.time(); c = people.CAST[n]; P = people.Person(B, c); people.head(P); q = next(q for q in P.parts if q['name'] == 'skin'); k = (P.F.W[q['t']][:, :, 4:6].sum(2) > .5).all(1); q['t'], q['uv'], q['split'] = q['t'][k], q['uv'][k], q['split'][k]; lods, cell, sc = bake.build(P.parts, 560, 420, lods=(3400,)); m = {f'{a}_0': lods[0][a] for a in ('pos', 'nrm', 'zone', 'ao', 'joints', 'weights', 'tri')}; m['uv_0'] = lods[0]['uv'] / np.array([560, 420]); m['tri_0'] = m['tri_0'].astype(int); pal = sheet.pals(n); pl = c.get('palettes'); pal = [tuple(z) if isinstance(z, (tuple, list)) else (z, z) for z in pl[0]] if pl else pal; pal[4] = ('#2c211a',) * 2 if P.cfg['face'].get('grey', 0) < .5 else ('#9c9791',) * 2; pal[0] = (pal[0][0], '#ffffff'); h = P.F.J[5][1] + .055; ims = [sheet.draw(n, yaw=y, H=size, W=int(size * .78), box=(0, h, .33), data=(m, cell), pal=pal) for y in (0, 40)] + [sheet.draw(n, yaw=y, H=size // 4, W=int(size * .2), box=(0, h, .42), data=(m, cell), pal=pal) for y in (15,)]
        s = ims.pop(); s = np.pad(s, ((size - len(s), 0), (0, 0), (0, 0)), constant_values=150); rows.append(np.concatenate(ims + [s], 1)); print(n, len(lods[0]['tri']), 'texels/m %.0f' % (sc * 300), round(time.time() - t0, 1), flush=True)
    c = 2 if len(rows) > 1 else 1; rows += [np.full_like(rows[0], 90)] * (-len(rows) % c); Image.fromarray(np.concatenate([np.concatenate(rows[i:i + c], 1) for i in range(0, len(rows), c)])).save(out)
if __name__ == '__main__': heads(sys.argv[1], sys.argv[2:])
