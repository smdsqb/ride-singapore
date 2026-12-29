"""Knowledge City Road from T-Works to the corner of Kandukuri Road: lines, widths, gates, side road, height.
Source of every number that is not marked: docs/research/landmarks/knowledge-city-west.json, "road" (street views of October and April 2026, read by eye by the
modeller of that front; campus edge +-0.6 m, median +-0.8 m, far side +-1 m), and docs/research/ground.md, "Knowledge City Road before Sattva".

Local frame: s = metres along the road to the south-east, c = metres into the campus. India drives on the left: the campus side runs south-east."""
import numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
from geo import *
O = np.array([-389., 556.]); AX = np.array([.77019, .63781]); CX = np.array([.63781, -.77019])
xz = lambda s, c: O + np.multiply.outer(np.asarray(s, float), AX) + np.multiply.outer(np.asarray(c, float), CX)
def xz1(s, c): return O + np.asarray(s)[:, None] * AX + np.asarray(c)[:, None] * CX
def sc(p): d = np.asarray(p, float) - O; return d @ AX, d @ CX
R_ = lambda s0, s1, c0, c1: Polygon([tuple(xz(s, c)) for s, c in ((s0, c0), (s1, c0), (s1, c1), (s0, c1))])

# Edge at the median and edge at the footpath of the campus side (c at s). guess: past s 509 both go on straight to the corner; the aerial picture 02 shows the road
# straight and equally wide up to there, no number was read.
_M = ((-160, -62, 60, 170, 259, 318, 509), (3.7, -.5, -1.8, -2.9, -3.3, -4.4, -5.3)); _E = ((-160, -62, 60, 170, 318, 509), (17.0, 14.2, 12.8, 12.4, 10.3, 8.0))
def _line(t, s):
    x, y = np.array(t, float); s = np.asarray(s, float); g0, g1 = (y[1] - y[0]) / (x[1] - x[0]), (y[-1] - y[-3]) / (x[-1] - x[-3])
    return np.where(s < x[0], y[0] + (s - x[0]) * g0, np.where(s > x[-1], y[-1] + (s - x[-1]) * g1, np.interp(s, x, y)))
median_edge = lambda s: _line(_M, s)
campus_edge = lambda s: _line(_E, s)
MEDIAN, FAR, WALK, FAR_WALK, PARK = 2.6, 14.25, 5.8, 3.5, 3.2      # median, far carriageway (14 to 14.5), footpaths, strip for parked cars at the outer edge
far_in = lambda s: median_edge(s) - MEDIAN
far_out = lambda s: far_in(s) - FAR
S0, S1 = -163., 575.                                               # the median begins (its opening at T-Works ends about s -165) and the corner

NEAR, FARW = {822229554, 1425543549}, {117508551, 1425543548}      # ways of the two carriageways; the campus side runs with s, the far one against it
OPEN = (259., 275.)                                                # opening of the median at gate 8 and the side road
# Gates: way, s from and to, c of the inner end, change of height against the road reached at the c given behind it
GATES = {12: (1188049067, -.1, 4.7, 27.6, -1.0, 28.), 11: (1188049065, 77., 83.5, 31., 0., 31.), 10: (1188049066, 92.6, 99., 31., 0., 31.), 9: (1188050915, 121.8, 127.6, 33., .8, 24.), 8: (1188050916, 246.6, 254.5, 33., 0., 33.)}
LANE_C, LANE_W = 29.25, 4.5                                        # lane behind gate 12 (way 1188049064), s -39 to 0, its outer edge at c 31.5
ISLAND = [(254.6, 13.7), (262.4, 13.7), (264, 13.9), (265.6, 15.1), (267, 17.2), (268.3, 24.2), (269.5, 41.8)]      # edge of the island beside the side road
SIDE_WAY = 117508708

# Height. Supports: campus ground at s 0 (20.2, as before); slope 2.1 to 2.9 % between s 45 and 225 (the same fixed things seen from two street-view places each, by the
# modeller of the front); laser of November 2019 on the road, 32.5 to 32.8 between s 500 and 523. guess: even grades between them, level from there to the corner.
# The radar height models show the hill of before the road, up to 6 m higher; the solved photograph of July 2020 fixes no height (its eye hung on the old terrain).
YS, YV = (-20., 20., 225., 500., 523., 575.), (20.2, 20.4, 25.9, 32.5, 32.8, 32.9)
height = lambda s: np.interp(s, YS, YV)

def no_zebra(p):
    """At the opening before gate 8 nothing is painted across the road (aerial picture 26, looked at only)."""
    return float(np.hypot(*(np.asarray(p[:2], float) - xz(267, -4.7)))) < 22

def _mid(s): return (median_edge(s) + campus_edge(s)) / 2
def _far(s): return far_in(s) - FAR / 2
SHIFT = ((-60, 0, 80, 90, 120, 160, 200, 250, 268, 300), (0, 2.3, .25, 5.8, 4.7, 0, 0, .5, -1., 0))      # nodes at the gates move along the road to the measured lanes
T_IN = np.array([-200., 11.4])                                     # junction at T-Works, campus side: where the mapped approach meets the new line. guess
CURVE = [(-153., -7.4), (-159., -10.4), (-164., -15.), (-167., -20.5)]      # far side: the bend into the road past T-Works, from s -146. guess

def _split(E, pos, e, s, name):
    """Cuts edge e at s metres from its start; returns (first part, second part)."""
    l = LineString(e['p']); c = cum(e['p']); q = np.array(l.interpolate(s).coords[0]); n = ('kc', name); pos[n] = q.copy(); f = {**e, 'ways': list(e['ways']), 'p': np.vstack([q[None], e['p'][c > s + .3]]), 'a': n}
    e['p'], e['b'] = np.vstack([e['p'][c < s - .3], q[None]]), n; E.append(f); return e, f

def roads(E, pos):
    """Moves both carriageways with their nodes, the gate lanes and the mouth of the side road. Returns the number of edges moved."""
    from roads_local import Moves
    M = Moves(E, pos); near = [e for e in E if NEAR & set(e['ways'])]; far = [e for e in E if FARW & set(e['ways'])]; ix = {id(e): i for i, e in enumerate(E)}
    for I, line in ((near, _mid), (far, _far)):
        for e in I:
            def f(q, line=line): s, c = sc(q); s2 = s + np.interp(s, *SHIFT); return xz1(s2, line(s2)) - q
            M.edge(ix[id(e)], f)
    first = lambda I: min((float(sc(e['p'][k])[0]), str(e[key]), e[key]) for e in I for k, key in ((0, 'a'), (-1, 'b')))[2]
    t_in, t_out = first(near), first(far); M.node.pop(t_out, None); M.node[t_in] = xz(*T_IN) - np.asarray(pos[t_in], float)[:2]; n = M.done()
    # the two ends at T-Works. e: [node, bend, straight ...], written from the node outwards
    def rebuild(e, node, head, keep):
        rev = e['b'] == node; p = e['p'][::-1] if rev else e['p']; s, _ = sc(p); q = np.vstack([np.array(head, float), p[s > keep]]); e['p'] = q[::-1] if rev else q
    e = next(e for e in near if t_in in (e['a'], e['b'])); rebuild(e, t_in, [xz(*T_IN), xz(-163, _mid(-163)), xz(-155, _mid(-155))], -150); cut(E, pos, e, t_in, xz(S0 + 2, _mid(S0 + 2)), 'near')
    e = next(e for e in far if t_out in (e['a'], e['b'])); rebuild(e, t_out, [pos[t_out]] + [xz(*v) for v in CURVE[::-1]] + [xz(-146, _far(-146))], -140); cut(E, pos, e, t_out, xz(-146, _far(-146)), 'far')
    for e in E:
        if t_in not in (e['a'], e['b']) or NEAR & set(e['ways']): continue
        s, c = sc(e['p'])
        if c.max() > 30: k = (np.hypot(*(e['p'] - xz(*T_IN)).T) > 9) & (c > 12); e['p'] = np.vstack([e['p'][k], xz(*T_IN)[None]]) if e['b'] == t_in else np.vstack([xz(*T_IN)[None], e['p'][k]])      # the approach keeps its line and ends where it meets the road
        else: e['p'] = np.array([pos[e['a']], pos[e['b']]], float)[:, :2]
    for e in list(E):
        if (NEAR | FARW) & set(e['ways']):
            s, _ = sc(e['p']); v = np.linspace(max(s.min(), S0), min(s.max(), S1), 9); isn = bool(NEAR & set(e['ways'])); e['w'], e['lanes'], e['fix'], e['surf'], e['park'] = (round(float((campus_edge(v) - median_edge(v)).min()) - .02, 2) if isn else FAR), 3, True, 'concrete', PARK
            if e.get('bend'): e['w'], e['lanes'], e['park'] = 9.0, 2, 0      # guess
            if s.min() > S1 - 5: e['park'], e['surf'] = 0, ''               # inside the crossing with Kandukuri Road
        if 1390626701 in e['ways']: e['w'], e['fix'], e['surf'] = OPEN[1] - OPEN[0] - .5, True, 'concrete'
        if SIDE_WAY in e['ways'] and np.hypot(*(e['p'] - xz(267, 5)).T).min() < 14:
            q = shapely.get_coordinates(LineString(e['p']).segmentize(4.)); s, c = sc(q); w = np.clip((c - 8) / 12, 0, 1) * np.clip((95 - c) / 45, 0, 1); w = w * w * (3 - 2 * w); e['p'] = xz1(s + (np.minimum(271.9 + np.clip(c - 24, 0, 18) * .068, 272.4) - s) * w, c); e['beside'] = 5.8      # between the island and Gowra Palladium's mapped wall (s 275.7), whose place is doubtful
            a, b = _split(E, pos, e, LineString(e['p']).project(Point(xz(sc(e['p'])[0][np.abs(sc(e['p'])[1] - 13.7).argmin()], 13.7))), 'side road'); (a if sc(a['p'])[1].min() < 8 else b)['surf'] = 'concrete'      # the mouth lies in the road's own concrete
    for g, (way, a, b, c1, _, _) in GATES.items(): gate(E, pos, g, way, (a + b) / 2, c1, b - a)
    return n

def cut(E, pos, e, node, at, name):
    """Splits off the bend between the node and the point `at`."""
    first, rest = _split(E, pos, e, LineString(e['p']).project(Point(at)), name); (first if first['a'] == node else rest)['bend'] = True

def gate(E, pos, g, way, s0, c1, w):
    """Lane from the road straight in to c1, w wide; behind it the mapped lane, which it meets again within 14 m."""
    L = [(e, k) for e in E if way in e['ways'] for k in (0, -1)]; e, k = min(L, key=lambda t: (lambda s, c: abs(s - s0) + 3 * abs(c - 5))(*sc(t[0]['p'][t[1]])))
    p = e['p'] if k == 0 else e['p'][::-1]; q = shapely.get_coordinates(LineString(p).segmentize(5.)); s, c = sc(q); i = np.arange(len(c)) > 3
    if g == 12: rest = np.flatnonzero((c > 42) & i)[0]; new = [p[0], xz(s0, 12.5), xz(s0, c1), xz(s0 - 3.5, LANE_C), xz(-33.5, LANE_C), xz(-38, 33.5), xz(-38.7, 39.)]      # turns behind the ramp into the lane along the front
    else: rest = np.flatnonzero((c > c1 + 14) & i)[0]; new = [p[0], xz(s0, 12.5), xz(s0, c1)]
    p = np.vstack([np.array(new, float), q[rest:]]); e['p'] = p if k == 0 else p[::-1]; a, b = _split(E, pos, e, LineString(e['p']).project(Point(xz(s0, c1))), f'gate {g}'); front, back = (a, b) if k == 0 else (b, a)
    front['gate'], front['surf'], front['gate_no'] = w, 'concrete', g; back.pop('gate', None)
    if g == 12: a, b = _split(E, pos, back, LineString(back['p']).project(Point(xz(-38.7, 39.))), 'lane 12'); b['lane12'] = True; a.pop('lane12', None)

def after(E):
    """Widths that the fitting to neighbours and mapped buildings must not touch: they are measured."""
    n = 0
    for e in E:
        if 'gate' in e: e['w'] = e['gate']; n += 1
        if e.get('lane12'): e['w'] = LANE_W
        if 'beside' in e: e['w'] = e['beside']
    return n

# ---- height ----
on = lambda v: (lambda t: t * t * (3 - 2 * t))(np.clip(v, 0, 1))
def level(h):
    """Bare earth beside the road brought to the road: flat to c 29 before the campus, eased out behind that; on the far side the hill stays and ends in a cut, as the
    photograph of July 2020 shows it (rock foot 5.5 m behind the axis of the lay-by). guess: how far the easing reaches (36 m), the foot of the slope past s 345."""
    js, is_ = np.mgrid[0:NZ, 0:NX]; X, Z = TX0 + is_ * STEP, TZ0 + js * STEP; s, c = sc(np.stack([X, Z], -1)); h = h.copy(); k = (s > -60) & (s < 640) & (c > -80) & (c < 80); s, c, y = s[k], c[k], h[k]
    t = height(s); toe = np.interp(s, [90, 112, 340, 352], [-26, -36, -36, -26]); side = np.where(c > 29, on((65 - c) / 36), np.where(c < toe, np.where(y > t, on((c - toe + 6) / 6), on((c - toe + 24) / 24)), 1.))
    w = side * on((s + 40) / 40) * on((620 - s) / 60); h[k] = y * (1 - w) + t * w; return h

def known(E):
    """Heights the solver of the roads has to meet: (edge, metres along it, height, weight)."""
    out = []
    for i, e in enumerate(E):
        s, c = sc(e['p'])
        if (NEAR | FARW) & set(e['ways']): out += [(i, float(d), float(height(v)), 1.) for d, v in zip(cum(e['p']), s) if -5 < v < 545]
        if 'gate' in e: *_, dy, c2 = GATES[e['gate_no']]; out += [(i, float(d), float(height(u)) + dy * float(np.clip((v - 18.6) / (c2 - 18.6), 0, 1)), 1.) for d, u, v in zip(cum(e['p']), s, c)]
    return out

def strips(E):
    """Level land on the road's crossfall up to c 29, without the lanes that rise or fall through it: (area, edges whose height it takes)."""
    near = [i for i, e in enumerate(E) if NEAR & set(e['ways'])]; v = np.arange(-60, 541, 20.); front = [tuple(xz(s, campus_edge(s) + 1)) for s in v]; back = [tuple(xz(s, 29. if s < 250 else campus_edge(s) + 8)) for s in v]
    return [(Polygon(front + back[::-1]).difference(unary_union([R_(GATES[g][1], GATES[g][2], 8, GATES[g][3] + 4).buffer(4.5) for g in (12, 9)])), near)]

def hold(E, goal, wr, near):
    """Writes the level land into the carving's targets (see ground_inorbit.hold)."""
    js, is_ = np.mgrid[0:NZ, 0:NX]; X, Z = TX0 + is_ * STEP, TZ0 + js * STEP
    for area, L in strips(E):
        if not L: continue                                            # a cut-out without this road
        x0, z0, x1, z1 = area.bounds; k = (X >= x0) & (X <= x1) & (Z >= z0) & (Z <= z1); k[k] = shapely.contains_xy(area, X[k], Z[k]); P = shapely.points(X[k], Z[k]); ln = [LineString(E[i]['p']) for i in L]; best = np.array([shapely.distance(P, l) for l in ln]).argmin(0); y = np.zeros(int(k.sum()))
        for j, l in enumerate(ln): m = best == j; y[m] = np.interp(shapely.line_locate_point(l, P[m]), cum(E[L[j]]['p']), E[L[j]]['y'])
        goal[k], wr[k], near[k] = y, 2e4, 0

# ---- surfaces ----
def _band(f0, f1, s0, s1, n=60): v = np.unique(np.r_[np.linspace(s0, s1, n), [t for t in _M[0] + _E[0] if s0 < t < s1]]); return Polygon([tuple(xz(s, f0(s))) for s in v] + [tuple(xz(s, f1(s))) for s in v[::-1]]).buffer(0)
JUNCTION = [(-163, 17.1), (-181, 16.6), (-196, 15.6), (-200, 15.), (-200, 11.4), (-168, -24.8), (-164.5, -24.), (-160, -18.5), (-154, -15.8), (-146, -14.2), (-146, 1.)]      # guess: outline of the open junction at T-Works between the measured ends
FLUSH = ((44, 98), (106, 130))                                     # footpath level with the road
def gates_open():
    """The footpath is paved like the road from 2 m left to 2 m right of each lane, no kerb across."""
    return unary_union([R_(a - 2, b + 2, campus_edge((a + b) / 2) - .3, campus_edge((a + b) / 2) + WALK) for _, a, b, *_ in GATES.values()])

def surfaces():
    """(paved, laid with the roads), (solids behind it)."""
    side = Polygon([tuple(xz(s, c)) for s, c in [(262.4, 13.7)] + ISLAND[2:] + [(275.4, 41.8), (275.4, 20), (278.5, 13.7)]])
    paved = [('concrete', _band(campus_edge, median_edge, S0, S1)), ('concrete', _band(far_in, far_out, -146, S1)), ('concrete', Polygon([tuple(xz(*q)) for q in JUNCTION])), ('concrete', R_(OPEN[0], OPEN[1], -9, 0)), ('concrete', gates_open()), ('asphalt', side), ('concrete', Polygon([tuple(xz(*q)) for q in [(254.5, 10.8), (254.5, 13.7), (278.5, 13.7), (281, 10.8)]]))] + [('concrete', R_(a, b, campus_edge(a) - .3, c1)) for _, a, b, c1, *_ in GATES.values()]
    back = lambda s: campus_edge(s) + WALK; stone = lambda s: campus_edge(s) + .15
    whole = lambda f0, f1: _band(f0, f1, S0, 244.6).union(_band(f0, f1, 281, 556)).difference(R_(-150, -140, 0, 40)); flush = unary_union([R_(a, b, 8, 24) for a, b in FLUSH]); walk = whole(campus_edge, back)
    corner = Polygon([tuple(xz(*q)) for q in [(275.4, 24.), (275.4, 20.), (281.1, 11.), (281.1, 17.)]]); isle = Polygon([tuple(xz(*q)) for q in ISLAND + [(254.6, 41.8)]]); far = _band(far_out, lambda s: far_out(s) - .15, -140, 556); fwalk = _band(lambda s: far_out(s) - .15, lambda s: far_out(s) - FAR_WALK, -140, 556)
    return paved, [('plaza', walk.intersection(flush)), ('kerb', whole(campus_edge, stone).difference(flush)), ('footpath', whole(stone, back).difference(flush)), ('kerb_bw', isle.difference(isle.buffer(-.15))), ('footpath', isle.buffer(-.15)), ('footpath', corner), ('plaza', R_(83.5, 92.6, 18, 31)), ('kerb_bw', far), ('footpath', fwalk)]

def zones():
    """Kerb colours: (green and white: far side, median, round the island), (plain: campus side)."""
    a, b = (lambda s: campus_edge(s) - 1), (lambda s: campus_edge(s) + 8)
    return _band(lambda s: median_edge(s) + 1.2, lambda s: far_out(s) - 6, -175, 580).union(Polygon([tuple(xz(*q)) for q in ISLAND + [(254, 41.8), (254, 13)]]).buffer(1)), _band(a, b, S0, 250).union(_band(a, b, 280, 560))

# ---- paint ----
SOLID = ((50., 230., .5), (440., 575., 3.2))                       # s from, to, distance of the solid yellow line from the campus edge. Seen at s 50 to 230 and at s 509; guess: that the second one begins at 440
RUMBLE = (-150., 312.)                                             # bars across the campus side
