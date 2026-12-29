"""Joins the researched recipes with the current footprints into public/world/towers.json (docs/TOWERS.md).
What a dossier says wins. Everything else is filled in from the building's use, its style and its seed, so that two neighbours
differ and the blocks of one family match; such fillings carry the evidence grade "guess". Buildings with `lm` are left out.
Run: node tools/heavy.mjs cpu -- data/.venv/bin/python pipeline/towers_bake.py [--map out.png]"""
import collections, copy, glob, json, math, os, random, re, sys
import numpy as np
from shapely import STRtree, set_precision
from shapely.geometry import LineString, MultiPolygon, Point, Polygon
from shapely.ops import unary_union
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
load = lambda p, d=None: json.load(open(p)) if os.path.exists(p) else d
BIG = ('it', 'office', 'mall', 'hotel', 'hospital', 'apartments')
area = lambda p: abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2

# --- which buildings -------------------------------------------------------------------------------------------------------
HOUSES = sys.argv[sys.argv.index('--buildings') + 1] if '--buildings' in sys.argv else 'public/world/buildings'   # another folder: a bake that is not out yet
ALL = [b for f in sorted(glob.glob(HOUSES + '/t_*.json')) for b in load(f)]
byid = {b['id']: b for b in ALL}
def poly(b):
    q = Polygon(b['p'], [h for h in b.get('holes') or [] if len(h) > 2]); return q if q.is_valid else q.buffer(0)
P = {b['id']: poly(b) for b in ALL}
def merge(a, b):
    o = copy.deepcopy(a)
    for k, v in b.items():
        o[k] = merge(o[k], v) if isinstance(v, dict) and isinstance(o.get(k), dict) else copy.deepcopy(v)
    return o
STAG = {'every': 1, 'deep': 0.4, 'w': 0.32, 'col': '#d2d5d2', 'stagger': True}; GOLD = '#b99a6b'
NEXBOX = {'sys': 'curtain', 'glass': 'bluegreen', 'tint': '#2a6f7e', 'mirror': 0.7, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'horizontal', 'fins': {'every': 2, 'deep': 0.3, 'w': 0.22, 'col': '#cfd4d2', 'stagger': True}, 'd': 0.9}
SKY = {'sys': 'curtain', 'tint': '#20434c', 'mirror': 0.4, 'fins': None, 'd': -4.5, 'open': True, 'edge': '#d9dcd9'}
DARK = {'sys': 'curtain', 'tint': '#1e2a33', 'mirror': 0.3, 'fins': None, 'vary': None, 'd': -4, 'open': True, 'edge': '#4a5560'}
# Sanali Spazio, west and south wall from Durgan_Cheruvu_Road_27693.jpg (Commons, CC0, 8 Nov 2025), taken on Inorbit Mall Road; the names on the boards are invented.
SANALI_BOX = {'sys': 'curtain', 'glass': 'darkblue', 'tint': '#4a6d92', 'mirror': 0.5, 'mullion': 'grid', 'bay': 1.5, 'd': 1.4}
# ITC Kohenur stands on a set-back ground floor (the mapped outline, with the hotel's drive close by); above it the tower reaches further out at the road end. Bearings from six street frames
# and the panorama put the lower corners of its end wall near (285, 616) and (272, 603), 18 m apart. Grade: estimated, +-5 m.
ITC_OVER = [[181.8, 644.2], [152.6, 677.9], [163.1, 697.6], [177.4, 684.5], [196.4, 663.5], [239.9, 659.7], [285, 616], [272, 603], [238.4, 644.6]]
# ITC Kohenur, south-east wall: framed glass boxes between ribbons of windows: from, to (share of the width), floors. Those beyond 0.4 read off street frame 3277305/130 (KartaView), the others guessed in the same manner.
ITC_BOX = [(0.3, 0.72, 11, 13), (0.48, 0.72, 9, 11), (0.48, 0.58, 8, 9), (0.48, 0.58, 7, 8), (0.58, 0.7, 6, 7), (0.58, 0.7, 5, 6), (0.4, 0.5, 5, 6), (0.1, 0.24, 10, 12), (0.3, 0.42, 8, 10), (0.06, 0.16, 8, 9), (0.18, 0.3, 6, 8), (0.08, 0.2, 3, 5), (0.24, 0.36, 4, 5), (0.5, 0.62, 3, 4), (0.36, 0.46, 2, 3), (0.64, 0.74, 2, 3)]
RACK = {'sys': 'curtain', 'd': 1, 'frame': {'w': 0.6, 'deep': 0.35, 'col': '#2e3338'}}
TERR = {'sys': 'panel', 'col': '#cbc4b2', 'win': [2, 2, 0.5], 'fins': None, 'd': -3.5, 'open': True, 'edge': '#e2d6ba'}
# RMZ Spire: two towers over one podium; the dossier describes the old joint outline, so each new building takes the part that lies at its share of the south-east face.
SPIRE = 'w1273264874'; SPIRE_FACE = ((104.7, 664.2), (202.2, 551.2))
SPIRE_PART = [
 {'name': 'RMZ Spire Tower 110', 'floors': 27, 'signs': [{'text': 'OMNICOM', 'side': 'southeast', 'at': 'top', 'u': 0.2, 'col': '#ffffff', 'h': 1.8, 'lit': True}, {'text': 'AMGEN', 'side': 'southeast', 'at': 'top', 'u': 0.8, 'col': '#ffffff', 'h': 2, 'lit': True}],
  'sides': {'southeast': {'cornice': None, 'zones': None, 'bands': [{'from': f, 'to': f, 'col': GOLD, 'h': 0.6, 'deep': 0.45} for f in (10, 16, 23)], 'boxes': [{'u': [0, 0.66], 'f': [22, 23], **TERR}, {'u': [0.42, 1], 'f': [15, 16], **TERR}, {'u': [0, 0.66], 'f': [9, 10], **TERR}]}}},
 {'name': 'RMZ Spire Tower 100', 'floors': 23, 'signs': [{'text': 'WEWORK', 'side': 'southeast', 'at': 'top', 'u': 0.22, 'col': '#ffffff', 'h': 1.8, 'lit': True}, {'text': 'SANOFI', 'side': 'southeast', 'at': 'top', 'u': 0.75, 'col': '#ffffff', 'h': 1.8, 'lit': True}],
  'sides': {'southeast': {'cornice': None, 'zones': None, 'bands': [{'from': f, 'to': f, 'col': GOLD, 'h': 0.6, 'deep': 0.45} for f in (10, 17)], 'boxes': [{'u': [0, 0.66], 'f': [16, 17], **TERR}, {'u': [0.34, 1], 'f': [10, 11], **TERR}]}}},
]
facts, moved, lost = {}, [], []
where = {t['id']: (t['x'], t['z']) for f in glob.glob('data/dossier/towers/todo_*.json') for t in load(f)}
tree = STRtree([P[b['id']] for b in ALL])
for f in sorted(glob.glob('data/dossier/towers/*.json')):
    if os.path.basename(f).startswith('todo_'): continue
    try: d = load(f)
    except ValueError as e: print('unreadable, skipped:', f, e); continue
    for k, v in d.items():
        if k.startswith('_') or not isinstance(v, dict): continue
        if k == SPIRE:   # split into two towers (.b, .c) and the car park decks between them
            A, B = SPIRE_FACE; L2 = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2; q = {x: y for x, y in v.items() if x not in ('parts', 'signs', 'name', 'floors')}
            for b in ALL:
                if not b['id'].startswith(SPIRE): continue
                c = P[b['id']].centroid
                if b['h'] >= 45: facts[b['id']] = merge(q, SPIRE_PART[int(((c.x - A[0]) * (B[0] - A[0]) + (c.y - A[1]) * (B[1] - A[1])) / L2 > 0.5)])
                else: facts[b['id']] = {'name': 'RMZ Spire', 'floors': 4, 'sides': {'all': {'sys': 'ribbon', 'col': '#d5d6d2', 'tint': '#1c2226', 'mirror': 0.1, 'spandrel': 1.3}}, 'crown': {'type': 'parapet', 'h': 1.1, 'col': '#d5d6d2'}, 'roof': ['pergola'], 'signs': [], 'evidence': {'name': 'measured', 'h': 'estimated', 'floors': 'counted', 'sides': 'counted'}}
            continue
        if k not in byid:   # footprints are baked again now and then: find the building that stands there now
            hit = [ALL[i] for i in tree.query(Point(where[k]).buffer(6))] if k in where else []
            hit = [b for b in hit if P[b['id']].distance(Point(where[k])) < 6]
            if not hit: lost.append(k); continue
            n = max(hit, key=lambda b: P[b['id']].area)['id']; moved.append((k, n)); k = n
        facts.setdefault(k, v)
def fact(i, depth=0):
    v = facts.get(i)
    if not v: return {}
    fam = v.get('family') or ''
    if fam and fam != i and fam in facts and depth < 3:
        base = {k: q for k, q in fact(fam, depth + 1).items() if k not in ('name', 'seen', 'source', 'h', 'floors')}; v = merge(base, v)
    return v
# iLabs Oval Office (OpenStreetMap w292730757), the glass dome beside the cable bridge. Size, storeys and tents measured in two aerials of 21 Aug 2026, place and turn after the map: research note, "The dome".
DOME = {'at': [573, 654.6], 'axis': 84.5, 'y': 12.2, 'a': 29, 'b': 11.4, 'close': 22.3, 'rings': [0, 3.5, 7, 10.4, 13.9, 17.2, 18.45], 'bays': 33, 'mid': [19.75, 11.9, 5], 'roof': [20.96, 7.5, 3.4],
 'deck': [[593.4, 655], [593.2, 664], [590.6, 673.5], [586.6, 682], [581, 688.6], [574.4, 691.4], [567.6, 690], [563, 684], [560, 674.5], [558.6, 662], [558.4, 650], [559.4, 640], [560.2, 628], [559, 618.5], [556.1, 608.1], [549.8, 598.6], [545, 590.6], [543.6, 584.5], [546.4, 579.6], [552.2, 577.5], [558.4, 584.2], [574.3, 600.8], [579.5, 609.4], [585.8, 620], [589.3, 628.5], [592, 636.3], [593.2, 643.2]],
 'tents': {'from': [580.5, 616.6], 'to': [572, 603.6], 'n': 4, 'reach': 3.4, 'shoulder': 4.1, 'top': 5.6, 'tip': 3.8, 'half': 2.9}, 'doors': [[12, 3.3], [180, 4.4]]}
sel = []
for b in ALL:
    A = P[b['id']].area
    if b.get('lm') or A < 60 or b['id'] == 'w292730757': continue   # the dome is written at the end
    if b['id'] in facts or b['h'] >= 30 or (A >= 1800 and b['use'] in BIG): sel.append(b)
if '--ids' in sys.argv: print('\n'.join(b['id'] for b in sel)); sys.exit()

# --- outlines --------------------------------------------------------------------------------------------------------------
def tidy(b):
    """Outlines traced from the height raster have steps of a pixel; real walls are straight and mostly square."""
    q = P[b['id']]; q = max(q.geoms, key=lambda g: g.area) if isinstance(q, MultiPolygon) else q
    if b['id'][0] == 'g' and len(b['p']) > 4:
        r = q.minimum_rotated_rectangle
        if q.area / r.area > 0.8: q = r.buffer(-(1 - math.sqrt(q.area / r.area)) * math.sqrt(r.area) / 2, join_style=2)
        else: q = q.buffer(2.5, join_style=2).buffer(-5, join_style=2).buffer(2.5, join_style=2).simplify(1.6)
    q = q.simplify(0.12); q = max(q.geoms, key=lambda g: g.area) if isinstance(q, MultiPolygon) else q
    return q if q.is_valid and not q.is_empty and q.area > 40 else P[b['id']]
T = {b['id']: tidy(b) for b in sel}

# --- roads come first ------------------------------------------------------------------------------------------------------
# Every road that wheels use keeps its full mapped width plus KEEP on both sides. Outlines: one traced from a raster (ids g-, v) gives way to a public road always,
# to a service lane if three quarters of the building remain; a surveyed outline (OSM) stays, and the lane it stands on goes on a list (--roads FILE) for the ground's owner.
KEEP = 0.5
roads, decks, water = load('public/world/roads.json')['edges'], load('public/world/decks.json', []), load('public/world/water.json', {})
way = [(LineString([(q[0], q[2]) for q in e['pts']]), {**e, 'i': n}) for n, e in enumerate(roads) if len(e['pts']) > 1 and not e.get('tunnel')]   # layer -1 without a tunnel is an open road in a cutting
rtree = STRtree([w[0] for w in way]); lane = lambda e: e['cls'] in ('service', 'link')
def wheels(area, more=0.0, only=lambda e: True):
    """Corridors of the roads near an area, round at the ends, so that no wedge stays open where two pieces of a road meet at an angle."""
    return [(way[j][0].buffer(way[j][1]['w'] / 2 + KEEP + more), way[j][1]) for j in rtree.query(area.buffer(14 + more)) if way[j][1]['cls'] != 'foot' and only(way[j][1])]
def clear_of(q, more=0.0): return all(not c.intersects(q) for c, _ in wheels(q, more))
clash, trimmed = [], 0
def yielded(q, cs):
    a = q.difference(unary_union(cs).buffer(0.3)).buffer(-1.2, join_style=2).buffer(1.2, join_style=2).intersection(q); a = max(a.geoms, key=lambda g: g.area) if hasattr(a, 'geoms') and len(a.geoms) else a
    a = a.simplify(0.25) if a.geom_type == 'Polygon' else a; return a if a.geom_type == 'Polygon' and a.is_valid and a.area > 40 and all(c.intersection(a).area < 0.6 for c in cs) else None
for b in sel:
    i = b['id']; q = T[i]; hit = [(c, e) for c, e in wheels(q) if c.intersection(q).area > 0.02]
    if not hit: continue
    if i[0] in 'gv':
        pubs = [c for c, e in hit if not lane(e)]; a = yielded(q, pubs) if pubs else q
        if a is not None and a.area < 0.35 * q.area: a = None
        if a is None: clash += [(i, e, q, 'raster outline, public road, would lose too much') for c, e in hit if not lane(e)]; a = q
        full = yielded(a, [c for c, _ in hit]) if any(lane(e) for _, e in hit) else a
        if full is not None and full.area >= 0.75 * q.area: a = full
        else: clash += [(i, e, q, 'raster outline, lane runs through it') for c, e in hit if lane(e)]
        if a is not q: T[i] = a; trimmed += 1
    else: clash += [(i, e, q, 'surveyed outline on a ' + ('lane' if lane(e) else 'public road')) for c, e in hit if way and LineString([(p[0], p[2]) for p in e['pts']]).buffer(e['w'] / 2 - 0.25, cap_style=2).intersects(q)]
rank = {b['id']: b['h'] * math.sqrt(T[b['id']].area) for b in sel}
centre = {i: (q.centroid.x, q.centroid.y) for i, q in T.items()}

# --- families: equal blocks standing together ------------------------------------------------------------------------------
fam = {}
def alike(a, b):
    A, B = T[a['id']], T[b['id']]; d = A.distance(B)
    if a['use'] != b['use'] or a['id'] in fam or d > 160: return False
    same = a.get('name') and a.get('name') == b.get('name')
    return bool(same) or a['use'] == 'apartments' and abs(a['h'] - b['h']) < 0.12 * b['h'] and 0.8 < A.area / B.area < 1.25 and d < 45
for b in sorted(sel, key=lambda b: -rank[b['id']]):
    if b['id'] in fam: continue
    f = facts.get(b['id'], {}).get('family') or b['id']; fam[b['id']] = f; todo = [b]
    while todo:
        c = todo.pop()
        for a in sel:
            if a['id'] not in fam and not facts.get(a['id'], {}).get('family') and alike(a, c): fam[a['id']] = f; todo.append(a)

# --- how buildings of a kind look here -------------------------------------------------------------------------------------
# Kinds of facade seen in the openly licensed photographs under data/raw/photos (HITEC City, Raidurg, Kondapur, Mindspace).
# The same facts put in the kit's terms where the dossier words them as a note (`note`, photographs by iMahesh and others on Commons).
# Heights (`h`) and shapes below that differ from the map data were measured in the panorama of 21 Aug 2026 (iMahesh, CC BY-SA 4.0): its camera was solved from
# the pylons and roof corners (cylinder, 228 m up at 17.43016 N 78.39354 E, about 1 m per pixel at 1 km); see docs/research/towers-render.md. Grade: estimated, +-4 m.
BHOOJA = {'night': {'lit': 0.55}, 'balcony': {'col': '#cbb892'}, 'sides': {'all': {'zones': [{'u': [0.47, 0.53], 'len': [16, 34], 'sys': 'punched', 'win': [1.1, 1.1, 1.2], 'bay': 3, 'stair': True}], 'col': '#e2d4b4', 'trim': '#45403b', 'arch': {'up': 7, 'every': 9, 'tint': '#2c4658', 'col': '#cfae84'}}}}   # tall blue strips under round arches, small arches below each cornice: Perspective_view_of_My_Home_Bhooja.jpg (Commons)
# My Home Abhra. Read off street frames of KartaView (3322917 no. 105 to 116 from the start of the ride, 3277305 no. 130 to 147 from the other side, Dec 2020 / 2021) and the panorama of Aug 2026.
# Counted or measured (+-1 m): corner tower on the road, its window columns, first shaft, both beams, the stair in the middle of the north-east wall, raised roofs with red tiles, three towers on the south-east. Guess: the same rhythm repeated along the rest of the 172 m, south-west wall, courtyard.
CREAM, PALE, SAND = '#e9dcc0', '#f1e8d2', '#dcc482'
W, L, Z = 'w', 'l', 's'
_ne = [[2.6, 2, W], [6.8, 2, W], [10.2, 0.7, Z], [14.2, 2, W], [19.4, 2, W], [23.7, 1.9, W], [28.8, 2.8, L]]
ABHRA = {
 'sides': {
  'all': {'sys': 'punched', 'glass': 'grey', 'mirror': 0.3, 'bay': 3.6, 'floor': 3.3, 'col': CREAM, 'trim': PALE, 'surround': PALE, 'win': [2.1, 1.5, 0.85], 'ac': 0.04, 'wash': 0.16, 'zones': None,
          'bands': [{'from': 14, 'to': 14, 'h': 0.4, 'deep': 0.22, 'col': PALE}, {'from': 10, 'to': 10, 'h': 0.7, 'deep': 0.3, 'col': PALE}, {'from': 5, 'to': 5, 'h': 0.7, 'deep': 0.3, 'col': PALE}]},
  'northeast': {'cols': _ne + [[-p, w, k] for p, w, k in _ne], 'zones': [{'u': [0.478, 0.522], 'sys': 'curtain', 'tint': '#38424a', 'mirror': 0.35, 'bay': 1.0, 'mullion': 'grid', 'trim': PALE, 'spandrel': 0.5, 'd': -0.25, 'stair': True}],
                'boxes': [{'u': [0.36, 0.64], 'f': [1, 5], 'sys': 'punched', 'col': SAND, 'd': 0.12}]},
  'northwest': {'cols': [[1.5, 2.1, W], [5.2, 2.9, L], [9.2, 2.4, W], [12.2, 0.7, Z], [14.9, 2, W]], 'boxes': [{'u': [0, 1], 'f': [1, 5], 'sys': 'punched', 'col': SAND, 'd': 0}]},
  'southeast': {'cols': [[2.4, 1.7, W], [6.9, 3.2, L], [10.8, 2.4, W], [14.6, 2, W]]},
  'southwest': {'cols': _ne + [[-p, w, k] for p, w, k in _ne]}},
 'parts': [{'side': 'northwest', 'i': 0, 'cols': [[2.5, 2.4, W], [4.9, 0.6, Z], [7.3, 0.6, Z], [10.4, 2.3, W], [14.3, 2.2, W]], 'boxes': [{'u': [0.92, 1], 'f': [1, 5], 'sys': 'punched', 'col': SAND, 'd': 0}]},
           {'side': 'northwest', 'i': 7, 'cols': [[-2.5, 2.4, W], [-4.9, 0.6, Z], [-7.3, 0.6, Z], [-10.4, 2.3, W], [-14, 1.8, W]]},
           {'side': 'southeast', 'i': 2, 'cols': [[3.1, 1.7, W], [8.4, 3.3, L], [12.5, 2.6, W]]}],
 'shafts': [{'side': 'northwest', 'at': [[round(19.7 + 22.4 * i, 1), 5.4] for i in range(7)], 'deep': 9, 'min': 100}, {'side': 'southeast', 'at': [[19.6, 4.4], [37, 4.4]], 'deep': 9, 'min': 50}],
 'shaft': {'wall': {'sys': 'punched', 'win': [0.8, 1.1, 1.1], 'bay': 3.4, 'col': '#dccdae', 'surround': None, 'zones': None, 'ac': 0.12}, 'beams': [{'f': 10, 'h': 1.2}, {'f': 5, 'h': 0.9}], 'pier': 0.75, 'col': PALE},
 'pavilions': [{'side': 'northeast', 'at': [4.6, 20, 36, 52, 67.2], 'w': 6, 'min': 60}, {'side': 'northwest', 'at': [round(26.4 + 22.4 * i, 1) for i in range(6)], 'w': 7, 'min': 100}, {'side': 'southeast', 'at': [26, 43.6], 'w': 7.6, 'min': 50}, {'side': 'southwest', 'at': [20, 48], 'w': 6, 'min': 60}],
 'crown': {'type': 'parapet', 'h': 1.2, 'col': PALE, 'caps': None}, 'balcony': None, 'roof': ['lift', 'tank', 'solar', 'mast'], 'night': {'lit': 0.5}, 'site': {'col': '#d8c48e'}}
# Heights that the building data now has itself, from the same sources; the dossier's own number counts from other ground.
OWN_HEIGHT = {'g-17_763', 'w356275178', 'w68879527', 'w68883415', 'g-2166_-78', 'g-871_1154', 'w543748698', 'w68876742', 'w747204274'}
# Orion, data centre of the tech park. Its south-east side in aerial_2026_08_21_full.jpg (Commons, iMahesh, CC BY-SA 4.0), camera solved from the cable bridge (research note, "The dome").
# Measured, +-10 %: three parts from the left: tan slab 14.4 m, recess 23.8 m wide and 17 m deep (its shadow), right part 19.8 m and one storey lower; storeys 7.2 m with one small window each;
# pale ribs 0.85 m wide, fields about 7.3 m; plant on the roof along the wall. Guess: how far the ribs stand out, plant depths, the same ribs on the three other sides, no photo shows the road side.
_o = lambda a, t: [round(252.2 + 0.631 * a - 0.811 * t, 1), round(448.9 - 0.776 * a - 0.586 * t, 1)]
RIB, _S, _E, _N, _W = '#e4e4e5', [252.2, 448.9], [288.8, 403.9], [242.6, 371.8], [206.2, 415.7]
RIBS = {'every': 1, 'w': 0.85, 'deep': 0.45, 'col': RIB}; ROWS = {'every': 1, 'h': 0.8, 'deep': 0.4, 'col': RIB}
ORION = {'h': 65, 'floors': 9, 'ground': {'h': 7.2, 'recess': None, 'face': 'panel'}, 'over': [_S, _o(14.4, 0), _o(14.4, 17), _o(38.2, 17), _o(38.2, 0), _E, _N, _W],
 'shape': [{'from': 0.88, 'to': 1, 'inset': 0, 'p': [_S, _o(14.4, 0), _o(14.4, 17), _o(58.6, 17), _N, _W]}], 'crown': {'type': 'parapet', 'h': 1.4, 'col': '#d5d8d8'}, 'roof': [],
 'rig': {'heading': 131, 'items': [{'kind': 'deck', 'at': _o(20.4, 26), 'w': 23, 'd': 16, 'h': 4.5, 'n': 12}, {'kind': 'flues', 'at': _o(45.3, 3.4), 'w': 10.2, 'd': 2.6, 'h': 20, 'low': 7.6, 'n': 10}, {'kind': 'tank', 'at': _o(53, 26), 'w': 5, 'd': 5, 'h': 12}, {'kind': 'room', 'at': _o(10.4, 45), 'w': 10, 'd': 7, 'h': 9}]},
 'sides': {'all': {'bay': 7.3, 'floor': 7.2, 'col': '#bfc0c4', 'fins': RIBS, 'cornice': ROWS},
  'southeast': {'zones': [{'u': [0, 1], 'len': [13, 16], 'sys': 'panel', 'col': '#b3a996'},
   {'u': [0, 1], 'len': [22, 27], 'sys': 'panel', 'bay': 24, 'win': [1.1, 1.2, 5.3], 'cols': [[14.5, 1.1, 's']], 'fins': {**RIBS, 'at': [0, 0.33, 0.68, 1]}, 'cornice': ROWS},
   {'u': [0, 0.24], 'len': [18.5, 21.5], 'sys': 'panel', 'col': '#c4c0b8', 'd': 0.5}, {'u': [0.24, 1], 'len': [18.5, 21.5], 'sys': 'panel', 'fins': {**RIBS, 'at': [0.03, 0.32, 1]}, 'cornice': ROWS}]}},
 'evidence': {'floors': 'counted', 'sides': 'estimated'}}
PATCH = {
 # Western Pearl, picture 41: the short glass wall in the east leans outwards; by how much is estimated.
 'w846889810': {'lean': [{'to': 'east', 'by': 3.5, 'keep': 'foot'}]},
 **{f'w8202063{n}': BHOOJA for n in (32, 34, 35, 36, 37, 38, 39)},
 'w68876742': {'h': 20, 'floors': 5, 'roof': ['solar', 'lift'], 'crown': {'type': 'parapet', 'h': 1.2, 'col': '#eef0f0'}},
 'w68879527': ORION,
 'w68875336': {'crown': {'type': 'parapet', 'h': 3, 'col': '#e8eaea'}, 'sides': {'southeast': {'zones': [{'u': [0, 0.05], 'sys': 'curtain', 'tint': '#2f5f6c', 'bay': 1.5, 'mullion': 'grid', 'd': -0.4}, {'u': [0.64, 0.8], 'sys': 'curtain', 'glass': 'darkblue', 'tint': '#1f2d38', 'bay': 1.5, 'mullion': 'horizontal', 'd': -2.2}], 'boxes': [{'u': [0.05, 0.64], 'f': [11, 12], 'sys': 'curtain', 'tint': '#2f5f6c', 'bay': 1.5, 'mullion': 'horizontal', 'd': -0.6}]}}},
 'w747200716': {'crown': {'type': 'parapet', 'h': 1.6, 'col': '#c3c8ca'}}, 'w68875332': {'crown': {'type': 'parapet', 'h': 1.4, 'col': '#dfe2e2'}},
 'w940530591': {'floors': 30},   # 127 m in the panorama of August 2026; the 25 floors of the dossier belong to the published 105 m
 'w1586368262': {'floors': 20, 'sides': {'northeast': {'bands': [{'from': 14, 'to': 15, 'col': '#eef0ee', 'h': 0.5, 'deep': 0.6}], 'zones': [{'u': [0.28, 0.62], 'sys': 'panel', 'col': '#d5d6d4', 'win': [2, 2, 0.5], 'd': 0.4}]}}},
 'w68907601': {'sides': {'all': {'sys': 'punched', 'bay': 3.2, 'win': [1.0, 2.7, 0.5], 'col': '#a9b0b3', 'trim': '#c9cdcf', 'glass': 'grey', 'tint': '#2e4148'}, 'east': {'sys': 'curtain', 'glass': 'bluegreen', 'tint': '#23505a', 'mirror': 0.55, 'bay': 1.5, 'mullion': 'grid', 'col': '#eceeee', 'zones': [{'u': u, 'sys': 'panel', 'col': '#eceeee', 'd': 0.6} for u in ([0.12, 0.2], [0.34, 0.44], [0.62, 0.7], [0.9, 1])]}}, 'crown': {'type': 'frame', 'h': 5, 'col': '#eceeee'}},
 'w558351783': ABHRA,
 'w51327327': {'sides': {'all': {'col': '#eef0f0', 'wrap': True}}, 'shape': [{'from': 0.55, 'to': 0.7, 'inset': 0, 'cut': [123, 0.24]}, {'from': 0.7, 'to': 0.85, 'inset': 0, 'cut': [123, 0.46]}, {'from': 0.85, 'to': 1, 'inset': 0, 'cut': [123, 0.68]}], 'corner': 'round', 'cornerSize': 7, 'roof': ['lift', 'chiller', 'tank'], 'signs': [{'text': 'RED HEALTH', 'side': 'northwest', 'at': 'top', 'col': '#d23b3b', 'h': 1.6, 'lit': True}, {'text': 'ILABS', 'at': 'gate'}]},
 'w747204274': {'sides': {'all': {'win': [1.4, 0.9, 1.4], 'slash': [{'foot': [0.33, 0.54], 'top': [0.14, 0.38], 'tint': '#294f73'}, {'foot': [0.62, 0.97], 'top': [0.95, 0.99], 'tint': '#294f73'}]}, 'west': {'slash': [{'foot': [0.35, 0.44], 'top': [0.22, 0.6], 'tint': '#294f73'}], 'zones': [{'u': [0.62, 0.72], 'sys': 'panel', 'col': '#3a3e43', 'd': 0.12}], 'boxes': [{'u': [0.72, 1], 'f': [3, 10], **SANALI_BOX}, {'u': [0.74, 0.98], 'f': [10, 12], 'sys': 'punched', 'win': [2, 0.9, 1.5], 'cols': [[30, 7, 'w']]}, {'u': [0.01, 0.21], 'f': [2, 6], 'sys': 'punched', 'win': [2, 0.9, 1.5], 'cols': [[3.9, 5.8, 'w']]}]}, 'south': {'zones': None, 'boxes': [{'u': [0, 0.24], 'f': [3, 10], **SANALI_BOX}]}}, 'h': 60, 'crown': {'type': 'slope', 'h': 5, 'to': 45}, 'signs': [{'text': 'SANALI', 'side': 'east', 'at': 'roof', 'col': '#ffffff', 'h': 3, 'lit': True}, {'text': 'SANALI SPAZIO', 'side': 'west', 'at': 'top', 'u': 0.858, 'col': '#e8eaec', 'h': 0.9, 'lit': True}, {'text': '', 'side': 'west', 'at': 'stack', 'u': 0.67, 'h': 3.2}]},
 'g-902_1274': {'sides': {'all': {'weave': {'every': 9, 'w': 0.5, 'col': '#f1f1ef'}}}},
 'g-887_1208': {'sides': {'all': {'weave': {'every': 9, 'w': 0.5, 'col': '#f1f1ef'}}}},
# Raidurg: `pattern`, `parts` and `note` of the dossier in the kit's terms. Counted there: which floors, which end. Guessed here: depths of recesses, exact ends of boxes.
 'w499025233': {'use': 'hotel', 'over': ITC_OVER, 'sides': {'southeast': {'sys': 'ribbon', 'bay': 1.3, 'spandrel': 1.25, 'tint': '#5a3d31', 'crates': None, 'zones': [{'u': [0, 0.05], 'sys': 'panel', 'd': 0.1}, {'u': [0.93, 1], 'sys': 'panel', 'd': 0.1}], 'boxes': [{'u': [a, b], 'f': [c, d], 'sys': 'curtain', 'tint': '#64807a', 'mirror': 0.35, 'bay': 1.5, 'spandrel': 0.5, 'fins': None, 'd': 0.45, 'frame': {'w': 0.4, 'deep': 0.4, 'col': '#cfb48c'}} for a, b, c, d in ITC_BOX]}, 'all': {'col': '#cbae85', 'win': [3.5, 2.4, 0.35], 'crates': {'share': 0.62, 'deep': 0.5, 'w': 0.3, 'col': '#cfb48c'}}, 'south': {'sys': 'ribbon', 'glass': 'bronze', 'tint': '#5a4032', 'spandrel': 1.5, 'col': '#8a6a4c', 'crates': None, 'frame': None, 'fins': {'dir': 'h', 'deep': 0.6, 'w': 0.2, 'col': '#a5805a'}}, 'north': {'crates': None, 'win': [0.95, 2.1, 0.8], 'bay': 3.4, 'glass': 'grey', 'tint': '#5f7378', 'col': '#c7a980', 'frame': None, 'zones': None, 'boxes': [{'u': [0.2, 0.84], 'f': [11, 12], 'sys': 'curtain', 'tint': '#5b4a3c', 'mirror': 0.2, 'fins': None, 'd': -3, 'open': True, 'edge': '#c7a980'}]}}, 'lean': [{'to': 'southwest', 'by': 5, 'span': 50, 'keep': 'foot'}, {'to': 'northeast', 'by': 6.4, 'span': 53, 'keep': 'foot'}], 'signs': [{'text': 'ITC KOHENUR', 'side': 'southeast', 'at': 'top', 'u': 0.8, 'col': '#4a3a30', 'h': 2.0, 'lit': True}], 'night': {'lit': 0.5}},
 'w1273264873': {'sides': {'all': {'fins': STAG}, 'southeast': {'fins': STAG, 'zones': None, 'boxes': [{'u': [0.45, 1], 'f': [1, 16], **NEXBOX}, {'u': [0.45, 1], 'f': [16, 18], **SKY}]}, 'northeast': {'fins': STAG, 'zones': None, 'boxes': [{'u': [0, 0.46], 'f': [1, 16], **NEXBOX}, {'u': [0, 0.46], 'f': [16, 18], **SKY}]}}, 'lean': [{'to': 'southwest', 'by': 3.6, 'upto': 0.27}]},
 'w1273264872': {'sides': {'all': {'fins': STAG}, 'southeast': {'fins': STAG, 'zones': None, 'boxes': [{'u': [0, 0.56], 'f': [1, 16], **NEXBOX}, {'u': [0, 0.56], 'f': [16, 18], **SKY}]}, 'southwest': {'fins': STAG, 'boxes': [{'u': [0.54, 1], 'f': [1, 16], **NEXBOX}, {'u': [0.54, 1], 'f': [16, 18], **SKY}]}}, 'lean': [{'to': 'northeast', 'by': 6, 'upto': 0.3}]},
 'g-17_763': {'sides': {'all': {'fins': STAG}}},
 'w1496345307': {'sides': {'southeast': {'boxes': [{'u': [0, 0.39], 'f': [8, 10], **DARK}, {'u': [0, 0.39], 'f': [4, 6], **DARK}]}, 'southwest': {'boxes': [{'u': [0.02, 0.3], 'f': [2, 5], **RACK}, {'u': [0.36, 0.66], 'f': [3, 7], **RACK}, {'u': [0.7, 0.97], 'f': [1, 5], **RACK}, {'u': [0.12, 0.44], 'f': [7, 11], **RACK}, {'u': [0.52, 0.86], 'f': [9, 12], **RACK}]}}},
 'w1160420176': {'sides': {'northeast': {'boxes': [{'u': [0, 0.2], 'f': f, **DARK} for f in ([11, 12], [8, 9], [4, 5])]}}},
 'g-871_1154': {'sides': {'west': {'boxes': [{'u': [0.2, 0.8], 'f': [9, 10], 'd': -1.2, 'sys': 'curtain', 'tint': '#1d2a3a', 'mirror': 0.4, 'frame': {'w': 0.5, 'deep': 0.5, 'col': '#eef0f0'}}, {'u': [0.3, 0.7], 'f': [5, 8], 'd': -1.2, 'sys': 'curtain', 'tint': '#1d2a3a', 'mirror': 0.4, 'frame': {'w': 0.5, 'deep': 0.5, 'col': '#eef0f0'}, 'bands': [{'from': 6, 'to': 7, 'col': '#eef0f0', 'h': 0.5, 'deep': 1.5}]}]}}},
 'g-2166_-78': {'sides': {q: {'boxes': [{'u': u, 'f': [f, f + 1], 'd': -3, 'sys': 'panel', 'col': '#8f8b83'} for f in (4, 8, 12, 16) for u in ([0.27, 0.37], [0.63, 0.73])]} for q in ('north', 'south')}},
 'w356275178': {'sides': {'east': {'zones': None, 'boxes': [{'u': u, 'f': f, 'sys': 'curtain', 'glass': 'bluegreen', 'tint': '#2c4a52', 'bay': 1.5, 'mullion': 'grid', 'd': 0.3, **x} for u, f, x in (([0.22, 0.82], [1, 5], {'fins': {'every': 1, 'deep': 0.35, 'w': 0.12, 'col': '#eceeec'}}), ([0.25, 0.8], [5, 7], {}), ([0.29, 0.76], [7, 9], {}), ([0.33, 0.72], [9, 12], {}))]}}},
 'w940530592': {'sides': {'all': {'fins': {'dir': 'h', 'deep': 0.45, 'n': 4, 'col': '#d5dadb'}, 'bands': []}}},
 'w1496345299': {'net': '#2f9a78'}, 'w1496345298': {'net': '#2f9a78'}, 'g8_1984': {'net': '#2f9a78'},
 'w356020342': {'podium': {'floors': 2, 'use': 'retail', 'face': 'panel', 'col': '#8a5a48', 'grow': 0}, 'sides': {'all': {'sys': 'punched', 'bay': 1.9, 'win': [1.05, 3.3, 0.35], 'mirror': 0.4, 'tint': '#27323a', 'col': '#e8e6de', 'trim': '#c9c5ba', 'fins': None}}},   # white screen of tall slits over a brown base, panorama x 1488 to 1539
 'w68883415': {'sides': {'all': {'sys': 'curtain', 'bay': 3, 'mullion': 'none', 'fins': {'every': 1, 'deep': 1.3, 'col': '#a05c46', 'w': 1.5}}}},
 'w36776806': {'sides': {'all': {'sys': 'ribbon', 'spandrel': 1.7, 'trim': '#8d9396', 'bands': []}}},
 'w68883439': {'sides': {'all': {'win': [0.9, 0.9, 1.6]}, 'south': {'win': [0.9, 0.9, 1.6], 'zones': [{'u': [0.44, 0.58], 'sys': 'panel', 'col': '#c99a4b', 'd': -1.2}]}}},
}
# Facades of towers the dossier does not know, read off the same panorama (1.5 to 1.9 km away, so colours, piers and storey groups only). At its edges the picture is
# stretched: things stand 45 px further left at x 140 and 57 px further right at x 1456 than the cylinder says; matched by height, order and shape.
def piers(col, *u): return [{'u': list(q), 'sys': 'panel', 'col': col, 'd': 0.5} for q in u]
W3 = {'every': 4, 'h': 1.6, 'deep': 0.6, 'col': '#eef0ef'}; SLAT = {'sys': 'ribbon', 'spandrel': 2.2, 'bay': 1.5, 'col': '#e9e5d9', 'd': 0.2}
PANO = {
 'w1299545984': {'floors': 27, 'podium': {'floors': 9, 'use': 'parking', 'face': 'open', 'col': '#e6e2d6', 'grow': 0}, 'sides': {'all': {'sys': 'curtain', 'glass': 'darkblue', 'tint': '#2b3a47', 'mirror': 0.5, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'horizontal', 'trim': '#cfd3d5', 'cornice': W3, 'zones': piers('#cfd3d6', [0, 0.07], [0.42, 0.67], [0.92, 1])}, 'southeast': {'zones': piers('#d9dcdd', [0, 0.06], [0.48, 0.58], [0.95, 1]) + [{'u': [0.24, 0.48], **SLAT}, {'u': [0.58, 0.78], **SLAT}]}, 'east': {'zones': piers('#d9dcdd', [0, 0.06], [0.48, 0.58], [0.95, 1]) + [{'u': [0.24, 0.48], **SLAT}, {'u': [0.58, 0.78], **SLAT}]}}, 'crown': {'type': 'parapet', 'h': 3, 'col': '#d9dcdd'}, 'roof': ['lift', 'chiller', 'cooling', 'tank'], 'signs': [{'text': 'ORION', 'at': 'top', 'col': '#cf3a48', 'h': 2.6, 'lit': True}]},
 'w630932401': {'podium': {'floors': 5, 'use': 'parking', 'face': 'open', 'col': '#c6cacc', 'grow': 0}, 'sides': {'all': {'sys': 'ribbon', 'glass': 'grey', 'tint': '#37424a', 'bay': 1.5, 'spandrel': 2.1, 'col': '#c2c7ca', 'trim': '#e6e7e4', 'zones': piers('#e8e7e1', [0, 0.09]) + [{'u': [0.09, 0.2], 'sys': 'curtain', 'glass': 'black', 'tint': '#232c33', 'bay': 1.5, 'd': -0.8}]}}, 'crown': {'type': 'parapet', 'h': 1.8, 'col': '#dcdfdf'}, 'roof': ['lift', 'chiller', 'tank']},
 'w630932400': {'podium': {'floors': 4, 'use': 'parking', 'face': 'open', 'col': '#bfc4c6', 'grow': 0}, 'sides': {'all': {'sys': 'ribbon', 'glass': 'grey', 'tint': '#37424a', 'bay': 1.5, 'spandrel': 2.2, 'col': '#b9bfc3', 'trim': '#dfe1e0', 'zones': piers('#c9cdd0', [0, 0.12], [0.44, 0.56])}}, 'crown': {'type': 'frame', 'h': 3.4, 'col': '#dcdfdf'}, 'roof': ['lift', 'chiller', 'cooling']},
 # building ground west of T-Works: a tall bare frame with two tower cranes, partly glazed low down, and a low frame with green nets beside it (photo x 780 to 925)
 'g-482_43': {'sides': {'all': {'sys': 'frame', 'col': '#9d9488', 'bay': 6, 'floor': 4.4}}, 'crown': {'type': 'flat'}, 'state': 'construction', 'clad': 0, 'net': '#2f7a55', 'night': {'lit': 0.02}, 'site': {'wall': True, 'kind': 'sheet'}},
 'g-5_-659': {'sides': {'all': {'sys': 'curtain', 'glass': 'black', 'tint': '#2a3d42', 'mirror': 0.6, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'grid', 'trim': '#59666b', 'vary': {'share': 0.06, 'col': '#8fa0a4'}}}, 'crown': {'type': 'parapet', 'h': 1.6, 'col': '#59666b'}},
}
for q in PANO.values(): q['evidence'] = {'sides': 'estimated'}
# Kondapur, read off street frames of KartaView (CC BY-SA 4.0, for measuring only; data/raw/photos/towers-kondapur/kartaview). Which outline stands behind which facade was checked by laying
# the outlines over the frames. Seen: the walls towards the road. The same description on the other walls is a guess, and so are the depths of recesses.
WHITE_ACP, ASH = '#e0e1db', '#6d6c69'
BLUE_BAY = {'sys': 'curtain', 'glass': 'blue', 'tint': '#2f7ba8', 'mirror': 0.45, 'bay': 1.8, 'mullion': 'horizontal', 'spandrel': 0.5, 'd': 0.4, 'fins': {'dir': 'h', 'deep': 0.45, 'w': 0.1, 'col': '#dfe3e2'}, 'len': [18, 30]}
TCS_WIN = {'sys': 'punched', 'win': [2.1, 2.3, 1.0], 'cols': [[6.8, 2.1, W], [-6.8, 2.1, W]], 'glass': 'blue', 'tint': '#3379a6', 'len': [18, 30]}
IVY, IVY_RED = '#efece1', '#8c3c39'
_ivy = [[17.6, 1.9, W], [30.8, 1.9, W], [11, 0.8, Z], [40, 0.8, Z], [20.9, 0.9, W], [34.9, 0.9, W]]
def ivy(a, b, **x): return {'u': [a, b], 'len': [40, 70], **x}
IVY_LEAGUE = {'name': 'Prestige Ivy League', 'use': 'apartments', 'floors': 16, 'ground': {'h': 4.2}, 'balcony': {'every': 1, 'deep': 1.5, 'rail': 'bars', 'col': IVY}, 'sides': {'all': {'sys': 'balcony', 'bay': 4.2, 'col': IVY, 'trim': '#d9d4c6', 'win': [1.7, 1.4, 0.9], 'ac': 0.1, 'wash': 0.3,
  'zones': [ivy(0, 0.19, sys='balcony'), ivy(0.19, 0.27, sys='punched', cols=_ivy), ivy(0.27, 0.39, sys='punched', cols=_ivy, col=IVY_RED, surround='#efece1', d=0.35), ivy(0.39, 0.425, sys='punched', cols=_ivy, col='#d3cdbd', d=-1.4), ivy(0.425, 0.55, sys='balcony'),
            ivy(0.55, 0.65, sys='punched', cols=_ivy, col=IVY_RED, surround='#efece1', d=0.35), ivy(0.65, 0.705, sys='punched', cols=_ivy, col='#d3cdbd', d=-1.4), ivy(0.705, 0.805, sys='punched', cols=_ivy), ivy(0.805, 1, sys='balcony')]}},
  'crown': {'type': 'parapet', 'h': 1.6, 'col': '#8c3c39'}, 'roof': ['lift', 'tank', 'solar', 'dish'], 'signs': [], 'night': {'lit': 0.5}, 'evidence': {'sides': 'counted', 'floors': 'estimated'}}
SLABS = {'name': '', 'use': 'it', 'podium': {'floors': 5, 'use': 'lobby', 'face': 'panel', 'col': ASH, 'grow': 0}, 'sides': {'all': {'sys': 'curtain', 'glass': 'blue', 'tint': '#3d5f79', 'mirror': 0.5, 'bay': 1.5, 'spandrel': 1.1, 'mullion': 'grid', 'trim': '#5d6d78', 'vary': {'share': 0.3, 'col': '#9d9486'},
  'zones': [{'u': [0, 0.03], 'sys': 'panel', 'col': '#cdbfaa', 'd': 0.6, 'len': [100, 400]}, {'u': [0.2, 0.225], 'sys': 'panel', 'col': '#cdbfaa', 'd': 0.6, 'len': [100, 400]}, {'u': [0.225, 0.27], 'sys': 'louvre', 'col': '#565d62', 'd': 0.2, 'len': [100, 400]}, {'u': [0.5, 0.525], 'sys': 'panel', 'col': '#cdbfaa', 'd': 0.6, 'len': [100, 400]},
            {'u': [0.525, 0.57], 'sys': 'louvre', 'col': '#565d62', 'd': 0.2, 'len': [100, 400]}, {'u': [0.83, 0.88], 'sys': 'louvre', 'col': '#565d62', 'd': 0.2, 'len': [100, 400]}, {'u': [0.95, 1], 'sys': 'panel', 'col': '#cdbfaa', 'd': 0.6, 'len': [100, 400]}, {'u': [0, 0.09], 'sys': 'panel', 'col': '#cdbfaa', 'd': 0.4, 'len': [30, 60]}]}},
  'crown': {'type': 'parapet', 'h': 2.6, 'col': '#cdbfaa'}, 'roof': ['lift', 'chiller', 'cooling', 'mast'], 'signs': [], 'evidence': {'sides': 'counted'}}
# Aparna Technopolis after the owner's picture 41 (docs/research/apple-views.md): black glass, a shaft of grey stone on the ends, stepped roof with plant. Floors are not counted.
_apar = lambda f: [[round(-1406.3 + 89.8 * f, 1), round(-2286.2 - 186.6 * f, 1)], [round(-1371.2 + 90 * f, 1), round(-2271.5 - 185.4 * f, 1)], [-1281.2, -2456.9], [-1316.5, -2472.8]]   # the outline north of share f of its length
APARNA = {**SLABS, 'name': 'Aparna Technopolis', 'sides': {'all': {'sys': 'curtain', 'glass': 'darkblue', 'tint': '#171c20', 'mirror': 0.4, 'bay': 1.5, 'spandrel': 1.1, 'mullion': 'grid', 'trim': '#2a3034', 'vary': {'share': 0.15, 'col': '#4a5054'},
  'zones': [{'u': [0, 0.03], 'sys': 'panel', 'col': '#8f8f8d', 'd': 0.6, 'len': [100, 400]}, {'u': [0.97, 1], 'sys': 'panel', 'col': '#8f8f8d', 'd': 0.6, 'len': [100, 400]}, {'u': [0.36, 0.56], 'sys': 'panel', 'col': '#8f8f8d', 'd': 0.6, 'len': [30, 99]}]}}, 'crown': {'type': 'parapet', 'h': 2.6, 'col': '#3a3f42'},
  # The roof rises towards the north in two steps, seen in picture 41; places (+-10 m) and step heights (one storey each) are estimated from it. The light sheet-clad plant house stands on the highest part.
  'shape': [{'from': 0.905, 'to': 0.953, 'inset': 0, 'p': _apar(0.5)}, {'from': 0.953, 'to': 1, 'inset': 0, 'p': _apar(0.7)}],
  'rig': {'heading': 26, 'items': [{'kind': 'room', 'at': [-1318.5, -2424], 'w': 12, 'd': 24, 'h': 5.5}]}, 'evidence': {'name': 'measured', 'sides': 'estimated', 'shape': 'estimated'}}
def bay24(a, b, **x): return {'u': [a, b], 'len': [24, 60], **x}
_rd = [[4.0, 1.9, W], [14.6, 1.6, W], [20.2, 1.8, W], [-4.2, 1.9, W]]
RED_DARK = {'use': 'apartments', 'balcony': {'every': 1, 'deep': 1.4, 'rail': 'wall', 'col': '#f1efe8'}, 'sides': {'all': {'sys': 'balcony', 'bay': 3.9, 'col': '#e3ded2', 'trim': '#f1eee6', 'win': [1.4, 1.4, 0.9], 'surround': '#f3f0e8', 'ac': 0.12, 'wash': 0.25, 'cornice': {'every': 4, 'h': 0.5, 'deep': 0.35, 'col': '#f1eee6'}},
  'northwest': {'zones': [bay24(0, 0.3, sys='punched', cols=_rd, col='#dcd8cb'), bay24(0.3, 0.48, sys='punched', cols=_rd, col='#2f3348', d=-1.2), bay24(0.48, 0.52, sys='panel', col='#efece3', d=0.9), bay24(0.52, 0.6, sys='punched', cols=_rd, col='#e3ded2'), bay24(0.6, 0.82, sys='balcony'), bay24(0.82, 0.95, sys='punched', cols=_rd, col='#9b4136', surround=None), bay24(0.95, 1, sys='panel', col='#efece3', d=0.9)]}},
  'crown': {'type': 'frame', 'h': 3.4, 'col': '#efece3'}, 'roof': ['lift', 'tank', 'solar', 'dish'], 'night': {'lit': 0.5}, 'evidence': {'sides': 'counted'}}
CREAM_ROW = {'use': 'apartments', 'balcony': {'every': 1, 'deep': 1.7, 'rail': 'bars', 'col': '#c3b296'}, 'sides': {'all': {'sys': 'balcony', 'bay': 3.7, 'col': '#e9e7df', 'trim': '#57524b', 'win': [1.2, 1.35, 0.9], 'surround': None, 'arch': None, 'cornice': None, 'ac': 0.1, 'wash': 0.35, 'boxes': [{'u': [0, 1], 'f': [1, 6], 'sys': 'balcony', 'col': '#b9a78c', 'd': 0}]}},
  'crown': {'type': 'frame', 'h': 3.6, 'col': '#e4dfd2'}, 'roof': ['lift', 'tank', 'solar', 'pergola'], 'night': {'lit': 0.5}, 'evidence': {'sides': 'counted'}}
KONDAPUR = {
 # Three grey storeys, then ribbons of blue glass in white panels at the corners; in the middle of each wall two glass bays with ledges and a grey strip with rings (frames 10087193 no. 72 and 79, October 2024).
 'w613451639': {'name': 'TCS Kohinoor Park', 'floors': 14, 'ground': {'h': 4.6, 'face': 'glass'}, 'sides': {'all': {'sys': 'ribbon', 'glass': 'blue', 'tint': '#3379a6', 'mirror': 0.4, 'bay': 1.4, 'spandrel': 1.75, 'col': WHITE_ACP, 'trim': '#b9bcb8',
    'zones': [{'u': [0.04, 0.18], **BLUE_BAY}, {'u': [0.18, 0.425], **TCS_WIN}, {'u': [0.425, 0.575], 'sys': 'panel', 'col': '#82837f', 'd': 0.25, 'win': [2, 2, 0.5], 'rings': {'r': 1.35, 'col': '#d8d9d4'}, 'len': [18, 30]}, {'u': [0.575, 0.82], **TCS_WIN}, {'u': [0.82, 0.96], **BLUE_BAY}],
    'boxes': [{'u': [0, 1], 'f': [1, 4], 'sys': 'ribbon', 'glass': 'bluegreen', 'tint': '#2b6675', 'col': ASH, 'spandrel': 1.9, 'cols': None, 'd': 0}]}},
    'crown': {'type': 'screen', 'h': 4, 'col': '#a4a9ab'}, 'roof': ['chiller', 'lift', 'cooling', 'mast'], 'signs': [{'text': 'TATA CONSULTANCY SERVICES', 'side': 'west', 'at': 'top', 'col': '#2c4a8c', 'h': 1.05, 'lit': True}], 'evidence': {'sides': 'counted', 'signs': 'counted', 'floors': 'estimated'}},
 # Patchwork of grey and beige panels, windows scattered, white lines every four floors with the wall stepping back above each, two perforated strips, open galleries between them (same frames).
 'w776432080': {'name': 'Krishe Emerald', 'floors': 15, 'ground': {'h': 6, 'face': 'glass'}, 'shape': [{'from': 0.38, 'to': 0.62, 'inset': 0.6}, {'from': 0.62, 'to': 0.86, 'inset': 1.2}, {'from': 0.86, 'to': 1, 'inset': 1.9}],
    'sides': {'all': {'sys': 'punched', 'glass': 'grey', 'tint': '#5f7d90', 'mirror': 0.4, 'bay': 3.3, 'win': [1.25, 2.2, 0.8], 'col': '#a39b8e', 'trim': '#e3e5e2', 'surround': '#dfe2df', 'scatter': {'skip': 0.36, 'share': 0.42, 'cols': ['#8b8479', '#b8b1a3', '#98948c']}, 'bands': [{'from': 2, 'to': 2, 'h': 1.3, 'deep': 0.55, 'col': '#e6e8e5'}, {'from': 6, 'to': 6, 'h': 0.35, 'deep': 0.35, 'col': '#e3e5e2'}, {'from': 10, 'to': 10, 'h': 0.35, 'deep': 0.35, 'col': '#e3e5e2'}, {'from': 13, 'to': 13, 'h': 0.35, 'deep': 0.35, 'col': '#e3e5e2'}],
      'boxes': [{'u': [0, 0.2], 'f': [7, 8], 'sys': 'curtain', 'tint': '#5f8597', 'mirror': 0.35, 'bay': 1.5, 'd': 1.1, 'frame': {'w': 0.5, 'deep': 0.3, 'col': '#eceeeb'}, 'len': [20, 60]}, {'u': [0.8, 1], 'f': [7, 8], 'sys': 'curtain', 'tint': '#5f8597', 'mirror': 0.35, 'bay': 1.5, 'd': 1.1, 'frame': {'w': 0.5, 'deep': 0.3, 'col': '#eceeeb'}, 'len': [45, 60]}]},
     'west': {'zones': [{'u': [0.25, 0.335], 'sys': 'panel', 'col': '#c3c8c4', 'd': 0.7, 'win': [2, 2, 0.5]}, {'u': [0.565, 0.655], 'sys': 'panel', 'col': '#c3c8c4', 'd': 0.7, 'win': [2, 2, 0.5]}], 'boxes': [{'u': [0, 0.17], 'f': [7, 8], 'sys': 'curtain', 'tint': '#5f8597', 'mirror': 0.35, 'bay': 1.5, 'd': 1.1, 'frame': {'w': 0.5, 'deep': 0.3, 'col': '#eceeeb'}}, {'u': [0.8, 1], 'f': [7, 8], 'sys': 'curtain', 'tint': '#5f8597', 'mirror': 0.35, 'bay': 1.5, 'd': 1.1, 'frame': {'w': 0.5, 'deep': 0.3, 'col': '#eceeeb'}},
        {'u': [0.36, 0.56], 'f': [5, 9], 'sys': 'ribbon', 'glass': 'black', 'tint': '#1f2428', 'mirror': 0.12, 'spandrel': 1.5, 'col': '#a39b8e', 'd': -2.2}]}},
    'balcony': {'every': 1, 'deep': 1.6, 'rail': 'wall', 'col': '#a39b8e'}, 'crown': {'type': 'parapet', 'h': 1.2, 'col': '#a39b8e'}, 'roof': ['lift', 'cooling', 'chiller', 'mast'], 'signs': [{'text': 'KRISHE EMERALD', 'side': 'north', 'at': 'podium', 'u': 0.5, 'col': '#1f4a3a', 'h': 0.8, 'lit': True}, {'text': 'WEWORK', 'at': 'entrance'}], 'evidence': {'sides': 'counted', 'signs': 'counted'}},
 # Blue glass with white floor lines, white end panels, dark glass return, a white roof frame (its round holes are left out). GlobalData gives this building as its address.
 'w776432079': {'name': 'Jyothi Pinnacle', 'floors': 12, 'ground': {'h': 6, 'face': 'glass'}, 'sides': {'all': {'sys': 'curtain', 'glass': 'darkblue', 'tint': '#22394e', 'mirror': 0.5, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'grid', 'trim': '#3a4a58', 'zones': [{'u': [0, 0.2], 'sys': 'panel', 'col': '#d8d8d1', 'd': 0.5, 'win': [2, 2, 0.5]}, {'u': [0.86, 1], 'sys': 'panel', 'col': '#d8d8d1', 'd': 0.5, 'win': [2, 2, 0.5]}]},
     'north': {'sys': 'curtain', 'glass': 'blue', 'tint': '#46698a', 'mirror': 0.72, 'bay': 1.5, 'spandrel': 0.6, 'mullion': 'horizontal', 'trim': '#c9d2d8', 'zones': None, 'bands': [{'from': 2, 'to': 99, 'h': 0.14, 'deep': 0.16, 'col': '#dde2e4'}]}},
    'crown': {'type': 'frame', 'h': 3.6, 'col': '#dfdfd8'}, 'roof': ['lift', 'chiller', 'tank'], 'signs': [{'text': 'GLOBALDATA', 'side': 'north', 'at': 'top', 'u': 0.45, 'v': 0.34, 'col': '#ffffff', 'h': 1.5, 'lit': True}, {'text': 'JYOTHI PINNACLE', 'at': 'entrance'}], 'evidence': {'sides': 'counted', 'signs': 'counted'}},
 # Dark glass with three brown ledges that stand far out: over the third floor, over the tenth and at the roof (frame 10087193 no. 72, right edge). Other walls: guess.
 'w1067895341': {'use': 'it', 'floors': 13, 'ground': {'h': 5, 'face': 'glass'}, 'sides': {'all': {'sys': 'curtain', 'glass': 'darkblue', 'tint': '#33454f', 'mirror': 0.45, 'bay': 1.3, 'spandrel': 0.9, 'mullion': 'grid', 'trim': '#5b666b', 'vary': {'share': 0.1, 'col': '#7d8a8c'}, 'bands': [{'from': f, 'to': f, 'h': 0.45, 'deep': 1.7, 'col': '#4b423b'} for f in (3, 10, 13)]}}, 'crown': {'type': 'flat', 'h': 0.8, 'col': '#4b423b'}, 'roof': ['lift', 'chiller', 'mast'], 'evidence': {'sides': 'counted', 'floors': 'estimated'}},
 # Triangle lattice over dark glass on the long west wall, plain grey-blue glass on the short south wall; under construction in October 2024 (frame 10087193 no. 107). East and north: guess.
 'w1591817724': {'name': 'Atluri Ascend', 'use': 'it', 'ground': {'h': 6, 'face': 'glass'}, 'sides': {'all': {'sys': 'curtain', 'glass': 'grey', 'tint': '#5a7280', 'mirror': 0.5, 'bay': 1.4, 'spandrel': 0.8, 'mullion': 'grid', 'trim': '#8fa0a8'}, 'west': {'tint': '#22333a', 'lattice': {'w': 3.6, 'floors': 1, 'col': '#86938d'}}, 'east': {'tint': '#22333a', 'lattice': {'w': 3.6, 'floors': 1, 'col': '#86938d'}}}, 'crown': {'type': 'parapet', 'h': 1.6, 'col': '#8fa0a8'}, 'signs': [], 'evidence': {'sides': 'counted', 'state': 'guess'}},
 'w1413617252': APARNA, 'w342062281': IVY_LEAGUE, 'w574673963': IVY_LEAGUE, 'w357979391': RED_DARK, 'w357979393': RED_DARK, 'w356267046': CREAM_ROW, 'w375658503': CREAM_ROW, 'w625492897': CREAM_ROW, 'w625492898': CREAM_ROW,
}
# Two offices off HUDA Techno Enclave Road, counted and measured in the owner's aerial 17 of 25 Dec 2026 (looked at only; camera solved on eleven corners of our own footprints, heights +-2 m). South and west walls seen;
# north and east: guess, except Melange's north wall (dossier). Gowra: 13 storeys also in listings; the 69 m of the raster were 15 m too much.
_white = lambda **k: {'every': 1, 'h': 1.15, 'deep': 0.35, 'col': '#e4e3df', **k}
_dark = {'sys': 'curtain', 'glass': 'black', 'tint': '#1b2124', 'mirror': 0.5, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'horizontal', 'trim': '#2b3033', 'fins': None, 'cornice': None, 'vary': None}
_ledge = {**_dark, 'bands': [{'from': f, 'to': f, 'col': '#b9b7b2', 'h': 0.9, 'deep': 0.6} for f in (6, 10)]}
_wall = {'sys': 'panel', 'col': '#eff0ef'}
_top = lambda *u: {'u': list(u), 'f': [10, 12], 'sys': 'curtain', 'glass': 'black', 'tint': '#1a2326', 'mirror': 0.45, 'bay': 1.5, 'spandrel': 0.4, 'mullion': 'vertical', 'trim': '#20282b', 'bands': None, 'd': 0.05}
OWNER = {
 'g-5_-659': {'h': 53, 'floors': 14, 'ground': {'h': 4.4, 'face': 'glass'},
  'sides': {'all': {'sys': 'curtain', 'glass': 'grey', 'tint': '#2c3236', 'mirror': 0.35, 'bay': 0.94, 'spandrel': 0.3, 'mullion': 'vertical', 'col': '#e4e3df', 'trim': '#8d877b', 'vary': {'share': 0.4, 'col': '#a99a82'}, 'fins': {'every': 6, 'w': 0.9, 'deep': 0.35, 'col': '#e4e3df'}, 'cornice': _white()},
   'south': {'zones': [{'u': [0.41, 0.63], 'sys': 'panel', 'col': '#6b6d6e', 'd': -0.4, 'fins': None, 'vary': None, 'cornice': {'every': 1, 'h': 0.12, 'deep': 0.06, 'col': '#58595a'}}, {'u': [0.63, 0.75], **_dark}, {'u': [0.75, 1], **_ledge}]},
   'southeast': _ledge, 'east': _ledge},
  'crown': {'type': 'parapet', 'h': 1.5, 'col': '#dcdad5', 'wall': '#e4e3df'}, 'roof': ['lift', 'chiller', 'solar', 'tank'], 'evidence': {'h': 'measured', 'floors': 'counted', 'sides': 'counted', 'crown': 'counted', 'col': 'estimated'}},
 # Nine rows of narrow slits that stop short of the corners, two black glass storeys on top at both ends, a slot 2.6 m wide 22 m from the west end, open parking at the ground.
 'w642086175': {'h': 44.2, 'floors': 12, 'podium': None, 'ground': {'h': 4.7, 'face': 'stilt'},
  'sides': {'all': {'sys': 'ribbon', 'glass': 'grey', 'tint': '#39444b', 'mirror': 0.3, 'bay': 1.5, 'spandrel': 2.2, 'mullion': 'vertical', 'col': '#eff0ef', 'trim': '#c9cccc', 'ac': 0.06, 'bands': None, 'zones': [{'u': [0, 0.11], **_wall}, {'u': [0.79, 1], **_wall}], 'boxes': [_top(0, 1)]},
   'south': {'zones': [{'u': [0, 0.056], **_wall}, {'u': [0.254, 0.276], **_wall}, {'u': [0.276, 0.309], 'sys': 'punched', 'col': '#d9dbda', 'bay': 2.6, 'win': [1.0, 1.8, 1.0], 'd': -1.4}, {'u': [0.309, 0.342], **_wall}, {'u': [0.94, 1], **_wall}], 'boxes': [_top(0, 0.25), _top(0.745, 1)]},
   'north': {'zones': [{'u': [0, 0.06], **_wall}, {'u': [0.94, 1], **_wall}], 'boxes': [_top(0, 1)]}},
  'crown': {'type': 'parapet', 'h': 1.2, 'col': '#eff0ef'}, 'roof': ['lift', 'chiller', 'tank', 'mast'], 'evidence': {'h': 'measured', 'floors': 'counted', 'sides': 'counted', 'crown': 'counted', 'podium': 'counted', 'col': 'estimated'}},
}
for k, q in OWNER.items(): facts[k] = {**facts.get(k, {}), **copy.deepcopy(q)}
for k, q in KONDAPUR.items(): facts[k] = {**copy.deepcopy(q), **{e: v for e, v in facts.get(k, {}).items() if e not in q}}
for k, q in PANO.items(): facts.setdefault(k, q)
seen_key = lambda n: next((k for k in SEEN if n and (n == k or k == 'International Tech Park Bl' and n.startswith(k))), None)
STY = load('src/build/styles.json', {})
GLASS = [('bluegreen', '#3f7f8c'), ('blue', '#34679a'), ('bluegreen', '#4a8a86'), ('grey', '#5b6d77'), ('darkblue', '#27486b'), ('green', '#3f7566'), ('silver', '#94a5ae'), ('bronze', '#6f5a48'), ('black', '#2b3942')]
TRIM = ['#c9cfd2', '#d9dcdb', '#aeb6ba', '#e4e4df', '#7d868b', '#b08a4a', '#8d5a3a']
STONE = [('#dccba8', '#9b6a42'), ('#d9d2c4', '#8a7a64'), ('#cdb99a', '#7d5b3c'), ('#e4e2dc', '#8a8f92'), ('#c9b8a0', '#a4643c'), ('#b9b6ae', '#5b6468')]
ACP = [('#d9dcdc', '#1f4f82'), ('#c3c8ca', '#7d868b'), ('#e8e8e4', '#b0392e'), ('#9ba3a7', '#5b6468'), ('#dcd6c8', '#a06a3c'), ('#cfd6d8', '#2f7f92'), ('#6d757a', '#c9cfd2')]
FLAT = [('#ebe6da', '#a0826a'), ('#e9e9e6', '#8f979b'), ('#ded2be', '#a07a56'), ('#f0ece2', '#6f6a62'), ('#e4d9c6', '#8a6d4f'), ('#d9d6cf', '#5b5a58'), ('#efe7d6', '#b5794f'), ('#e2dccf', '#74808a'), ('#e8d9c0', '#9a5b3c'), ('#dfe1df', '#4f6370')]
OLD = [('#e6d3a8', '#a5532f'), ('#dcb9a4', '#f0e8dc'), ('#e9e4d4', '#7d8f6a'), ('#cfe0dc', '#4f8580'), ('#f0e2c0', '#8c4a3a'), ('#dfe3df', '#5f7f8a'), ('#efd9b2', '#b5762c'), ('#e8e4da', '#6f6a62')]
# Invented Telugu compounds, looked up on 24 Dec 2026: nobody was found trading under them (the same names stand on the boards in src/towers/ground.ts).
SHOPNAMES = ['VENNELATOTA', 'TURUPUGATTU ONE', 'NEMALIVAGU', 'JAMMIBATA TOWERS', 'GUVVAMITTA', 'MABBUTEERA ONE', 'CHUKKABATA', 'REKKAVAADA TECH PARK', 'NEELIVAGU', 'JONNAVENU ONE', 'RAVIGADAPA', 'POGADAMALA TOWERS', 'VENNELATOTA ONE', 'TURUPUGATTU', 'NEMALIVAGU TECH PARK', 'JAMMIBATA', 'GUVVAMITTA TOWERS', 'MABBUTEERA', 'CHUKKABATA ONE', 'REKKAVAADA', 'NEELIVAGU TOWERS', 'JONNAVENU', 'RAVIGADAPA TECH PARK', 'POGADAMALA']
IT = ['slab', 'vertical', 'stack', 'lines', 'fins', 'frame', 'wedge', 'slot', 'patch', 'bands', 'grid', 'ribbon', 'blades', 'campus', 'slit', 'lattice', 'clear', 'mix']
LIKE = {'it_glass_blue': ['slab', 'vertical', 'stack', 'lines', 'bands', 'wedge', 'slot', 'clear', 'mix'], 'it_glass_dark': ['fins', 'slab', 'slot', 'patch', 'lattice', 'lines', 'grid', 'frame'], 'it_acp_ribbon': ['ribbon', 'blades', 'frame', 'mix', 'bands', 'patch'], 'it_beige': ['campus', 'slit', 'grid', 'ribbon', 'mix']}
AP = ['bars', 'glass', 'fins', 'stripe', 'cornice', 'frame', 'solid', 'two-tone', 'alternate', 'arch', 'white']
def it(kind, R, b, W):
    g, tint = R.choice(GLASS[:6] if kind not in ('fins', 'slot', 'lattice') else GLASS[3:]); trim = R.choice(TRIM); high = b['h'] > 45; r = {'ground': {'h': round(R.uniform(5, 6.6) if high else R.uniform(4.2, 5.2), 1), 'face': 'glass'}}
    s = {'sys': 'curtain', 'glass': g, 'tint': tint, 'mirror': round(R.uniform(0.45, 0.75), 2), 'bay': round(R.choice([1.35, 1.5, 1.5, 1.65]), 2), 'spandrel': round(R.uniform(0.75, 1.1), 2), 'trim': trim}; o = {}; crown = {'type': 'parapet', 'h': round(R.uniform(1.4, 2.8), 1), 'col': trim}
    if kind == 'slab': s['mullion'] = 'horizontal'; o['zones'] = [{'u': [0, 0.13], 'sys': 'panel', 'col': trim, 'd': 0.35}] if W > 26 and R.random() < 0.6 else None
    if kind == 'vertical': s['mullion'] = 'vertical'; crown['type'] = R.choice(['parapet', 'screen'])
    if kind == 'stack': n = R.choice([3, 4]); d = R.choice([[1.4, 0], [0, 1.4], [1.1, 1.1]]); r['shape'] = [{'from': round(0.12 + 0.88 * i / n, 3), 'to': round(0.12 + 0.88 * (i + 1) / n, 3), 'inset': 0.9 if i % 2 else 0, 'shift': [0, 0] if i % 2 else d} for i in range(n)]; s['mullion'] = 'vertical'; s['bands'] = [{'from': 1, 'to': 99, 'col': trim, 'h': 0.35}]
    if kind == 'lines': c = R.choice(['#b08a4a', '#c9cfd2', '#8d5a3a']); s['mullion'] = 'horizontal'; s['frame'] = {'w': 1, 'deep': 0.5, 'col': c}; o['zones'] = [{'u': u, 'fins': {'every': 3, 'deep': 0.45, 'col': c, 'w': 0.3}} for u in ([0.03, 0.22], [0.78, 0.97])]; crown['col'] = c
    if kind == 'fins': s['fins'] = {'every': R.choice([1, 2, 2]), 'deep': round(R.uniform(0.35, 0.6), 2), 'col': trim, 'w': 0.12}; crown['type'] = R.choice(['fins', 'screen', 'parapet'])
    if kind == 'frame': c = R.choice(['#eeeeea', '#d9d2c4', '#5b6468']); s['frame'] = {'w': round(R.uniform(1.4, 2.4), 1), 'deep': 0.9, 'col': c}; s['mullion'] = 'grid'; crown['col'] = c
    if kind == 'wedge': crown = {'type': 'slope', 'h': round(min(b['h'] * 0.12, 9), 1), 'col': '#8fa0ac', 'to': R.choice([0, 90, 180, 270])}; s['mullion'] = 'horizontal'; o['zones'] = [{'u': [0.46, 0.54], 'sys': 'louvre', 'col': '#4a545c', 'd': -1}] if W > 24 else None
    if kind == 'slot': s['mullion'] = 'none'; o['zones'] = [{'u': [0.44, 0.56], 'sys': 'louvre', 'col': R.choice(['#4a545c', '#7a4a38', '#3c4145']), 'd': -2.2}] if W > 30 else None
    if kind == 'patch': c = R.choice(['#8d5a3a', '#c9cfd2', '#e4e4df', '#5b6468']); s['vary'] = {'share': round(R.uniform(0.18, 0.32), 2), 'col': c}; crown.update(type='screen', h=3.2, col=c)
    if kind == 'bands': s['bands'] = [{'from': 1, 'to': 99, 'col': R.choice(['#f1f2f1', '#dfe4e2', '#d8c9ab', '#8f979b']), 'h': round(R.uniform(0.7, 1.2), 1), 'deep': 0.3}]
    if kind == 'lattice': s['lattice'] = {'w': 6, 'floors': 3, 'col': R.choice(['#c9cfd2', '#aeb6ba'])}; crown.update(type='screen', h=3.6)
    if kind == 'clear': s.update(glass='clear', tint=R.choice(['#a9c4c0', '#b4c6cb']), mirror=0.38, mullion='vertical', frit=1)
    if kind == 'mix': c, t = R.choice(ACP); s['mullion'] = 'grid'; o['zones'] = [{'u': [0, 0.3], 'sys': 'ribbon', 'bay': 1.5, 'spandrel': 1.6, 'col': c, 'trim': t, 'd': 0.4}] if W > 22 else None; crown['col'] = c
    if kind in ('ribbon', 'blades'): c, t = R.choice(ACP); s = {'sys': 'ribbon', 'glass': g, 'tint': tint, 'bay': 1.5, 'spandrel': round(R.uniform(1.4, 1.9), 1), 'col': c, 'trim': t}; crown['col'] = c; o['zones'] = [{'u': [0.38, 0.62], 'sys': 'curtain', 'tint': tint, 'd': 0.5}] if W > 28 and R.random() < 0.7 else None
    if kind == 'blades': s['fins'] = {'dir': 'h', 'deep': 0.7, 'col': '#b9c0c3'}
    if kind == 'campus': c, t = R.choice(STONE); s = {'sys': 'punched', 'glass': g, 'tint': tint, 'mirror': 0.5, 'bay': 4.2, 'win': [round(R.uniform(2.6, 3.4), 1), 1.9, 0.9], 'col': c, 'trim': t}; crown['col'] = c; o['zones'] = [{'u': [0.42, 0.58], 'sys': 'curtain', 'bay': 1.5, 'd': 0.4}] if W > 30 else None
    if kind == 'grid': c, t = R.choice(STONE); s = {'sys': 'punched', 'glass': 'darkblue', 'mirror': 0.7, 'bay': 3, 'win': [2.3, 3, 0.4], 'col': c, 'trim': t}; crown.update(type='frame', h=3.2, col=c)
    if kind == 'slit': c, t = R.choice(STONE); s = {'sys': 'punched', 'glass': 'grey', 'mirror': 0.4, 'bay': 2.1, 'win': [0.75, 2.2, 0.5], 'col': c, 'trim': t}; crown['col'] = c; o['zones'] = [{'u': [0, 0.16], 'sys': 'curtain', 'bay': 1.4, 'd': 0.3}] if W > 24 else None
    if o.get('zones'): s['zones'] = o['zones']
    if crown['type'] == 'parapet' and R.random() < 0.55: crown.update(R.choice([{'type': 'screen', 'h': 3.4}, {'type': 'fins', 'h': 3}, {'type': 'frame', 'h': 3.4}, {'type': 'flat', 'h': 0.8}, {'type': 'parapet', 'h': 3.6}]))
    if b['h'] > 38 and R.random() < 0.62: r['podium'] = {'floors': R.choice([2, 3, 4, 5]), 'use': 'parking', 'face': R.choice(['louvre', 'louvre', 'panel', 'green']), 'col': R.choice(['#8f979b', '#b8b4aa', '#a9a69c', trim]), 'grow': R.choice([0, 0, 2, 5])}
    elif high and R.random() < 0.35 or b['lv'] <= 9 and R.random() < 0.3: r['ground']['recess'] = 2.4
    if R.random() < 0.22 and len(b['p']) < 9 and W > 24: r['corner'] = R.choice(['chamfer', 'round']); r['cornerSize'] = round(R.uniform(2.5, 5), 1)
    r.update(sides={'all': s}, crown=crown, roof=R.choice([['lift', 'chiller', 'cooling', 'mast', 'bmu'], ['lift', 'chiller', 'solar', 'mast'], ['lift', 'cooling', 'tank', 'dish'], ['lift', 'chiller', 'cooling', 'bmu']]), night={'lit': round(R.choice([0.16, 0.22, 0.28, 0.36, 0.5]) * R.uniform(0.85, 1.15), 2), 'crownLight': R.choice(['#ffffff', '#ffd9a0', '#9fd0ff']) if high and R.random() < 0.3 else None})
    return r
def flats(kind, R, b, W):
    tall = b['h'] > 45; c, t = R.choice(FLAT if tall or R.random() < 0.4 else OLD)
    s = {'sys': 'balcony', 'glass': 'grey', 'mirror': 0.35, 'bay': round(R.uniform(3.4, 4), 1), 'col': c, 'trim': t, 'win': [round(R.uniform(1.5, 2.3), 1), 1.4, 0.9], 'ac': 0.08 if tall else 0.3, 'wash': 0.25 if tall else 0.6}; bal = {'every': 1, 'deep': round(R.uniform(1.2, 1.8), 1), 'rail': 'bars', 'col': c}; crown = {'type': 'parapet', 'h': 1.2, 'col': c}
    if not tall: s['hood'] = R.choice([0, 0.4, 0.45]); s['grille'] = round(R.uniform(0.3, 0.8), 1)
    if kind == 'glass': bal['rail'] = 'glass'; crown = {'type': 'frame', 'h': 3.5 if tall else 2.4, 'col': c}
    if kind == 'fins': bal['fin'] = True; bal['rail'] = R.choice(['glass', 'bars'])
    if kind == 'stripe' and W > 18: s['zones'] = [{'u': R.choice([[0.46, 0.54], [0, 0.1], [0.9, 1]]), 'sys': 'panel', 'col': t, 'd': 0.25}]
    if kind == 'cornice': s['cornice'] = {'every': R.choice([5, 7, 9]) if tall else 3, 'h': 0.9 if tall else 0.5, 'deep': 0.5 if tall else 0.35, 'col': '#f0ece2'}
    if kind == 'frame': crown = {'type': 'frame', 'h': 4 if tall else 2.6, 'col': t}; bal['col'] = t
    if kind == 'solid': bal['rail'] = 'wall'; bal['col'] = t if not tall else c
    if kind == 'alternate': bal['every'] = 2; bal['rail'] = 'glass'; crown = {'type': 'screen', 'h': 2.8, 'col': t}
    if kind == 'arch': crown = {'type': 'arch', 'h': 1.8 if tall else 1.2, 'col': c}; s['cornice'] = {'every': 6, 'h': 0.7, 'deep': 0.4, 'col': '#f0ece2'}; s['arch'] = {'up': R.choice([3, 4, 6]) if tall else 1, 'every': 6, 'tint': R.choice(['#2c4658', '#3a4a4c', '#4a3f36']), 'col': '#f0ece2'}
    if kind == 'white': s['col'] = '#eeede8'; s['trim'] = R.choice(['#c4662e', '#3f4a50', '#6d8a94', '#8a4a3a']); bal.update(col='#f3f2ee', deep=1.8); crown = {'type': 'frame', 'h': 2.8, 'col': '#eeede8'}
    if kind == 'two-tone': bal['col'] = '#f0efea'; s['bands'] = [{'from': 1, 'to': 99, 'col': t, 'h': 0.35}]
    r = {'sides': {'all': s}, 'balcony': bal, 'crown': crown, 'roof': ['lift', 'tank', 'solar', 'dish'] + (['pergola'] if R.random() < 0.4 else []), 'ground': {'face': 'panel' if tall else 'stilt', 'h': 4.6 if tall else 3.1}, 'night': {'lit': round(R.uniform(0.38, 0.6), 2), 'crownLight': '#ffe0b0' if tall and R.random() < 0.3 else None}}
    if tall and W > 24 and 'zones' not in s: r['sides'][['north', 'east', 'south', 'west'][b['seed'] % 4]] = {'zones': [{'u': [0.47, 0.53], 'sys': 'punched', 'win': [1.1, 1.1, 1.2], 'bay': 3, 'stair': True}]}   # a stair column, cold white on every floor: Bhooja at night has one
    if b['h'] > 60 and R.random() < 0.6: r['podium'] = {'floors': R.choice([2, 3]), 'use': 'parking', 'face': R.choice(['open', 'green', 'louvre']), 'col': '#c4bfb2', 'grow': R.choice([0, 3, 5])}
    return r
def other(R, b, W):
    u = b['use']; pal = (STY.get(b['style'], {}).get('palettes') or [{'wall': '#d9d3c8', 'trim': '#8f8a82', 'accent': '#a4452e'}]); q = pal[b.get('col', 0) % len(pal)]; c, t, a = q['wall'], q['trim'], q['accent']; IT_R = ['lift', 'chiller', 'cooling', 'tank']
    if u == 'hotel':
        s = {'sys': 'punched', 'glass': R.choice(['bronze', 'grey', 'bluegreen']), 'bay': 3.9, 'win': [round(R.uniform(2.2, 3), 1), 2, 0.5], 'col': c, 'trim': t}
        if W > 24: s['zones'] = [{'u': R.choice([[0.4, 0.6], [0, 0.16], [0.84, 1]]), 'sys': 'curtain', 'bay': 1.5, 'd': 0.5}]
        return {'sides': {'all': s}, 'podium': {'floors': 2, 'use': 'lobby', 'face': 'glass', 'col': c, 'grow': R.choice([0, 3])}, 'ground': {'h': 5.6, 'face': 'glass'}, 'crown': {'type': R.choice(['parapet', 'fins', 'screen']), 'h': 2.6, 'col': t}, 'roof': IT_R, 'night': {'lit': 0.4, 'crownLight': '#ffcf8a'}}
    if u == 'site': return {'sides': {'all': {'sys': 'frame', 'col': '#a29e95', 'bay': 6, 'floor': 4.2}}, 'crown': {'type': 'flat'}, 'state': 'construction', 'clad': 0, 'net': R.choice(['#2f7a55', '#3a6f9a', None]), 'night': {'lit': 0.02}, 'site': {'wall': True, 'kind': 'sheet'}}
    if u == 'hospital': return {'sides': {'all': {'sys': 'ribbon', 'glass': 'bluegreen', 'bay': 1.6, 'spandrel': 1.8, 'col': c, 'trim': t, **({'zones': [{'u': [0.4, 0.6], 'sys': 'curtain', 'bay': 1.5, 'd': 0.4}]} if W > 26 else {})}}, 'ground': {'h': 5, 'face': 'glass'}, 'crown': {'type': 'parapet', 'h': 1.6, 'col': c}, 'roof': IT_R + (['helipad'] if b['h'] > 40 else []), 'night': {'lit': 0.7}}
    if u == 'mall': return {'sides': {'all': {'sys': 'panel', 'col': c, 'trim': a, 'zones': [{'u': [0.28, 0.72], 'sys': 'curtain', 'glass': 'bluegreen', 'd': 0.9}]}}, 'podium': {'floors': 2, 'use': 'retail', 'face': 'glass', 'col': c, 'grow': 0, 'fh': 5}, 'ground': {'h': 5.6, 'face': 'glass'}, 'crown': {'type': 'parapet', 'h': 1.8, 'col': c}, 'roof': IT_R + ['cooling'], 'night': {'lit': 0.75}}
    if u == 'office': k = R.choice(['ribbon', 'mix', 'grid', 'campus', 'vertical', 'frame']); r = it(k, R, b, W); r['ground'] = {'h': 4.2, 'face': R.choice(['shops', 'glass'])}; r.pop('podium', None); return r
    return {'sides': {'all': {'sys': 'punched', 'bay': 3.6, 'win': [2.1, 1.5, 0.9], 'col': c, 'trim': t, 'hood': 0.4}}, 'crown': {'type': 'parapet', 'h': 1.1, 'col': c}, 'roof': ['lift', 'tank', 'solar'], 'night': {'lit': 0.3}}
# Described from photographs that this project may use (data/raw/photos): facade kind and colours only, dimensions stay the bake's.
SEEN = {
 'Orbit': {'sides': {'all': {'sys': 'curtain', 'glass': 'bluegreen', 'tint': '#4f97a6', 'mirror': 0.65, 'bay': 1.5, 'spandrel': 1, 'mullion': 'horizontal', 'trim': '#b08a4a', 'frame': {'w': 1, 'deep': 0.5, 'col': '#b08a4a'}, 'zones': [{'u': u, 'fins': {'every': 3, 'deep': 0.45, 'col': '#b08a4a', 'w': 0.35}} for u in ([0.02, 0.2], [0.8, 0.98])]}}, 'podium': {'floors': 5, 'use': 'parking', 'face': 'louvre', 'col': '#8a6f45', 'grow': 2}, 'crown': {'type': 'parapet', 'h': 3, 'col': '#b08a4a'}, 'signs': [{'text': 'ORBIT', 'at': 'top', 'col': '#ffffff', 'h': 2.4, 'lit': True, 'u': 0.5}, {'text': '', 'at': 'stack', 'u': 0.5, 'h': 4.6}]},
 'Dallas Center': {'sides': {'all': {'sys': 'curtain', 'glass': 'bluegreen', 'tint': '#1f6f86', 'mirror': 0.65, 'bay': 1.4, 'spandrel': 0.9, 'mullion': 'vertical', 'led': {'at': [0.45, 0.55, 0.65], 'col': '#ffb878'}}}, 'shape': [{'from': 0.1, 'to': 0.32, 'inset': 0, 'shift': [1.8, 0]}, {'from': 0.32, 'to': 0.55, 'inset': 0.8, 'shift': [-0.8, 0]}, {'from': 0.55, 'to': 0.78, 'inset': 0, 'shift': [1.8, 0]}, {'from': 0.78, 'to': 1, 'inset': 0.8, 'shift': [-0.8, 0]}], 'crown': {'type': 'parapet', 'h': 2.6, 'col': '#c9cfd2'}, 'ground': {'h': 6, 'face': 'glass'}},
 'My Home Bhooja': {'sides': {'all': {'sys': 'balcony', 'glass': 'grey', 'bay': 3.6, 'col': '#dcc8a4', 'trim': '#a4643c', 'win': [1.8, 1.4, 0.9], 'ac': 0.05, 'wash': 0.15, 'cornice': {'every': 9, 'h': 1.1, 'deep': 0.7, 'col': '#e6d6b6'}}}, 'balcony': {'every': 1, 'deep': 1.4, 'rail': 'bars', 'col': '#d8c19a'}, 'crown': {'type': 'arch', 'h': 2, 'col': '#e0cda8'}, 'ground': {'face': 'panel', 'h': 5}, 'night': {'lit': 0.4, 'wash': '#ff9a4a'}},
 # Panorama and road pictures by iMahesh and others (Commons, CC BY-SA): facts only.
 'RMZ Nexity': {'sides': {'all': {'sys': 'curtain', 'glass': 'bluegreen', 'tint': '#2f5a68', 'mirror': 0.62, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'grid', 'trim': '#8f9ba0', 'zones': [{'u': [0.485, 0.515], 'sys': 'panel', 'col': '#c9cfd0', 'd': 0.2}]}}, 'crown': {'type': 'screen', 'h': 3.4, 'col': '#9aa5a9'}, 'ground': {'h': 7, 'face': 'glass'}, 'podium': {'floors': 4, 'use': 'parking', 'face': 'louvre', 'col': '#7d898d', 'grow': 0}, 'signs': [{'text': 'RMZ NEXITY', 'at': 'top', 'col': '#d8392f', 'h': 2, 'lit': True}], 'night': {'lit': 0.4}},
 'My Home Abhra': {'sides': {'all': {'sys': 'balcony', 'glass': 'grey', 'bay': 3.5, 'col': '#ddd0ae', 'trim': '#6f5f4a', 'win': [1.6, 1.5, 0.85], 'hood': 0.35, 'ac': 0.06, 'wash': 0.15, 'cornice': {'every': 6, 'h': 0.7, 'deep': 0.45, 'col': '#e8ddc0'}}}, 'balcony': {'every': 1, 'deep': 1.2, 'rail': 'bars', 'col': '#d8caa6'}, 'crown': {'type': 'arch', 'h': 1.6, 'col': '#e4d8b8'}, 'ground': {'face': 'panel', 'h': 4.6}, 'site': {'col': '#d6c79a'}, 'night': {'lit': 0.45}},
 'My Home Twitza': {'sides': {'all': {'sys': 'curtain', 'glass': 'darkblue', 'tint': '#24435c', 'mirror': 0.6, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'horizontal', 'trim': '#8d989e', 'fins': {'dir': 'h', 'deep': 0.75, 'col': '#a9b2b6'}}}, 'crown': {'type': 'parapet', 'h': 1.6, 'col': '#8d989e'}, 'ground': {'h': 6, 'face': 'glass'}, 'signs': [{'text': 'TWITZA', 'at': 'top', 'col': '#ffffff', 'h': 2.2, 'lit': True}], 'night': {'lit': 0.3}},
 'International Tech Park Bl': {'sides': {'all': {'sys': 'curtain', 'glass': 'blue', 'tint': '#2c5f97', 'mirror': 0.7, 'bay': 1.5, 'spandrel': 0.9, 'mullion': 'none', 'trim': '#6f7a82', 'zones': [{'u': [0.4, 0.55], 'sys': 'panel', 'col': '#4d5358', 'd': -0.7}], 'bands': [{'from': 4, 'to': 4, 'h': 3.7, 'col': '#33383d', 'deep': 0.04}, {'from': 8, 'to': 8, 'h': 3.7, 'col': '#33383d', 'deep': 0.04}]}}, 'crown': {'type': 'parapet', 'h': 1.6, 'col': '#4d5358'}, 'signs': [{'text': 'CAPITALAND', 'at': 'top', 'col': '#ffffff', 'h': 2, 'lit': True}], 'night': {'lit': 0.35}},
 'iLabs Centre': {'sides': {'all': {'sys': 'ribbon', 'glass': 'darkblue', 'bay': 1.6, 'spandrel': 1.9, 'col': '#eceeed', 'trim': '#c5c9ca', 'bands': [{'from': 1, 'to': 99, 'col': '#f1f2f1', 'h': 1.4, 'deep': 0.45}]}}, 'crown': {'type': 'parapet', 'h': 2, 'col': '#eceeed'}}}
near = lambda a, b: math.hypot(centre[a][0] - centre[b][0], centre[a][1] - centre[b][1])
def traits(r):
    """What the eye compares between two neighbours, besides facade kind and colour."""
    s = r['sides']['all']; b = r.get('balcony') or {}
    return {'crown': r['crown']['type'], 'podium': (r.get('podium') or {}).get('face', 'none'), 'glass': s.get('glass'), 'rail': b.get('rail'), 'mull': s.get('mullion'), 'light': bool((r.get('night') or {}).get('crownLight'))}
WEIGHT = {'crown': 0.35, 'podium': 0.2, 'glass': 0.3, 'rail': 0.3, 'mull': 0.1, 'light': 0.1}
def colour(r): s = r['sides']['all']; c = s.get('tint') if s.get('sys') == 'curtain' else s.get('col'); c = (c or '#888888').lstrip('#'); return [int(c[k:k+2], 16) for k in (0, 2, 4)]
known = lambda b: bool(fact(b['id']).get('sides')) or seen_key(b.get('name')) is not None
done, look, trait, order = {}, {}, {}, sorted(sel, key=lambda b: (b['id'] != fam[b['id']], not known(b), -rank[b['id']]))
for b in order:
    i = b['id']; F = fam[i]
    if F in done and F != i: done[i] = copy.deepcopy(done[F]); look[i] = look[F]; trait[i] = trait[F]; continue
    best = None; W = math.sqrt(T[i].minimum_rotated_rectangle.area)
    for k in range(36):   # the one least like what stands round it
        R = random.Random(f'{b["seed"]}-{k}'); u = b['use']
        if u == 'it': kind = R.choice(LIKE.get(b['style'], IT) if R.random() < 0.8 else IT); r = it(kind, R, b, W)
        elif u == 'apartments': kind = 'flat-' + (q := R.choice(AP)); r = flats(q, R, b, W)
        else: r = other(R, b, W); kind = u + '-' + r['sides']['all']['sys']
        c = colour(r); q = traits(r); cost = 0.004 * k
        for j in done:
            if j not in centre: continue   # head of a family that a landmark has replaced: it lends its looks, but stands nowhere
            d = near(i, j)
            if d < 320 and fam[j] != F: f = 1 - d / 320; cost += f * ((1.2 if look[j][0] == kind else 0) + max(0, 1 - math.dist(c, look[j][1]) / 70) + sum(w for n, w in WEIGHT.items() if q[n] == trait[j][n] and q[n] not in (None, 'none')))
        if best is None or cost < best[0]: best = (cost, kind, c, r, q)
    if known(b):   # its true face is what neighbours are compared with
        r = merge(best[3], {k: v for k, v in {**copy.deepcopy(SEEN.get(seen_key(b.get('name')), {})), **fact(i)}.items() if k in ('sides', 'crown', 'podium', 'balcony', 'night')}); best = (0, 'seen', colour(r), best[3], traits(r))
    done[i] = best[3]; look[i] = (best[1], best[2]); trait[i] = best[4]
    if F not in done: done[F] = best[3]; look[F] = look[i]; trait[F] = trait[i]

# --- plots, gates and room for podiums -------------------------------------------------------------------------------------
dk = [LineString([(q[0], q[2]) for q in d['pts']]).buffer(d['w'] / 2 + 2, cap_style=2) for d in decks if len(d.get('pts') or []) > 1]; dtree = STRtree(dk) if dk else None
walk = lambda e: 2 if e['cls'] == 'residential' else 2.8
own = lambda e: e['cls'] in ('service', 'foot')   # drives inside a campus: the wall opens where they pass
def blocked(i, area, others=True):
    out = [way[j][0].buffer(way[j][1]['w'] / 2 + walk(way[j][1])) for j in rtree.query(area.buffer(16)) if not own(way[j][1])]
    if dtree is not None: out += [dk[j] for j in dtree.query(area)]
    if others: out += [P[ALL[j]['id']].buffer(1.6, join_style=2) for j in tree.query(area) if ALL[j]['id'] not in i]
    return unary_union(out)
idset = {b['id'] for b in sel}; sites, taken = {}, [Polygon(DOME['deck']).buffer(1)]
def gate(ring, n):
    c = list(ring.exterior.coords); best = None
    for a, b in zip(c, c[1:]):
        L = math.dist(a, b)
        if L < 11: continue
        for s in np.arange(5.5, L - 5.4, 2):
            x, z = a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L; dx, dz = (b[1] - a[1]) / L, -(b[0] - a[0]) / L
            if ring.contains(Point(x + dx, z + dz)): dx, dz = -dx, -dz
            ray = LineString([(x + dx * 0.3, z + dz * 0.3), (x + dx * 32, z + dz * 32)])
            for j in rtree.query(ray):
                g, e = way[j]
                if e['cls'] == 'foot' or not g.intersects(ray): continue
                d = g.distance(Point(x, z)) - e['w'] / 2; path = LineString([(x + dx * 0.5, z + dz * 0.5), (x + dx * (d + 1), z + dz * (d + 1))])
                if any(P[ALL[q]['id']].intersects(path) for q in tree.query(path)): continue
                v = -d - (4 if e['cls'] in ('primary', 'trunk') else 0) - abs(s - L / 2) / L * 3
                if best is None or v > best[0]: best = (v, x, z, math.degrees(math.atan2(dx, -dz)) % 360, n)
    return best and [round(best[1], 1), round(best[2], 1), round(best[3]), best[4]]
groups, seen = [], set()
for b in order:   # towers of one plot share a wall
    if b['id'] in seen: continue
    g, todo = [], [b['id']]; seen.add(b['id'])
    while todo:
        i = todo.pop(); g.append(i)
        for a in sel:
            j = a['id']
            if j not in seen and T[i].distance(T[j]) < 26 and (fam[i] == fam[j] or byid[i]['use'] == byid[j]['use'] == 'apartments'):
                L = LineString([centre[i], centre[j]])
                if not any(way[k][0].intersects(L) and way[k][1]['cls'] not in ('service', 'foot') for k in rtree.query(L)): seen.add(j); todo.append(j)
    groups.append(g)
def openings(r):
    """Where drives cut the plot line: [x, z, length, class] for each straight piece."""
    c = list(r.exterior.coords); o = []; near = unary_union([way[j][0].buffer(way[j][1]['w'] / 2 + 0.9) for j in rtree.query(r.buffer(8)) if way[j][1]['cls'] != 'foot'] + [way[j][0].buffer(way[j][1]['w'] / 2 + 0.9, cap_style=2) for j in rtree.query(r.buffer(8)) if way[j][1]['cls'] == 'foot'])
    for a, b in zip(c, c[1:]):
        q = LineString([a, b]).intersection(near)
        for e in getattr(q, 'geoms', [q]):
            if e.geom_type == 'LineString' and e.length > 0.05: m = e.interpolate(0.5, normalized=True); o.append([m.x, m.y, e.length, a, b])
    return o
def outward(r, a, b):
    L = math.dist(a, b); dx, dz = (b[1] - a[1]) / L, -(b[0] - a[0]) / L; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    if r.contains(Point(m[0] + dx * 0.4, m[1] + dz * 0.4)): dx, dz = -dx, -dz
    return round(math.degrees(math.atan2(dx, -dz)) % 360)
public = STRtree([w[0] for w in way if not own(w[1])]); pub = [w[0] for w in way if not own(w[1])]
for g in groups:
    u = unary_union([T[i] for i in g]); best = None
    for d in (18, 14, 11, 8, 6, 4):
        a = u.buffer(d + 8, join_style=2).buffer(-8, join_style=2); a = a.difference(blocked(set(g), a)); a = a.difference(unary_union(taken)) if taken else a; a = a.buffer(-1.5, join_style=2).buffer(1.5, join_style=2)
        parts = [q for q in getattr(a, 'geoms', [a]) if q.geom_type == 'Polygon' and q.contains(T[g[0]].buffer(1.6))]
        if not parts: continue
        r = Polygon(parts[0].exterior).simplify(0.9); r = Polygon([(round(x, 1), round(z, 1)) for x, z in r.exterior.coords])
        if not r.is_valid or not r.contains(T[g[0]].buffer(1.2)): continue
        o = openings(r); cost = sum(q[2] for q in o if q[2] > 13) / r.length + 0.012 * abs(d - 13) / 5
        if best is None or cost < best[0]: best = (cost, r, o)
    if not best or best[0] > 0.3: continue
    _, r, o = best; w = 6 if byid[g[0]]['use'] == 'apartments' else 7; G = []
    cross = sorted((q for q in o if 4 < q[2] < 13 and math.dist(q[3], q[4]) > q[2] + 2.6), key=lambda q: min([pub[j].distance(Point(q[:2])) for j in public.query(Point(q[:2]).buffer(120))] or [200]))
    for q in cross[:2]: G.append([round(q[0], 1), round(q[1], 1), outward(r, q[3], q[4]), round(max(w, q[2]), 1)])
    if not G:
        q = gate(r, w)
        if not q: continue
        G = [q]
    G += [[round(q[0], 1), round(q[1], 1), -1, round(q[2], 1)] for q in o if q not in cross[:2]]   # plain openings, no gate furniture
    # The guard's cabin stands 2.1 m inside, on the side of the gate where no wheel passes; the name wall needs 5.5 m of unbroken wall. Fifth number: 1 cabin on the left, 2 on the right, 4 name wall.
    for q in G:
        if q[2] < 0: continue
        nx, nz = math.sin(math.radians(q[2])), -math.cos(math.radians(q[2])); ax, az = nz, -nx   # along the wall; the kit walks the outline so that this side comes first or last
        def spot(t, d): return Point(q[0] + ax * t + nx * d, q[1] + az * t + nz * d)
        fine = [clear_of(spot(t, -2.1).buffer(1.75)) and not any(T[i].distance(spot(t, -2.1)) < 1.9 for i in g) for t in (-q[3] / 2 - 1.7, q[3] / 2 + 1.7)]; q.append((1 if fine[0] else 2 if fine[1] else 0) + 4 * clear_of(LineString([spot(-q[3] / 2 - 0.8, 0.3), spot(-q[3] / 2 - 5.6, 0.3)]).buffer(0.3)))
    ext = list(r.exterior.coords)[:-1]; keep = [i for i in g if r.contains(T[i].buffer(1))] or [g[0]]; k = min(keep, key=lambda i: T[i].distance(Point(G[0][:2]))); sites[k] = {'ring': ext, 'gates': G}; taken.append(r.buffer(0.5))

# --- write -----------------------------------------------------------------------------------------------------------------
SHORT = {'measured': 'm', 'counted': 'c', 'estimated': 'e', 'guess': 'g'}
def label(n):
    n = re.split(r'[,(]| - ', n)[0].strip(); w = n.split()
    while len(' '.join(w)) > 22 and len(w) > 1: w.pop()
    return ' '.join(w).upper()
def clean(v, side=False):   # null stays inside `sides`: there it means "not on this side"
    if isinstance(v, dict): return {k: q for k, q in ((k, clean(q, side or k == 'sides')) for k, q in v.items()) if (q is not None or side) and q != {} and k not in ('source', 'seen', 'note', '_note', 'evidence', 'll')}
    if isinstance(v, list): return [clean(q, side) for q in v]
    return round(v, 2) if isinstance(v, float) else v
# Real names from OpenStreetMap, which the building bake has put on walls: `shop[].name` with its stretch of wall, `boards` for businesses without a front.
# They take the place of invented tenants; a name that is already on the building is not repeated.
DULL = {'the', 'building', 'centre', 'center', 'tower', 'towers', 'block', 'pvt', 'ltd', 'private', 'limited', 'llp', 'inc'}
WHOLE = {'Gowra Fountainhead', 'Purva Summit'}   # mapped as an office inside, but the name of the whole building
def words(n): return {w for w in re.split(r"[^\w]+", n.lower().replace("'", '').replace('’', '')) if w} - DULL
def said(n, on): w = words(n); return not w or any(w == q or len(w) > 1 and w <= q or len(q) > 1 and q <= w for q in on if q)
def real_names(b, on):
    R, fronts, desk = b['p'], [], []
    for q in b.get('shop') or []:
        if not q.get('name') or said(q['name'], on): continue
        a, c = R[q['side']], R[(q['side'] + 1) % len(R)]; u = (q['from'] + q['to']) / 2; fronts.append({'p': [round(a[0] + (c[0] - a[0]) * u, 1), round(a[1] + (c[1] - a[1]) * u, 1)], 'w': round(math.dist(a, c) * (q['to'] - q['from']), 1), 'n': q['name'], **({'te': q['te']} if q.get('te') else {})}); on = on + [words(q['name'])]
    for q in b.get('boards') or []:
        if said(q['name'], on): continue
        desk.append([q['name']] + ([q['te']] if q.get('te') else [])); on = on + [words(q['name'])]
    return fronts, desk
rows, invented, grades, note = [], 0, collections.Counter(), collections.Counter(); real = collections.Counter()
names = random.Random(7); free = SHOPNAMES[:]; names.shuffle(free)
for b in sorted(sel, key=lambda b: b['id']):
    i = b['id']; f = fact(i); base = done[i]; ev = {'h': {'raster': 'measured', 'dossier': 'measured', 'tag': 'estimated'}.get(b['src'], 'guess'), 'floors': 'guess', 'sides': 'guess'}
    name = f.get('name', b.get('name') or '') or next((q['name'] for q in b.get('boards') or [] if q['name'] in WHOLE), '')
    if seen_key(name): base = {**base, **copy.deepcopy(SEEN[seen_key(name)])}; base.pop('shape', None) if 'shape' not in SEEN[seen_key(name)] else None; base.pop('corner', None); ev['sides'] = 'estimated'
    if name == 'Dallas Center': base.pop('podium', None)
    if f.get('sides'):   # what was seen replaces the invented facade, not only parts of it
        s = f['sides'].get('all') or {}; old = base['sides']['all']; base = copy.deepcopy(base)
        if s.get('sys') and s['sys'] != old.get('sys') or s.get('fins') or s.get('bands') or s.get('col'): base['sides']['all'] = {k: v for k, v in old.items() if k in ('sys', 'glass', 'tint', 'mirror', 'bay', 'spandrel') and (not s.get('sys') or s['sys'] == old.get('sys'))}; base.pop('corner', None)
        if not f.get('shape'): base.pop('shape', None)
        if not f.get('podium') and f.get('evidence', {}).get('sides') in ('counted', 'measured'): base.pop('podium', None)
    r = merge(base, {k: v for k, v in f.items() if k not in ('name', 'family', 'evidence', 'source', 'seen', 'h', 'floors', 'pattern', 'parts', 'join', 'll')})
    if f.get('h') and (f.get('evidence') or {}).get('h') != 'guess': r['h'] = f['h']
    if f.get('floors'): r['floors'] = f['floors']
    if 'h' in PATCH.get(i, {}): ev['h'] = 'estimated'; f = {**f, 'evidence': {**(f.get('evidence') or {}), 'h': 'estimated'}}
    if i.startswith(SPIRE) and b['h'] >= 45: r = merge(r, {'crown': {'type': 'parapet', 'h': 2, 'col': GOLD}, 'roof': ['chiller', 'cooling', 'solar', 'pergola', 'lift', 'bmu']})
    r = merge(r, PATCH.get(i, {}))
    if i in OWN_HEIGHT and ('h' not in PATCH.get(i, {}) or abs(r['h'] - b['h']) < 3): r.pop('h', None)   # a patched height stays until the building data has it
    ev.update({k: v for k, v in (f.get('evidence') or {}).items() if v in SHORT}); u = r.pop('use', b['use'])
    fronts, desk = real_names(b, [words(name)] + [words(q['text']) for q in r.get('signs') or [] if q.get('text') and '|' not in q['text']]); real['fronts'] += len(fronts); real['on boards'] += len(desk); real['towers'] += bool(fronts or desk); real['not repeated'] += sum('name' in q for q in b.get('shop') or []) + len(b.get('boards') or []) - len(fronts) - len(desk)
    if desk and r.get('signs'): r['signs'] = [q for q in r['signs'] if q.get('at') != 'stack' or q.get('text')]
    if r.get('ground', {}).get('face', 'stilt' if u == 'apartments' else 'glass') == 'stilt' and (fronts or len(b.get('shop') or []) > 3): r['ground'] = {**r.get('ground', {}), 'face': 'shops', 'h': max(4.2, r.get('ground', {}).get('h', 0))}   # shops are mapped there, so it is no open parking
    if 'signs' not in r and u != 'apartments' and u != 'school':
        t = label(name) if name else ''
        if not t and u == 'it' and free and names.random() < 0.34 and not desk and not fronts: t = free.pop(); ev['signs'] = 'guess'; invented += 1   # an invented firm, not a real one
        elif t: ev['signs'] = 'guess'
        if t: r['signs'] = [{'text': t, 'at': 'top' if b['h'] > 14 else 'podium', 'col': {'hospital': '#c43530', 'mall': '#c4312a', 'hotel': '#ffe2b0'}.get(u, '#ffffff'), 'h': round(max(1.0, min(2.8, b['h'] / 34)), 1), 'lit': True}]
    if u in ('it', 'office') and b['h'] > 24 and not any(q.get('at') == 'stack' for q in r.get('signs') or []) and names.random() < 0.34 and not desk: r.setdefault('signs', []).append({'text': '', 'at': 'stack', 'u': names.choice([0.12, 0.5, 0.86]), 'h': 4}); ev['signs'] = ev.get('signs', 'guess')   # boards of invented tenants
    p = r.get('podium')
    if p and p.get('grow'):   # a podium may not reach a road or a neighbour
        q = T[i]; room = min([way[j][0].distance(q) - way[j][1]['w'] / 2 - 2 for j in rtree.query(q.buffer(26))] + [P[ALL[j]['id']].distance(q) - 1.2 for j in tree.query(q.buffer(16)) if ALL[j]['id'] != i] + ([Polygon(sites[i]['ring']).exterior.distance(q) - 3] if i in sites else []) + [12]); g = max(0, min(p['grow'], room)); g = next((v for v in np.arange(math.floor(g * 2) / 2, 0.9, -0.5) if clear_of(q.buffer(v, join_style=2))), 0); p['grow'] = round(float(g), 1) if g >= 1 else 0; note['podium kept in bounds'] += g < 1
    if u == 'apartments' and (r.get('night') or {}).get('lit', 0) > 0.1: r['night']['lit'] = round(max(0.2, min(0.32, r['night']['lit'] * 0.53)), 2)   # counted at Bhooja on two night photos: 20 and 28 of 100 windows
    if isinstance(r.get('balcony'), dict): r['balcony']['deep'] = min(r['balcony'].get('deep', 1.4), 2.4)
    row = {'id': i, 'p': [[round(x, 1), round(z, 1)] for x, z in T[i].exterior.coords[:-1]], 'y': b['y'], 'dy': b.get('dy', 0), 'h': r.pop('h', b['h']), 'lv': b['lv'], 'use': u, 'seed': b['seed'] % 1000003, 'r': clean(r)}
    if fam[i] != i: row['fam'] = fam[i]
    if name: row['name'] = name if len(name) < 40 else label(name).title()
    hs = [[[round(x, 1), round(z, 1)] for x, z in h.coords[:-1]] for h in T[i].interiors if Polygon(h).area > 9]
    if hs: row['holes'] = hs
    if i in sites: row['site'] = sites[i]
    if fronts: row['fronts'] = fronts
    if desk: row['tenants'] = desk
    row['ev'] = {k: SHORT[v] for k, v in ev.items()}; grades[ev['sides']] += 1; rows.append(row)
for b in ALL:
    if b['id'] == 'w292730757' and not b.get('lm'):
        q = Polygon(DOME['deck']); assert q.is_valid and clear_of(q), ('the deck of the dome lies on a road', [(e['i'], e['cls']) for c, e in wheels(q) if c.intersects(q)])
        rows.append({'id': b['id'], 'p': [[round(x, 1), round(z, 1)] for x, z in b['p']], 'y': b['y'], 'dy': b.get('dy', 0), 'h': 25, 'lv': 5, 'use': 'office', 'seed': b['seed'] % 1000003, 'r': {'night': {'lit': 0.45}, 'dome': DOME}, 'name': 'iLabs Oval Office', 'ev': {'h': 'm', 'floors': 'c', 'sides': 'c'}}); grades['counted'] += 1
out = json.dumps({'v': 1, 'grades': {v: k for k, v in SHORT.items()}, 'towers': rows}, separators=(',', ':'), ensure_ascii=False); dest = sys.argv[sys.argv.index('--to') + 1] if '--to' in sys.argv else 'public/world/towers.json'; tmp = dest + '.tmp'; open(tmp, 'w').write(out); os.replace(tmp, dest)
kinds = collections.Counter(look[b['id']][0] for b in sel); print(f'towers {len(rows)}, {len(out) / 1024:.0f} KB; with research {sum(b["id"] in facts for b in sel)}, ids moved {len(moved)}, not found {lost[:8]}; facades {dict(grades)}; plots {len(sites)}; families {sum(1 for c in collections.Counter(fam.values()).values() if c > 1)}; invented signs {invented}; real names {dict(real)}'); print(dict(kinds)); print(dict(note)); print(f'outlines trimmed for roads {trimmed}; lanes and roads under a building {len(clash)}')
if '--roads' in sys.argv: json.dump([{'tower': i, 'edge': e['i'], 'cls': e['cls'], 'name': e.get('name') or '', 'w': e['w'], 'why': w, 'inside_m': round(LineString([(p[0], p[2]) for p in e['pts']]).intersection(q).length, 1), 'll': [round(17.438 - e['pts'][len(e['pts']) // 2][2] / 110668, 6), round(78.383 + e['pts'][len(e['pts']) // 2][0] / 106212, 6)]} for i, e, q, w in clash], open(sys.argv[sys.argv.index('--roads') + 1], 'w'), indent=0)
if '--map' in sys.argv:
    from PIL import Image, ImageDraw
    x0, z0, S = -2300, -2500, 0.42; im = Image.new('RGB', (int(4700 * S), int(5000 * S)), '#f4f2ee'); d = ImageDraw.Draw(im); q = lambda c: [((x - x0) * S, (z - z0) * S) for x, z in c]
    for g, e in way: d.line(q(g.coords), fill='#bbb', width=max(1, int(e['w'] * S)))
    for r in rows:
        if 'site' in r: d.polygon(q(r['site']['ring']), outline='#c33'); [d.ellipse([X - 3, Z - 3, X + 3, Z + 3], fill='#999' if e[2] < 0 else '#080') for e in r['site']['gates'] for X, Z in q([e[:2]])]
        s = r['r']['sides']['all']; d.polygon(q(r['p']), fill=(s.get('tint') if s.get('sys') == 'curtain' else s.get('col')) or '#888', outline='#222')
    im.save(sys.argv[sys.argv.index('--map') + 1])
