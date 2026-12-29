"""Everything baked -> public/assets/people: people.json, people-mesh.bin.gz, people-anim.bin.gz, people-color.webp (and the same for animals).
   python pack.py people|animals"""
import sys, os, json, gzip, struct
import numpy as np
from PIL import Image
import mh, bake
from body import BONES, PARENT
OUT = os.environ.get('PEOPLE_OUT') or os.path.abspath(mh.ROOT + '/../../../public/assets/people'); BUILD = mh.ROOT + '/build'
ALIGN = 8
def records(m, k, box, cell):
    """24 bytes a vertex; cell = (u0, v0, du, dv) in the atlas. Low bits that mean nothing are zero, they only cost download: 8192 steps a side (0.2 mm), a quarter of a texel, weights in steps of 1/64"""
    p, n, uv, J, W, z, ao = [m[f'{a}_{k}'] for a in ('pos', 'nrm', 'uv', 'joints', 'weights', 'zone', 'ao')]; N = len(p); r = np.zeros((N, 24), np.uint8); q = (np.round((p - box[0]) / box[1] * 65535 / 8) * 8).clip(0, 65535).astype('<u2'); r[:, 0:6] = q.view(np.uint8).reshape(N, 6); r[:, 6] = z; r[:, 7] = np.round((.42 + .58 * np.clip(ao, 0, 1)) * 127) * 2; u = np.stack([cell[0] + uv[:, 0] * cell[2], cell[1] + uv[:, 1] * cell[3]], 1); r[:, 8:12] = (np.round(u.clip(0, 1) * 65535 / 4) * 4).clip(0, 65535).astype('<u2').view(np.uint8).reshape(N, 4)
    n = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); r[:, 12:15] = np.round(n * 127).astype(np.int8).view(np.uint8); w = W[:, :4] / W[:, :4].sum(1, keepdims=True); b = np.round(w * 63).astype(int) * 4; rest = 255 - b.sum(1); b[np.arange(N), w.argmax(1)] += rest; j = J[:, :4].astype(int).copy(); j[b == 0] = 0; r[:, 16:20] = j; r[:, 20:24] = b; return r
def order(t, nv):
    import meshoptimizer as mo
    i = np.ascontiguousarray(t.reshape(-1), np.uint32); d = np.zeros_like(i); mo.optimize_vertex_cache(d, i, index_count=len(i), vertex_count=nv); return d.reshape(-1, 3)
def half(a): return np.asarray(a, np.float32).astype('<f2')
def packed(name, meshes, clips, atlas, extra, bones):
    """meshes: [dict(id, npz, cell, skel, tags, ...)], clips: {skel: (J, info, arrays)}"""
    V, I, out, v0, i0 = [], [], [], 0, 0
    for m in meshes:
        z = m.pop('npz'); cell = m.pop('cell'); K = [int(k[4:]) for k in z.files if k.startswith('pos_')]; P = np.concatenate([z[f'pos_{k}'] for k in K]); lo = P.min(0); size = np.maximum(P.max(0) - lo, 1e-4); lods = []
        for k in sorted(K):
            t = z[f'tri_{k}'].astype(int); r = records(z, k, (lo, size), cell); t = order(t, len(r)).astype(int); _, first = np.unique(t.ravel(), return_index=True); o = t.ravel()[np.sort(first)]; inv = np.zeros(len(r), int); inv[o] = np.arange(len(o)); r = r[o]; t = inv[t]; V.append(r); I.append(t.astype('<u2').ravel()); lods.append(dict(v0=v0, nv=len(r), i0=i0, ni=int(t.size))); v0 += len(r); i0 += t.size
        out.append({**m, 'lods': lods, 'box': dict(min=np.round(lo, 5).tolist(), size=np.round(size, 5).tolist())})
    rows, sk, r0 = [], [], 0
    for sid, (J, info, arr) in clips.items():
        cl, c0 = [], 0
        for n, c in info.items():
            d = arr[n]; N = len(d); d = np.concatenate([d, d[:1] * np.sign((d[0, :, 0] * d[-1, :, 0]).sum(-1))[None, :, None, None]]) if c['loop'] else d; full = np.zeros((len(d), 32, 2, 4), np.float32); full[..., 0, 3] = 1; full[:, :d.shape[1]] = d; rows.append(full.reshape(len(d), 64, 4)); fps = c['fps']; cl.append(dict(name=n, row0=c0, n=N, fps=fps, dur=round((N if c['loop'] else N - 1) / fps, 4), speed=round(float(c['speed']), 4), loop=bool(c['loop']), **{k: v for k, v in c.items() if k not in ('speed', 'loop', 'fps')})); c0 += len(d)
        sk.append(dict(name=sid, row0=r0, rows=c0, rest=np.round(J, 4).tolist(), clips=cl, **extra.get('skel', {}).get(sid, {}))); r0 += c0
    A = half(np.concatenate(rows)); os.makedirs(OUT, exist_ok=True); W = lambda f, b: open(f'{OUT}/{f}', 'wb').write(gzip.compress(b, 9, mtime=0)); vb = np.concatenate(V).tobytes(); ib = np.concatenate(I).tobytes()
    # planes of like bytes pack better, but the loader would have to undo it: keep records
    W(f'{name}-mesh.bin.gz', vb + ib); W(f'{name}-anim.bin.gz', A.tobytes()); atlas.save(f'{OUT}/{name}-color.webp', quality=extra.get('quality', 79), method=6, alpha_quality=82, exact=True)
    js = dict(version=1, bones=bones, mesh=dict(file=f'{name}-mesh.bin.gz', vertices=v0, stride=24, indices=i0, indexOffset=v0 * 24), anim=dict(file=f'{name}-anim.bin.gz', width=64, rows=r0), color=dict(file=f'{name}-color.webp', size=list(atlas.size)), skeletons=sk, meshes=[m for m in out if m.get('bone', -1) < 0], pieces=[m for m in out if m.get('bone', -1) >= 0], palettes=extra.get('palettes', [])); json.dump(js, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':'))
    e = np.abs(np.concatenate(rows) - A.astype(np.float32)).max(); print(name, 'vertices', v0, 'triangles', i0 // 3, 'rows', r0, 'half-float error', float(e)); [print(f'  {f}: {os.path.getsize(f"{OUT}/{f}") / 1e3:.0f} kB') for f in sorted(os.listdir(OUT)) if f.startswith(name)]
def shrink(t, w, h):
    """channel by channel: PIL would multiply the colour by the mask in A and lose it"""
    return t if t.size == (w, h) else Image.merge('RGBA', [c.resize((w, h), Image.LANCZOS) for c in t.split()])
def atlas_of(ids, cols, cw, ch, W, H):
    im = Image.new('RGBA', (W, H), (128, 128, 128, 255)); cells = {}
    for k, n in enumerate(ids): x, y = (k % cols) * cw, (k // cols) * ch; t = Image.open(f'{BUILD}/tex/{n}.png').convert('RGBA'); im.paste(shrink(t, cw, ch), (x, y)); cells[n] = (x / W, y / H, cw / W, ch / H)
    return im, cells
def hexi(h): return int(h.lstrip('#'), 16)
def lift(h, g):
    """a colour made g times as bright (linear light)"""
    c = np.array([int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]) / 255.; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) * g; c = np.where(c <= .0031308, c * 12.92, 1.055 * np.maximum(c, 1e-9) ** (1 / 2.4) - .055); return '#%02x%02x%02x' % tuple(np.round(c.clip(0, 1) * 255).astype(int))
def face_gain(z, tex, want=.86):
    """the painted skin darkens every tone, by .63 to .87 depending on the body; this evens it out, so that a palette's skin colour means the same on everybody"""
    im = np.asarray(tex, np.float32)[..., :3] / 255; H, W = im.shape[:2]; j, w, n, u = z['joints_0'], z['weights_0'], z['nrm_0'], z['uv_0']; s = (z['zone_0'] == 0) & ((w * (j == 5)).sum(1) > .5) & (n[:, 2] < -.4) & (z['ao_0'] > .8)
    if s.sum() < 40: return 1.
    c = im[(u[s, 1] * H).astype(int).clip(0, H - 1), (u[s, 0] * W).astype(int).clip(0, W - 1)]; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); return float(np.clip(want / np.percentile(c @ np.array([.2126, .7152, .0722]), 60), 1, 1.25))
def people():
    import people as P
    ids = [n for n in P.CAST if os.path.exists(f'{BUILD}/mesh/{n}.npz')]; rowsn = max(4, -(-len(ids) // 4)); H = 1024 if len(ids) <= 4 else 2048 if rowsn * 768 <= 2048 and 0 else rowsn * 768; nc = 5 if len(ids) <= 20 else 6; atlas, cells = atlas_of(ids, nc, 768, 576, 768 * nc, 576 * -(-len(ids) // nc)); clips = {}
    for i, k in enumerate('mf'): z = np.load(f'{BUILD}/clips/{k}.npz'); clips[k] = (z['J'], json.loads(str(z['info'])), z)
    ms, pals = [], []
    for n in ids:
        c = P.CAST[n]; z = np.load(f'{BUILD}/mesh/{n}.npz'); pl = []; g_ = face_gain(z, Image.open(f'{BUILD}/tex/{n}.png').convert('RGB')); print(f'  {n}: skin x {g_:.2f}')
        for q in c.get('palettes', []): q = [tuple(lift(x, g_) for x in q[0]) if isinstance(q[0], (list, tuple)) else lift(q[0], g_)] + list(q[1:]); pals.append([hexi(x) for pair in q for x in (pair if isinstance(pair, (list, tuple)) else (pair, pair))]); pl.append(len(pals) - 1)
        hh = float(z['pos_0'][:, 1].max()); ms.append(dict(id=n, npz=z, cell=cells[n], skel='mf'.index(c['sk']), tags=c.get('tags', []), height=round(hh, 3), scale=[round(c['tall'] / hh * q, 3) for q in (.97, 1.03)] if 'tall' in c else c.get('scale', [.97, 1.03]), palettes=pl, bone=-1))
    packed('people', ms, clips, atlas, dict(palettes=pals, skel=dict(m=dict(height=1.72), f=dict(height=1.57))), dict(names=BONES, parents=PARENT.tolist() if hasattr(PARENT, 'tolist') else list(PARENT)))
class coat(dict):
    """the coat is zone 1, as in the birds the game makes itself"""
    def __init__(s, z): super().__init__({k: np.where(z[k] == 0, 1, z[k]).astype(np.uint8) if k.startswith('zone') else z[k] for k in z.files}); s.files = list(s)
def animals():
    sys.path.insert(1, os.path.dirname(os.path.abspath(__file__)) + '/animals'); import core
    from motion import resample
    # clip: name in the pack, frames a second kept
    C = dict(dog=dict(idle_stand=('stand', 10), walk=('walk', 30), trot=('trot', 30), sit=('sit', 10), lie=('sleep', 6), look_up=('look', 10)), cow=dict(idle_stand=('stand', 10), walk=('walk', 20), graze=('feed', 10), lie=('lie', 6)))
    COL = dict(dog=[('#96622f', '#dec8a8'), ('#e2d0b0', '#f2eadc'), ('#26211e', '#a86c3a')], cow=[('#e2d8c6', '#aaa094'), ('#8a5230', '#5c3824'), ('#eeeae2', '#d6cec2')]); ids = list(C); atlas, cells = atlas_of(ids, 2, 512, 512, 1024, 512); clips, ms, pals, bones = {}, [], [], []
    for i, n in enumerate(ids):
        sk = core.load_skel(n); info, arr = {}, {}
        for f, (name, fps) in C[n].items():
            c = core.load_clip(n, f); R, D = sk.dq(c['rot'], c['trans']); d = np.stack([R, D], 2)
            for k in range(1, len(d)): d[k] *= np.sign((d[k, :, 0] * d[k - 1, :, 0]).sum(-1))[:, None, None]
            arr[name] = resample(d, int(c['loop']), 30, fps) if fps != 30 else d; info[name] = dict(loop=int(c['loop']), speed=float(c['speed']), fps=fps)
        rest = np.zeros((32, 3)); rest[:len(sk.rest)] = sk.rest; clips[n] = (rest, info, arr); z = coat(np.load(f'{BUILD}/mesh/{n}.npz')); pl = []
        for a, b in COL[n]: q = [0xffffff] * 16; q[2], q[3] = hexi(a), hexi(b); pals.append(q); pl.append(len(pals) - 1)
        ms.append(dict(id=n, npz=z, cell=cells[n], skel=i, tags=[n], height=round(float(z['pos_0'][:, 1].max()), 3), scale=[.92, 1.08], palettes=pl, bone=-1)); bones.append(dict(names=sk.names, parents=sk.par))
    packed('animals', ms, clips, atlas, dict(palettes=pals, skel={n: dict(height=ms[i]['height'], bones=bones[i]) for i, n in enumerate(ids)}), None)
if __name__ == '__main__': globals()[sys.argv[1]]()
