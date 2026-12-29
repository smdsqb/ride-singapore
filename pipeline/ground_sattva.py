"""The strip in front of Sattva Knowledge City, where the game starts. Mapped data stop at the road's centre line, so kerb line, footpath,
gate mouths, drop-off lane and levels come from the building's dossier (docs/research, measured on photographs by the front's modeller).

Local frame: a = metres along the road to the north-west, c = metres from the north-west-bound centre line into the campus."""
from geo import *
import shapely
from shapely.geometry import LineString, Polygon
O = np.array([38., 358.]); AX = np.array([-.777, -.629]); CX = np.array([-.629, .777])
xz = lambda a, c: O + np.multiply.outer(a, AX) + np.multiply.outer(c, CX)
def ac(x, z): d = np.stack([np.asarray(x) - O[0], np.asarray(z) - O[1]], -1); return d @ AX, d @ CX
def rect(a0, a1, c0, c1): return Polygon([tuple(xz(a, c)) for a, c in ((a0, c0), (a1, c0), (a1, c1), (a0, c1))])

LANE, GATE = 29.5, -6.4                                  # drop-off lane at c = 29.5; the entry lane between shelter and guard cabin at a = -6.4
def lanes(E, pos):
    """Moves the drop-off lane and the gate lane to where the photographs show them (mapped 3 m and 6 m off)."""
    G = next((e for e in E if 1316727560 in e['ways']), None)
    if G is None: print('  sattva: gate lane not found'); return
    road = next(n for n in (G['a'], G['b']) if any(n in (e['a'], e['b']) and e['name'] for e in E)); inner = G['b'] if road == G['a'] else G['a']
    pos[road], pos[inner] = xz(GATE, -1.35), xz(GATE, LANE)
    for e in E:
        if not {road, inner} & {e['a'], e['b']}: continue
        p = e['p'].copy()
        if 718360012 in e['ways']:
            a, c = ac(p[:, 0], p[:, 1]); front = (c > 20) & (c < 34)
            if a.max() > 60 and front.all(): new = [xz(GATE + 14, LANE), xz(100., LANE)]; p = np.array([p[0], *new, p[-1]] if e['a'] == inner else [p[0], *new[::-1], p[-1]])
            elif a.max() < 60: k = (a < -40) | (c > 60); q = p[k]; new = [xz(-34., 29.), xz(-22., LANE)]; p = np.array([p[0], *new[::-1], *q]) if e['a'] == inner else np.array([*q, *new, p[-1]])
        for n, k in ((e['a'], 0), (e['b'], -1)):
            if n in (road, inner):
                p[k] = pos[n]; d = np.hypot(*(p - pos[n]).T); keep = d > 9; keep[k] = True; keep[0 if k else -1] = True; p = p[keep]
        e['p'] = p

# Foot of the campus side kerb before Octave (a, c), +-0.8 m: frames kv3277305_0154 to 0162 of November 2020 with fitted cameras (Tech Park's modeller). Asphalt there 11.3 to 13.3 m.
# Before a -65 it runs back to the mapped width at a -100: guess. From a 36 on c 5.5, as the five photographs of the start place have it; frame 0163 read again: 4.7 +-1.5.
KERB = ((-100, -65, -61, -52, -46, -43.6, -35.5, -27, -16, -10), (3.9, 5.6, 4.9, 7.2, 6.3, 4.3, 3.6, 3.2, 4.7, 5.0)); INNER = -8.05      # INNER: foot of the median
MOUTH, OPEN = (-61., -52.), (-88., -62.)                 # mouth of the side lane (way 117508708, drawn 14 m further south-east on the map), opening of the median
kerb = lambda a: np.interp(a, *KERB)
def middle(a):
    """Centre of the north-west-bound carriageway: 11.2 m of lanes along the median before Octave, 13.5 m from the way in on. The asphalt reaches on to the kerb."""
    w = np.clip(np.minimum((a + 118) / 25, (8 - a) / 20), 0, 1); w = w * w * (3 - 2 * w); return (INNER + 5.6) * w - 1.35 * (1 - w)

def mouth(E, pos):
    """Slides the junction with the side lane along the road to its measured place. guess: that the lane is back on its mapped line 115 m into the campus."""
    lane = min((e for e in E if 117508708 in e['ways']), key=lambda e: np.hypot(*(np.asarray(e['p'][-1]) - pos_xy(-71, -1.3)))); n1 = lane['b']; cross = next(e for e in E if -3 in e['ways']); n2 = cross['b'] if cross['a'] == n1 else cross['a']; new = {n1: xz((MOUTH[0] + MOUTH[1]) / 2, middle((MOUTH[0] + MOUTH[1]) / 2)), n2: xz(sum(OPEN) / 2, -15.8)}
    q = shapely.get_coordinates(LineString(lane['p']).segmentize(5.)); a, c = ac(q[:, 0], q[:, 1]); w = np.clip((115 - c) / 90, 0, 1); w = w * w * (3 - 2 * w); lane['p'] = xz1(a + (sum(MOUTH) / 2 - a[-1]) * w, c)
    for e in E:
        if e is lane or not {n1, n2} & {e['a'], e['b']}: continue
        for n in (n1, n2):
            for key, k in (('a', 0), ('b', -1)):
                if e[key] != n: continue
                p = e['p']; t = new[n]; at = float(ac(*t)[0]); a, _ = ac(p[:, 0], p[:, 1]); far = a[-1 if k == 0 else 0]; keep = (a - at) * np.sign(far - at) > 3; keep[-1 if k == 0 else 0] = True; keep[k] = False; e['p'] = np.vstack([t[None], p[keep]] if k == 0 else [p[keep], t[None]])
    for n, v in new.items(): pos[n] = v
    lane['p'][-1] = new[n1]; cross['p'] = np.array([pos[cross['a']], pos[cross['b']]], float); return round(float(np.hypot(*(new[n1] - new[n2]))), 1)
def pos_xy(a, c): return xz(a, c)

def carriageways(E, pos):
    """Both carriageways where the ride starts, as five photographs measure them: 13.5 m of asphalt with four lanes north-west (c -8.2 to 5.5),
    3.3 m of median, 8.6 m south-east. For a = -100 to 100. guess: how they run back to the mapped lines beyond that."""
    moved = {}
    def shift(way, c0, a0, a1, a2, a3, name):
        for e in E:
            if way not in e['ways'] or e['bridge']: continue
            q = shapely.get_coordinates(shapely.LineString(e['p']).segmentize(7.0)); a, c = ac(q[:, 0], q[:, 1])
            if not ((a > a0) & (a < a3)).any(): continue
            w = np.interp(a, [a0, a1, a2, a3], [0, 1, 1, 0]); w = w * w * (3 - 2 * w); e['p'] = xz1(a, c * (1 - w) + (middle(a) if name == 'nw' else c0) * w); moved[e['a']], moved[e['b']] = e['p'][0], e['p'][-1]
            if name == 'nw' and e['b'] is not None: full = a.max() > -60; e['w'], e['lanes'], e['fix'] = (13.5, 4, True) if a.min() > -40 else (11.2, 3, True) if full else (10.6, 3, True) if a.min() > -170 else (e['w'], e['lanes'], e['fix'])
            if name == 'se' and a.min() < 60 and a.max() < 120: e['w'], e['fix'] = 8.6, True
    shift(1310173483, -1.35, -150., -100., 84., 108., 'nw'); shift(310895560, -15.8, -150., -100., 72., 111., 'se')
    for n, q in moved.items(): pos[n] = q
    for e in E:
        for n, k in ((e['a'], 0), (e['b'], -1)):
            if n in moved and np.hypot(*(e['p'][k] - moved[n])) > .01: e['p'] = e['p'].copy(); e['p'][k] = moved[n]
def xz1(a, c): return O + a[:, None] * AX + c[:, None] * CX

def mall():
    return Polygon(next(way_xz(b) for b in load_osm('buildings') if b['id'] == 68871414))

def mall_lanes(E):
    """The lane on the east side of the mall keeps clear of its north-east corner; the lanes of the north drive are smooth grey granite, not asphalt
    (both read off photographs by the mall's modeller)."""
    M = mall(); n = 0
    for e in E:
        if 924361224 in e['ways']:
            q = shapely.get_coordinates(LineString(e['p']).segmentize(3.0)); P = shapely.points(q); d = shapely.distance(P, M); need = e['w'] / 2 + 1.0; f = shapely.get_coordinates(shapely.line_interpolate_point(M.exterior, shapely.line_locate_point(M.exterior, P))); u = (q - f) / np.maximum(d, .05)[:, None]
            m = (d < need) & (np.arange(len(q)) > 0) & (np.arange(len(q)) < len(q) - 1); q[m] += u[m] * (need - d[m])[:, None]; e['p'] = q; n += int(m.sum())
        if {1451574679, 1451574683} & set(e['ways']) or 747981454 in e['ways'] and e['p'][:, 1].max() < 285: e['surf'] = 'concrete'
    return n

def mall_ground():
    """The north drive between its lanes."""
    return ('concrete', Polygon([(389, 268), (402, 234), (409, 229), (431, 279), (425, 282)]).buffer(1))

def level(bare):
    """Forecourt levels, metres: road level to c = 8, 30.0 at the planting's back, 30.2 on the forecourt."""
    js, is_ = np.mgrid[0:NZ, 0:NX]; X, Z = TX0 + is_ * STEP, TZ0 + js * STEP; a, c = ac(X, Z); h = bare.copy()
    t = np.where(a > 100, 29.9, 30.2); y = np.interp(c.ravel(), [8, 17, 20], [29.5, 30.0, 1.]).reshape(c.shape); y = np.where(c > 17, t - (t - 30.0) * np.clip((20 - c) / 3, 0, 1), y)
    gap = (a > -8) & (a < 38); fall = np.where(gap, np.clip((130 - c) / 70, 0, 1), np.clip((55 - c) / 15, 0, 1)); w = fall * np.clip(1 - np.maximum(-28 - a, a - 155) / 15, 0, 1) * (c > 7) * (c < 130)
    from ground_inorbit import level as inorbit; return inorbit(h * (1 - w) + y * w), w

def surfaces_():
    """(before medians) wider road and gate aprons; (after) island, footpath with its kerb, planting."""
    v = np.array(sorted(set(np.arange(-100, -9, 3.)) | set(KERB[0]))); foot = lambda d, a0, a1: [tuple(xz(a, kerb(a) + d)) for a in v if a0 <= a <= a1]
    side = [('asphalt', Polygon([tuple(xz(a, INNER + .1)) for a in v] + foot(0, -100, -10)[::-1])), ('asphalt', rect(MOUTH[0], MOUTH[1], 4, 9.)), ('asphalt', rect(*OPEN, -12.5, -7.5))]
    walk = [(k, Polygon(foot(d0, a0, a1) + foot(d1, a0, a1)[::-1])) for a0, a1 in ((-100, MOUTH[0]), (MOUTH[1], -10)) for k, d0, d1 in (('kerb_bw', 0, .15), ('footpath', .15, 2.3))]      # kerb and footpath together 2 to 2.5 m
    way_in = Polygon([tuple(xz(a, c)) for a, c in ((-10, 4), (-10, 5.2), (-6.6, 9.2), (-6.6, 14.5), (36, 14.5), (36, 4))]); bed = Polygon(foot(2.3, MOUTH[1], -10) + [tuple(xz(a, c)) for a, c in ((-6.6, 9.2), (-6.6, 17), (-52.9, 17), (-52.9, 9.5))])
    return side + [('asphalt_old', way_in), ('asphalt_old', rect(101, 118, 5, 17)), ('asphalt_old', rect(128, 150, 5, 17))], \
           [('median', rect(118.2, 127.8, 9.2, 16.8)), ('kerb_yb', rect(118, 128, 9, 17)), ('plaza', rect(-6.6, 36, 14.5, 16.5)), ('footpath', rect(36, 101, 5.6, 7.8)), ('kerb_bw', rect(36, 101, 5.45, 5.6)), ('soil', rect(36, 101, 7.8, 17)), ('soil', bed)] + walk
