"""Puts what was seen on pictures into the baked district: seen.json holds the readings, docs/research/miyapur-buildings.md how they were made.

    python pipeline/miyapur/seen.py            corrects buildings/all.json and towers.json in public/miyapur/world
    python pipeline/miyapur/seen.py --dry      only says what it would do

Can be run again at any time, on any all.json: an id that is not there any more is passed over. Buildings that belong to a landmark (`lm`) are never
touched. Afterwards `miyapur_bake.py maps` (the outlines on the maps) and, last, refresh.py. After a new bake of the ground run settle.py as well.
"""
import json, math, sys, zlib
from pathlib import Path
from shapely import Polygon

sys.path.insert(0, str(Path(__file__).parent))
sys.path.insert(0, str(Path(__file__).parents[1]))
import boards
import settle

HERE = Path(__file__).resolve().parent
WORLD = HERE.parents[1]/'public/miyapur/world'
FIELDS = ('lv', 'h', 'use', 'style', 'look', 'col', 'p', 'shop')


def crowded(x, z):  # Allwyn X Roads, done building by building in allwyn.py
    return x < -850 and abs(z-120) < 160


def put(b, r):
    """One reading on one record. A building with counted storeys no longer has a guessed height."""
    b.update({k: r[k] for k in FIELDS if k in r})
    if r.get('name', 0) is None: b.pop('name', None)
    elif r.get('name'): b['name'] = r['name']
    if {'lv', 'h', 'p'} & set(r): b['src'] = 'dossier'
    return b


def side(p, x, z):
    """The wall of an outline nearest to a point: metres to it, its number, its length, metres along it."""
    best = None
    for k, a in enumerate(p):
        c = p[(k+1) % len(p)]
        L = math.dist(a, c)
        if L < 2.5: continue
        u = min(L, max(0, ((x-a[0])*(c[0]-a[0])+(z-a[1])*(c[1]-a[1]))/L))
        d = math.dist((x, z), (a[0]+(c[0]-a[0])*u/L, a[1]+(c[1]-a[1])*u/L))
        if best is None or d < best[0]: best = (d, k, L, u)
    return best


def rehang(b, old, read):
    """Shop fronts and boards belong to a wall by its number. Under a new outline they are hung again: the ones that were read where they
    were read, the others on the wall nearest to where they were."""
    p, was = b['p'], {k: b.pop(k, None) or [] for k in ('shop', 'boards')}
    spans, up = [], []
    if read:
        for q in read:
            d, k, L, u = side(p, q['x'], q['z'])
            if d > 12: continue
            r = dict(side=k, trade=q['trade'], name=q['name'], **({'te': q['te']} if q.get('te') else {}), **({'bc': q['bc']} if q.get('bc') is not None else {}))
            f = int(q['level'])
            if f: up.append({**r, 'at': round(u/L, 3), 'up': f, 'w': round(q['wide'], 1)})
            else: spans.append((k, L, u, min(q['wide'], L), r))
    elif old:
        at = lambda k, t: [old[k][i]+(old[(k+1) % len(old)][i]-old[k][i])*t for i in (0, 1)]
        for q in was['shop']:
            d, k, L, u = side(p, *at(q['side'], (q['from']+q['to'])/2)); w = math.dist(old[q['side']], old[(q['side']+1) % len(old)])*(q['to']-q['from'])
            spans.append((k, L, u, min(w, L), {**{i: v for i, v in q.items() if i not in ('from', 'to')}, 'side': k}))
        for q in was['boards']:
            d, k, L, u = side(p, *at(q['side'], q['at'])); up.append({**q, 'side': k, 'at': round(u/L, 3)})
    shop, end = [], {}
    for k, L, u, w, r in sorted(spans, key=lambda t: (t[0], t[2])):
        a = max(end.get(k, 0), min(u-w/2, L-w)); e = min(L, a+w)
        if e-a < 1.8: continue
        end[k] = e; shop.append({**r, 'from': round(a/L, 3), 'to': round(e/L, 3)})
    if shop: b['shop'] = shop
    if up: b['boards'] = up


def shares(b, table):
    """The colour of a building nobody looked at: drawn by its id, so that it stays the same from run to run."""
    w = table.get(b['style'])
    if not w: return b.get('col', 0)
    u = zlib.crc32(('wall '+b['id']).encode())/2**32*sum(w)
    for i, s in enumerate(w):
        u -= s
        if u < 0: return i
    return len(w)-1


def merge(a, b):
    return {**a, **{k: merge(a[k], v) if isinstance(v, dict) and isinstance(a.get(k), dict) else v for k, v in b.items()}}


def apply(bs, towers, seen):
    rows, by, said = seen['buildings'], {b['id']: b for b in bs}, dict(changed=0, new=0, gone=0, missing=[], covered=[], kept=[])
    known, drawn, G, read = {r['id'] for r in rows}, [], settle.grid(), boards.add([], {})
    for r in rows:
        b = by.get(r['id'])
        if b is not None and b.get('lm'): said['kept'].append(r['id']); continue
        if r.get('gone'): said['gone'] += by.pop(r['id'], None) is not None; continue
        if b is None:
            if r['id'][0] != 's': said['missing'].append(r['id']); continue
            b = by[r['id']] = dict(id=r['id'], p=[], y=0, h=0, lv=1, use='house', style='house', seed=zlib.crc32(r['id'].encode()) & 65535, col=0, src='dossier', dy=0)
            said['new'] += 1
        else: said['changed'] += 1
        old = b['p']; put(b, r)
        if 'p' in r:
            if r['p'] != old and 'shop' not in r: rehang(b, old, [q for q in read if q['bid'] == r['id']])
            y, dy = settle.foot(b['p'], G); b['y'], b['dy'] = round(y, 2), round(dy, 1)
            drawn.append((r['id'], Polygon(r['p'])))
    # Under an outline drawn here nothing else stands: a splinter of the same building, or a block traced from the height map.
    for b in list(by.values()):
        if b['id'] in known or b.get('lm'): continue
        q = Polygon(b['p'])
        for i, o in drawn:
            if q.intersects(o) and q.intersection(o).area > .5*q.area: by.pop(b['id']); said['covered'].append((b['id'], i)); break
    for b in by.values():
        x, z = b['p'][0]
        if b['id'] not in known and not b.get('lm') and b.get('src') != 'dossier' and not crowded(x, z): b['col'] = shares(b, seen['colours'])
    out, plain = [], {r['id'] for r in rows if r.get('tower') is False}
    for t in towers:
        b = by.get(t['id'])
        if b is None or t['id'] in plain: continue
        t = {**t, **{k: b[k] for k in ('p', 'y', 'dy', 'h', 'lv') if k in b}, 'r': merge(t['r'], seen['towers'].get(t['id'], {}))}
        out.append(t)
    return list(by.values()), out, said


def readings():
    """seen.json with street.json laid over it: what was read from street level (storeys, kind, colour, the name on the building)."""
    seen, f = json.loads((HERE/'seen.json').read_text()), HERE/'street.json'
    if f.exists():
        by = {r['id']: r for r in seen['buildings']}
        for r in json.loads(f.read_text())['buildings']:
            q = by.get(r['id'])
            if q is None: seen['buildings'].append(r)
            elif not q.get('gone'): q.update(r)
    return seen


def early(rows):
    """While the buildings are made: kind and storeys of the ones that were seen, so that the shop fronts fit them. The rest follows in main()."""
    by = {r['id']: r for r in readings()['buildings'] if not r.get('gone')}
    for o in rows:
        r = by.get(o['id'])
        if r and not o.get('lm'): put(o, {k: v for k, v in r.items() if k not in ('p', 'shop')})


def main():
    seen = readings()
    a, t = WORLD/'buildings/all.json', WORLD/'towers.json'
    before, T = json.loads(a.read_text()), json.loads(t.read_text())
    bs, tw, said = apply(json.loads(a.read_text()), T['towers'], seen)
    print(f"{len(seen['buildings'])} readings: {said['changed']} on buildings that are there, {said['new']} new, {said['gone']} taken away; {len(before)} -> {len(bs)} buildings, {len(T['towers'])} -> {len(tw)} towers")
    for k in ('missing', 'kept', 'covered'): print(f'{k}:', *said[k])
    was = {b['id']: b for b in before}
    print('wall colours changed', sum(b['id'] in was and was[b['id']].get('col') != b.get('col') for b in bs))
    if '--dry' in sys.argv: return
    a.write_text(json.dumps(bs, ensure_ascii=False, separators=(',', ':')))
    t.write_text(json.dumps({**T, 'towers': tw}, ensure_ascii=False, separators=(',', ':')))


if __name__ == '__main__':
    main()
