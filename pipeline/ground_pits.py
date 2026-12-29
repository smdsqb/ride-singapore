"""The large building sites: pits cut into the rock. Numbers for the builders of slabs, cranes and walls: docs/handover/pits.md (keep both alike).
Mindspace flyover site (Prestige Oberoi and plot 764360781): fence line and frames from two solved aerial cameras (src/landmarks/galaxy/site.ts), the floor measured in a third
picture of October 2026 against the twelve storeys of LTM (4.17 m each) and the main road: 20 m under the corner of LTM's plot, 24 m under the main road, +-2 m.
guess: levels inside the broken rock (+-3 m), the bench under Galaxy's wall, how rough the floor is."""
import numpy as np, shapely
from shapely.geometry import Polygon, LineString
from geo import *

FLOOR = 12.5
# edge of the pit = top of the rock or concrete face, 2 m inside the fence along the main road and the flyover, 5 m along Dallas Centre Road
RIM = [(-727, 11), (-719.5, -9.5), (-700.5, -27), (-676.7, -47.5), (-655.4, -67.5), (-643.8, -78.5), (-631.3, -91), (-616.6, -103.5), (-599.5, -123.3), (-581, -116.5), (-562.8, -108.6), (-547.2, -96.8), (-504.8, -60.6), (-465.4, -26.4),
       (-433.3, 9.6), (-432.4, 16.4), (-499.3, 97.3), (-534.2, 126), (-579.6, 176.7), (-602, 204.5), (-636.5, 206), (-717.5, 130), (-665.6, 70)]
# the broken rock not yet dug, in the south-east part; its west edge falls sheer to the floor
ROCK = [(-534.2, 126), (-549, 114), (-558, 105), (-572, 91), (-583, 83), (-589, 74), (-574, 54), (-561.5, 33), (-551, 19), (-537, 2), (-524, -8), (-514, -24), (-502, -58.3), (-465.4, -26.4), (-433.3, 9.6), (-432.4, 16.4), (-499.3, 97.3)]
BOWL = [(-526, 84), (-509, 89), (-491, 74), (-487, 64), (-482, 54), (-471, 38), (-461, 24), (-466, 2), (-482, -20), (-499, -24), (-517, 2), (-534, 18), (-546, 40), (-556, 62), (-550, 76)]
TRACK, SHELF, LOW = 31.0, 25.0, 22.5      # dirt track inside the fence of Dallas Centre Road; top of the rock along the sheer edge; floor of the bowl
RAMP = [(-448, 12, 31.0), (-463, -10, 28.5), (-480, -26, 25.5), (-496, -26, 22.8)]      # from the track down along the flyover's fence into the bowl
BENCH = LineString([(-717.5, 130), (-636.5, 206)])      # under Galaxy's wall: a bench of 17 for 10 m, then a slope to the floor over 14 m

def sm(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def level(X, Z):
    """Wanted level inside RIM."""
    P = shapely.points(X, Z); rough = .22 * np.sin(X * .31 + Z * .17) + .18 * np.sin(X * .13 - Z * .37)
    y = FLOOR + 4.5 * (1 - sm((shapely.distance(BENCH, P) - 10) / 14)) + rough
    rock, bowl = Polygon(ROCK), Polygon(BOWL); wall = LineString(ROCK[1:13]); fence = LineString([(-431, 9), (-430, 17), (-496, 100.5), (-534, 131)])
    df, dw, db = shapely.distance(fence, P), shapely.distance(wall, P), shapely.distance(bowl, P)
    top = np.where(df < 15, TRACK - 1.2 * sm(-(X + 470) / 60), SHELF)
    r = top + (2.2 * np.sin(X * .23 + Z * .41) + 1.1 * np.sin(X * .57 - Z * .29)) * np.where(df < 15, .12, .55)
    r = np.where(db <= 0, LOW + 1.5 * sm(1 - dw / 26) + 1.4 * rough, np.where(df < 15, r, LOW + (r - LOW) * sm(db / 7)))
    q = np.array(RAMP); L = LineString(q[:, :2]); s = shapely.line_locate_point(L, P); d = shapely.distance(L, P); ry = np.interp(s, cum(q), q[:, 2]); w = 1 - sm((d - 5) / 6)
    return np.where(shapely.contains(rock, P), r * (1 - w) + ry * w, y)

# plots beside the pit whose paving must not hang over: LTM's and Galaxy's; no node nearer than one cell's diagonal is dug
PLOTS = LineString([(-739, 3), (-662.5, 70), (-719, 133), (-637, 209)]); CELL = 5.7
def around(a, f):
    """Largest or smallest value (f) of the eight neighbours."""
    p = np.pad(a, 1, mode='edge'); return f.reduce([p[1 + dj:p.shape[0] - 1 + dj, 1 + di:p.shape[1] - 1 + di] for dj in (-1, 0, 1) for di in (-1, 0, 1) if dj or di])

def dig(bare, E, is_deck):
    """Cuts the pit, never up. A step from node to node is 5.5 m at most (54 degrees): the drawn triangles leave the bilinear grid by more than a metre where it falls further."""
    p = Polygon(RIM); i0, i1 = int((p.bounds[0] - TX0) / STEP) - 1, int((p.bounds[2] - TX0) / STEP) + 3; j0, j1 = int((p.bounds[1] - TZ0) / STEP) - 1, int((p.bounds[3] - TZ0) / STEP) + 3
    X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP); P = shapely.points(X, Z); road = shapely.unary_union([l.buffer(e['w'] / 2) for e in E if not is_deck(e) for l in [LineString(e['p'])] if l.distance(p) < 20])
    h = bare.copy(); s = h[j0:j1, i0:i1]; m = shapely.contains(p, P) & (shapely.distance(PLOTS, P) > CELL) & (shapely.distance(road, P) > 3.2 + CELL); t = np.where(m, np.minimum(s, level(X, Z)), s)
    for _ in range(6): t = np.where(m, np.minimum(np.maximum(t, around(t, np.maximum) - 5.5), s), s)
    s[:] = t; return h

def cutting(h, E, is_deck):
    """Dallas Centre Road runs through rock: its walls stand sheer behind the footpath, 10 to 20 m high (aerial pictures of October 2026). The relaxed ground is a slope of 13 m there;
    from 8.5 m beside the asphalt (footpath and kerb interpolate from everything nearer) the ground stands at the height it has 19 m away, at most 16 m over the road.
    guess: that the face is equally steep all along; its height is the relief's."""
    i0, i1 = int((-545 - TX0) // STEP), int((-370 - TX0) // STEP); j0, j1 = int((985 - TZ0) // STEP), int((1385 - TZ0) // STEP); X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP); P = shapely.points(X, Z); g = Grid(h)
    box = shapely.box(-520, 940, -395, 1392); R, O = [], []
    for e in E:
        if is_deck(e): continue
        l = LineString(e['p']); (R if e['cls'] == 'tertiary' and l.intersection(box).length > .6 * l.length else O).append((l, e['w'] / 2))
    D = np.stack([shapely.distance(P, l) - w for l, w in R]); k = D.argmin(0); d = D.min(0); T = shapely.points(X, Z); q = np.zeros(X.shape + (2,))
    for i, (l, w) in enumerate(R): m = k == i; q[m] = shapely.get_coordinates(shapely.line_interpolate_point(l, shapely.line_locate_point(l, P[m])))
    v = np.stack([X, Z], -1) - q; L = np.maximum(np.hypot(v[..., 0], v[..., 1]), 1e-6); u = v / L[..., None]; hw = np.array([w for _, w in R])[k]; far = q + u * (hw + 19)[..., None]; yr = g.at(q[..., 0], q[..., 1]); yf = np.minimum(g.at(far[..., 0], far[..., 1]) - .1 * (19 - d), yr + 16)
    own = shapely.distance(shapely.unary_union([l.buffer(w) for l, w in O if l.distance(box) < 60]), P); f = sm((yf - yr - 2.5) / 3) * (d >= 8.5) * (d < 19) * sm((own - 8) / 4); out = h.copy(); s = out[j0:j1, i0:i1]; n = np.maximum(s, s + (yf - s) * f)
    # The west side near the mouth: the relief is flat there, the pictures show a hill with a rock face from about 35 m behind the main road on. guess: 9 m high at the face, falling to the shops over 22 m.
    west = u[..., 0] < 0; add = 9 * sm((1342 - Z) / 14) * sm((Z - 1215) / 40) * (1 - sm((d - 10) / 22)) * (d >= 8.5) * sm((own - 8) / 4) * west; n = np.maximum(n, np.where(add > .3, yr + add, -99)); o = s.copy()
    for _ in range(6): n = np.maximum(np.minimum(n, around(n, np.minimum) + 4.5), o)      # two steps of the grid where it is higher: see dig()
    print('  cutting of Dallas Centre Road: nodes', int((n > s + .05).sum()), 'raised by up to', round(float((n - s).max()), 1), 'm'); s[:] = n; return out

def final(cm, E, is_deck):
    """Both on the finished heights (int16, cm), after the terrain has been relaxed: relaxing would round the faces off. No road, kerb or footpath takes its height from a node changed here."""
    h = cm / 100.; n = cutting(dig(h, E, is_deck), E, is_deck); return np.where(np.abs(n - h) > .004, np.rint(n * 100), cm).astype(cm.dtype)
