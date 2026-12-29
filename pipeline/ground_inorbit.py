"""Inorbit Mall's front: the drive to the doors, the loop, the lanes beside the mall.
Heights and widths come from the mall's modeller (camera solve of photograph 55908, +-0.5 m; photograph 38445 for the west lane).
guess: the ramp from the loop down to the lake lane and the height of that lane. The dossier puts the lane 30 to 34 m under the mall's roof, 14 to 18 m;
the satellite terrain has 13 m there. 16.6 m is taken at the ramp's foot, which leaves the ramp 18 %."""
import numpy as np, shapely
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union
from geo import *
DRIVE = ((319, 331, 341, 350, 358, 362, 367, 371, 374), (27.9, 28.0, 28.2, 28.5, 28.85, 29.0, 29.2, 29.35, 29.4))      # x, y along way 754214102
# The north arm is plain ground past the doors and a deck only behind DECK_FROM, where the ground falls away.
DECK_FROM = (396, 491.3)
NORTH = [(373.9, 503.1), (376, 500), (378, 497), (381, 494), (384, 492), (388, 491), (394, 491), (399, 492.5), (402, 494), (405.4, 496.1)]
SOUTH = [(373.9, 503.1), (377, 504.5), (381, 506), (385, 507), (389, 507), (393, 506), (396, 504), (400, 501.5), (403, 499), (405.4, 496.1)]
RAMP = [(405.4, 496.1), (410, 491), (415, 484), (419, 477), (422, 470), (425, 463), (428, 456), (431.2, 448.5)]
YN = ((374, 377, 390, 393, 398, 405.4), (29.4, 29.3, 29.3, 29.05, 28.2, 26.6)); YS = ((374, 381, 387, 394, 401, 405.4), (29.4, 29.1, 28.6, 27.9, 27.1, 26.6))
LOW = [(x, 508) for x in range(376, 400, 4)] + [(400, 504), (404, 500), (404, 504), (408, 496), (408, 500)]
LANDING = 16.8
LAKE_LANE = ([(408, 540.4), (414, 521), (422, 493), (430, 465), (435, 451), (436.9, 443.1), (441, 429), (445, 412), (448.1, 400.7), (453, 380)], ((0, 101, 163), (21.1, 16.6, 10.3)))
APRON = Polygon([(373, 506), (373, 488), (377, 486.5), (385, 483.1), (393.6, 479.5), (398.5, 479.9), (402, 483), (406, 495), (401, 501), (394, 505), (385, 506.5), (380, 505.5)])
WEST_WALL = LineString([(387, 270.4), (362.9, 352.4), (344.2, 416.3), (321.4, 482.6)]); WEST = 16.5
FRONT_WAY = 29473452

def mall(): return Polygon(next(way_xz(b) for b in load_osm('buildings') if b['id'] == 68871414)).buffer(0)
def window(x0, z0, x1, z1):
    i, j = np.arange(int((x0 - TX0) // STEP), int((x1 - TX0) // STEP) + 1), np.arange(int((z0 - TZ0) // STEP), int((z1 - TZ0) // STEP) + 1); s = np.s_[j[0]:j[-1] + 1, i[0]:i[-1] + 1]
    return (s, *np.meshgrid(TX0 + i * STEP, TZ0 + j * STEP))
ease = lambda t: (lambda t: t * t * (3 - 2 * t))(np.clip(t, 0, 1))

def level(h):
    """Target heights for the roads: the drive, and the lake lane that meets the ramp's foot."""
    h = h.copy(); s, X, Z = window(290, 380, 470, 545); P = shapely.points(X, Z); a = h[s]
    ln = LineString(LAKE_LANE[0]); d = shapely.distance(P, ln); w = ease((22 - d) / 8); a = a * (1 - w) + np.interp(shapely.line_locate_point(ln, P), *LAKE_LANE[1]) * w
    w = ease((X - 310) / 8) * ease((378 - X) / 4) * ease((Z - 478) / 6) * ease((514 - Z) / 6); a = a * (1 - w) + np.interp(X, *DRIVE) * w; y = upper(X, Z); h[s] = np.where(np.isnan(y), a, y); return h

def upper(X, Z):
    """Heights of the drive, the apron with the ground between the loop's arms, and the wedge between ramp and mall; nan elsewhere. They reach 8 m into the mall."""
    P = shapely.points(X, Z); y = np.full(X.shape, np.nan)
    line = np.array(SOUTH); edge = np.interp(X, line[:, 0], line[:, 1]) + .3; k = (X >= 374) & (X <= 405) & (Z <= edge) & (Z >= 470); t = np.clip((Z - 496) / 8, 0, 1); y[k] = (np.interp(X, *YN) * (1 - t) + np.interp(X, *YS) * t)[k]
    r = LineString(RAMP); wedge = Polygon(RAMP + [(421, 450), (411, 453), (410, 462), (406, 470), (404, 472), (404.9, 495)]).buffer(0); k = np.isnan(y) & shapely.intersects(wedge, P); y[k] = np.interp(shapely.line_locate_point(r, P[k]), [0, r.length], [YN[1][-1], LANDING])
    k = (X >= 320) & (X < 374) & (Z >= 478) & (Z <= 508); y[k] = np.interp(X, *DRIVE)[k]; return y

def strips(E):
    """Paved from wall to lane without crossfall: ground that takes the height of the lane beside it."""
    M = mall(); w = WEST_WALL.buffer(WEST + 1, cap_style='flat', join_style='mitre'); mid = [LineString(e['p']) for e in E]
    west = [i for i, e in enumerate(E) if 747981454 in e['ways'] and mid[i].distance(Point(334, 423)) < 9]; east = [i for i, e in enumerate(E) if {924361224, 354535089} & set(e['ways'])]
    lane = np.vstack([E[i]['p'] if E[i]['p'][0][1] < E[i]['p'][-1][1] else E[i]['p'][::-1] for i in sorted(east, key=lambda i: E[i]['p'][:, 1].mean())]); lane = lane[(lane[:, 1] > 296) & (lane[:, 1] < 450) & (lane[:, 0] > 430)]
    e_ = Polygon([*lane, (423, 449), (411, 453), (403, 448), (396, 428), (400, 408), (410, 384), (425, 374), (433, 368), (454, 296)]).buffer(0)
    return [(w.difference(M.buffer(-8)).intersection(box(280, 288, 420, 500)), west), (e_, east)]

def hold(E, goal, wr, near, hold=5.7):
    """Writes these levels into the carving's targets."""
    s, X, Z = window(280, 240, 500, 540); P = shapely.points(X, Z); g, w, n = goal[s], wr[s], near[s]
    for area, L in strips(E):
        k = shapely.distance(area, P) < 4; ln = [LineString(E[i]['p']) for i in L]; best = np.array([shapely.distance(P[k], l) for l in ln]).argmin(0); y = np.zeros(int(k.sum()))
        for j, l in enumerate(ln): m = best == j; y[m] = np.interp(shapely.line_locate_point(l, P[k][m]), cum(E[L[j]]['p']), E[L[j]]['y'])
        g[k], w[k], n[k] = y, 2e4, 0
    y = upper(X, Z); k = ~np.isnan(y); g[k], w[k], n[k] = y[k], 2e4, 0
    # the foot of the drop under the south arm lies at the height of the gate lane and the basement ramp
    low = [e for e in E if {774533840, 354536667} & set(e['ways'])]; ln = [LineString(e['p']) for e in low]
    for x, z in LOW: j, i = int((z - Z[0, 0]) // STEP), int((x - X[0, 0]) // STEP); q = int(np.argmin([l.distance(Point(x, z)) for l in ln])); g[j, i], w[j, i], n[j, i] = np.interp(ln[q].project(Point(x, z)), cum(low[q]['p']), low[q]['y']), 2e4, 0
    # the planted bank from the drive to the footpath of the main road: one even slope
    r = {int(z): i for i, z in enumerate(Z[:, 0])}
    for z in (512, 516): k = (X[0] >= 320) & (X[0] <= 370) & (n[r[z]] >= hold); t = (z - 508) / 12; g[r[z]][k] = (g[r[508]] * (1 - t) + g[r[520]] * t)[k]; w[r[z]][k] = 2e4

def pins(p, w=5999.):
    """The loop's two arms at the modeller's heights."""
    out = []; N, S = LineString(NORTH), LineString(SOUTH); P = shapely.points(p)
    if P[0].distance(N) > 2.5 and P[-1].distance(N) > 2.5: return out
    dn, ds = shapely.distance(P, N), shapely.distance(P, S); north = dn.mean() < ds.mean()
    if min(dn.mean(), ds.mean()) > 2: return out
    for i, x in enumerate(p[:, 0]): k = min(i, len(p) - 2); out.append((k, float(i - k), float(np.interp(x, *(YN if north else YS))), w))
    return out

def walk():
    """Footpath along the white wall, 1.8 m, x 345 to 377, with its kerb."""
    M = mall(); b = box(345, 480, 377, 500); return M.buffer(1.65).difference(M).intersection(b), M.buffer(1.8).difference(M.buffer(1.65)).intersection(b)

def surfaces():
    """(asphalt, laid with the roads), (solids behind it)."""
    M = mall(); foot, kerb = walk(); cut_ = unary_union([M, foot, kerb]); d = unary_union([box(320, 486, 371, 506), box(370, 486, 374.5, 504.8), Polygon([(317.5, 509), (321, 497), (323, 488), (330, 488), (330, 506)]), APRON]).difference(cut_).difference(box(374.2, 503.9, 420, 520))      # the ground breaks off at z 504 beside the ramp
    w = WEST_WALL.buffer(WEST, cap_style='flat', join_style='mitre').difference(M)
    return [('asphalt_old', d), ('asphalt_old', w)], [('kerb_bw', kerb), ('footpath', foot)]
BANK = unary_union([box(316, 505, 371.6, 526), Polygon([(371, 503), (376.5, 503), (376.5, 510.5), (371, 514)])])      # planted
