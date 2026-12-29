"""BVH reader: global joint rotations and positions per frame."""
import numpy as np
from body import qmul, qrot, qaxis
AX = dict(X=[1, 0, 0], Y=[0, 1, 0], Z=[0, 0, 1])
def load(path, step=1):
    names, par, off, ch, stack, cur, end = [], [], [], [], [-1], -1, False; it = iter(open(path, errors='ignore'))
    for l in it:
        p = l.split()
        if not p: continue
        if p[0] in ('ROOT', 'JOINT'): names.append(' '.join(p[1:])); par.append(stack[-1]); off.append([0, 0, 0]); ch.append([]); cur = len(names) - 1; end = False
        elif p[0] == 'End': end = True
        elif p[0] == '{': stack.append(stack[-1] if end else cur)
        elif p[0] == '}': stack.pop(); end = False
        elif p[0] == 'OFFSET':
            if not end: off[cur] = [float(x) for x in p[1:4]]
        elif p[0] == 'CHANNELS': ch[cur] = p[2:]
        elif p[0] == 'MOTION': break
    n = int(next(it).split()[-1]); dt = float(next(it).split()[-1]); M = np.array([[float(x) for x in l.split()] for l in it if l.strip()])[:n:step]
    F = len(M); R = np.zeros((F, len(names), 4)); P = np.zeros((F, len(names), 3)); c = 0
    for j, nm in enumerate(names):
        q = np.tile([0, 0, 0, 1.], (F, 1)); t = np.tile(np.array(off[j], float), (F, 1))
        for k in ch[j]:
            x = M[:, c]; c += 1
            if k.endswith('position'): t[:, 'XYZ'.index(k[0])] = x if par[j] < 0 else x + 0 * t[:, 0]
            else: q = qmul(q, qaxis(np.tile(AX[k[0]], (F, 1)), np.radians(x)))
        if par[j] < 0: R[:, j], P[:, j] = q, t
        else: R[:, j] = qmul(R[:, par[j]], q); P[:, j] = P[:, par[j]] + qrot(R[:, par[j]], t)
    return dict(names=names, par=par, off=np.array(off), R=R, P=P * .01, dt=dt * step)
