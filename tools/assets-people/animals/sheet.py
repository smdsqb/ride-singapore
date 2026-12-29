"""Contact sheets on the CPU.  python sheet.py rest <id> <out> | lods <id> <out> | clips <id> <out> [clip ...]"""
import sys; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np, cv2
from core import *
PAL = {'dog': [((150, 98, 52), (222, 200, 168)), ((226, 208, 176), (242, 234, 220)), ((38, 33, 30), (168, 108, 58))], 'cow': [((226, 216, 198), (170, 160, 148)), ((138, 82, 48), (92, 56, 36)), ((238, 234, 226), (214, 206, 194))]}
def pals(id): return [palette(*p) for p in PAL.get(id, [((255, 255, 255), (255, 255, 255))])]
def item(id, m, tex, pal, pose=None, sk=None):
    if pose is None: p, n = m['pos'], m['nrm']
    else: p, n = skin(m, *pose)
    return (p, n, m['uv'], m['tri'], tex, pal, m['zone'], m['ao'])
def tex_of(id): return cv2.imread(str(BUILD / f'tex/{id}.png'), -1)[..., [2, 1, 0, 3]].astype(float)
if __name__ == '__main__':
    mode, id, out = sys.argv[1:4]; L = load_mesh(id); tex = tex_of(id); P = pals(id); lo, hi = L[0]['pos'].min(0), L[0]['pos'].max(0); c = (lo + hi) / 2; h = (hi - lo).max() * 1.08; ims = []
    if mode == 'rest':
        for k, pal in enumerate(P):
            for az, el in ((90, 4), (0, 4), (40, 18), (215, 18)): ims.append(label(raster(Cam(az, el, c, h, 600, 600), [item(id, L[0], tex, pal)]), f'{id} palette {k} az {az}'))
        cv2.imwrite(out, grid(ims, 4))
    elif mode == 'lods':
        for k, m in enumerate(L):
            for az, el in ((90, 4), (0, 4), (40, 18)):
                a = raster(Cam(az, el, c, h, 480, 480), [item(id, m, tex, P[0])]); cam = Cam(az, el, c, h, 480, 480); s = cam(m['pos'])[:, :2]
                b = a.copy(); [cv2.polylines(b, [np.round(s[t] * 8).astype(int)], True, (40, 200, 40), 1, cv2.LINE_AA, 3) for t in m['tri'] if np.linalg.det(np.stack([s[t[1]] - s[t[0]], s[t[2]] - s[t[0]]])) < 0]; ims += [label(a, f"{id} lod {k}: {len(m['tri'])} tris"), b]
        cv2.imwrite(out, grid(ims, 6))
    elif mode == 'clips':
        sk = load_skel(id); names = sys.argv[4:] or sorted(p.stem for p in (BUILD / 'clips' / id).glob('*.npz')); n = 8; w = 300 if id in ('dog', 'cow') else 260
        for ci, cn in enumerate(names):
            c_ = load_clip(id, cn); R, D = sk.dq(c_['rot'], c_['trans']); F = len(R); fr = [int(i * F / n) for i in range(n)] if c_['loop'] else [int(i * (F - 1) / (n - 1)) for i in range(n)]; bb = np.concatenate([skin(L[0], R[f], D[f])[0] for f in fr]); lo, hi = bb.min(0), bb.max(0); c = (lo + hi) / 2; h = max((hi - lo).max() * 1.06, .2)
            for az, el in ((90, 3), (38, 16)) + (((0, 3),) if id not in ('dog', 'cow') else ()):
                for f in fr: ims.append(label(raster(Cam(az, el, c, h, w, w), [item(id, L[0], tex, P[ci % len(P)], (R[f], D[f]))], ss=1), f'{cn} {f}/{F}'))
        cv2.imwrite(out, grid(ims, n))
