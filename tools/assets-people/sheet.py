"""Quick look without a GPU: draws baked people (build/mesh + build/tex) with their colours, bind pose or a posed clip frame.
   python sheet.py out.png size name[:lod][:yaw][:clip,frame][:face] ..."""
import sys, numpy as np, numba as nb
from PIL import Image
import mh, bake
from raster import raster, interp
HEXL = lambda h: bake.lin(np.array([int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]) / 255)
def load(name): return np.load(f'{mh.ROOT}/build/mesh/{name}.npz'), np.asarray(Image.open(f'{mh.ROOT}/build/tex/{name}.png'), np.float32) / 255
def qrot(q, v): u = q[..., :3]; w = q[..., 3:]; t = 2 * np.cross(u, v); return v + w * t + np.cross(u, t)
def skin(pos, nrm, J, W, dq):
    """dq (32,2,4) real, dual xyzw; same maths as the shader"""
    r = dq[J, 0]; d = dq[J, 1]; s = np.where((r * r[:, :1]).sum(-1, keepdims=True) < 0, -1., 1.); w = W[..., None] * s; R = (r * w).sum(1); D = (d * w).sum(1); L = np.linalg.norm(R, axis=1, keepdims=True); R /= L; D /= L; a, b = R[:, 3:], D[:, 3:]; T = 2 * (a * D[:, :3] - b * R[:, :3] + np.cross(R[:, :3], D[:, :3])); return qrot(R, pos) + T, qrot(R, nrm)
def draw(name, lod=0, yaw=0, H=720, W=400, pal=None, dq=None, box=(0, .88, 1.9), ss=2, wire=False, pitch=0, data=None):
    m, tex = data or load(name); L = lambda k: m[f'{k}_{lod}']; pos, nrm, uv, zone, ao, tri = L('pos').astype(float), L('nrm').astype(float), L('uv'), L('zone'), L('ao'), L('tri')
    if dq is not None: pos, nrm = skin(pos, nrm, L('joints'), L('weights'), dq)
    c, s = np.cos(np.radians(yaw)), np.sin(np.radians(yaw)); R = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); cp, sp = np.cos(np.radians(pitch)), np.sin(np.radians(pitch)); R = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]]) @ R; P = (pos - [0, box[1], 0]) @ R.T; N = nrm @ R.T; hs, ws = H * ss, W * ss; k = hs / box[2]
    # the viewer looks along +z at a model that faces -z: mirror x so left stays left
    px = np.stack([ws / 2 - (P[:, 0] - box[0]) * k, hs / 2 - P[:, 1] * k], 1); idx, bar = zraster(px, tri, hs, ws, P[:, 2].copy(), uv.astype(np.float64), (zone[tri[:, 0]] == 4), tex[..., 3].copy())
    m_ = idx >= 0; g = lambda a: interp(idx, bar, tri, a.astype(np.float32))[m_]; u = g(uv); th, tw = tex.shape[:2]; t = tex[np.clip((u[:, 1] * th).astype(int), 0, th - 1), np.clip((u[:, 0] * tw).astype(int), 0, tw - 1)]; z = zone[tri[idx[m_], 0]]
    pal = pal or PAL; main = np.array([HEXL(a) for a, _ in pal]); sec = np.array([HEXL(b) for _, b in pal]); a = t[:, 3:]; alb = bake.lin(t[:, :3]) * (sec[z] * (1 - a) + main[z] * a); hair = z == 4; alb[hair] = bake.lin(t[hair, :3]) * main[4]
    n = g(N); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); fl = (n[:, 2] > .2)[:, None]; l = np.array([-.45, .65, -.62]); l /= np.linalg.norm(l); d = np.clip((n * l).sum(1), 0, 1)[:, None] * 2.6; amb = (.55 + .35 * n[:, 1:2]) * np.array([.85, .95, 1.1]); aoo = g(ao[:, None]); col = alb * (d * np.array([1., .95, .86]) + amb * aoo)
    if wire: b = bar[m_]; e = np.minimum(np.minimum(b[:, 0], b[:, 1]), 1 - b[:, 0] - b[:, 1]) if b.shape[1] == 2 else b.min(1); col = np.where((e < .03)[:, None], col * .3, col)
    img = np.full((hs, ws, 3), .36, np.float32); img[m_] = col; img = img.reshape(H, ss, W, ss, 3).mean((1, 3)); return (bake.srgb(img / (1 + img * .15)) * 255).astype(np.uint8)
@nb.njit(cache=True)
def zraster(p, tri, H, W, z, uv, cut, alpha):
    """nearest surface (smallest z); triangles with cut set are alpha tested"""
    idx = np.full((H, W), -1, np.int32); bar = np.zeros((H, W, 2), np.float32); zb = np.full((H, W), 1e9); th, tw = alpha.shape
    for t in range(len(tri)):
        i, j, k = tri[t]; ax, ay, bx, by, cx, cy = p[i, 0], p[i, 1], p[j, 0], p[j, 1], p[k, 0], p[k, 1]; d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
        if abs(d) < 1e-9: continue
        for y in range(max(int(min(ay, by, cy) - .5), 0), min(int(max(ay, by, cy) + 1.5), H)):
            for x in range(max(int(min(ax, bx, cx) - .5), 0), min(int(max(ax, bx, cx) + 1.5), W)):
                u = ((x + .5 - ax) * (cy - ay) - (cx - ax) * (y + .5 - ay)) / d; v = ((bx - ax) * (y + .5 - ay) - (x + .5 - ax) * (by - ay)) / d
                if u < -1e-5 or v < -1e-5 or u + v > 1.00001: continue
                q = z[i] * (1 - u - v) + z[j] * u + z[k] * v
                if q >= zb[y, x]: continue
                if cut[t]:
                    U = uv[i, 0] * (1 - u - v) + uv[j, 0] * u + uv[k, 0] * v; V = uv[i, 1] * (1 - u - v) + uv[j, 1] * u + uv[k, 1] * v
                    if alpha[min(max(int(V * th), 0), th - 1), min(max(int(U * tw), 0), tw - 1)] < .5: continue
                zb[y, x] = q; idx[y, x] = t; bar[y, x, 0] = u; bar[y, x, 1] = v
    return idx, bar
PAL = [('#a9764f', '#a9764f'), ('#c8d8e6', '#8fa8c0'), ('#3a3f4a', '#1c1a18'), ('#d9782e', '#e8d8b0'), ('#1b1411', '#1b1411'), ('#2a211c', '#2a211c'), ('#444444', '#222222'), ('#ffffff', '#ffffff')]
def pals(name):
    import people; p = people.CAST[name].get('pal'); q = list(PAL)
    if p:
        for i, c in p.items(): q[i] = c if isinstance(c, tuple) else (c, c)
    return q
def unpacked(name='people'):
    """reads the shipped files the way the game does"""
    import json, gzip, os; o = os.path.abspath(mh.ROOT + '/../../../public/assets/people'); j = json.load(open(f'{o}/{name}.json')); b = gzip.decompress(open(f"{o}/{j['mesh']['file']}", 'rb').read()); nv = j['mesh']['vertices']; r = np.frombuffer(b, np.uint8, nv * 24).reshape(nv, 24); ix = np.frombuffer(b, '<u2', j['mesh']['indices'], nv * 24); an = np.frombuffer(gzip.decompress(open(f"{o}/{j['anim']['file']}", 'rb').read()), '<f2').reshape(-1, 32, 2, 4).astype(float); tex = np.asarray(Image.open(f"{o}/{j['color']['file']}").convert('RGBA'), np.float32) / 255; out = {}
    for m in j['meshes'] + j['pieces']:
        d = {}
        for k, l in enumerate(m['lods']):
            q = r[l['v0']:l['v0'] + l['nv']]; u = lambda a, b: q[:, a:b].copy().view('<u2').astype(float); d[f'pos_{k}'] = u(0, 6) / 65535 * m['box']['size'] + m['box']['min']; d[f'zone_{k}'] = q[:, 6]; d[f'ao_{k}'] = q[:, 7] / 255.; d[f'uv_{k}'] = u(8, 12) / 65535; d[f'nrm_{k}'] = q[:, 12:15].copy().view(np.int8) / 127.; d[f'joints_{k}'] = q[:, 16:20]; d[f'weights_{k}'] = q[:, 20:24] / 255.; d[f'tri_{k}'] = ix[l['i0']:l['i0'] + l['ni']].reshape(-1, 3).astype(int)
        out[m['id']] = (m, d)
    return j, out, an, tex
def rider(out):
    import rider as R; z = np.load(mh.ROOT + '/build/rider.npz'); C = np.load(mh.ROOT + '/build/clips/m.npz'); ims = []
    def one(ids, **k): t = z['tri'][np.isin(z['id'][z['tri'][:, 0]], ids)]; m = {f'{a}_0': z[a] for a in ('pos', 'nrm', 'zone', 'ao')}; m['uv_0'] = z['uv'] / [R.W_, R.H_]; m['tri_0'] = t.astype(int); m['joints_0'], m['weights_0'] = z['joints'], z['weights']; return draw('rider', data=(m, z['cell']), pal=[R.COL[i] for i in range(8)], **k)
    for ids, yaw in (((0,), 25), ((0, 1, 3), 25), ((0, 1, 3), 160), ((0, 1, 3), 90)): ims.append(one(ids, yaw=yaw, H=900, W=500))
    for c, yaw in (('ride_scooter', 40), ('ride_bike', 215)): ims.append(one((0, 1, 3), yaw=yaw, H=900, W=760, dq=C[c][0], box=(0, .25, 1.5)))
    J = z['J']; a = np.concatenate(ims, 1); ims = [one((0, 1), yaw=20, H=700, W=600, box=(0, 1.58, .42)), one((0, 1), yaw=100, H=700, W=600, box=(0, 1.58, .42)), one((0,), yaw=20, H=700, W=600, box=(0, 1.58, .42))]
    for yaw in (0, 90, 180): b = np.radians(yaw); x = J[18] + [0, -.08, 0]; ims.append(one((0,), yaw=yaw, H=700, W=600, box=(-(x[0] * np.cos(b) - x[2] * np.sin(b)) * (1 if yaw != 90 else 1), x[1], .26)))
    b = np.concatenate(ims, 1); w = max(a.shape[1], b.shape[1]); pad = lambda i: np.pad(i, ((0, 0), (0, w - i.shape[1]), (0, 0)), constant_values=150); Image.fromarray(np.concatenate([pad(a), pad(b)])).save(out)
if __name__ == '__main__' and sys.argv[1] == 'rider': rider(sys.argv[2]); sys.exit()
if __name__ == '__main__' and sys.argv[1] == 'packed':
    j, M, an, tex = unpacked(sys.argv[3] if len(sys.argv) > 3 else 'people'); H = 560; rows = []; hx = lambda v: '#%06x' % v
    for r, (clip, ph) in enumerate((('walk_f', .1), ('idle', .0), ('sit', 0), ('phone', .0))):
        ims = []
        for i, (n, (m, d)) in enumerate(M.items()):
            sk = j['skeletons'][m['skel']]; c = next((c for c in sk['clips'] if c['name'] == clip), sk['clips'][0]); q = an[sk['row0'] + c['row0'] + int(ph * c['n'])]; pl = m['palettes']; p = j['palettes'][pl[r % len(pl)]] if pl else None; ims.append(draw(n, lod=0 if r < 2 else r - 1, yaw=(30, -20, 40, 0)[r], H=H, W=int(H * .56), pal=[(hx(p[2 * z]), hx(p[2 * z + 1])) for z in range(8)] if p else None, dq=q, data=(d, tex)))
        rows.append(np.concatenate(ims, 1))
    Image.fromarray(np.concatenate(rows)).save(sys.argv[2]); sys.exit()
if __name__ == '__main__':
    out, size = sys.argv[1], int(sys.argv[2]); ims = []
    for a in [x for x in sys.argv[3:] if not x.startswith('rows=')]:
        n, *o = a.split(':'); k = dict(x.split('=') for x in o); face = 'face' in k; kw = dict(lod=int(k.get('lod', 0)), yaw=float(k.get('yaw', 0)), wire='wire' in k, pal=pals(n))
        if face: f = float(k['face']); kw.update(box=(0, f, .42), H=size, W=int(size * .8))
        else: kw.update(H=size, W=int(size * float(k.get('w', .55))))
        if 'clip' in k: import people; c, fr = k['clip'].split(','); q = np.load(f"{mh.ROOT}/build/clips/{people.CAST[n]['sk']}.npz")[c]; f = q[int(float(fr) * len(q)) % len(q)].astype(float).copy(); r, d = f[0]; h = np.load(f"{mh.ROOT}/build/clips/{people.CAST[n]['sk']}.npz")['J'][0]; t = qrot(r[None], h[None])[0] + 2 * (r[3] * d[:3] - d[3] * r[:3] + np.cross(r[:3], d[:3])); t[1] = 0; f[:, 1, :3] += .5 * (f[:, 0, 3:] * -t + np.cross(-t, f[:, 0, :3])); f[:, 1, 3] += .5 * (f[:, 0, :3] @ t); kw['dq'] = f if 'follow' in k else q[int(float(fr) * len(q)) % len(q)]
        if 'dy' in k: kw['box'] = (0, .88 - float(k['dy']), 1.9)
        ims.append(draw(n, **kw))
    r = int([x for x in sys.argv if x.startswith('rows=')][0][5:]) if any(x.startswith('rows=') for x in sys.argv) else 1; c = -(-len(ims) // r); ims += [np.full_like(ims[0], 90)] * (c * r - len(ims)); Image.fromarray(np.concatenate([np.concatenate(ims[i * c:i * c + c], 1) for i in range(r)])).save(out)
