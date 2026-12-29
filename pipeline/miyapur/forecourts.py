"""Rows of parked two-wheelers and cars on the open ground between the shop fronts and the road.

    python pipeline/miyapur/forecourts.py      after crossroads_patch.py; may run again at any time

Only before walls whose boards were read (boards.json). Seen on the pictures: about 15 auto-rickshaws in front of the Neekedia building, about 25
two-wheelers on Hafeezpet Road, two-wheelers in front of most shops.
guess: how many vehicles stand where; apart from these two places nobody counted them.
"""
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import crossroads_patch as patch
import seen

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1]/'src/districts/miyapur/landmarks/miyapur-x/marks.ts'
STOP = {'asphalt', 'asphalt_old', 'concrete', 'dirt', 'kerb', 'kerb_yb', 'kerb_bw', 'footpath', 'median', 'median_hard'}
# Read on the pictures: auto-rickshaws in front of the Neekedia building; two-wheelers on Hafeezpet Road.
SEEN = dict(autos=[dict(x=-100, z=-184, h=76, n=12, gap=3.1, note='auto-rickshaws in front of the Neekedia building')],
            twoWheelers=[dict(x=-377, z=-28, h=262, n=25, note='two-wheelers on the concrete strip')])


def walls(bs):
    """Every wall with a board that was read: building, corners, length, direction along it and out of it, how far the open ground goes."""
    ground, name, done = patch.Ground(), {r[0]: k for k, r in patch.SURF.items()}, {}
    for b in json.loads((HERE/'boards.json').read_text())['boards']:
        q = bs.get(b.get('id'))
        if q is None or q.get('lm'): continue
        s = seen.side(q['p'], b['x'], b['z'])
        if s is None or s[0] > 12 or (q['id'], s[1]) in done: continue
        a, c, L = q['p'][s[1]], q['p'][(s[1]+1) % len(q['p'])], s[2]
        t = (c[0]-a[0])/L, (c[1]-a[1])/L
        n = -t[1], t[0]
        reach = []
        for f in (.2, .5, .8):
            d = .5
            while d < 40 and name.get(ground.surface(a[0]+t[0]*L*f+n[0]*d, a[1]+t[1]*L*f+n[1]*d)) not in STOP: d += .5
            reach.append(d)
        done[q['id'], s[1]] = dict(a=a, L=L, t=t, n=n, deep=sorted(reach)[1])
    return done


def main():
    bs = {b['id']: b for b in json.loads((patch.W/'buildings/all.json').read_text())}
    W = walls(bs)
    P = lambda w, u, d: (w['a'][0]+w['t'][0]*u+w['n'][0]*d, w['a'][1]+w['t'][1]*u+w['n'][1]*d)
    rows = {k: list(v) for k, v in SEEN.items()}
    rows['cars'] = []
    for (i, _), w in sorted(W.items()):
        if w['deep'] < 7: continue                                    # there the rows at the kerb do (src/traffic/parked.ts)
        look = round(math.degrees(math.atan2(-w['n'][0], w['n'][1]))) % 360
        parts = max(1, round(w['L']/17))
        for k in range(parts):                                        # a way through to the steps between two rows
            u, n = w['L']*(k+.5)/parts, min(22, int((w['L']/parts-3)*.75/.8))
            if n < 3: continue
            x, z = P(w, u, 4.6)
            rows['twoWheelers'].append(dict(x=round(x, 1), z=round(z, 1), h=look, n=n))
            if w['deep'] > 15 and k % 2 == 0 and w['L']/parts > 9:
                x, z = P(w, u, 11)
                rows['cars'].append(dict(x=round(x, 1), z=round(z, 1), h=look, n=min(5, int(w['L']/parts/2.8)-1)))
    line = lambda m: '    { '+', '.join(f"{k}: '{v}'" if isinstance(v, str) else f'{k}: {v}' for k, v in m.items())+' },'
    OUT.write_text("// Written by pipeline/miyapur/forecourts.py: vehicles in front of the shops whose boards were read. Two rows are seen on pictures (`note`), the others are a guess.\n"
                   "import type { Marks } from '../../../../people/marks.ts'\n\nexport const VEHICLES: Marks = {\n"+''.join(f'  {k}: [\n'+'\n'.join(map(line, v))+'\n  ],\n' for k, v in rows.items())+'}\n')
    print(f"forecourts: {len(W)} fronts; {sum(m['n'] for m in rows['twoWheelers'])} two-wheelers, {sum(m['n'] for m in rows['cars'])} cars, {sum(m['n'] for m in rows['autos'])} auto-rickshaws")


if __name__ == '__main__':
    main()
