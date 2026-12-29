"""Bare-earth terrain from surface models. Copernicus GLO-30 when present, else terrarium tiles. Output BUILD/dem.pkl.

Both models see roofs and tree tops. We fit a smooth sheet by asymmetric least squares: samples above the sheet (roofs, trees,
bridge decks) pull a tenth as hard as samples below it, and samples that fall on mapped buildings or decks hardly count."""
from geo import *
import scipy.sparse as sp, scipy.sparse.linalg as sl
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
from PIL import Image, ImageDraw

M, S = 640.0, 16.0      # margin around the tiles and solver spacing, metres

DRY = {122796940}     # pit beside Mindspace junction, outline unchanged since 2011; the 2026-12-13 and 2026-04-07 satellite scenes show a dark overgrown patch, not open water. Guess: plain ground
LASER = {'Durgam Cheruvu': -1.6, 'Khajaguda Talab': -3.3, 'Malakam Cheruvu': -17.1, 'sunnam cheruvu': -.25}      # water levels from ICESat-2 (ATL13 of 2021-11, 2024-03, 2024-10 for Durgam Cheruvu: -1.82, -1.63, -1.40; ATL06 for the others). Copernicus gives -4.5, -1.5, -19.0, -1.0
KEEP = ('Durgam Cheruvu',)      # the mapped shore agrees with the satellite (93 % of it is water) and is finer than 10 m pixels

def contour(field, level, smooth=0):
    """Smooth polygons where a field on the height grid is above a level."""
    import contourpy, shapely
    f = gaussian_filter(field.astype(float), smooth) if smooth else field; f = np.pad(f, 1, constant_values=-1e6); X = TX0 + (np.arange(NX + 2) - 1.) * STEP; Z = TZ0 + (np.arange(NZ + 2) - 1.) * STEP
    out, off = contourpy.contour_generator(X, Z, f, fill_type='OuterOffset').filled(level, 1e9); P = []
    for q, o in zip(out, off):
        r = [q[a:b] for a, b in zip(o[:-1], o[1:])]; g = shapely.Polygon(r[0], [h for h in r[1:] if len(h) > 3]); P.append(g if g.is_valid else g.buffer(0))
    return P

def seen_water(name, g):
    """The part of a mapped water body that is open water in the satellite scene of 2026-12-13."""
    from shapely.geometry import Polygon; from shapely.ops import unary_union
    d = np.load(f'{RAW}/sat/s2_2026-12-13.npz'); n, r = d['B08'].astype(float), d['B03'].astype(float); garden = name in ('water 29251808', 'water 29251810')      # ponds under trees in the Botanical Garden: darker than their surroundings is all 10 m pixels can show
    w = np.clip((1500 - n) / 250, -1, 1) if garden else np.minimum(np.clip((1150 - n) / 250, -1, 1), np.clip(((r - n) / (r + n) + .22) / .1, -1, 1))
    q = [p.intersection(g.buffer(3)) for p in contour(w, 0., .7) if p.intersects(g)]; q = unary_union([Polygon(x.exterior) if x.geom_type == 'Polygon' else x for x in q if x.area > 350]) if q else Polygon()
    return q.buffer(-3).buffer(6).buffer(-3).intersection(g).simplify(.6)

def water_bodies():
    from shapely.geometry import Polygon, MultiPolygon
    from shapely.ops import polygonize, unary_union, linemerge
    from shapely.geometry import LineString
    out = []
    for e in load_osm('land'):
        t = e.get('tags', {})
        if t.get('natural') != 'water' or e['id'] in DRY: continue
        if e['type'] == 'way': g = Polygon(way_xz(e)).buffer(0)
        else:
            o = unary_union(list(polygonize(unary_union([LineString(way_xz(m)) for m in e['members'] if m.get('role') != 'inner' and 'geometry' in m]))))
            i = unary_union(list(polygonize(unary_union([LineString(way_xz(m)) for m in e['members'] if m.get('role') == 'inner' and 'geometry' in m] or [LineString()]))))
            g = o.difference(i)
        if g.area > 800: out.append((t.get('name') or f"water {e['id']}", g))
    return out

def raw_dem():
    nx, nz = int((TX1 - TX0 + 2 * M) / S) + 1, int((TZ1 - TZ0 + 2 * M) / S) + 1
    X, Z = np.meshgrid(TX0 - M + np.arange(nx) * S, TZ0 - M + np.arange(nz) * S)
    lat, lon = xz2ll(X, Z); src = f'{RAW}/dem_cop30.npz'
    if os.path.exists(src):
        d = np.load(src); z = d['z'].astype(float)
        r, c = (lat - d['lat0']) / d['dlat'], (lon - d['lon0']) / d['dlon']      # PixelIsPoint: samples sit on the lattice
        return X, Z, map_coordinates(z, [r, c], order=1, mode='nearest') - Y0_ASL, 'Copernicus GLO-30'
    d = np.load(f'{RAW}/dem_terrarium.npz'); z = d['z'].astype(float); n = 2 ** int(d['zoom'])
    bad = z < 480
    if bad.any(): z[bad] = np.median(z[(z > 480) & (z < 560)])
    z = gaussian_filter(z, 1.2)
    px = ((lon + 180) / 360 * n - int(d['x0'])) * 256 - .5
    py = ((1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / np.pi) / 2 * n - int(d['y0'])) * 256 - .5
    return X, Z, map_coordinates(z, [py, px], order=1) - Y0_ASL, 'terrarium z14'

def main():
    c = Clock(); X, Z, z, src = raw_dem(); nz, nx = z.shape
    T = lambda p: [((a - TX0 + M) / S * 4 + 2, (b - TZ0 + M) / S * 4 + 2) for a, b in p]
    I = Image.new('L', (nx * 4, nz * 4)); D = ImageDraw.Draw(I)
    for e in load_osm('buildings'):
        for g in ([e['geometry']] if e['type'] == 'way' else [m['geometry'] for m in e['members'] if m.get('role') == 'outer' and 'geometry' in m]):
            if len(g) > 2: D.polygon(T(way_xz({'geometry': g})), fill=255)
    for e in load_osm('roads'):
        t = e['tags']
        if t.get('bridge') and (t.get('railway') or t.get('highway')): D.line(T(way_xz(e)), fill=255, width=6)
    built = np.asarray(I).reshape(nz, 4, nx, 4).mean((1, 3)) / 255
    built = gaussian_filter(built, 1.0)                                  # a 30 m sample blurs its neighbours too
    wat = Image.new('L', (nx, nz)); D = ImageDraw.Draw(wat); W = water_bodies(); levels = []
    for name, g in W:
        for p in getattr(g, 'geoms', [g]): D.polygon([((a - TX0 + M) / S, (b - TZ0 + M) / S) for a, b in p.exterior.coords], fill=1)
    wat = np.asarray(wat) > 0
    w0 = np.clip(1 - 1.6 * built, .03, 1) * np.where(wat, .2, 1)
    # second differences (thin sheet) plus a little first difference
    n = nx * nz; I1 = lambda m: sp.identity(m, format='csr')
    d2 = lambda m: sp.diags([1., -2., 1.], [0, 1, 2], shape=(m - 2, m)); d1 = lambda m: sp.diags([-1., 1.], [0, 1], shape=(m - 1, m))
    # stiffness follows the city: a sheet that fades features under ~2*pi*ell, ell 13 m on open hills .. 40 m between dense houses
    dens = np.clip(gaussian_filter(built, 3.0) / .22, 0, 1); ell = 13 + 27 * dens * dens * (3 - 2 * dens); q = (ell / S) ** 2
    A = [sp.kron(I1(nz), d2(nx)), sp.kron(d2(nz), I1(nx)), math.sqrt(2) * sp.kron(d1(nz), d1(nx))]
    Wt = [q[:, 1:-1], q[1:-1], (q[1:, 1:] + q[:-1, :-1]) / 2]
    L = sp.vstack([sp.diags(w.ravel()) @ a for w, a in zip(Wt, A)]).tocsr(); Q = (L.T @ L).tocsc()
    h = z.copy()
    for it in range(9):
        r = z - h; w = w0 * np.where(r > 0, 1 / (1 + (r / 1.2) ** 2) * .5 + .05, 1.0)
        h = sl.spsolve((sp.diags(w.ravel()) + Q).tocsc(), (w * z).ravel()).reshape(nz, nx)
    c(f'{src}: sheet fitted, raw minus ground p50 {np.median(z - h):.1f} p95 {np.percentile(z - h, 95):.1f} m')
    fine = Grid(h, TX0 - M, TZ0 - M, S)
    gx, gz = np.meshgrid(TX0 + np.arange(NX) * STEP, TZ0 + np.arange(NZ) * STEP)
    bare = map_coordinates(h, [(gz - TZ0 + M) / S, (gx - TX0 + M) / S], order=3)
    rawg = Grid(z, TX0 - M, TZ0 - M, S)
    import terrain_laser as TL
    PT = TL.points(); sheet = bare.astype(np.float32); res = PT[:, 2] - Grid(bare).at(PT[:, 0], PT[:, 1]); ok, more = TL.sure(PT, res); print('    laser on main roads far from the radar ground, now used:', int(more.sum()), [(round(a), round(b), round(v, 1)) for (a, b, *_), v in zip(PT[more], res[more])]); PT, res = PT[ok], res[ok]; bare = bare + TL.correction(PT, res, gx, gz); r2_ = PT[:, 2] - Grid(bare).at(PT[:, 0], PT[:, 1]); q = lambda v: f'middle half {np.percentile(v, 25):.2f} .. {np.percentile(v, 75):.2f}, median {np.median(v):.2f}, mean abs {np.abs(v).mean():.2f}'
    c(f'laser correction from {len(PT)} points: before {q(res)}; after {q(r2_)}')
    from shapely import contains_xy
    for name, g in W:
        x0, z0, x1, z1 = g.bounds; a, b = np.meshgrid(np.arange(x0, x1, 6), np.arange(z0, z1, 6)); k = contains_xy(g.buffer(-12) if g.area > 9000 else g, a, b)
        if not k.any(): k = contains_xy(g, a, b)
        v = rawg.at(a[k], b[k]); rim = np.array([p for q in getattr(g, 'geoms', [g]) for p in q.exterior.segmentize(8).coords])
        inside = (rim[:, 0] > TX0) & (rim[:, 0] < TX1) & (rim[:, 1] > TZ0) & (rim[:, 1] < TZ1)
        if not inside.any(): continue
        lv = float(np.percentile(v, 25)); bank = float(np.percentile(fine.at(rim[:, 0], rim[:, 1]), 15))
        now = g if name in KEEP else seen_water(name, g); print(f'    {name:24s} area {g.area:8.0f}  water now {now.area / g.area:4.0%}  raw {lv:6.2f}  bank {bank:6.2f}')
        levels.append({'name': name, 'y': LASER.get(name, round(min(lv, bank), 2)), 'raw': lv, 'bank': bank, 'poly': now, 'bed': g})
    levels = [w for w in levels if w['poly'].area > 300] + [{**w, 'gone': True} for w in levels if w['poly'].area <= 300]; save('dem', {'dry': [w for w in levels if w.get('gone')], 'bare': bare.astype(np.float32), 'sheet': sheet, 'raw': rawg.at(gx, gz).astype(np.float32), 'water': [w for w in levels if not w.get('gone')], 'src': src}); c('saved dem')

if __name__ == '__main__': main()
