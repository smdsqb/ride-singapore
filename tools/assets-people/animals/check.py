"""Measures the clips on the skinned mesh: lowest point, foot slide at the clip's speed, loop seam.  python check.py <id> ..."""
import sys; from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from core import *
def check(id):
    sk = load_skel(id); L = load_mesh(id); m = L[0]; dom = np.array(sk.names)[m['joints'][np.arange(len(m['pos'])), m['weights'].argmax(1)]]
    for p in sorted((BUILD / 'clips' / id).glob('*.npz')):
        c = load_clip(id, p.stem); R, D = sk.dq(c['rot'], c['trans']); F = len(R); P = np.stack([skin(m, R[f], D[f])[0] for f in range(F)]); lo = P[..., 1].min(1); s = f'{id:7}{p.stem:11}{F:4} frames  loop {int(c["loop"])}  speed {float(c["speed"]):.3f}  lowest point {lo.min() * 1000:6.1f}..{lo.max() * 1000:6.1f} mm'
        if c['loop'] and F > 3: v = np.linalg.norm(np.diff(np.concatenate([P, P[:2]]), axis=0), axis=-1).max(1); a = np.linalg.norm(P[0] - 2 * P[-1] + P[-2], axis=-1).max(); a2 = max(np.linalg.norm(P[i + 1] - 2 * P[i] + P[i - 1], axis=-1).max() for i in range(1, F - 1)); s += f'  seam jerk {a * 1000:.1f} mm (inside the loop up to {a2 * 1000:.1f})'
        if c['speed'] > 0:
            w = P.copy(); w[..., 2] -= float(c['speed']) * np.arange(F)[:, None] / 30; out = []
            feet = sorted({d for d in dom if d.startswith(('paw', 'toe'))})
            for ft in feet:
                vi = np.nonzero(dom == ft)[0]; vi = vi[m['pos'][vi, 1] < m['pos'][vi, 1].min() + (.008 if id in ('dog', 'cow') else .004)]; y = P[:, vi, 1].min(1); on = y < y.min() + (.004 if id in ('dog', 'cow') else .0015)
                if on.all(): continue
                st = [f for f in range(F) if on[f] and not on[f - 1]]
                for f0 in st:
                    fr = [];  f = f0
                    while on[f % F] and len(fr) < F: fr.append(f); f += 1
                    q = np.stack([P[f % F, vi][:, [0, 2]] - np.array([0, float(c['speed']) * f / 30]) for f in fr]); ctr = q.mean(1); out.append((ft, len(fr), np.linalg.norm(ctr - ctr[len(ctr) // 2], axis=1).max() * 1000))
            s += '\n        slide: ' + ', '.join(f'{a} {b} frames {c_:.1f} mm' for a, b, c_ in out)
        print(s)
if __name__ == '__main__': [check(i) for i in sys.argv[1:]]
