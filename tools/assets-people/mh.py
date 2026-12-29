"""MakeHuman data reader: base mesh, targets, joints, weights, clothes. Data is CC0 (see credits/people.json).
Only the published file formats are read here; no MakeHuman program code is used.
Output space: metres, y up, facing -z, soles at y = 0. Units in the files: decimetres, facing +z."""
import json, os, re
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../data/raw/people'))
D = ROOT + '/mh/repo/makehuman-master/makehuman/data'
SYS = ROOT + '/packs/system'
CACHE = ROOT + '/build/cache'
os.makedirs(CACHE, exist_ok=True)

def read_obj(path):
    v, vt, f, ft, g, groups = [], [], [], [], None, {}
    for l in open(path, errors='ignore'):
        p = l.split()
        if not p: continue
        if p[0] == 'v': v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': vt.append([float(x) for x in p[1:3]])
        elif p[0] == 'g': g = p[1] if len(p) > 1 else ''
        elif p[0] == 'f':
            c = [q.split('/') for q in p[1:]]
            groups.setdefault(g, []).append(len(f))
            f.append([int(q[0]) - 1 for q in c]); ft.append([int(q[1]) - 1 if len(q) > 1 and q[1] else 0 for q in c])
    return np.array(v), np.array(vt) if vt else np.zeros((1, 2)), f, ft, groups

def tris(f, ft):
    """Fan-triangulate; returns (m,3) vertex ids, (m,3) uv ids and the face each came from."""
    a, b, k = [], [], []
    for i, (q, t) in enumerate(zip(f, ft)):
        for j in range(1, len(q) - 1): a.append((q[0], q[j], q[j + 1])); b.append((t[0], t[j], t[j + 1])); k.append(i)
    return np.array(a), np.array(b), np.array(k)

class Base:
    def __init__(s):
        c = CACHE + '/base.npz'
        if not os.path.exists(c):
            v, vt, f, ft, g = read_obj(D + '/3dobjs/base.obj')
            np.savez(c, v=v, vt=vt, f=np.array([q + [-1] * (4 - len(q)) for q in f]), ft=np.array([q + [-1] * (4 - len(q)) for q in ft]),
                     g=np.array(json.dumps(g)))
        z = np.load(c); s.v, s.vt, s.f, s.ft, s.groups = z['v'], z['vt'], z['f'], z['ft'], json.loads(str(z['g']))
        s.skel = json.load(open(D + '/rigs/default.mhskel')); w = json.load(open(D + '/rigs/default_weights.mhw'))['weights']
        s.bones = list(w); s.w = np.zeros((len(s.v), len(s.bones)), np.float32)
        for j, b in enumerate(s.bones):
            a = np.array(w[b]); 
            if len(a): s.w[a[:, 0].astype(int), j] = a[:, 1]
        s.w /= np.maximum(s.w.sum(1, keepdims=True), 1e-9)
    def group(s, *names): return np.array(sorted(i for n in names for i in s.groups[n]))
    def joint(s, v, bone, end='head'):
        return v[s.skel['joints'][s.skel['bones'][bone][end]]].mean(0)

_t = {}
def target(name):
    """Offsets of a target as (ids, (n,3))."""
    if name in _t: return _t[name]
    c = CACHE + '/t_' + name.replace('/', '__') + '.npy'
    if os.path.exists(c): a = np.load(c)
    else:
        p = f'{D}/targets/{name}.target'
        a = np.array([[float(x) for x in l.split()] for l in open(p) if l.strip() and not l.startswith('#')]).reshape(-1, 4); np.save(c, a)
    _t[name] = (a[:, 0].astype(int), a[:, 1:4]); return _t[name]

def macros(gender=1.0, age=30, muscle=.5, weight=.5, height=.5, prop=.5, race=(.55, .25, .2), cup=.5, firm=.5):
    """List of (target, weight). gender 1 = male; age in years; race = caucasian, african, asian shares."""
    a = (0.5 + (age - 25) / 130 if age >= 25 else 0.1875 + (age - 12) / 13 * 0.3125 if age >= 12 else age / 12 * 0.1875)
    if a < .5: young = max(0, (a - .1875) * 3.2); child = max(0, min(1, 5.333 * a) - young); old = 0; baby = max(0, 1 - 5.333 * a)
    else: old = max(0, a * 2 - 1); young = 1 - old; child = baby = 0
    A = dict(baby=baby, child=child, young=young, old=old); G = dict(male=gender, female=1 - gender); R = dict(caucasian=race[0], african=race[1], asian=race[2])
    t3 = lambda x, n: {f'min{n}': max(0, 1 - 2 * x), f'average{n}': 1 - abs(2 * x - 1), f'max{n}': max(0, 2 * x - 1)}
    M, W, H, C, F = t3(muscle, 'muscle'), t3(weight, 'weight'), t3(height, 'height'), t3(cup, 'cup'), t3(firm, 'firmness')
    P = dict(idealproportions=max(0, prop * 2 - 1), uncommonproportions=max(0, 1 - 2 * prop)); out = []
    def add(n, w):
        if w > 1e-4 and os.path.exists(f'{D}/targets/{n}.target'): out.append((n, w))
    for g, wg in G.items():
        for ag, wa in A.items():
            if wg * wa < 1e-4: continue
            for r, wr in R.items(): add(f'macrodetails/{r}-{g}-{ag}', wg * wa * wr)
            for m, wm in M.items():
                for w, ww in W.items():
                    k = wg * wa * wm * ww; s = f'{g}-{ag}-{m}-{w}'
                    if k < 1e-4: continue
                    add(f'macrodetails/universal-{s}', k)
                    for h, wh in H.items(): add(f'macrodetails/height/{s}-{h}', k * wh)
                    for p, wp in P.items(): add(f'macrodetails/proportions/{s}-{p}', k * wp)
                    if g == 'female':
                        for c, wc in C.items():
                            for q, wq in F.items(): add(f'breast/{s}-{c}-{q}', k * wc * wq)
    return out

def shape(base, detail=None, **kw):
    """Body vertices in the file's own space (decimetres)."""
    v = base.v.copy()
    for n, w in macros(**kw):
        i, d = target(n); v[i] += d * w
    for n, w in (detail or {}).items():
        for s in ([n.replace('LR', 'l', 1), n.replace('LR', 'r', 1)] if n.split('/')[-1].startswith('LR') else [n]):
            i, d = target(s); v[i] += d * w
    return v

def out(v, y0):
    """file space -> game space"""
    return np.stack([-v[:, 0], v[:, 1] - y0, -v[:, 2]], 1) * .1

def read_mhclo(path):
    """Fit data of a garment: three base vertices, weights and offsets per vertex, plus scale references and hidden skin."""
    ref, wt, off, sc, dele, mode = [], [], [], {}, [], None
    info = {}
    for l in open(path, errors='ignore'):
        p = l.split()
        if not p or p[0].startswith('#'): continue
        k = p[0]
        if k in ('x_scale', 'y_scale', 'z_scale'): sc[k[0]] = (int(p[1]), int(p[2]), float(p[3])); continue
        if k in ('obj_file', 'material', 'name', 'z_depth'): info[k] = ' '.join(p[1:]); continue
        if k == 'verts': mode = 'v'; continue
        if k == 'delete_verts': mode = 'd'; continue
        if k in ('weights', 'bones', 'shapekeys'): mode = 'w'; continue
        if mode == 'v' and re.match(r'^-?[\d.]+$', k):
            if len(p) == 1: i = int(k); ref.append([i, i, i]); wt.append([1, 0, 0]); off.append([0, 0, 0])
            else: ref.append([int(x) for x in p[:3]]); wt.append([float(x) for x in p[3:6]]); off.append([float(x) for x in p[6:9]] if len(p) >= 9 else [0, 0, 0])
        elif mode == 'd':
            i = 0
            while i < len(p):
                if i + 2 < len(p) and p[i + 1] == '-': dele += range(int(p[i]), int(p[i + 2]) + 1); i += 3
                else: dele.append(int(p[i])); i += 1
    return dict(ref=np.array(ref), wt=np.array(wt), off=np.array(off), sc=sc, dele=np.array(dele, int), info=info, dir=os.path.dirname(path))

class Clo:
    def __init__(s, path):
        s.m = read_mhclo(path); s.v0, s.vt, s.f, s.ft, s.groups = read_obj(os.path.join(s.m['dir'], s.m['info']['obj_file']))
        s.tri, s.ttri, s.face = tris(s.f, s.ft)
    def fit(s, v):
        """Vertices in file space for the body v."""
        m = s.m; k = np.ones(3)
        for a, (i, j, d) in m['sc'].items(): ax = 'xyz'.index(a); k[ax] = abs(v[i, ax] - v[j, ax]) / d
        return (v[m['ref']] * m['wt'][:, :, None]).sum(1) + m['off'] * k
    def weights(s, w):
        r = (w[s.m['ref']] * np.maximum(s.m['wt'], 0)[:, :, None]).sum(1); return r / np.maximum(r.sum(1, keepdims=True), 1e-9)
