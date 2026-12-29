"""Mindspace: the gate roads, the pit of Building 18, the pond at the junction.
Facts: docs/research/landmarks/mindspace.md and mindspace-junction.md. Kerb colours: ground_kerbs.py."""
import json
import numpy as np, shapely
from shapely.geometry import Polygon, Point
from geo import *
PARK_WAY = 292816639                                                 # OSM landuse "Mindspace Technology Park"
GATE_X = -541.                                                       # west of the portal the kerbs are not the park's
# guess: outline and depth. Known are only the place, about (-565,-274), "deep rock pit", and the hoarding round it. It fills the free ground
# between the junction's footpath, the entry road and the service lane; the floor lies some 10 m under the street.
PIT = Polygon([(-580, -302), (-546, -303), (-524, -295), (-516, -272), (-531, -241), (-553, -231), (-580, -231)])
FLOOR = 22.5

def park():
    w = next(e for e in load_osm('land') if e['id'] == PARK_WAY and e['type'] == 'way'); p = Polygon(way_xz(w)).buffer(8); x0, z0, x1, z1 = p.bounds
    return p.intersection(shapely.box(GATE_X, z0, x1, z1))

def dig(bare):
    """Cuts the pit: straight down between two grid lines (4 m), as steep as the grid can show."""
    i0, i1 = int((PIT.bounds[0] - TX0) / STEP) - 1, int((PIT.bounds[2] - TX0) / STEP) + 3; j0, j1 = int((PIT.bounds[1] - TZ0) / STEP) - 1, int((PIT.bounds[3] - TZ0) / STEP) + 3
    X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP); P = shapely.points(X, Z); d = np.where(shapely.contains(PIT, P), shapely.distance(PIT.exterior, P), 0)
    rough = .8 * np.sin(X * .31 + Z * .17) + .6 * np.sin(X * .13 - Z * .37); h = bare.copy(); s = h[j0:j1, i0:i1]; s[:] = np.where(d > 1.2, np.minimum(s, FLOOR + rough), s); return h

# Beside the circle (three photographs and the skywalk ring, by the junction's modeller): the pavement in front of Mindspace Social lies level with the road up to
# the stone wall at radius 28.1; the ground under the terrace of Social Rocks is at 27.3 behind its fence. guess: the terrace is 12 m deep.
WALL_R = 28.1
def sector(r0, r1, a0=177., a1=259.):
    from roads_local import RING; t = np.radians(np.linspace(a0, a1, 40)); q = np.column_stack([np.sin(t), -np.cos(t)]); return Polygon(np.vstack([RING + q * r1, (RING + q * r0)[::-1]]))
TERRACE = Polygon([(-358.1, -203.3), (-380.7, -221.5), (-388.2, -212.2), (-365.6, -194.0)])

def pavement():
    """Kerb and footpath of the circle in front of Mindspace Social; its grey and pink tiles are laid by the landmark."""
    from roads_local import KERB_R; return [('kerb_bw', sector(KERB_R, KERB_R + .15)), ('footpath', sector(KERB_R + .15, WALL_R))]

def circle(bare):
    """Levels the ground there; it returns to its own slope over 6 m."""
    h = bare.copy(); i0, j0, i1, j1 = (int(v) for v in ((-440 - TX0) // STEP, (-270 - TZ0) // STEP, (-335 - TX0) // STEP, (-170 - TZ0) // STEP)); X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP); P = shapely.points(X, Z); s = h[j0:j1, i0:i1]
    for area, y in ((TERRACE.buffer(2), 27.3), (sector(14, WALL_R + 2.5, 168, 264), 27.2)):
        w = np.clip(1 - shapely.distance(area, P) / 6, 0, 1); w = w * w * (3 - 2 * w); s[:] = s * (1 - w) + y * w
    # Before the south wall of 12A the ground holds 23.5 m up to the wall, x 20 to 85 (photos 26900 and 98175); 6 m on under the building, so that the 4 m grid does not sag there.
    i0, j0, i1, j1 = (int(v) for v in ((0 - TX0) // STEP, (-20 - TZ0) // STEP, (108 - TX0) // STEP, (60 - TZ0) // STEP)); X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP); P = shapely.points(X, Z); s = h[j0:j1, i0:i1]
    w = np.clip(1 - shapely.distance(Polygon([(16, -1.5), (86, 21.5), (83, 34), (14, 11.6)]), P) / 6, 0, 1); s[:] = np.maximum(s, s * (1 - w) + 23.5 * w)
    return h

def hold(goal, wr, near):
    """The strip before 12A keeps its level while the terrain is relaxed: inside a footprint the ground wants to be one plane, and the floor of 12A, 7 m lower at its
    north end, drew the strip down to 21.4 m at the wall."""
    i0, j0, i1, j1 = (int(v) for v in ((0 - TX0) // STEP, (-20 - TZ0) // STEP, (108 - TX0) // STEP, (60 - TZ0) // STEP)); X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP)
    k = shapely.contains(Polygon([(16, -1.5), (86, 21.5), (83, 34), (14, 11.6)]), shapely.points(X, Z)) & (near[j0:j1, i0:i1] >= 5.7); goal[j0:j1, i0:i1][k] = 23.5; wr[j0:j1, i0:i1][k] = 4000.

def slide(E, pos, cross, targets):
    """Moves a median opening: both ends of its short edge run along their carriageways to the points nearest to `targets`."""
    from shapely.geometry import LineString; from shapely.ops import substring
    for n, t in zip((cross['a'], cross['b']), targets):
        i = [e for e in E if e is not cross and e['b'] == n]; o = [e for e in E if e is not cross and e['a'] == n]; assert len(i) == len(o) == 1, 'an opening between other arms'
        i, o = i[0], o[0]; L = LineString(np.vstack([i['p'], np.asarray(o['p'])[1:]])); s = L.project(Point(t)); i['p'] = shapely.get_coordinates(substring(L, 0, s)); o['p'] = shapely.get_coordinates(substring(L, s, L.length)); pos[n] = i['p'][-1].copy()
    cross['p'] = np.array([pos[cross['a']], pos[cross['b']]], float)

def shift(E, pos, area, v, ease=12.):
    """Moves the service lanes inside `area` by v, back to nothing over `ease` metres."""
    f = lambda q: (lambda w: (w * w * (3 - 2 * w))[:, None] * np.asarray(v))(np.clip(1 - shapely.distance(area, shapely.points(q)) / ease, 0, 1)); hit = {k for e in E if e['cls'] == 'service' for k in (e['a'], e['b']) if shapely.distance(area, Point(pos[k])) < ease}
    for e in E:
        p = np.array(e['p'], float)
        if e['cls'] == 'service' and shapely.distance(area, shapely.points(p)).min() < ease: p = p + f(p)
        elif not {e['a'], e['b']} & hit: continue
        for k, i in ((e['a'], 0), (e['b'], -1)):
            if k in hit: p[i] = np.asarray(pos[k], float) + f(np.asarray(pos[k], float)[None])[0]
        e['p'] = p
    for k in hit: pos[k] = np.asarray(pos[k], float) + f(np.asarray(pos[k], float)[None])[0]

def south(E, pos):
    """In front of Mindspace South (its modeller, solved photos): the median opens at x -41 to -32 (65773; its walls end at (-38,47) and (-29,48)), and the lanes
    before the east half of 12C and at the north-west corner of 12A lie 1.5 m further from the walls."""
    x = next(e for e in E if 626350971 in e['ways']); up = pos[x['a']][1] < pos[x['b']][1]; t = [(-34.2, 35.9), (-35.8, 51.9)]; slide(E, pos, x, t if up else t[::-1]); x['w'] = 9.0
    shift(E, pos, Polygon([(34, 82), (64, 91), (62, 100), (32, 91)]), (.44, -1.43)); shift(E, pos, Polygon([(2, -40), (6, -64), (22, -66), (20, -60), (9, -55), (6, -40)]), (-1.0, -1.87))

RINGS = (0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19)
def paved():
    """Paved ground seen in its photographs, flush with the asphalt; before 12A it reaches from the benches to the lane, no kerb and no footpath (98175)."""
    R = json.load(open(f'{ROOT}/data/dossier/clear/mindspace-south.json'))['paved']; far = np.array(R[19]); edge = far[len(far) // 2:] if len(far) % 2 == 0 else far
    return [('plaza', Polygon(np.vstack([edge, (edge + [-.9, 4.4])[::-1]])))] + [('plaza', Polygon(R[k]).buffer(0)) for k in RINGS]

def roads(E, pos):
    """The gate stands about 7 m north of the mapped lines (measured: inbound lane z -343.5, island -340 to -333, outbound lane z -329 at x -557 to -546,
    +-1.5 m); both carriageways bend there. The service road of the demolished Building 7 runs through the new Building 8 and goes."""
    from roads_graph import spaced
    for e in [e for e in E if 693003570 in e['ways'] and e['cls'] == 'service']: E.remove(e)
    south(E, pos)
    ease = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(np.minimum((np.asarray(x) + 592) / 28, (-500 - np.asarray(x)) / 36), 0, 1))
    sh = lambda p: -ease(p[:, 0]) * np.interp(p[:, 1], [-338, -322], [6.6, 7.3]); n = 0; moved = set()
    for e in E:
        p = e['p']
        if e['bridge'] or e['tunnel'] or e['cls'] not in ('tertiary', 'link', 'foot') or not ((p[:, 0] > -592) & (p[:, 0] < -500) & (p[:, 1] > -350) & (p[:, 1] < -308)).any(): continue
        if e['cls'] != 'foot': e['p'] = spaced(p, 3., 6.) if len(p) < 4 else p; p = e['p']; q = p.copy(); q[:, 1] += np.where((p[:, 1] > -352) & (p[:, 1] < -300), sh(p), 0); e['p'] = q; n += 1; moved |= {e['a'], e['b']}
    for k in moved:
        v = np.asarray(pos[k], float)[None]; pos[k] = v[0] + [0, float(sh(v)[0]) if -352 < v[0, 1] < -300 else 0]
    for e in E:
        for end, k in ((0, e['a']), (-1, e['b'])):
            if k in moved: e['p'] = e['p'].copy(); e['p'][end] = pos[k]
    return n

def pond():
    """Dark still water in the overgrown pit beside the junction (OSM 122796940; satellite infrared of April and December 2026).
    guess: its level, 6 m under the road, and that the water ends some 4 m inside the mapped outline."""
    w = next(e for e in load_osm('land') if e['id'] == 122796940); p = Polygon(way_xz(w)).buffer(0).buffer(-4); p = max(getattr(p, 'geoms', [p]), key=lambda q: q.area)
    return {'name': 'Mindspace pit', 'y': 29.7, 'raw': 29.7, 'bank': 35.7, 'poly': p, 'bed': p}
