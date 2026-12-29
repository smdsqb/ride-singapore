"""Building blocks for a dressed person: skin and face painting, MakeHuman clothes recoloured to neutral cloth, own garments."""
import glob, os, re
import numpy as np
from PIL import Image
import mh, body, bake, folds
from body import ID, SOLE, qrot, qaxis
from garment import *
from scipy.spatial import cKDTree
from raster import raster, interp, nearest_tri, rays, hull_radius

R3 = lambda x: np.asarray(x, float)
def sm(a, b, x): t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def tri(x): return 2 * np.abs(x - np.floor(x + .5)) * 2 - 1
def L(a, b): return lambda t: np.array(a, float) * (1 - t) + np.array(b, float) * t
def hexl(h): h = h.lstrip('#'); return bake.lin(np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255)
_im = {}
def image(p):
    if p not in _im:
        if len(_im) > 8: _im.pop(next(iter(_im)))
        a = np.asarray(Image.open(p).convert('RGBA'), np.float32) / 255; a = a.copy(); a[..., :3] = bake.lin(a[..., :3]); _im[p] = a
    return _im[p]
def sample(a, uv):
    """bilinear, v up as in obj files"""
    H, W = a.shape[:2]; x = (uv[:, 0] % 1.00001) * W - .5; y = (1 - uv[:, 1] % 1.00001) * H - .5; x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]; g = lambda i, j: a[np.clip(j, 0, H - 1), np.clip(i, 0, W - 1)]
    return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
def lum(c): return c[..., 0] * .2126 + c[..., 1] * .7152 + c[..., 2] * .0722
_rs = np.random.RandomState(5); _N = [np.asarray(Image.fromarray((_rs.rand(n, n) * 255).astype(np.uint8)).resize((512, 512), Image.BICUBIC), np.float32) / 255 - .5 for n in (16, 64, 256, 512)]
def noise(u, v, o=1): a = _N[o]; return a[(np.asarray(v) * 512).astype(int) % 512, (np.asarray(u) * 512).astype(int) % 512]
def unwrap(g, lab):
    """per-corner uv, seams where the label of neighbouring faces differs"""
    bpy.ops.wm.read_factory_settings(use_empty=True); m = bpy.data.meshes.new('u'); m.from_pydata(g.v.tolist(), [], g.t.tolist()); m.uv_layers.new(name='u'); o = bpy.data.objects.new('u', m); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    e = {}; [e.setdefault((min(a, b), max(a, b)), []).append(f) for f, q in enumerate(g.t.tolist()) for a, b in ((q[0], q[1]), (q[1], q[2]), (q[2], q[0]))]
    for x in m.edges: k = e.get(tuple(sorted(x.vertices)), []); x.use_seam = bool(len(k) == 2 and lab[k[0]] != lab[k[1]])
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.01); bpy.ops.object.mode_set(mode='OBJECT'); u = np.zeros(len(m.loops) * 2, np.float32); m.uv_layers[0].data.foreach_get('uv', u); return u.reshape(-1, 3, 2).astype(float)

class Person:
    def __init__(s, B, cfg):
        s.cfg, s.B = cfg, B; s.k = cfg['sk']; s.canon = np.load(mh.CACHE + f'/canon_{s.k}.npy'); v = mh.shape(B, cfg.get('detail'), **cfg['shape']) / cfg.get('size', 1.); s.F = body.Fit(B, body.curl(B, v, cfg.get('curl', (28, 38, 22)), **cfg.get('hand', dict(close=.9, thumb=(16, .3)))), s.canon); s.bd = Body(B, s.F); s.J = s.F.J1; s.parts = []; s.X = s.bd.X; s.hid = np.zeros(len(s.X), bool)
        lm = lambda n: s.F.stage1(B.v * 0 + s.F.v, s.F.W)[B.f[B.group(n)].ravel()].mean(0); s.eyeL, s.eyeR, s.mouth = lm('joint-l-eye'), lm('joint-r-eye'), s.lips()
    def lips(s):
        """middle of the line between the lips, from the vertices that MakeHuman's lip targets move"""
        c = []
        for n in ('mouth-upperlip-middle-down', 'mouth-lowerlip-middle-up'): i, d = mh.target('mouth/' + n); w = np.linalg.norm(d, axis=1) * (np.abs(s.X[i][:, 0]) < .012) * (s.F.W[i][:, 5] > .5); k = w > .5 * w.max(); c.append(s.X[i][k]);
        up, lo = c; m = np.array([0, .5 * (up[:, 1].min() + lo[:, 1].max()), min(up[:, 2].min(), lo[:, 2].min())]); return m
    # ---- parts -----------------------------------------------------------------------------------------
    def part(s, name, g, uv, shade, zone, tris, dens=1., layer=True, **k):
        """g in the stage-1 pose; uv per corner"""
        q = dict(name=name, v=s.F.lower(g.v, g.W), p=g.v, t=g.t, W=g.W, uv=uv, shade=shade, zone=zone, tris=tris, dens=dens, ch={**g.ch, 'cav': s.cavity(g)}, **k); s.parts.append(q)
        if layer: s.bd.add(g)
        return q
    def tuck(s, name, over, slit=0., margin=.03, pull=.007):
        """drops the part of trousers that a long garment hides (it came through at the hips in a stride) and pulls in what is left under its hem"""
        a, b = [next(q for q in s.parts if q['name'] == n) for n in (name, over)]; g = G(b['p'], b['t'], np.zeros((len(b['p']), 1))); e, c = g.edges(); o = np.unique(e[c == 1]); o = b['p'][o]; o = o[(o[:, 1] < s.J[1, 1] + .02) & (np.abs(o[:, 0]) < .21)]
        hem = o[:, 1].min(); top = (s.J[20, 1] + .045 + (hem - s.J[20, 1] - .045) * (1 - slit) if slit else np.percentile(o[:, 1], 95)) + margin; y = a['p'][:, 1]; tp = top + (min(.23, max(s.J[1, 1] + .055 - top, 0)) * sm(.070, .105, np.abs(a['p'][:, 0])) if slit else 0)
        if slit: nx = G(a['p'], a['t'], np.zeros((len(y), 1))).normals()[:, 0] * np.sign(a['p'][:, 0]); tp = np.minimum(tp, hem + .045 + (tp - hem - .045) * sm(.10, .50, nx))   # a slit shows the outer side of the leg only; front, back and inside end just above the hem
        k = (y < tp)[a['t']].any(1); n0 = len(k); w = ((pull + .004 * bool(slit)) * sm(hem - .02, hem + .03, y))[:, None]
        for v in ('p', 'v'): a[v] = a[v] - w * G(a[v], a['t'], np.zeros((len(y), 1))).normals()
        s.follow(name, over, hem - .01, hem + .06, (.17, .12) if slit else (.080, .048))   # or it comes through when the hip bends
        a['t'], a['uv'] = a['t'][k], a['uv'][k]; print('tuck', s.cfg.get('fn').__name__, name, f'hem {hem:.2f} cut {top:.2f} hips {s.J[1, 1]:.2f} faces {n0} -> {k.sum()}')
    def follow(s, name, over, y0, y1, far=(.080, .048)):
        """what lies on or under another garment moves with it (from the height y1 up, not at all below y0)"""
        a, b = [next(q for q in s.parts if q['name'] == n) for n in (name, over)]; ds, near = cKDTree(b['p']).query(a['p'], k=6); f = np.exp(-(ds / .02) ** 2) + 1e-9; Wb = (b['W'][near] * f[..., None]).sum(1) / f.sum(1, keepdims=True); k = (sm(far[0], far[1], ds[:, 0]) * sm(y0, y1, a['p'][:, 1]))[:, None]; a['W'] = a['W'] * (1 - k) + Wb * k
    def tuck_in(s, name, y1, pull=.022):
        """the lower end of a blouse goes inside a waistband whose upper edge is at y1"""
        a = next(q for q in s.parts if q['name'] == name); y = a['p'][:, 1]; body = np.abs(a['p'][:, 0]) < .24; w = pull * sm(y1 + .012, y1 - .012, y) * body; r = a['p'] * [1, 0, 1] - [0, 0, s.J[1, 2]]; r = r / np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-6) * w[:, None]
        for v in ('p', 'v'): a[v] = a[v] - r
        k = ~((y < y1 - .045) & body)[a['t']].all(1); a['t'], a['uv'] = a['t'][k], a['uv'][k]
    def under(s, name, over, d=.010, near=.035):
        """what lies below another garment goes a little deeper"""
        a, b = [next(q for q in s.parts if q['name'] == n) for n in (name, over)]; w = d * sm(near, near * .6, cKDTree(b['p']).query(a['p'])[0])[:, None]
        for v in ('p', 'v'): a[v] = a[v] - w * G(a[v], a['t'], np.zeros((len(w), 1))).normals()
    def cavity(s, g, n=8, scale=.004):
        d = ((g.smooth(n, .5) - g.v) * g.normals()).sum(1); return np.clip(-d / scale, -1, 1)
    # ---- skin ------------------------------------------------------------------------------------------
    def skin(s, tex, target='#f1efec', brow='eyebrow001', brow_k=1., stubble=0., moustache=0., beard=0., bindi=None, kajal=.22, age=0., scalp=1., grey=0., straps=None, bangles=None, lips=1., tris=((2100, 460, 96), (980, 290, 56)), extra=None, **more):
        F_ = s.facial(); opt = dict(stubble=stubble, moustache=moustache, beard=beard, bindi=bindi, kajal=kajal, age=age, lips=lips, brow_k=brow_k, white=grey > .3, **more); rise = more.get('hairline', 0. if 'hair' in s.cfg else .009)
        B, F, X = s.B, s.F, s.X; f, ft = B.f[B.group('body')], B.ft[B.group('body')]; q = f[:, 3] >= 0; t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]][q]]); tt = np.concatenate([ft[:, [0, 1, 2]], ft[:, [0, 2, 3]][q]])
        headv = np.unique(t); k = ~s.hid[t].all(1); t, tt = t[k], tt[k]
        # drop what clothes hide, with a margin at the edges
        if len(s.bd.layers) > 1:
            v, tr, o = [], [], 0
            for a, b in s.bd.layers[1:]: v.append(a); tr.append(b + o); o += len(a)
            v, tr = np.concatenate(v), np.concatenate(tr); n = G(X, t, np.zeros((len(X), 1))).normals(); used = np.unique(t); hid = np.ones(len(X), bool); c = np.zeros(len(used))
            for d in (n[used], n[used] + [0, -.35, 0], n[used] + [0, .35, 0]): c += rays(X[used] - n[used] * .004, d / np.linalg.norm(d, axis=1, keepdims=True), v, tr, .09) < .09
            hid[used] = c >= 3; core = hid.copy(); core[np.unique(t[~hid[t].all(1)])] = False; edge = np.unique(t[core[t].any(1)]); k = np.zeros(len(X), bool); k[edge] = True; hid &= k   # single points that a passing sleeve covers are not covered skin
            sunk = X.copy(); sunk[hid] -= n[hid] * .005   # what lies under cloth goes 5 mm deeper: in the coarse levels no skin may come through a sleeve
            for _ in range(2): h2 = hid.copy(); b = ~hid[t].all(1); h2[t[b]] = False; hid = h2
            k = ~hid[t].all(1); t, tt = t[k], tt[k]
        img = image(glob.glob(f'{mh.SYS}/skins/{tex}/*.png')[0]); hd = s.head_axes(); fc = (img[380:900:3, 700:1350:3, :3]).reshape(-1, 3) if 0 else None
        g = G(X, t, F.W); front = (F.W[:, 5] > .5) & (X[:, 2] < s.eyeL[2] + .02) & (X[:, 1] > s.mouth[1] - .03) & (X[:, 1] < s.eyeL[1] + .06); uvv = np.zeros((len(X), 2)); uvv[t] = B.vt[tt]; m0 = np.median(sample(img, uvv[front])[:, :3], 0); tgt = hexl(target); e0 = (s.eyeL + s.eyeR) / 2; mo_ = s.mouth
        br = s.brow_img(brow); rs = np.random.RandomState(len(tex))
        def shade(x):
            c = sample(img, x['uv'])[:, :3]; r = np.clip(c / m0, .02, 3) ** .82; col = tgt * r; p, n = x['p'], x['n']; a = np.ones(len(p)); head = p[:, 1] > s.J[4, 1] - .02
            X_, Y, Z = p[:, 0], p[:, 1], p[:, 2]; ax = np.abs(X_); st = noise(X_ * 9 + n[:, 0], Y * 9, 3); hairc = hexl('#17110e') * (1 - grey) + hexl('#8a8682') * grey
            def over(k, c2=None, m=None): nonlocal col; k = np.asarray(k, float)[:, None]; col = col * (1 - k + k * m) if m is not None else col * (1 - k) + c2 * k
            def hover(k, c2):   # white hair cannot be a share of the skin's colour: there the mask picks the second colour of the zone, white
                nonlocal a; over(k, c2)
                if grey > .3: a = a * (1 - np.asarray(k, float))
            F_.paint(over, x, tgt, opt, lambda a_, st_: hairc * (a_ * (1 + .8 * st_))[:, None], noise, br, hover)
            if scalp: k = np.clip(s.scalp_mask(p - [0, rise, 0], .010) * (1 + .5 * noise(X_ * 30, Y * 5 + Z * 5, 3)), 0, 1) * head; hover(k * scalp * .93, hairc)
            if bangles:
                for sd in 'LR':
                    h, el = s.J[ID['hand' + sd]], s.J[ID['fore' + sd]]; d = h - el; tt_ = ((p - el) @ d) / (d @ d); near = np.linalg.norm(p - h, axis=1) < .07; k = near * (tt_ > .84) * (tt_ < .97); bnd = tri(tt_ * 60) * .5 + .5; over(k * 1., hexl(bangles) * (.45 + .75 * bnd[:, None]))
            if straps: over(*straps(s, p, n))
            elif any(q['name'] == 'shoes' for q in s.parts): over(sm(.17, .15, p[:, 1]), np.array([.02, .02, .025]))
            if extra: over(*extra(s, p, n))
            col *= (1 - .55 * (1 - x['ao'][:, None]) ** 1.2); return np.clip(col, 0, 1), a
        ey_ = s.eyeL; dn = lambda p: 1 + 4.0 * (p[:, 1] > s.J[4, 1] + .01) * (p[:, 2] < s.J[5, 2] + .03) + 15. * (p[:, 1] > s.mouth[1] - .055) * (p[:, 1] < ey_[1] + .050) * (np.abs(p[:, 0]) < .062) * (p[:, 2] < ey_[2] + .030) + 1.5 * (np.abs(p[:, 0]) > .33) * (p[:, 1] > .5)
        z = F.W[:, 5] > .5; bump = F_.relief(X, G(X, s.bd.skin, np.zeros((len(X), 1))).normals(), moustache, beard, opt.get('mou', 1.)) if (moustache > .5 or beard > .5) else None
        X1 = X if len(s.bd.layers) < 2 else sunk; g = G(X1 if bump is None else X1 + bump, t, F.W); q = s.part('skin', g, B.vt[tt], shade, 0, tris, dn, layer=False); q['headv'] = headv; q['scalpv'] = s.scalp_mask(X) * (scalp > 0) * (X[:, 1] > s.J[4, 1]); q['eye'] = (s.eyeL + s.eyeR) / 2; q['J'] = s.F.J; q['split'] = 1 - (F.W[t][:, :, 4:6].sum(2) > .5).all(1).astype(int)
        far = X + G(X, t, F.W).normals() * (s.scalp_mask(X) * (X[:, 1] > s.J[4, 1]) * F.W[:, 5] * .014 * (scalp > 0))[:, None]; q['farv'] = s.F.lower(far, F.W); return q
    def ear_z(s):
        """front edge of the ears, from the vertices that MakeHuman's ear slider moves (the widest point of a broad face is its cheek)"""
        if not hasattr(s, '_ear'): i, d = mh.target('ears/l-ear-scale-incr'); m = np.linalg.norm(d, axis=1); s._ear = float(np.percentile(s.X[i[m > .25 * m.max()]][:, 2], 6))
        return s._ear
    def head_axes(s): h = s.X[(s.F.W[:, 5] > .6)]; return h.min(0), h.max(0)
    def scalp_mask(s, p, soft=.006):
        """hair-bearing skin: above a hairline that runs forehead, temple, over the ear, nape"""
        e = (s.eyeL + s.eyeR) / 2; hi, lo = e[1] + .062, e[1] - .075; dz = p[:, 2] - e[2]; ax = np.abs(p[:, 0]); line = - 9 * np.maximum(ax - .028, 0) ** 2 * (dz < .05) + np.interp(dz, [-.02, .02, .05, .075, .10, .13, .2], [hi, hi - .004, e[1] + .012, e[1] - .012, e[1] + .002, lo + .012, lo]); return sm(-.004, soft, p[:, 1] - line + .004 * noise(p[:, 0] * 6, p[:, 2] * 6, 2))
    def brow_img(s, name):
        c = mh.Clo(f'{mh.SYS}/eyebrows/{name}/{name}.mhclo'); v = s.F.stage1(c.fit(s.F.v), c.weights(s.F.W)); e = (s.eyeL + s.eyeR) / 2; H, W = 360, 600; t, src, uv = bake.corner_split(c.tri, c.vt[c.ttri]); q = v[src]; px = np.stack([((q[:, 0] - e[0]) / .20 + .5) * W, (e[1] + .06 - q[:, 1]) / .12 * H], 1); i, b = raster(px, t, H, W); m = i >= 0; o = np.zeros((H, W)); o[m] = sample(image(glob.glob(f'{mh.SYS}/eyebrows/{name}/*.png')[0]), interp(i, b, t, uv.astype(np.float32))[m])[:, 3]; return o
    def facial(s):
        if not hasattr(s, '_face'): import face; s._face = face.Face(s)
        return s._face
    def eyes(s):
        F_ = s.facial(); W = np.zeros((len(F_.ev), 32)); W[:, 5] = 1; c = F_.ec; iris = s.cfg.get('face', {}).get('iris', ('#1c0f08', '#4a2a16')); g = G(F_.ev, c.tri, W); k = g.normals()[:, 2] < .25; m = k[g.t].any(1); g.t = g.t[m]; s.part('eyes', g, c.vt[c.ttri][m], lambda x: F_.eye_shade(x, iris), 7, (110, 16), 26., layer=False, near=True); j = s.cfg.get('jewel')
        if j is not None: F_.jewels(hair=getattr(s, 'hairg', None), **j)
    # ---- MakeHuman clothes -----------------------------------------------------------------------------
    def mhc(s, rel, name, sel=None, zone=1, shade=None, tris=(1000, 330), dens=1., puff=0., cuts=(), edit=None, layer=True, fold=1., split=1, more=None, **k):
        """sel(p centroid, uv centroid) keeps triangles; cuts: functions of the mesh, positive side stays"""
        c = mh.Clo(f'{mh.ROOT}/packs/{rel}.mhclo'); W = c.weights(s.F.W); v = s.F.stage1(c.fit(s.F.v), W); t, src, uv = bake.corner_split(c.tri, c.vt[c.ttri]); g = G(v[src], t, W[src], uv=uv)
        if sel is not None: g.t = g.t[sel(g.v[g.t].mean(1), uv[g.t].mean(1))]; g = g.compact()
        pass
        if puff: pf = (puff(g.v) if callable(puff) else np.full(len(g.v), puff)) * (1 - (np.abs(g.v[:, 0]) < .11) * sm(s.J[4, 1] - .055, s.J[4, 1] - .02, g.v[:, 1])); g.v = g.v + bake.normals(g.v, g.t) * pf[:, None]   # not the collar: it is two layers thick
        if fold: g = folds.press(g, rel, fold, split, more=more)
        for f in cuts: g = g.cut(f(g))
        if edit: g = edit(g) or g
        if len(c.m['dele']) and len(g.t):   # skin the maker of the garment marked as covered, near the piece we keep and away from its open edges
            d = c.m['dele'][c.m['dele'] < len(s.X)]; e, n_ = g.edges(); b = np.unique(e[n_ == 1]); _, wl = np.unique(np.round(g.v * 20000).astype(np.int64), axis=0, return_inverse=True); eb = np.sort(wl[g.t[:, [0, 1, 1, 2, 2, 0]]].reshape(-1, 2), 1); ue, ci = np.unique(eb, axis=0, return_counts=True); bw = np.unique(ue[ci == 1]); open_ = g.v[np.isin(wl, bw)]
            near = cKDTree(g.v).query(s.X[d])[0] < .05; far_ = cKDTree(open_).query(s.X[d])[0] > (.008 if name == 'shoes' else .035) if len(open_) else True; s.hid[d[near & far_]] = True
        return s.part(name, g, g.ch['uv'][g.t], shade, zone, tris, dens, layer=layer, **k)
    def hair(s, name, tris=(720, 240), puff=0., cut=None, col=1., tufts=64):
        d = f'{mh.SYS}/hair/{name}'; im = image(glob.glob(d + '/*diffuse*.png')[0]); L_ = lum(im); med = np.median(L_[im[..., 3] > .5]); c = mh.Clo(f'{d}/{name}.mhclo'); W = c.weights(s.F.W); v = s.F.stage1(c.fit(s.F.v), W); t, src, uv = bake.corner_split(c.tri, c.vt[c.ttri]); W = W[src]; v = v[src]
        # long hair hangs from head, neck and back
        al = sample(im, uv)[:, 3]; keep = sample(im, uv[t].mean(1))[:, 3] + al[t].mean(1) > .5; g = G(v, t[keep], W, uv=uv).compact()
        if puff: g.v = g.v + bake.normals(g.v, g.t) * puff
        if cut: g = g.cut(cut(g))
        def shade(x): q = sample(im, x['uv']); r = np.clip(lum(q[:, :3]) / med, .15, 3.2) ** .8; return np.repeat((.78 * np.clip(r, .3, 1.28) * (1 - .55 * (1 - x['ao'])))[:, None], 3, 1).clip(0, 1), np.clip(q[:, 3] * 1.25, 0, 1)
        top = g.v[:, 1].max(); mid = .5 * (g.v[:, 2].min() + g.v[:, 2].max()); cr = np.array([.012, top, mid + .025])
        def flow(p): q = p - cr; return folds.vn(np.arctan2(q[:, 0], q[:, 2]) * 26 + 40, np.linalg.norm(q, axis=1) * 22 + 9, 3) * .6 + folds.vn(np.arctan2(q[:, 0], q[:, 2]) * 70 + 90, np.linalg.norm(q, axis=1) * 30 + 5, 4) * .5
        def sh2(x): c_, a_ = shade(x); return (c_ * (1 + .34 * flow(x['p']))[:, None]).clip(0, 1), a_
        q = s.part('hair', g, g.ch['uv'][g.t], sh2, 4, tris, 2.2, layer=False, nofar=name.startswith('short'))
        if tufts: s.tufts(g, tufts, cr, flow)
        return q
    def tufts(s, g, n, cr, flow, L_=(.020, .040), hi=(.0015, .0075), w=(.0024, .0052)):
        """locks of short hair that lie on the cap of cards and lift at their ends: outline and gloss break up"""
        rng = np.random.default_rng(int(abs(s.eyeL[1]) * 1e6) % 9973); a = g.v[g.t]; m = np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]); ar = np.linalg.norm(m, axis=1); c = a.mean(1); ctr = np.array([0, cr[1] - .085, cr[2] - .02]); o = c - ctr; r = np.linalg.norm(o, axis=1); o = o / r[:, None]
        tr = cKDTree(o); out = np.array([r[i].max() for i in tr.query_ball_point(o, .10)]); ok = (r > out - .004) & (np.linalg.norm(c - cr, axis=1) > .028) & (c[:, 1] > s.eyeL[1] - .005) & ~((c[:, 2] < s.eyeL[2] + .012) & (c[:, 1] < s.eyeL[1] + .075)); ok = np.flatnonzero(ok); pick = rng.choice(ok, n, p=ar[ok] / ar[ok].sum()); V, T, S = [], [], []
        for k, i in enumerate(pick):
            x = c[i]; N_ = o[i]; d = x - cr; d = d - N_ * (d @ N_); d = d / max(np.linalg.norm(d), 1e-6); d = d + rng.normal(size=3) * .28; d -= N_ * (d @ N_); d /= np.linalg.norm(d); e = np.cross(N_, d); L0, h, w0 = rng.uniform(*L_), rng.uniform(*hi) * (1.4 if N_[1] > .6 else .8), rng.uniform(*w)
            P = [x + d * L0 * u + N_ * (.0024 + h * u ** 1.6 - (L0 * u) ** 2 / .24) for u in (0, .38, .74, 1)]; V += [q for p, z in zip(P[:3], (.55, 1., .7)) for q in (p - e * w0 * z, p + e * w0 * z)] + [P[3]]; o_ = 7 * k; T += [(o_, o_ + 2, o_ + 1), (o_ + 1, o_ + 2, o_ + 3), (o_ + 2, o_ + 4, o_ + 3), (o_ + 3, o_ + 4, o_ + 5), (o_ + 4, o_ + 6, o_ + 5)]; S += [0, 0, .38, .38, .74, .74, 1]
        V, T = np.array(V), np.array(T); W = np.zeros((len(V), 32)); W[:, 5] = 1; k = np.arange(len(V)); lk = G(V, T, W, tip=np.array(S)[:, None]); u = np.stack([(k % 7 % 2) * .009 + (k // 7) * .014, (k % 7 // 2) * .012], 1)[T]
        s.part('locks', lk, u, lambda x: (np.repeat((.80 * (.90 + .32 * x['tip'][:, 0]) * (1 + .42 * flow(x['p'])))[:, None], 3, 1).clip(0, 1), np.ones(len(x['p']))), 4, (len(T), 1), .5, layer=False, near=True, nofar=True, ghost=True, open_air=True)
    def combed(s, style='braid', length=.42, part=1., pair=0., tris=(620, 210), lift=.011, tail=1.):
        """hair combed back from a parting into a braid, a bun or a loose tail: solid shapes, no cut-outs"""
        X = s.X; hd = (X[s.bd.skin][:, :, 1] > s.J[4, 1]).all(1) & (s.F.W[s.bd.skin][:, :, 5] > .3).all(1); g = G(X, s.bd.skin[hd], s.F.W).compact(); g.W = g.W * 0; g.W[:, 5] = 1; ear = lambda v: (np.abs(v[:, 0]) > .066) & (np.abs(v[:, 1] - s.eyeL[1] + .012) < .042) & (np.abs(v[:, 2] - s.ear_z() - .025) < .035); n = g.normals(); g = g.split(1); n = g.normals(); m = s.scalp_mask(g.v) - .4 - 1. * ear(g.v); g = g.cut(m); k_ = bake.comps(len(g.v), g.t); g.t = g.t[k_[g.t[:, 0]] == np.bincount(k_).argmax()]; g = g.compact(); n = g.normals()
        # smooth the skull form, then lift: thin at the hairline, fuller behind the crown; a crease at the parting
        e = (s.eyeL + s.eyeR) / 2; d = cKDTree(g.v[g.border()]).query(g.v)[0]; f = sm(0, .035, d); g.v = g.smooth(6, .5); cr = np.exp(-(g.v[:, 0] / .006) ** 2) * (g.v[:, 2] < e[2] + .10) * (g.v[:, 1] > e[1] + .04); g.v = g.v + n * (.0025 + lift * f * (1 + .5 * sm(.02, .12, g.v[:, 2] - e[2])) - .005 * cr * part)[:, None]; e0 = e; rr = np.abs(g.v[:, 0]) / .085; an_ = np.arctan2(g.v[:, 1] - e[1] + .03, -(g.v[:, 2] - e[2] - .09)); g.v = g.v + n * (f * (.0022 * np.sin(rr * 34 + 2.2 * np.sin(an_ * 2.1) + 1.3 * (g.v[:, 0] > 0)) + .0014 * np.sin(rr * 61 + 3. * np.sin(an_ * 3.3))))[:, None]
        g.ch['edge'] = cKDTree(g.v[g.border()]).query(g.v)[0][:, None]
        def strands(p, k): r = np.abs(p[:, 0]) / .085; ang = np.arctan2(p[:, 1] - e0[1] + .03, -(p[:, 2] - e0[2] - .09)); return noise(r * 5.5 * k + .3 * (p[:, 0] > 0), ang * .10 + .37, 3) + .6 * noise(r * 11 * k + .7, ang * .16 + .11 + .5 * (p[:, 0] > 0), 2)
        def shade(x):
            p = x['p']; r = np.abs(p[:, 0]) / .085; ang = np.arctan2(p[:, 1] - e0[1] + .03, -(p[:, 2] - e0[2] - .09)); w = noise(r * 1.1 + .13, ang * .06 + .4 * (p[:, 0] > 0), 2) + .8 * noise(r * 2.3, ang * .09 + .2, 3); b = .74 * (1 + .60 * w + .35 * strands(p, 1.)); b *= 1 - .65 * part * np.exp(-(p[:, 0] / .0022) ** 2) * (p[:, 2] < e0[2] + .10); return np.repeat((b * (1 - .5 * (1 - x['ao'])))[:, None], 3, 1).clip(0, 1), np.clip(.5 + (x['edge'][:, 0] - .0045 - .009 * strands(p, 1.6)) / .003, 0, 1)   # the hairline ends in single locks
        s.hairg = g; s.part('hair', g, unwrap(g, (g.v[g.t].mean(1)[:, 0] > 0).astype(int)), shade, 4, tris, 2., layer=False, nofar=True)
        # loose locks: narrow tapering strips that lift off the combed surface, and a few at the temples; they break the outline without cut-outs
        rng = np.random.default_rng(int(abs(e0[1]) * 1e6) % 9973); tr_ = cKDTree(g.v); gn = g.normals(); V, T, o = [], [], 0; inner = np.flatnonzero((d > .012) & (g.v[:, 1] > e0[1] - .02)); ch = [(g.v[i], None) for i in rng.choice(inner, 26, replace=False)]
        for sd in (-1, 1): bz = g.v[g.border()]; q = bz[(bz[:, 0] * sd > .05) & (bz[:, 2] < s.ear_z() - .004) & (np.abs(bz[:, 1] - e0[1] - .012) < .02)]; ch += [(q[i], np.array([sd * .10, -1, .10])) for i in (rng.choice(len(q), 2, replace=False) if len(q) > 2 else [])]
        for x0, down in ch:
            x = np.array(x0); L_, hi = (.045 + .03 * rng.random(), .004 + .006 * rng.random()) if down is None else (.030 + .02 * rng.random(), .002); P = []; w0 = .0030 + .0022 * rng.random()
            for k in range(4):
                i = tr_.query(x)[1]; n_ = gn[i]; h_ = (.0010 + hi * (k / 3) ** 1.5); base = g.v[i] + n_ * ((x - g.v[i]) @ n_) if down is None else x; dr = np.cross([1., 0, 0], n_) * -1 if down is None else down; dr = dr if down is not None or dr[2] > 0 or dr[1] < 0 else -dr; dr = dr + (rng.random(3) - .5) * .35; dr /= np.linalg.norm(dr); sidev = np.cross(dr, n_); sidev /= np.linalg.norm(sidev); c = (g.v[i] if down is None else x) + n_ * (h_ if down is None else .0015); P.append((c, sidev * w0 * (1 - k / 3) ** .7)); x = (g.v[i] if down is None else x) + dr * L_ / 3
            pts = [q for c, w_ in P[:3] for q in (c - w_, c + w_)] + [P[3][0]]; V += pts; T += [(o, o + 1, o + 2), (o + 1, o + 3, o + 2), (o + 2, o + 3, o + 4), (o + 3, o + 5, o + 4), (o + 4, o + 5, o + 6)]; o += 7
        V, T = np.array(V), np.array(T); Wl = np.zeros((len(V), 32)); Wl[:, 5] = 1; lk = G(V, T, Wl); uvl = np.stack([(np.arange(len(V)) % 7 % 2) * .008 + (np.arange(len(V)) // 7) * .012, (np.arange(len(V)) % 7 // 2) * .018], 1)[T]
        s.part('locks', lk, uvl, lambda x: (np.repeat((.70 * (1 + .35 * strands(x['p'], 1.)))[:, None], 3, 1).clip(0, 1), np.ones(len(x['p']))), 4, (len(T), 1), .5, layer=False, near=True, nofar=True, ghost=True)
        nape = X[(np.abs(X[:, 0]) < .02) & (s.F.W[:, 5] > .5) & (np.abs(X[:, 1] - e[1] + .045) < .012)]; zb = nape[:, 2].max(); y0 = e[1] - .045
        if style == 'bun':
            th = np.linspace(0, 2 * np.pi, 14, endpoint=False); P = np.array([[[.040 * np.sin(b) * np.sin(a), y0 + .038 * np.sin(b) * np.cos(a), zb - .006 + .034 * -np.cos(b)] for a in th] for b in np.linspace(.35, np.pi, 8)]); v, t = P.reshape(-1, 3), grid(P, True); c = v.mean(0); W = np.zeros((len(v), 32)); W[:, 5] = 1; shd = lambda x: (np.repeat(((.68 + .26 * np.sin(np.hypot(x['p'][:, 0], x['p'][:, 1] - y0) * 900 + 1.5 * np.arctan2(x['p'][:, 0], x['p'][:, 1] - y0))) * (1 - .5 * (1 - x['ao'])))[:, None], 3, 1), np.ones(len(x['p'])))
            h = G(v, orientc(v, t, c), W); s.part('bun', h, unwrap(h, np.zeros(len(t), int)), shd, 4, (150, 60, 24), 1.2, layer=False); return
        for sx in ((-1, 1) if pair else (0,)): s.plait(style, length, sx * pair, e, y0, zb)
    def plait(s, style, length, x0, e, y0, zb):
        k_ = .74 if x0 else 1.; ns, nt = int(length / .011), 10; S = np.linspace(0, 1, ns); v0, t0 = s.bd.solid(); yy = y0 + .012 - S * length; zs = np.zeros(ns)
        for i, y in enumerate(yy): r = rays(np.array([[x0, y, .6]]), np.array([[0, 0, -1.]]), v0, t0, .75)[0]; zs[i] = .6 - r
        zs = np.maximum.accumulate(np.where(zs < -.2, zb, zs)[::-1])[::-1] if 0 else zs; zs = np.minimum(np.maximum(zs, np.interp(S, [0, .25, 1], [zb - .012, zb - .02, zs[-1]])), .4) + .012
        k = np.ones(9) / 9; zs = np.convolve(np.pad(zs, 4, 'edge'), k, 'valid'); th = np.linspace(0, 2 * np.pi, nt, endpoint=False); loose = style == 'tail'; P = np.zeros((ns, nt, 3))
        for i in range(ns): r = (.021 * (1 - .45 * S[i] ** 2) if not loose else .030 * np.interp(S[i], [0, .08, .3, .8, 1], [.55, .6, 1, .9, .35])) * (1 if S[i] < .93 or loose else .6) * k_; wob = 1 + (.20 * np.cos(2 * th + 0) * np.cos(2 * np.pi * i * .011 / .038) if not loose else 0); P[i] = np.stack([x0 + np.sin(th) * r * wob * (1.0 if not loose else 1.25) + (.004 * np.sin(2 * np.pi * i * .011 / .076) if not loose else 0), np.full(nt, yy[i]), zs[i] - np.cos(th) * r * wob * (.72 if not loose else .45)], 1)
        v, t = P.reshape(-1, 3), grid(P, True); W = np.zeros((len(v), 32)); a = sm(J_(s, 5), J_(s, 4) - .02, v[:, 1]); b = sm(J_(s, 4) + .02, J_(s, 3) + .10, v[:, 1]); W[:, 5] = 1 - a; W[:, 4] = a * (1 - b); W[:, 3] = a * b; per = .038
        def shb(x): p = x['p'] - [x0, 0, 0]; q = np.abs(p[:, 0]) / (.02 * k_); w = np.sin(2 * np.pi * (p[:, 1] / per + .55 * q * np.sign(p[:, 0]) * 0 + .55 * q)); bb = (.58 + .34 * w) if not loose else .74 * (1 + .7 * noise(p[:, 0] * 9, p[:, 1] * .3, 2)); return np.repeat((bb * (1 - .5 * (1 - x['ao'])))[:, None], 3, 1).clip(0, 1), np.ones(len(p))
        h = G(v, t, W); u = np.arctan2(v[:, 0] - x0, -(v[:, 2] - np.repeat(zs, nt)))[t]; u = np.where(np.ptp(u, axis=1)[:, None] > 3.2, np.where(u < 0, u + 2 * np.pi, u), u); s.part('braid', h, np.stack([u * .02, v[t][:, :, 1]], -1), shb, 4, ((230 if not loose else 160, 90, 26) if not x0 else (150, 56, 18)), .8, layer=False)
        if x0:   # a ribbon tied in a bow: two loops and a knot
            i = int(ns * .90); c = np.array([x0, yy[i], zs[i] - .004]); a = np.linspace(0, 2 * np.pi, 9)[:-1]; V, T = [], []
            for sd in (-1, 1): P = np.array([[c + [sd * (.004 + .036 * np.sin(np.pi * q) ** .7 * (1 if m else .12)), (q - .5) * .030 * (1.2 if m else .15), .006 + .010 * np.sin(np.pi * q) * (1 if m else -.2)] for q in np.linspace(0, 1, 6)] for m in (0, 1)]); T.append(grid(P) + sum(map(len, V))); V.append(P.reshape(-1, 3))
            v, t = np.concatenate(V), np.concatenate(T); v, t = np.concatenate([v, v + [0, 0, .0015]]), np.concatenate([t, t[:, [0, 2, 1]] + len(v)]); W = np.zeros((len(v), 32)); W[:] = h.W[np.linalg.norm(h.v - c, axis=1).argmin()]; s.solid('ribbon', v, t, 3, lambda x: (np.full((len(x['p']), 3), .80), np.full(len(x['p']), 0.)), 2, (len(t), 16), .6, W=W, layer=False, near=True)
    def hijab(s, tris=(1150, 420)):
        """a scarf laid round head and neck, close at jaw and throat, its end spread over shoulders and chest; the face left open"""
        from scipy.ndimage import gaussian_filter1d as gf
        X, J = s.X, s.J; e = (s.eyeL + s.eyeR) / 2; hd = X[s.F.W[:, 5] > .5]; top = hd[:, 1].max(); q = hd[np.abs(hd[:, 1] - e[1] - .03) < .012]; zc = .5 * (q[:, 2].min() + q[:, 2].max()); N = 56; th = np.linspace(0, 2 * np.pi, N, endpoint=False); D = np.stack([np.sin(th), 0 * th, -np.cos(th)], 1); y1 = J[4, 1] + .012; yq = e[1] + .040; hq = top + .009 - yq; ys = np.concatenate([yq + hq * np.sin(np.linspace(1.42, .12, 11)), np.linspace(yq, y1, 15)]); solid = s.bd.solid(); req = hull_radius(hd[np.abs(hd[:, 1] - yq) < .012][:, [0, 2]] - [0, zc], th) + .007; R = []
        for y in ys:
            if y >= yq: r = req * np.sqrt(np.maximum(1 - ((y - yq) / hq) ** 2, 1e-3))
            elif y > e[1] - .10: m = np.abs(hd[:, 1] - min(y, top - .006)) < .010; r = hull_radius(hd[m][:, [0, 2]] - [0, zc], th) + .008 if m.sum() > 6 else np.full(N, .03)
            else: x, h = cast(s.bd, np.tile([[0, y, zc]], (N, 1)), D, .010, solid=solid); r = np.where(h, np.hypot(x[:, 0], x[:, 2] - zc), .06).clip(0, .080) + .016 * (.5 - .5 * np.cos(th)) ** .6
            if R and y < yq: r = np.maximum(r, R[-1] - (.42 + .50 * (.5 + .5 * np.cos(th)) + .35 * (y < e[1] - .045)) * (ys[len(R) - 1] - y))
            R.append(r)
        R = gf(gf(np.array(R), 1.8, axis=1, mode='wrap'), 1.6, axis=0, mode='nearest'); P = np.stack([np.sin(th) * R, np.broadcast_to(ys[:, None], R.shape), zc - np.cos(th) * R], 2)
        # the end of the scarf: rays from inside the chest, from the throat outwards over shoulders, chest and back
        o = np.array([0, J[4, 1] - .055, J[4, 2]]); a = P[-1] - o; f0 = np.arctan2(a[:, 1], np.hypot(a[:, 0], a[:, 2])); az = np.arctan2(a[:, 0], -a[:, 2]); c = np.cos(az); f1 = np.radians(4 - np.where(c > 0, 52, 42) * np.abs(c) ** 1.6 + 5 * np.sin(az)); K = 14; cape = []
        for k in range(1, K + 1):
            f = f0 + (f1 - f0) * (k / K) ** .85; d = np.stack([np.sin(az) * np.cos(f), np.sin(f), -np.cos(az) * np.cos(f)], 1); x, h = cast(s.bd, np.broadcast_to(o, d.shape), d, .013, solid=solid); r = np.where(h, np.linalg.norm(x - o, axis=1), .10).clip(.04, .150 + .13 * sm(.15, .7, np.abs(c))); cape.append(r)
        C = np.array(cape); C = np.maximum(gf(gf(C, 3.2, axis=1, mode='wrap'), 1.6, axis=0, mode='nearest'), C - .004); C = gf(C, 1.2, axis=1, mode='wrap'); k_ = (np.arange(1, K + 1) / K)[:, None]; C = C + sm(.10, .5, k_) * (.0120 * folds.vn(az * 3.1 / np.pi * 2.2 + 1.3 * k_ + 20, k_ * 1.4 + 3, 5) + .0070 * folds.vn(az * 5.5 / np.pi * 2.2 + 2. * k_ + 31, k_ * 2 + 9, 6)) * (.5 + .5 * np.cos(az / 2) ** 2)
        f = f0 + (f1 - f0) * k_ ** .85; Q = o + np.stack([np.sin(az) * np.cos(f), np.sin(f), -np.cos(az) * np.cos(f)], 2) * C[..., None]; P = np.concatenate([P, Q]); n_ = len(P)
        v = np.concatenate([P.reshape(-1, 3), [[0, top + .0098, zc]]]); t = grid(P, True); c = len(v) - 1; t = np.concatenate([t, [(k, (k + 1) % N, c) for k in range(N)]]); ct = v[t].mean(1); nt = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); hi = (ct[:, 1] > yq + .02) & (np.arange(len(t)) < len(t) - N); lo = np.arange(len(t)) >= len(t) - N; out = lambda m: ((nt[m] * (ct[m] - [0, yq - .05, zc])).sum(1).mean() < 0)
        for m in (~lo, lo):
            if out(hi if m is not lo else lo): t[m] = t[m][:, [0, 2, 1]]
        g = G(v, t, s.bd.weights(v, False)); g.v = g.smooth(3, .45); g = outside(g, s.bd, .006, solid); up = sm(e[1] - .13, e[1] - .08, g.v[:, 1])[:, None]; H = np.zeros_like(g.W); H[:, 5] = 1; g.W = g.W * (1 - up) + H * up
        ov = (g.v[:, 0] / .061) ** 2 + ((g.v[:, 1] - e[1] + .016) / np.where(g.v[:, 1] > e[1] - .016, .064, .080)) ** 2 - 1; fr = g.v[:, 2] < s.ear_z() - .012; g = g.cut(np.where(fr, ov, 1.)); g = g.split(1); g = outside(g, s.bd, .005, (X, s.bd.skin)); g.v = g.smooth(1, .4)
        rim = g.v[g.border()]; rim = rim[rim[:, 1] > e[1] - .12]; d = cKDTree(rim).query(g.v)[0]; x, y, z = g.v.T; an = np.arctan2(x, y - e[1] + .016); hd_ = sm(y1 - .03, y1 + .02, y); n = g.normals(); g.v = g.v + n * (.009 * (1 - hd_))[:, None]
        u = an * 1.25 + 9; wrap = (np.abs(folds.vn(d / .026 + 1.1 * folds.vn(u * 1.7, d * 14 + 3, 11) + 30, u * .8, 12)) ** .8 * 1.9 - .75) * sm(.008, .022, d) * sm(.105, .055, d) * (.18 + .82 * sm(.45, -.55, np.cos(an)))   # folds that run round the face, few on the brow, deepest at the jaw and under the chin
        nape = folds.vn((y + .75 * np.abs(x)) / .021 + 40, np.arctan2(x, z - zc) * 1.4 + 9, 13) * sm(.07, .12, d) * sm(e[1] - .01, e[1] - .09, y)
        g.v = g.v + n * (hd_ * (.0075 * wrap + .0070 * nape) + .0022 * np.exp(-((d - .003) / .004) ** 2) * hd_)[:, None]; g = outside(g, s.bd, .004, (X, s.bd.skin))
        s.part('hijab', g, unwrap(g, (g.v[g.t].mean(1)[:, 0] > 0).astype(int)), cloth(.80, None, .05), 3, tris, 1.2, layer=True); return g
    def nose_z(s, e): q = s.X[(s.F.W[:, 5] > .5) & (np.abs(s.X[:, 0] - e[0]) < .02) & (np.abs(s.X[:, 1] - e[1]) < .02) & (s.X[:, 2] < e[2] + .01)]; return q[:, 2].min() - .007
    def glasses(s):
        v, t, o = [], [], 0
        def put(P):
            nonlocal o; v.append(P.reshape(-1, 3)); t.append(grid(P, True) + o); o += len(v[-1])
        for e in (s.eyeL, s.eyeR):
            a = np.arange(13) * np.pi / 6; b = np.arange(3) * 2 * np.pi / 3; z = s.nose_z(e); put(np.array([[[e[0] + (.021 + .0014 * np.cos(q)) * np.cos(w), e[1] - .003 + (.0165 + .0014 * np.cos(q)) * np.sin(w), z + .0014 * np.sin(q)] for q in b] for w in a]))
            sg = np.sign(e[0]); q = np.array([[0, .0022, 0], [sg * .0015, -.0022, 0], [-sg * .0015, -.0022, 0]]); put(np.stack([np.array([e[0] + sg * .021, e[1] + .002, z]) + q, np.array([sg * .074, e[1] + .004, s.ear_z() + .02]) + q]))
        y, z = s.eyeL[1] + .002, s.nose_z(s.eyeL) - .002; q = np.array([[0, .0016, 0], [0, -.0016, .001], [0, -.0016, -.001]]); put(np.stack([np.array([-.0105, y, z]) + q, np.array([.0105, y, z]) + q])); v = np.concatenate(v); t = np.concatenate(t)
        s.solid('glasses', v, t, 5, lambda x: (np.tile([.012, .011, .012], (len(x['p']), 1)), np.ones(len(x['p']))), 7, (170, 1), .5, layer=False, near=True, uv=np.stack([v[t][:, :, 0] + 2 * v[t][:, :, 2], v[t][:, :, 1] + .3 * v[t][:, :, 2]], -1))
    # ---- own garments ----------------------------------------------------------------------------------
    def arm_t(s, g):
        o = np.full(len(g.v), -1.); W = g.W[:, ARM].sum(1)
        for a, e in ((7, 11), (14, 18)): d = s.J[e] - s.J[a]; k = (np.sign(g.v[:, 0]) == np.sign(s.J[a][0])) & (W > .3); o[k] = (((g.v - s.J[a]) @ d) / (d @ d))[k]
        return o
    def neckline(s, g, front=.09, back=.05, w=.085, vee=0.):
        J = s.J; y0 = J[4, 1] + .02; f = sm(.03, -.05, g.v[:, 2] - J[4, 2] - .02); d = front * f + back * (1 - f); u = np.clip((y0 - g.v[:, 1]) / d, -9, 1); e = np.sqrt(np.maximum(1 - np.maximum(u, 0) ** 2, 0)) * (1 - vee * f) + (1 - np.maximum(u, 0)) * vee * f; return np.where(g.v[:, 1] > y0 - d, np.abs(g.v[:, 0]) / (w * np.maximum(e, 1e-3)) - 1, 1.)
    def panels(s, g):
        """seam labels: front and back of trunk, each arm, each leg"""
        W = g.W[g.t].mean(1); n = np.cross(g.v[g.t[:, 1]] - g.v[g.t[:, 0]], g.v[g.t[:, 2]] - g.v[g.t[:, 0]]); c = g.v[g.t].mean(1); arm = W[:, ARM].sum(1) > .5; leg = c[:, 1] < s.J[20, 1] - .09; r = np.where(arm, 1 + (c[:, 0] > 0), np.where(leg, 3 + (c[:, 0] > 0), 0)); mid = np.where(arm, 0, 0); return r * 2 + (n[:, 2] > 0)
    def top(s, ease=.006, hem=None, sleeve=.98, neck={}, split=1, sm_=4, cuts=()):
        g = s.bd.patch(ease if np.isscalar(ease) else .004).split(split); g.v = g.smooth(sm_, .4)
        if hem is not None: g = g.cut(g.v[:, 1] - hem)
        g = g.cut(sleeve - s.arm_t(g)); g = g.cut(s.neckline(g, **neck))
        for c in cuts: g = g.cut(c(g))
        return outside(g, s.bd, .003)
    def tunic(s, hem=.50, sleeve=.62, neck={}, ease=.012, flare=1.0, slit=.72, sim=28, bend=.6, shrink=-.03, loose=.0, ytop=None):
        """kurta, kameez: trunk from the body hull, skirt lofted from its lower edge, draped as one cloth"""
        s_ = s; J = s.J; yj = J[20, 1] + .045; g = s.bd.patch(ease).split(1); g.v = g.smooth(6, .5); g = g.cut(sleeve - s.arm_t(g)); g = g.cut(s.neckline(g, **neck)); g = g.cut(g.v[:, 1] - yj); e, c = g.edges(); be = e[c == 1]; low = np.unique(be.ravel()); low = low[g.v[low, 1] < yj + .004]
        cz = s.bd.ring(yj, np.zeros(1))[1]; an = np.arctan2(g.v[low, 0], -(g.v[low, 2] - cz)); o = np.argsort(an); low = low[o]; an = an[o]; ys = np.arange(yj, hem - 1e-6, -.022); th = np.unwrap(an); r0 = np.hypot(g.v[low, 0], g.v[low, 2] - cz); rows = [low]; V, W, n = [g.v], [g.W], len(g.v); T = [g.t]; last = r0
        for i, y in enumerate(ys[1:]):
            r, cc_ = s.bd.ring(y, th); r = np.maximum(r + ease + loose * (i + 1) / len(ys), last * (.985 if i else 1.)) + .0016 * flare; last = r; p = np.stack([np.sin(th) * r, np.full(len(th), y), cz - np.cos(th) * r], 1); V.append(p); W.append(skirt_weights(s.bd, p)); ids = n + np.arange(len(th)); n += len(th); a, b = rows[-1], ids; a2, b2 = np.roll(a, -1), np.roll(b, -1); T += [np.stack([a, a2, b2], 1), np.stack([a, b2, b], 1)]; rows.append(ids)
        h = G(np.concatenate(V), np.concatenate(T), np.concatenate(W)); nn = h.normals(); 
        if ((nn * (h.v - [0, 1, cz])).sum(1)).mean() < 0: h.t = h.t[:, [0, 2, 1]]
        b = sm(yj + .10, yj - .02, h.v[:, 1])[:, None]; W2 = skirt_weights(s.bd, h.v); h.W = h.W * (1 - b) + W2 * b
        if slit:   # open the side seams
            ys_ = yj + (hem - yj) * (1 - slit); q = h.t.copy(); c = h.v[h.t].mean(1)
            zmid = cz; f = c[:, 2] < zmid; col = {}; new = []; m = len(h.v); y_ = h.v[:, 1]; side = (np.abs(h.v[:, 2] - zmid) < .02)
            for i in np.where((~f) & (c[:, 1] < ys_))[0]:
                for j in range(3):
                    k = q[i, j]
                    if any_front(h, k, zmid) and y_[k] < ys_ - 1e-4:
                        if k not in col: col[k] = m + len(new); new.append(k)
                        q[i, j] = col[k]
            if new: h = G(np.concatenate([h.v, h.v[new]]), q, np.concatenate([h.W, h.W[new]]))
        if hasattr(h, '_ff'): del h._ff
        pin = np.zeros(len(h.v)); nk = np.abs(s.neckline(h, **neck)) < .25; pin[nk & (h.v[:, 1] > J[3, 1])] = 1; pin = np.maximum(pin, .15 * sm(J[3, 1] - .05, J[3, 1] + .10, h.v[:, 1]))
        if sim: h = drape(h, s.bd, pin, sim, shrink=shrink, bend=bend, mass=.2); low = sm(yj + .05, yj + .01, h.v[:, 1])[:, None]; h.v = h.v * (1 - low) + low * h.smooth(14, .5); band = np.exp(-((h.v[:, 1] - yj) / .055) ** 2)[:, None]; h.v = h.v * (1 - band) + band * h.smooth(40, .5); h.v = h.v + h.normals() * .002 * low; h = outside(h, s.bd, .004)   # the columns of the loft are unevenly spaced: without this they stay visible as ridges
        return outside(folds.bend(h, s.creases(.9, .6, .8, 1.3)(h)), s.bd, .003)
    def creases(s, k=1., waist=1., pipes=1., size=1.): return folds.Creases(s.J, k, waist, pipes, s.seed(), size)
    def legfolds(s, k=1.): return folds.LegCreases(s.J, k, seed=s.seed())
    def seed(s): c = s.cfg['shape']; return int(c['age'] * 7 + c['weight'] * 100 + c['height'] * 1000) % 500   # everybody creases their clothes in their own way
    def legs(s, ease=lambda y: .012, waist=None, hem=.10, sim=0, shrink=-.02, bend=.5, crease=0.):
        """trousers from the body hull"""
        J = s.J; g = s.bd.patch(.003).split(1); g.v = g.smooth(5, .5); g = g.cut((waist or J[20, 1] + .10) - g.v[:, 1]); g = g.cut(g.v[:, 1] - hem); g = g.cut(.5 - g.W[:, ARM].sum(1)); n = G(g.v, g.t, g.W); n.v = g.smooth(8, .5); g.v = g.v + n.normals() * np.array([ease(y) for y in g.v[:, 1]])[:, None]
        sd = np.sign(g.W[:, 24:28].sum(1) - g.W[:, 20:24].sum(1)); low = (g.v[:, 1] < J[20, 1] - .10) & (g.v[:, 0] * sd < .004); g.v[low, 0] = .004 * sd[low]
        if sim: g = drape(g, s.bd, sm((waist or J[20, 1] + .10) - .05, (waist or J[20, 1] + .10) - .01, g.v[:, 1]), sim, shrink=shrink, bend=bend, mass=.2)
        return outside(folds.bend(g, s.legfolds(crease)(g)) if crease else g, s.bd, .003)
    def skirtg(s, waist, hem, ease, th=None, extra=None, taper=.985, sim=36, bend=2., shrink=-.02, row=.026, wrap=None):
        th = np.linspace(0, 2 * np.pi, 132, endpoint=False) if th is None else th; ys = np.linspace(waist, hem, int((waist - hem) / row) + 2); g = loft(s.bd, ys, th, ease, extra, taper)
        if sim: g = drape(g, s.bd, (g.ch['row'] < 2) * 1., sim, shrink=shrink, bend=bend); g = outside(g, s.bd, .003)
        g.W = skirt_weights(s.bd, g.v); return g
    def tube_uv(s, g, R=.18):
        """uv of a loft in metres, seam closed per corner"""
        u = g.ch['u'][g.t] / (2 * np.pi); u = np.where(u.max(1, keepdims=True) - u.min(1, keepdims=True) > .5, np.where(u < .5, u + 1, u), u); return np.stack([u * 2 * np.pi * R, g.v[g.t][:, :, 1]], -1)
    def band(s, keys, ns, nt, off=.011, pleat=.010, n=7, plf=lambda a: 1., solid=None, relax=30):
        P, ln = strip(s.bd, keys, ns, nt, off, relax, solid); al = np.repeat(np.linspace(0, 1, ns), nt); ac = np.tile(np.linspace(0, 1, nt), ns); g = G(P.reshape(-1, 3), grid(P)[:, [0, 2, 1]], np.zeros((ns * nt, 32)), al=al, ac=ac, ln=np.repeat(ln, nt)); m = g.normals(); c = np.array([0, s.J[3, 1], s.J[3, 2]]); 
        if ((g.v - c) * m).sum(1).mean() < 0: g.t = g.t[:, [0, 2, 1]]; m = -m
        g.v = g.v + m * (pleat * np.array([plf(a) for a in al]) * (1 + tri(ac * n)))[:, None]; return g
    def band_uv(s, g, w=.35): return np.stack([g.ch['ln'][g.t], g.ch['ac'][g.t] * w], -1)
    # ---- small solids ----------------------------------------------------------------------------------
    def solid(s, name, v, t, bone, shade, zone=3, tris=(200, 80), dens=1., uv=None, W=None, **k):
        W_ = np.zeros((len(v), 32)); W_[:, bone] = 1; g = G(v, t, W_ if W is None else W); uv = unwrap(g, np.zeros(len(t), int)) if uv is None else uv; return s.part(name, g, uv, shade, zone, tris, dens, **k)
def J_(s, i): return s.J[i, 1]
def orientc(v, t, c): n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); b = (n * (v[t].mean(1) - c)).sum(1) < 0; t = t.copy(); t[b] = t[b][:, [0, 2, 1]]; return t
def any_front(h, k, z):
    if not hasattr(h, '_ff'):
        c = h.v[h.t].mean(1); m = np.zeros(len(h.v), bool); m[h.t[c[:, 2] < z]] = True; h._ff = m
    return h._ff[k]

# ---- cloth shading -----------------------------------------------------------------------------------------
def shaded(x, base, k=.52): return base * (1 - k * (1 - x['ao'])) * (1 + .16 * np.clip(x.get('cav', np.zeros((len(base), 1)))[:, 0], -1, 1))
def weave(x, u, v, amp=.05): return 1 + amp * noise(u * 14, v * 14, 3) + amp * .6 * noise(u * 1.3, v * 1.3, 1)
def cloth(base=.80, pattern=None, amp=.05):
    """near-white cloth. pattern(x) -> share of the main colour (0 = second colour)"""
    def f(x): b = shaded(x, base * weave(x, x['p'][:, 0] + x['p'][:, 2], x['p'][:, 1], amp) * (1 + .60 * np.clip(x['lit'][:, 0], -.6, .5) if 'lit' in x else 1.)); a = np.ones(len(b)) if pattern is None else np.clip(pattern(x), 0, 1); return np.repeat(np.clip(b, 0, 1)[:, None], 3, 1), a
    return f
def mhcloth(rel, region, k=.8, base=.72, use_ao=True, pattern=None, plain=False, clean=None, denim=False, crisp=.09):
    """neutral version of a MakeHuman texture: brightness relative to the median inside region (u0,v0,u1,v1)"""
    d = f'{mh.ROOT}/packs/{rel}'; im = image(glob.glob(d + '*diffuse*.png')[0]); ao = image(glob.glob(d + '*_ao.png')[0]) if use_ao and glob.glob(d + '*_ao.png') else None; H, W = im.shape[:2]; u0, v0, u1, v1 = region; Lm = lum(im); med = np.median(Lm[int((1 - v1) * H):int((1 - v0) * H), int(u0 * W):int(u1 * W)])
    fine = folds.fine(rel)
    def f(x):
        q = sample(im, x['uv']); r = np.ones(len(q)) if plain else np.clip(lum(q) / med, .12, 1.45 if denim else 2.2) ** k
        if fine is not None: r = r * (1 + crisp * folds.look(fine, x['uv']))
        if 'lit' in x: r = r * (1 + .60 * np.clip(x['lit'][:, 0], -.6, .5))   # cloth that looks up is lighter, whatever the lamp does
        if clean is not None: r = np.where(clean(x), 1, r)
        if ao is not None: r = r * np.clip(sample(ao, x['uv'])[:, 0] / .75, .3, 1.15)
        b = np.clip(shaded(x, base * r * weave(x, x['uv'][:, 0] * 2, x['uv'][:, 1] * 2, .03), .5), 0, 1); a = np.ones(len(b)) if pattern is None else np.clip(pattern(x), 0, 1)
        if denim: a = a * (1 - .62 * sm(1.05, 2.5, lum(q) / med))   # where the blue is rubbed off lies the pale second colour
        return np.repeat(b[:, None], 3, 1), a
    return f
def stripes(axis, per, w=.5, key='uv', soft=.08): return lambda x: 1 - sm(w - soft, w + soft, (x[key][:, axis] / per) % 1) * sm(1, 1 - soft, (x[key][:, axis] / per) % 1)
def checks(per, w=.82, key='uv', soft=.05):
    def f(x): l = lambda a: sm(w - soft, w, (x[key][:, a] / per) % 1) * (1 - sm(1 - soft, 1, (x[key][:, a] / per) % 1)); return 1 - np.clip(l(0) * .75 + l(1) * .75, 0, 1)
    return f
