"""Cyber Towers stands below the road: solved photo cameras put the road 2.4 m (north-east) to 4 m (east) above the podium floor, +-1 m
(docs/research/landmarks/cyber-towers.md, section 3). The elevation data are too coarse to show it and no laser track passes within 420 m.
guess: the roads keep the level of the elevation data and the podium goes down, not the other way round; where the bank runs is a guess too."""
import shapely, shapely.ops
from geo import *
from shapely.geometry import LineString
AT = (-200., -1381.3); BELOW_NE, BELOW_E, FLOOR = 2.4, 4.0, .7      # FLOOR: the model's podium floor above the ground at the drum's centre (kit.ts, POD)
DESCENTS, WALK = ((-133.2, -1377.9), (-228.7, -1432.1)), 2.5         # lane: where it has come down behind each gate (guess), and the main road's footpath
FULL, END = 60., 76.                                                 # metres from the drum's centre: flat, and back at the old ground

def lower(bare, E):
    """Bare earth with the podium's site cut into it, and the level of that site."""
    g = Grid(bare); a = np.radians([50, 75, 100]); r = np.array([80, 88, 98]); road = g.at(AT[0] + r * np.sin(a), AT[1] - r * np.cos(a))
    y = float(np.mean([road[0] - BELOW_NE, road[2] - BELOW_E])) - FLOOR
    i0, i1 = int((AT[0] - 90 - TX0) / STEP), int((AT[0] + 90 - TX0) / STEP) + 1; j0, j1 = int((AT[1] - 90 - TZ0) / STEP), int((AT[1] + 90 - TZ0) / STEP) + 1
    X, Z = np.meshgrid(TX0 + np.arange(i0, i1) * STEP, TZ0 + np.arange(j0, j1) * STEP); P = shapely.points(X, Z)
    # flat: the podium and the lane round it between its two descents; the bank fills what is left up to the main road's footpath
    flat = shapely.Point(AT).buffer(FULL)
    for e in E:
        if e.get('own'): l = LineString(e['p']); flat = flat.union(shapely.ops.substring(l, *sorted(l.project(shapely.Point(q)) for q in DESCENTS)).buffer(e['w'] / 2 + 1))
    out = shapely.distance(P, flat); w = np.clip(1 - out / (END - FULL), 0, 1)
    for e in E:                                                      # the public roads stay where they are
        if e['cls'] in ('service', 'foot', 'residential') or e['bridge']: continue
        l = LineString(e['p'])
        if l.distance(shapely.Point(AT)) < 110: d = np.maximum(shapely.distance(P, l) - e['w'] / 2 - WALK, 0); w = np.minimum(w, np.where(d > 0, d / np.maximum(d + out, 1e-6), 0))
    h = bare.copy(); s = h[j0:j1, i0:i1]; w = w * w * (3 - 2 * w); s[:] = np.where(s > y, s * (1 - w) + y * w, s); return h, y
