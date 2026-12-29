"""Checks public/world/buildings and draws two maps. Usage: data/.venv/bin/python pipeline/verify_buildings.py [--crop x,z,half [--scale 2]]
Pictures: data/build/buildings_height.png, buildings_style.png (or *_crop.png). Exit code 1 if a hard rule is broken."""
import glob, gzip, json, math, os, sys, time
from collections import Counter
import numpy as np
import shapely
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo, buildings_lib as lib

T0 = time.time()
S = json.load(open(f'{geo.ROOT}/src/build/styles.json'))
USES = {'it', 'office', 'apartments', 'house', 'shop', 'mall', 'hotel', 'hospital', 'school', 'worship', 'industrial', 'shed', 'site'}
files = sorted(glob.glob(f'{geo.WORLD}/buildings/t_*.json'))
B, raw, gz, big = [], 0, 0, []
fail = []
for f in files:
    d = open(f, 'rb').read()
    raw += len(d); z = len(gzip.compress(d, 9)); gz += z; big.append((z, len(d), os.path.basename(f)))
    i, j = map(int, os.path.basename(f)[2:-5].split('_'))
    for o in json.loads(d):
        o['t'] = (i, j); B.append(o)
P = np.array([shapely.Polygon(o['p'], o.get('holes') or []) for o in B], object)
A = shapely.area(P)
C = shapely.centroid(P)
print(f'{len(B)} buildings in {len(files)} tiles | {raw / 1e6:.2f} MB raw, {gz / 1e6:.3f} MB gzip (budget 2) | biggest tiles', [(n, f'{z / 1e3:.0f} kB gz') for z, r, n in sorted(big)[-3:]])
if gz > 2e6: fail.append('over 2 MB gzip')
ids = Counter(o['id'] for o in B)
if max(ids.values()) > 1: fail.append(f'duplicate ids {[k for k, v in ids.items() if v > 1][:5]}')
bad = [o['id'] for o, p in zip(B, P) if not p.is_valid]
if bad: fail.append(f'{len(bad)} invalid polygons {bad[:5]}')
def area2(r): r = np.array(r); x, y = r[:, 0], -r[:, 1]; return (x * np.roll(y, -1) - np.roll(x, -1) * y).sum() / 2
if any(area2(o['p']) <= 0 for o in B): fail.append('clockwise outer ring')
if any(area2(h) >= 0 for o in B for h in o.get('holes', [])): fail.append('hole with the wrong winding')
if any(o['style'] not in S or o['use'] not in USES or o['col'] >= len(S[o['style']]['palettes']) for o in B): fail.append('unknown style, use or palette')
if any(not (2 <= o['h'] <= 260 and 1 <= o['lv'] <= 60) for o in B): fail.append('height out of range')
# The game loads the packed file, not the tiles; a stale pack once hid a whole bake.
try: packed = {o['id']: o for o in json.load(open(f'{geo.WORLD}/buildings/all.json'))}
except OSError: packed = None; print('all.json is missing: the game falls back to the tiles')
if packed is not None:
    n = sum(packed.get(o['id']) != {k: v for k, v in o.items() if k != 't'} for o in B) + len(packed.keys() - ids.keys())
    if n: fail.append(f'all.json is stale: {n} records differ from the tiles (run node src/build/pack.mjs)')
try:
    import bake_buildings
    G, src = bake_buildings.ground()
    e = np.array([abs(o['y'] - G.at(*shapely.get_coordinates(p.exterior).T).min()) for o, p in zip(B, P)])
    print(f'foot of the walls against {src}, corners only: {(e > .5).sum()} buildings more than 0.5 m off, worst {e.max():.1f} m')
    if (e > .5).mean() > .02: fail.append('the ground was baked anew: bake the buildings again')
except (OSError, AttributeError) as x: print('ground not checked:', x)
for o, c in zip(B, C):
    if (math.floor(c.x / 256), math.floor(c.y / 256)) != o['t']: fail.append(f"{o['id']} in the wrong tile"); break
for o in B:
    for s in o.get('shop', []):
        if not (0 <= s['side'] < len(o['p']) and 0 <= s['from'] < s['to'] <= 1): fail.append(f"{o['id']} bad shop span"); break
nv = np.array([len(o['p']) for o in B])
print('vertices', nv.sum(), 'mean %.1f max %d' % (nv.mean(), nv.max()), '| area m2 p5/50/95 %s' % np.percentile(A, [5, 50, 95]).round(), '| smallest %.1f' % A.min())
t = shapely.STRtree(P)
I, J = t.query(P, predicate='intersects'); m = I < J
ov = shapely.area(shapely.intersection(P[I[m]], P[J[m]]))
print(f'overlaps: {int((ov > .5).sum())} pairs over 0.5 m2, total {ov.sum():.0f} m2 ({100 * ov.sum() / A.sum():.3f} % of footprint area)')
w = np.argsort(-ov)[:4]; print('   worst', [(B[I[m][k]]['id'], B[J[m][k]]['id'], round(float(ov[k]), 1)) for k in w if ov[k] > .5])
if ov.sum() > .002 * A.sum(): fail.append('too much overlap')
rd, src = lib.roads()
rows = [r for r in rd if not r[4] and r[3] == 0]              # a lane below ground (layer -1) runs under the house, as in lib.off_roads
# Crossings that are real: lanes mapped as covered or as a passage through a building, and roofs and stations mapped on layer 1, which stand on pillars over the road.
osm = {('w' if e['type'] == 'way' else 'r') + str(e['id']): e.get('tags', {}) for e in geo.load_osm('buildings')}
over = np.array([osm.get(o['id'], {}).get('building') in ('roof', 'train_station') and osm[o['id']].get('layer', '0') not in ('0', '-1') for o in B])
ways = json.load(open(f'{geo.RAW}/osm_roads.json')); ways = ways.get('elements', ways) if isinstance(ways, dict) else ways
under = shapely.union_all([shapely.LineString([geo.ll2xz(q['lat'], q['lon']) for q in e['geometry']]).buffer(6, cap_style='flat') for e in ways
                           if len(e.get('geometry') or []) > 1 and (e['tags'].get('covered') == 'yes' or e['tags'].get('tunnel') == 'building_passage')])
R = shapely.make_valid(np.array([r[0].buffer(max(r[1] - .1, .5), cap_style='flat') for r in rows], object)); P = shapely.make_valid(P)
I, J = t.query(R, predicate='intersects')
on = shapely.area(shapely.difference(shapely.intersection(R[I], P[J]), under))
on[over[J]] = 0
main = np.array([rows[i][2] not in ('service', 'track', 'link') for i in I])
k = on > 1
print(f'on roads ({src}), {int(over.sum())} roofs and stations on pillars left out: {len(set(J[k & main]))} buildings over a through road, {len(set(J[k & ~main]))} over a service lane')
o4 = sorted({(round(float(a), 1), B[j]['id'], rows[i][2]) for a, i, j, q in zip(on, I, J, k & main) if q})[-6:]
if o4: print('   worst', o4)
sv = Counter()
for a, i, j, q in zip(on, I, J, k & ~main):
    if q: sv[B[j]['id'] + ' ' + B[j].get('name', '')] += float(a)
if sv: print('   service lanes through', [(n, round(a)) for n, a in sv.most_common(8)])
if (k & main).any(): fail.append('buildings on through roads')
h = np.array([o['h'] for o in B]); lv = np.array([o['lv'] for o in B])
for tag, sel in (('all', np.ones(len(B), bool)), ('footprint area', None), ('h >= 40 m', h >= 40)):
    c = Counter()
    for o, a, q in zip(B, A, sel if sel is not None else np.ones(len(B), bool)):
        if q: c[o['src']] += a if sel is None else 1
    n = sum(c.values()); print(f'height source, {tag}:', {a: f'{b:.0f} ({100 * b / n:.1f} %)' for a, b in c.most_common()})
e = [0, 4, 7, 10, 13, 16, 20, 25, 30, 40, 60, 80, 100, 120, 260]
print('height histogram m', ' '.join(f'{a}-{b}:{n}' for a, b, n in zip(e, e[1:], np.histogram(h, e)[0])))
print('storeys', dict(sorted(Counter(min(int(v), 21) for v in lv).items())))
print('use', dict(Counter(o['use'] for o in B).most_common())); print('style', dict(Counter(o['style'] for o in B).most_common()))
print('landmarks', dict(Counter(o['lm'] for o in B if 'lm' in o)), '| names', sum('name' in o for o in B), '| real shop names', sum('name' in s for o in B for s in o.get('shop', [])), 'on fronts,', sum(len(o.get('boards', [])) for o in B), 'on boards | buildings with shops', sum('shop' in o for o in B), 'fronts', sum(len(o.get('shop', [])) for o in B))

# ---------------------------------------------------------------- pictures
crop = sys.argv[sys.argv.index('--crop') + 1] if '--crop' in sys.argv else None
if crop: x, z, r = map(float, crop.split(',')); X0, Z0, X1, Z1 = x - r, z - r, x + r, z + r
else: X0, Z0, X1, Z1 = geo.PX0, geo.PZ0, geo.PX1, geo.PZ1
sc = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else (1500 / (X1 - X0) if crop else .42)
W, H = int((X1 - X0) * sc), int((Z1 - Z0) * sc)
ss = 2 if W < 2600 else 1
font = ImageFont.load_default(size=13 * ss)
def pt(c): c = np.asarray(c); return [((a - X0) * sc * ss, (b - Z0) * sc * ss) for a, b in c]
def heat(v):
    s = [(0, (40, 46, 74)), (6, (62, 84, 140)), (12, (64, 134, 168)), (18, (92, 178, 140)), (26, (190, 204, 96)), (45, (242, 170, 60)), (80, (232, 90, 50)), (120, (255, 235, 235))]
    for (a, p), (b, q) in zip(s, s[1:]):
        if v <= b: f = max(0, (v - a) / (b - a)); return tuple(int(i + (j - i) * f) for i, j in zip(p, q))
    return s[-1][1]
HUE = {'it_glass_blue': '#38b6d8', 'it_glass_dark': '#1c5fd0', 'it_acp_ribbon': '#9fc7e8', 'it_beige': '#d8b878', 'office_small': '#7a8fd0', 'apt_balcony': '#e8a05a', 'apt_tower': '#d85a28', 'mixed_shop': '#f2e14a', 'house': '#7cb86a', 'villa': '#2f8a4e',
       'brick_bare': '#a4553f', 'tin_shed': '#8a8f94', 'canopy': '#f4f4f4', 'hotel': '#c05ac0', 'hospital': '#ff4d5a', 'mall': '#ff7ad0', 'temple': '#ffb000', 'mosque': '#00d08a', 'institute': '#b08ae0', 'site_net': '#5ce05c'}
for name in ('height', 'style'):
    im = Image.new('RGB', (W * ss, H * ss), (16, 17, 20)); d = ImageDraw.Draw(im)
    for l, hw, cls, layer, under, *_ in rd: d.line(pt(l.coords), fill=(58, 60, 66), width=max(1, int(2 * hw * sc * ss)))
    for o, p in zip(B, P):
        if p.bounds[2] < X0 or p.bounds[0] > X1 or p.bounds[3] < Z0 or p.bounds[1] > Z1: continue
        d.polygon(pt(o['p']), fill=heat(o['h']) if name == 'height' else HUE[o['style']], outline=(16, 17, 20) if sc * ss > .8 else None)
        for q in o.get('holes', []): d.polygon(pt(q), fill=(16, 17, 20))
        if name == 'style':
            if 'lm' in o: d.line(pt(o['p'] + o['p'][:1]), fill=(255, 255, 255), width=2 * ss)
            for s in o.get('shop', []) if crop else []:
                a, b = np.array(o['p'][s['side']]), np.array(o['p'][(s['side'] + 1) % len(o['p'])])
                d.line(pt([a + (b - a) * s['from'], a + (b - a) * s['to']]), fill=(255, 30, 30) if s['trade'] != 'closed' else (120, 20, 20), width=3 * ss)
        if crop and o['h'] > 30 and '--label' in sys.argv: d.text(pt([[p.centroid.x, p.centroid.y]])[0], f"{o['id']}\n{o['h']:.0f} {o['src'][0]}", fill=(0, 0, 0), font=font, anchor='mm')
    y = 8
    for k, c in (HUE.items() if name == 'style' else [(f'{v} m', heat(v)) for v in (3, 6, 12, 18, 26, 45, 80, 120)]):
        d.rectangle([8, y, 8 + 14 * ss, y + 14 * ss], fill=c); d.text((14 + 14 * ss, y), str(k), fill=(230, 230, 230), font=font); y += 17 * ss
    if ss > 1: im = im.resize((W, H), Image.LANCZOS)
    im.save(f'{geo.BUILD}/buildings_{name}{"_crop" if crop else ""}.png')
print('FAILED: ' + '; '.join(fail) if fail else 'all hard checks pass', f'| {time.time() - T0:.1f} s')
sys.exit(bool(fail))
