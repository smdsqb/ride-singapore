"""Puts every open height source side by side and writes the small survey files everybody else uses.
  data/survey/building_heights.json   per building: every estimate, a best value and its uncertainty
  data/survey/roofs_unmapped.json     flat roofs the laser saw where no map has an outline
  data/survey/ground_points.csv       heights of open ground and water above sea level, for checking and correcting the terrain
  data/survey/deck_levels.csv         levels of flyover, bridge and metro surfaces where a laser track crosses them
  data/survey/bare_earth.npz          16 m bare-earth grid: the pipeline's sheet (Copernicus GLO-30) pulled to the laser near its tracks
Heights are metres above the ground at the building; `asl` values are metres above sea level on EGM2008 (game y = asl - 560).
Run after survey_icesat2.py make.  Usage: data/.venv/bin/python pipeline/survey_make.py [buildings] [ground]"""
import json, os, sys
import numpy as np
import shapely
from scipy.optimize import linprog
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo, survey_icesat2 as S

OUT = f'{geo.ROOT}/data/survey'
WP = 'Wikipedia, List of tallest buildings in Hyderabad'
# published heights that can be tied to one outline without doubt: (metres, floors, where from)
PUB = {**{f'w82020633{k}': (116.7, 36, WP + ' (My Home Bhooja, seven equal towers)') for k in (2, 4, 5, 6, 7, 8, 9)},
       'w852979203': (105.0, 25, WP + ' (Aurobindo Galaxy)'), 'w1133460476': (100.0, 22, 'OpenStreetMap height tag (Commerzone)'),
       'w1496345299': (184.08, 47, WP + ' (Raghava Iris Tower 1, topped out, coordinates given there)'),
       'w1496345298': (182.9, 47, WP + ' (Raghava Iris Tower 2, topped out, coordinates given there)')}
KNOTS = (30, 68)


def basis(v): return np.stack([np.ones_like(v), v] + [np.maximum(v - k, 0) for k in KNOTS], 1)


def l1(B, y):
    """Least absolute deviations, weighted by 1/sqrt(height), so a few odd buildings cannot bend the line."""
    n, p = B.shape; w = 1 / np.maximum(6, y) ** .5; Bw, yw = B * w[:, None], y * w
    return linprog(np.r_[np.zeros(p), np.ones(n)], A_ub=np.block([[Bw, -np.eye(n)], [-Bw, -np.eye(n)]]), b_ub=np.r_[yw, -yw], bounds=[(None, None)] * p + [(0, None)] * n).x[:p]


def pick_laser(rs, ob75):
    """The reading that describes the main roof: well lit, and nearest to the raster when passes hit different parts."""
    ok = [r for r in rs if r['n'] >= 8 and r['share'] >= .16 and (r['sd'] < .45)]
    if not ok: return None
    top = max(r['n'] * r['share'] for r in ok)
    good = [r for r in ok if r['n'] * r['share'] > .2 * top]
    return min(good, key=lambda r: (abs(r['roof'] - r['ground'] - ob75) > 12, -r['n'] * r['share'])) if ob75 > 3 else max(good, key=lambda r: r['n'] * r['share'])


def laser_sd(r, area, terrain):
    s = .5 if r['gsrc'] == 'laser' else 2.5                                       # the base is the weak side of a roof height
    s = np.hypot(s, .12 * (r['gspread'] or 0)); s = np.hypot(s, .3 * abs(r['ground'] - terrain)); s += 1.2 if r['n'] < 15 else .4
    return float(s + (1.5 if r['share'] < .3 else 0) + (1 if area < 90 else 0))


def main():
    F, nosm = S.footprints(); P = np.array([f[2] for f in F], object); A = shapely.area(P); C = shapely.centroid(P); cx, cz = shapely.get_x(C), shapely.get_y(C)
    ice = geo.load('survey_icesat2'); H = S.Heights(); tags = {e['type'][0] + str(e['id']): e.get('tags', {}) for e in geo.load_osm('buildings')}
    by = {}
    for r in ice['roofs']: by.setdefault(r['id'], []).append(r)
    ob = np.full((len(F), 4), np.nan)
    for k, p in enumerate(P):
        q = p.buffer(-1); q = q if not q.is_empty and q.area > .35 * p.area else p; a, b, c, e = (int(np.floor(v)) for v in q.bounds)
        X, Z = np.meshgrid(np.arange(a, c + 1) + .5, np.arange(b, e + 1) + .5); m = shapely.contains_xy(q, X, Z); v = H.at(X[m], Z[m]); v = v[v >= 0]
        if len(v): ob[k] = [*np.percentile(v, [50, 75, 90]), (v > 2).mean()]
    def overlap(name):
        z = np.load(f'{geo.RAW}/survey/rasters/{name}.npz', allow_pickle=True); G = shapely.make_valid(shapely.from_wkb(z['wkb'])); t = shapely.STRtree(G); I, J = t.query(P, predicate='intersects')
        a = shapely.area(shapely.intersection(P[I], G[J])); s = np.bincount(I, a, len(P)); return np.where(s > .3 * A, np.bincount(I, a * z['h'][J], len(P)) / np.maximum(s, 1e-9), np.nan)
    glob, gfp = overlap('globus'), overlap('globfp')
    las = {k: pick_laser(by[f[0]], np.nan_to_num(ob[k, 1])) for k, f in enumerate(F) if f[0] in by}; las = {k: r for k, r in las.items() if r}
    # calibration of the raster on laser roofs that cannot have changed between the two dates
    cal = []
    for k, r in las.items():
        h, o = r['roof'] - r['ground'], ob[k, 1]
        if r['n'] < 12 or r['share'] < .2 or A[k] < 90 or r['date'] < '2020' or not o >= 2: continue
        if (r['date'] < '2023-06' and o > 1.3 * h + 6) or (r['date'] > '2023-06' and h > 1.5 * o + 8): continue
        cal.append((k, h))
    K, Y = np.array([c[0] for c in cal]), np.array([c[1] for c in cal]); B = basis(ob[K, 2]); coef = l1(B, Y)
    fold = np.random.default_rng(1).integers(0, 10, len(Y)); cv = np.zeros(len(Y))
    for f in range(10): t = fold != f; cv[~t] = B[~t] @ l1(B[t], Y[t])
    edges = [0, 8, 15, 30, 60, 300]; sd_ob = []
    for lo, hi in zip(edges, edges[1:]): e = (cv - Y)[(cv >= lo) & (cv < hi)]; sd_ob.append(round(float(np.sqrt((e ** 2).mean())), 1))
    print('raster calibration on', len(Y), 'laser roofs: h =', coef.round(3), 'knots', KNOTS, '| cross-validated rms per band', dict(zip(edges, sd_ob)))
    # storey heights measured with the laser
    fl = [(int(tags[F[k][0]]['building:levels']), r['roof'] - r['ground'], F[k][0]) for k, r in las.items() if tags.get(F[k][0], {}).get('building:levels', '').isdigit() and r['n'] >= 12 and r['share'] >= .2]
    big = {F[k][0]: A[k] > 1400 for k in range(len(F))}; per = lambda t: float(np.median([h / n for n, h, i in fl if big[i] == t and n >= 5]))
    FH = {True: per(True), False: per(False)}; print('metres per storey incl. roof: large plan %.2f (n %d), small plan %.2f (n %d)' % (FH[True], sum(big[i] and n >= 5 for n, h, i in fl), FH[False], sum((not big[i]) and n >= 5 for n, h, i in fl)))
    T = geo.Grid(geo.load('dem')['bare']); base = T.at(cx, cz) + geo.Y0_ASL
    out, cnt, empty = {}, {}, 0
    for k, (i, name, p) in enumerate(F):
        t = tags.get(i, {}); d = {}; est = []
        if not ob[k, 0] >= 0: continue                                  # outside the play area
        if ob[k, 0] >= 0: d['ob23'] = [round(float(v), 1) for v in ob[k, :3]]
        seen = ob[k, 3] > .5 and ob[k, 1] > 2.2; ocal = float((basis(ob[k, 2:3]) @ coef)[0]) if seen else None
        if seen: d['ob_cal'] = round(ocal, 1); est.append((ocal, max(sd_ob[int(np.searchsorted(edges, ocal, 'right')) - 1], 1.5), 'raster'))
        for n, v in (('globus', glob[k]), ('globfp', gfp[k])):
            if np.isfinite(v) and (k in las or i in PUB or A[k] > 1400): d[n] = round(float(v), 1)
        lv = t.get('building:levels', '').split(' ')[0]; lv = float(lv) if lv.replace('.', '', 1).isdigit() and 1 <= float(lv) <= 60 else None
        if lv: d['osm_lv'] = lv; est.append((lv * FH[A[k] > 1400] + (.6 if lv < 4 else 0), 1 + .13 * lv * FH[A[k] > 1400], 'levels'))
        ht = t.get('height', '').split(' ')[0]; ht = float(ht) if ht.replace('.', '', 1).isdigit() else None
        if ht: d['osm_h'] = ht; est.append((ht, 1.5 + .08 * ht, 'height tag'))
        if i in PUB: d['pub'] = dict(h=PUB[i][0], floors=PUB[i][1], src=PUB[i][2])
        r = las.get(k); best = None
        if r:
            h = r['roof'] - r['ground']; d['laser'] = dict(h=round(h, 1), top=round(r['top'] - r['ground'], 1), roof_asl=r['roof'], date=r['date'], n=r['n'], passes=len({q['date'] for q in by[i]}))
            grew = r['date'] < '2023-06' and seen and ocal > 1.35 * h + 9; gone = r['date'] < '2022' and not seen and d.get('ob23')
            if not grew and not gone: best = (h, laser_sd(r, A[k], float(base[k])), 'laser')
            else: d['laser']['note'] = 'older than the building as it stands' if grew else 'nothing there in 2023'
        if i in PUB and (best is None or abs(best[0] - PUB[i][0]) > 3 * best[1]): best = (PUB[i][0], 2.5, 'published')
        if best is None and est:
            if len(est) > 1 and abs(est[0][0] - est[1][0]) > 2.5 * np.hypot(est[0][1], est[1][1]): est = [e for e in est if e[2] == 'raster'] or est[:1]   # they contradict: believe the measurement
            w = np.array([1 / e[1] ** 2 for e in est]); v = float((w * [e[0] for e in est]).sum() / w.sum()); best = (v, float(max(w.sum() ** -.5, 1.2)), '+'.join(e[2] for e in est))
        if best is None and i[0] == 'v' and ob[k, 1] < 2.2: empty += 1; continue           # a machine-made outline with nothing on it
        if best: d.update(best=round(best[0], 1), sd=round(best[1], 1), src=best[2]); cnt[best[2]] = cnt.get(best[2], 0) + 1
        else: d.update(best=None, note='nothing there in mid 2023: built later, demolished, or a wrong outline')
        d['ground_asl'] = round(r['ground'] if r and best and best[2] == 'laser' else float(base[k]), 1)
        if name: d['name'] = name
        out[i] = d
    head = dict(about='Building heights from every open source, joined by outline. Made by pipeline/survey_make.py. See docs/research/survey-data.md.',
        units='metres; heights are above the ground at the building; *_asl are above sea level on EGM2008, game y = asl - 560', ids='w<OSM way>, r<OSM relation>, v<first ten hex digits of the Overture id>',
        fields=dict(best='value to use: the main flat roof, parapet and machine rooms not included', sd='one-sigma uncertainty of best', src='what best rests on',
            laser='ICESat-2 roof reading: h main roof, top highest part seen (machine room, crown), roof_asl, date, n photons, passes', ob23='Open Buildings 2.5D, mid 2023, raw: median, 75th and 90th percentile inside the outline',
            ob_cal='the raster corrected on laser roofs', pub='published height and floors', osm_lv='storeys in OSM', osm_h='height tag in OSM', globus='UT-GLOBUS, given for large plans only (poor here, do not use)', globfp='3D-GloBFP, same', ground_asl='ground used as the base'),
        raster_fix=dict(input='90th percentile (third number of ob23)', form='a + b*v + c*max(v-30,0) + d*max(v-68,0)', coef=[round(float(c), 3) for c in coef], rms_by_height={f'{a}-{b}': s for a, b, s in zip(edges, edges[1:], sd_ob)}),
        storey_m=dict(offices=round(FH[True], 2), small=round(FH[False], 2)), licence='derived from ODbL and CC BY 4.0 data and public domain laser data, see credits/survey.json')
    with open(f'{OUT}/building_heights.json', 'w') as f:
        f.write('{"_":' + json.dumps(head, ensure_ascii=False) + ',\n' + ',\n'.join(f'"{i}":{json.dumps(d, ensure_ascii=False, separators=(",", ":"))}' for i, d in out.items()) + '}\n')
    U = {}
    for u in sorted(ice['unmapped'], key=lambda u: u['date'], reverse=True):
        if not (geo.PX0 < u['x'] < geo.PX1 and geo.PZ0 < u['z'] < geo.PZ1): continue
        la, lo = geo.xz2ll(u['x'], u['z']); U.setdefault((round(u['x'] / 40), round(u['z'] / 40), round(u['roof'] / 4)), dict(lat=round(float(la), 6), lon=round(float(lo), 6), x=u['x'], z=u['z'], h=u['h'], roof_asl=u['roof'], length_along_track=u['chord'], date=u['date'], ob23=u['ob2023']))
    json.dump(dict(about='Flat roofs seen by the ICESat-2 laser where neither OSM nor Overture has an outline within 4 m. Positions good to about 5 m along a line, the outline is unknown.', roofs=list(U.values())), open(f'{OUT}/roofs_unmapped.json', 'w'), indent=1)
    print(empty, 'Overture outlines with nothing on them in 2023 left out |', len(out), 'buildings |', dict(sorted(cnt.items(), key=lambda c: -c[1])), '| no value', sum(d.get('best') is None for d in out.values()), '|', round(os.path.getsize(f'{OUT}/building_heights.json') / 1e6, 2), 'MB |', len(U), 'unmapped roofs')
    geo.save('survey_heights', dict(cal=(K, Y, cv, ob[K]), glob=glob, gfp=gfp, ob=ob, las=las, ids=[f[0] for f in F], area=A))


# ------------------------------------------------------------------------------------------------ ground
OPEN = {'Kothaguda-Kondapur Flyover': '2023-01', 'Shilpa Layout Flyover': '2022-11', 'PJR Flyover': '2025-06', 'Shaikpet Flyover': '2022-01', 'Bio-Diversity Park Level 2 Flyover': '2019-11',
        'Bio-Diversity Park Level 1 Flyover': '2020-05', 'Mindspace Junction Flyover': '2019-11'}          # opening months, from the press articles listed in docs/research/ground.md
MODELS = dict(cop30=(0., 0.), nasadem=(-.22, 0.), aw3d30=(-.22, .5), gedtm_rf_m_30m=(0., .5))                # EGM96 to EGM2008 is -0.22 m here; second number: pixel corner or centre


def model(name, x, z):
    from scipy.ndimage import map_coordinates
    g = np.load(f'{geo.RAW}/survey/grids.npz'); off, half = MODELS[name]; t = g[name + '_t']; la, lo = geo.xz2ll(x, z)
    return map_coordinates(g[name][0].astype(float), [(la - t[5]) / t[4] - half, (lo - t[2]) / t[0] - half], order=1) + off


def krige(xt, zt, rt, nug, xq, zq, L=60.0, s2=6.0):
    """Simple kriging of residuals: full correction on a track, half at 40 m, gone by 150-200 m."""
    a = np.linalg.solve(s2 * np.exp(-np.hypot(xt[:, None] - xt, zt[:, None] - zt) / L) + np.diag(nug), rt); out = np.zeros(len(xq))
    for i in range(0, len(xq), 4000): out[i:i + 4000] = s2 * np.exp(-np.hypot(xq[i:i + 4000, None] - xt, zq[i:i + 4000, None] - zt) / L) @ a
    return out


def ground():
    from scipy.spatial import cKDTree
    import glob
    ice = geo.load('survey_icesat2'); G = ice['ground']; x, z, y, n, spread, slope = G[:, 0], G[:, 1], G[:, 2], G[:, 3], G[:, 4], G[:, 5]; day = np.array([t[:10] for t in ice['gtag']]); beam = np.array([t[11:] for t in ice['gtag']])
    k = (x > geo.TX0) & (x < geo.TX1) & (z > geo.TZ0) & (z < geo.TZ1); x, z, y, n, spread, slope, day, beam = (v[k] for v in (x, z, y, n, spread, slope, day, beam))
    water = [w for w in geo.load('dem')['water']]; pts = shapely.points(x, z); wet = np.zeros(len(x), bool)
    for w in water: wet |= shapely.distance(pts, w['poly']) < 6
    cop = model('cop30', x, z); T = cKDTree(np.stack([x, z], 1)); twice = np.array([any(day[j] != day[i] and abs(y[j] - y[i]) < 1.5 for j in q) for i, q in enumerate(T.query_ball_point(np.stack([x, z], 1), 25))])
    odd = np.abs(y - cop) > 6; sd = np.hypot(.3, .5 * spread) + np.where(n < 8, .4, 0) + .5 * np.abs(slope) * 4; la, lo = geo.xz2ll(x, z)
    note = np.where(wet, 'water', np.where(odd & ~twice, 'differs over 6 m from Copernicus, one pass only: site works, or not ground', np.where(odd, 'differs over 6 m from Copernicus, seen twice', '')))
    with open(f'{OUT}/ground_points.csv', 'w') as f:
        f.write('# metres above sea level, EGM2008 geoid (game y = asl_m - 560). WGS84 ellipsoid heights are 76.59 m lower here. EGM96 heights: subtract 0.22 m.\nlat,lon,asl_m,source,sd_m,date,note\n')
        for i in np.lexsort((-z, beam, day)): f.write(f'{la[i]:.6f},{lo[i]:.6f},{y[i]:.2f},icesat2 atl03 {beam[i]},{sd[i]:.2f},{day[i]},{note[i]}\n')
        lake = {}
        for g in sorted(glob.glob(f'{S.D}/atl13_*.csv')):
            for l in open(g).read().split('\n')[1:]:
                r = l.split(',')
                if len(r) > 6: lake.setdefault((os.path.basename(g)[6:16], r[6] + ' ' + r[7]), []).append((float(r[3]), float(r[2]), float(r[4])))
        for (d, b), v in lake.items(): v = np.array(v); f.write(f'{v[:, 0].mean():.6f},{v[:, 1].mean():.6f},{np.median(v[:, 2]):.2f},icesat2 atl13 {b},0.15,{d},water surface of Durgam Cheruvu\n')
    print(len(x), 'laser ground points,', int(odd.sum()), 'over 6 m from Copernicus,', len(lake), 'lake readings', {d: round(float(np.median([q[2] for q in v])), 2) for (d, b), v in lake.items()})
    # decks
    T0 = geo.Grid(geo.load('dem')['bare']); near_ground = cKDTree(np.stack([x, z], 1)); grp = {}
    for r in ice['decks']: grp.setdefault((r['name'], r['date'], r['beam'], round(r['level'] / 1.2)), []).append(r)
    rows = []
    for (name, d, b, _), v in grp.items():
        X, Z = np.mean([r['x'] for r in v]), np.mean([r['z'] for r in v]); w = [r['n'] for r in v]; lv = float(np.average([r['level'] for r in v], weights=w)); q = near_ground.query_ball_point([X, Z], 60); gl = float(np.median(y[q])) if q else None
        g = gl if gl is not None else float(T0.at(X, Z)) + geo.Y0_ASL; up = lv - g
        if up < -6: continue
        if d[:7] < OPEN.get(name, '0'): st = 'before opening: ground or building site'
        elif up > 3.4: st = 'deck'
        else: st = 'at ground level (ramp foot, or the ground beside or below the deck)'
        if name == 'Gachibowli Flyover' and up > 14 and d > '2025-06': name, st = 'PJR Flyover (crossing above Gachibowli Flyover)', 'deck'
        if 'Metro' in (name or '') and st == 'deck': st = 'deck (highest solid surface: slab, parapet or station roof)'
        a, o = geo.xz2ll(X, Z); rows.append((name, float(a), float(o), X, Z, lv, g, 'laser' if gl is not None else 'terrain', max(.2, float(np.median([r['sd'] for r in v]))) + (.3 if sum(w) < 10 else 0), sum(w), d, b, st))
    with open(f'{OUT}/deck_levels.csv', 'w') as f:
        f.write('# levels in metres above sea level, EGM2008 (game y = level_asl - 560); measured by ICESat-2 where a track crosses the structure\nstructure,lat,lon,x,z,level_asl,ground_asl,ground_from,sd_m,photons,date,beam,what\n')
        for r in sorted(rows, key=lambda r: (r[0] or '', r[3])): f.write(f'{r[0]},{r[1]:.6f},{r[2]:.6f},{r[3]:.0f},{r[4]:.0f},{r[5]:.2f},{r[6]:.1f},{r[7]},{r[8]:.2f},{r[9]},{r[10]},{r[11]},"{r[12]}"\n')
    print(len(rows), 'deck readings,', sum(r[12].startswith('deck') for r in rows), 'of a raised surface')
    # grid
    use = ~wet & ~(odd & ~twice); b0 = T0.at(x, z) + geo.Y0_ASL; res = np.clip(y - b0, -8, 8); nug = .15 + sd ** 2
    pas = np.array([d + b[:4] for d, b in zip(day, beam)]); cv = np.zeros(len(x)); dist = np.zeros(len(x))
    for p in np.unique(pas):
        q = pas == p; t = ~q & use; cv[q] = krige(x[t], z[t], res[t], nug[t], x[q], z[q]); dist[q] = cKDTree(np.stack([x[t], z[t]], 1)).query(np.stack([x[q], z[q]], 1))[0]
    print('held-out passes (whole pass left out), water left out:')
    for a, b in ((0, 25), (25, 60), (60, 150), (150, 4000)):
        m = (dist >= a) & (dist < b) & ~wet; r = lambda e: f'median {np.median(e):+.2f} MAE {np.abs(e).mean():.2f} rms {np.sqrt((e ** 2).mean()):.2f}'
        print(f'   {a}-{b} m from another track, n {m.sum()}: sheet {r((b0 - y)[m])} | with laser {r((b0 + cv - y)[m])}')
    st = 16.0; gx, gz = np.meshgrid(np.arange(geo.TX0, geo.TX1 + 1, st), np.arange(geo.TZ0, geo.TZ1 + 1, st)); base = T0.at(gx, gz) + geo.Y0_ASL
    c = krige(x[use], z[use], res[use], nug[use], gx.ravel(), gz.ravel()).reshape(gx.shape); far = cKDTree(np.stack([x[use], z[use]], 1)).query(np.stack([gx.ravel(), gz.ravel()], 1))[0].reshape(gx.shape)
    sdg = np.interp(far, [0, 25, 60, 150], [1.5, 1.9, 2.6, 3.9])
    np.savez_compressed(f'{OUT}/bare_earth.npz', h=np.round((base + c) * 100).astype(np.int32), laser=np.round(c * 100).astype(np.int16), sd=np.round(sdg * 10).astype(np.uint8), x0=geo.TX0, z0=geo.TZ0, step=st)
    print('grid', gx.shape, 'cells changed by more than 1 m', int((np.abs(c) > 1).sum()), 'largest', round(float(np.abs(c).max()), 1), '|', round(os.path.getsize(f'{OUT}/bare_earth.npz') / 1e3), 'kB')


if __name__ == '__main__':
    if 'ground' in sys.argv: ground()
    if 'buildings' in sys.argv or len(sys.argv) == 1: main()
