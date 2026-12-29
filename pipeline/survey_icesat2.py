"""Laser heights from NASA ICESat-2 (ATL03 v7 photons, public domain) along the satellite's ground tracks over the play area.

Step 1 `fetch`  downloads every pass from OpenAltimetry's public API (no account) into data/raw/survey/icesat2/.
Step 2 `make`   turns photons into three tables, all in metres above sea level on the EGM2008 geoid:
   ground   one point per 10 m of track where the laser reached open ground
   roofs    roof level of each building a track crosses
   decks    level of each bridge deck a track crosses
Written to data/build/survey_icesat2.pkl; survey_make.py turns them into the files in data/survey/.

Photon heights come above the WGS84 ellipsoid. H = h - N, N from EGM2008 (-76.68 SW, -76.70 SE, -76.485 NW, -76.493 NE corner of the area).
A laser spot is 11 m wide, one shot every 0.7 m, and its position is good to about 3-5 m, so edges are soft but flat roofs and roads are sharp.
Usage: data/.venv/bin/python pipeline/survey_icesat2.py fetch|make [--plot beam ...]"""
import csv, glob, json, os, ssl, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo

D = f'{geo.RAW}/survey/icesat2'
API = 'https://openaltimetry.earthdatacloud.nasa.gov/data/api/icesat2/'
CMR = 'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box=78.360,17.414,78.406,17.462'
BOX = 'minx=78.360&miny=17.414&maxx=78.406&maxy=17.462'
GEOID = dict(lat=(17.416, 17.460), lon=(78.362, 78.404), n=((-76.682, -76.701), (-76.485, -76.493)))


def geoid(lat, lon):
    """EGM2008 undulation, bilinear between four corner values computed with PROJ (us_nga_egm08_25)."""
    u = (np.asarray(lon) - GEOID['lon'][0]) / (GEOID['lon'][1] - GEOID['lon'][0]); v = (np.asarray(lat) - GEOID['lat'][0]) / (GEOID['lat'][1] - GEOID['lat'][0])
    (a, b), (c, d) = GEOID['n']
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v


def fetch():
    import certifi
    ctx = ssl.create_default_context(cafile=certifi.where())
    def get(u):
        for t in range(4):
            try: return urllib.request.urlopen(u, context=ctx, timeout=100).read()
            except Exception as e: err = e
        raise err
    os.makedirs(D, exist_ok=True)
    jobs = []
    for e in json.loads(get(CMR))['feed']['entry']:
        rgt = int(e['producer_granule_id'][21:25]); jobs += [(p, e['time_start'][:10], rgt) for p in ('atl03', 'atl08', 'atl13')]
    def one(j):
        p, d, r = j; f = f'{D}/{p}_{d}_{r}.csv'
        if not os.path.exists(f): open(f, 'wb').write(get(f'{API}{p}?date={d}&{BOX}&trackId={r}&client=portal&outputFormat=csv'))
        return f, os.path.getsize(f)
    with ThreadPoolExecutor(4) as ex:
        for x in ex.map(one, jobs): print(*x, flush=True)


# ------------------------------------------------------------------------------------------------ helpers
def footprints():
    """[(id, name, polygon)] in local metres. Ids as in public/world/buildings: w<way>, r<relation>, v<first ten of the Overture id>."""
    import shapely
    from shapely.geometry import Polygon
    from shapely.ops import unary_union, polygonize
    from shapely.geometry import LineString
    out = []
    for e in geo.load_osm('buildings'):
        t = e.get('tags', {})
        if t.get('building') == 'no' or t.get('location') == 'underground': continue
        try:
            if e['type'] == 'way':
                p = Polygon([((q['lon'] - geo.LON0) * geo.MX, -(q['lat'] - geo.LAT0) * geo.MZ) for q in e['geometry'] if q])
            else:
                g = lambda inner: unary_union(list(polygonize(unary_union([LineString(geo.way_xz(m)) for m in e['members'] if m.get('geometry') and (m.get('role') == 'inner') == inner] or [LineString()]))))
                p = g(False).difference(g(True))
        except Exception: continue
        p = shapely.make_valid(p)
        if p.area > 12: out.append((e['type'][0] + str(e['id']), t.get('name'), p))
    n = len(out)
    for l in open(f'{geo.RAW}/ov_building.json'):
        r = json.loads(l)
        if r['sources'][0]['dataset'] == 'OpenStreetMap' or r.get('is_underground'): continue
        p = shapely.make_valid(shapely.transform(shapely.geometry.shape(r['geom']), lambda c: np.stack([(c[:, 0] - geo.LON0) * geo.MX, -(c[:, 1] - geo.LAT0) * geo.MZ], 1)))
        if p.area > 14: out.append(('v' + r['id'].replace('-', '')[:10], None, p))
    return out, n


def bridges():
    """[(id, name, kind, layer, line)] of every road, rail and foot bridge in OSM."""
    from shapely.geometry import LineString
    out = []
    for f in ('roads', 'lines', 'land'):
        for e in geo.load_osm(f):
            t = e.get('tags', {})
            if e['type'] != 'way' or not t.get('bridge') or t['bridge'] == 'no' or len(e.get('geometry', [])) < 2: continue
            if not (t.get('highway') or t.get('railway')): continue
            out.append(('w' + str(e['id']), t.get('name') or t.get('bridge:name'), t.get('railway') or t.get('highway'), t.get('layer', '1'), LineString(geo.way_xz(e))))
    seen = {}
    for b in out: seen[b[0]] = b
    return list(seen.values())


def beams():
    """Yields {date, rgt, beam, s (along track, south to north), x, z, y (m above sea level), conf, night}."""
    for f in sorted(glob.glob(f'{D}/atl03_*.csv')):
        date, rgt = os.path.basename(f)[6:-4].split('_')
        rows = [l.split(',') for l in open(f).read().split('\n')[1:] if l]
        if len(rows) < 60: continue
        b = np.array([r[0] for r in rows]); a = np.array([[float(q) for q in r[1:5]] for r in rows])
        for bm in sorted(set(b)):
            q = a[b == bm]; y = q[:, 2] - geoid(q[:, 0], q[:, 1]); k = (y > 480) & (y < 760); q, y = q[k], y[k]
            if len(y) < 60: continue
            x, z = geo.ll2xz(q[:, 0], q[:, 1]); o = np.argsort(-z, kind='stable'); x, z, y, c = x[o], z[o], y[o], q[o, 3]
            m = np.polyfit(z, x, 1)[0]; s = -z * np.hypot(1, m)
            yield dict(date=date, rgt=int(rgt), beam=bm, s=s, x=x, z=z, y=y, conf=c)


def noise(b):
    """Solar background: photons per metre of track and metre of height, from the empty air 90-170 m above the surface."""
    y0 = np.median(b['y'][b['conf'] >= 2]) if (b['conf'] >= 2).sum() > 50 else 590
    k = (b['y'] > y0 + 130) & (b['y'] < y0 + 165)
    return max(k.sum(), 1) / 35 / max(np.ptp(b['s']), 100)


def dense(b, bg, ds=8.0, dy=.8):
    """True for photons with clearly more neighbours (within ds along the track, dy in height) than the background gives."""
    from scipy.spatial import cKDTree
    P = np.stack([b['s'] / ds, b['y'] / dy], 1); n = cKDTree(P).query_ball_point(P, 1.0, p=np.inf, return_length=True) - 1
    mu = bg * 4 * ds * dy
    return n >= np.maximum(4, mu + 4.5 * np.sqrt(mu + .5)), n


def layers(y, w=.7, least=4):
    """Splits heights into flat layers: [(level, count, spread)], lowest first. A layer is a run of heights without a gap over w."""
    y = np.sort(y); cut = np.where(np.diff(y) > w)[0] + 1
    return [(float(np.median(q)), len(q), float(np.percentile(q, 84) - np.percentile(q, 16)) / 2) for q in np.split(y, cut) if len(q) >= least]


class Heights:
    """Open Buildings 2.5D height above ground, mid 2023, 1 m grid (pipeline/buildings_fetch_heights.py)."""
    def __init__(s):
        z = np.load(f'{geo.RAW}/open_buildings/height_2023.npz'); s.h, s.x0, s.z0 = z['h'].astype('f4'), int(z['x0']), int(z['z0'])
    def at(s, x, z):
        i = np.floor(np.asarray(x) - s.x0).astype(int); j = np.floor(np.asarray(z) - s.z0).astype(int); o = np.full(np.shape(x), -1.0)
        k = (i >= 0) & (j >= 0) & (i < s.h.shape[1]) & (j < s.h.shape[0]); o[k] = s.h[j[k], i[k]]; return o


def align(b, g, H, r=9):
    """Best sideways shift (dx, dz) of a beam against the height raster: roof photons should lie on tall cells, ground photons on empty ones."""
    if len(g) < 40: return 0.0, 0.0, 0.0, 0.0
    d = b['y'] - np.interp(b['s'], g[:, 0], g[:, 1]); near = np.abs(b['s'][:, None] - g[None, ::3, 0]).min(1) < 60
    up, lo = near & b['sig'] & (d > 6) & (d < 200), near & b['sig'] & (np.abs(d) < 1); up, lo = np.where(up)[0][::2], np.where(lo)[0][::3]
    if len(up) < 80 or len(lo) < 80: return 0.0, 0.0, 0.0, 0.0
    f = lambda a, c: (H.at(b['x'][up] + a, b['z'][up] + c) > 4).mean() - (H.at(b['x'][lo] + a, b['z'][lo] + c) > 4).mean()
    v = {(a, c): f(a, c) for a in range(-r, r + 1) for c in range(-r, r + 1)}; best = max(v, key=v.get)
    return best[0], best[1], v[(0, 0)], v[best]


def ground_line(b, sig, blocked, step=10.0):
    """Lowest dense layer in every `step` metres of track, away from buildings and bridges, made consistent with its neighbours."""
    s0 = np.floor(b['s'].min() / step) * step; k = sig & ~blocked; out = []
    idx = ((b['s'] - s0) / step).astype(int)
    for i in np.unique(idx[k]):
        q = k & (idx == i); y = b['y'][q]
        if len(y) < 5: continue
        # slope inside the bin: layers of a sloping road smear, so test a few slopes and keep the sharpest
        s = b['s'][q] - (s0 + (i + .5) * step); best = None
        for g in (0, -.04, .04, -.08, .08, -.14, .14, -.22, .22):
            r = y - g * s; h, e = np.histogram(r, np.arange(r.min() - .25, r.max() + .75, .5)); c = h[:-1] + h[1:] if len(h) > 1 else h
            ok = np.where(c >= max(4, .22 * len(r)))[0]
            if not len(ok): continue
            j = ok[0]; j2 = j + int(np.argmax(c[j:j + 3])); lo = e[j2]
            m = (r >= lo - .1) & (r <= lo + 1.1); sc = c[j2] - 3 * abs(g)
            if best is None or sc > best[0]: best = (sc, float(np.median(r[m])), int(m.sum()), float(np.std(r[m])), g, m.sum() / len(r))
        if best: out.append((s0 + (i + .5) * step, best[1], best[2], best[3], best[4], best[5], float(np.median(b['x'][q])), float(np.median(b['z'][q]))))
    if len(out) < 5: return np.zeros((0, 8))
    g = np.array(out); keep = np.ones(len(g), bool)
    for i in range(len(g)):                                    # a long flat roof looks like ground until you look 200 m away
        n = np.abs(g[:, 0] - g[i, 0]) < 220; keep[i] = g[i, 1] - np.percentile(g[n, 1], 20) < 26
    for _ in range(3):                                         # a point far above both sides is a roof, wall or tree the maps do not know
        for i in np.where(keep)[0]:
            n = np.where(keep & (np.abs(g[:, 0] - g[i, 0]) < 45))[0]; n = n[n != i]
            if len(n) < 2: keep[i] = False; continue
            d = np.abs(g[n, 0] - g[i, 0]); low = np.percentile(g[n, 1], 35)
            if g[i, 1] - low > 3 + .16 * d.mean() or np.abs(g[n, 1] - g[i, 1]).min() > 1.2 + .15 * d.min(): keep[i] = False
    return g[keep]


def make(plot=()):
    import shapely
    from shapely import STRtree, points, contains_xy
    F, nosm = footprints(); P = np.array([f[2] for f in F], object); tree = STRtree(P); shapely.prepare(P)
    B = bridges(); L = np.array([b[4] for b in B], object); W = np.array([13.0 if b[2] in ('trunk', 'primary', 'secondary', 'motorway') else 8.0 for b in B]); bt = STRtree(L)
    print(len(F), 'footprints,', nosm, 'from OSM;', len(B), 'bridge ways')
    G, R, K, U, info = [], [], [], [], []
    H = Heights(); T = geo.Grid(geo.load('dem')['bare'])
    for b in beams():
        bg = noise(b); sig, _ = dense(b, bg); b['sig'] = sig; n = len(sig)
        tall = np.max([H.at(b['x'] + a, b['z'] + c) for a in (-5, 0, 5) for c in (-5, 0, 5)], 0) > 3.5
        al = align(b, ground_line(b, sig, tall), H)
        if al[3] - al[2] >= .06: b['x'], b['z'] = b['x'] + al[0], b['z'] + al[1]      # only a clear gain moves a beam
        pt = points(b['x'], b['z'])
        inb = np.zeros(n, bool); i, j = tree.query(pt, predicate='dwithin', distance=4.0); inb[i] = True
        i, j = bt.query(pt, predicate='dwithin', distance=14.0); onb = np.zeros(n, bool); onb[i[shapely.distance(pt[i], L[j]) < W[j] + 4]] = True
        tall = np.max([H.at(b['x'] + a, b['z'] + c) for a in (-5, 0, 5) for c in (-5, 0, 5)], 0) > 3.5
        g = ground_line(b, sig, inb | onb | tall); tag = f"{b['date']} {b['rgt']} {b['beam']}"
        lit = np.unique((b['s'][sig] / 10).astype(int)).size; info.append((tag, n, round(bg, 4), int(sig.sum()), lit * 10, len(g), *al))
        for r in g: G.append((r[6], r[7], r[1], r[2], r[3], r[4], r[5], tag))
        near = lambda s, rad: g[np.abs(g[:, 0] - s) < rad] if len(g) else g
        # roofs
        i, j = tree.query(pt, predicate='within')
        for f in np.unique(j):
            q = i[j == f]; chord = np.ptp(b['s'][q]) if len(q) else 0
            if len(q) < 6 or chord < 5: continue
            inner = q[contains_xy(P[f].buffer(-2.5), b['x'][q], b['z'][q])] if P[f].area > 150 else q
            if len(inner) < 6: inner = q
            chord = np.ptp(b['s'][inner]) + .7; s = float(np.median(b['s'][inner])); a = near(s, chord / 2 + 60)
            if len(a):
                w = np.exp(-np.maximum(np.abs(a[:, 0] - s) - chord / 2, 0) / 25); base = float((a[:, 1] * w).sum() / w.sum()); gspread = float(np.ptp(a[:, 1]))
            else: base = float(T.at(np.median(b['x'][inner]), np.median(b['z'][inner]))) + geo.Y0_ASL; gspread = None
            y = b['y'][inner]; y = y[(y > base + 2.2) & (y < base + 215)]
            mu = bg * chord                                        # background photons per metre of height over this chord
            if len(y) < 5: continue
            h, e = np.histogram(y, np.arange(base + 2, y.max() + 1.5, .5)); c = np.convolve(h, [1, 1], 'valid')   # 1 m windows
            need = max(5, mu + 5 * np.sqrt(mu + .3))
            tall = np.where(c >= need)[0]
            if not len(tall): continue
            j0 = tall[np.argmax(c[tall])]; m = (y >= e[j0] - .05) & (y <= e[j0] + 1.05); roof = float(np.median(y[m]))
            jt = tall[c[tall] >= max(need, .12 * c[j0])][-1]; mt = (y >= e[jt] - .05) & (y <= e[jt] + 1.05); top = float(np.median(y[mt]))
            R.append(dict(id=F[f][0], name=F[f][1], date=b['date'], beam=f"{b['rgt']} {b['beam']}", roof=round(roof, 2), top=round(top, 2), n=int(m.sum()), share=round(float(m.sum() / max(len(y) - mu * np.ptp(y), m.sum())), 2),
                          sd=round(float(np.std(y[m])), 2), chord=round(chord, 1), ground=round(base, 2), gsrc='laser' if len(a) else 'terrain', gspread=None if gspread is None else round(gspread, 1), x=round(float(np.median(b['x'][inner])), 1), z=round(float(np.median(b['z'][inner])), 1)))
        # flat roofs that no map outline covers
        if len(g) > 5:
            q = np.where(sig & ~inb & ~onb)[0]; a = np.abs(b['s'][q][:, None] - g[None, :, 0]); far = a.min(1); q = q[far < 90]; hg = b['y'][q] - np.interp(b['s'][q], g[:, 0], g[:, 1])
            q, hg = q[hg > 12], hg[hg > 12]
            if len(q) > 12:
                br = np.where((np.diff(b['s'][q]) > 9))[0] + 1
                for w in np.split(np.arange(len(q)), br):
                    for lv, cnt, sd in layers(b['y'][q[w]], .8, 14):
                        m = np.abs(b['y'][q[w]] - lv) < 1; L0 = np.ptp(b['s'][q[w][m]])
                        if sd < .5 and L0 > 12: U.append(dict(date=b['date'], beam=f"{b['rgt']} {b['beam']}", roof=round(lv, 2), h=round(float(np.median(hg[w][m])), 1), n=cnt, chord=round(float(L0), 1), x=round(float(b['x'][q[w][m]].mean()), 1), z=round(float(b['z'][q[w][m]].mean()), 1), ob2023=round(float(np.median(H.at(b['x'][q[w][m]], b['z'][q[w][m]]))), 1)))
        # decks
        i, j = bt.query(pt, predicate='dwithin', distance=14.0)
        for f in np.unique(j):
            q = i[j == f]; dd = shapely.distance(pt[q], L[f]); q = q[(dd < W[f] * .42)]
            if len(q) < 5: continue
            s = float(np.median(b['s'][q])); a = near(s, 70); y = b['y'][q][sig[q]]
            for lv, cnt, sd in layers(y, .8, 5):
                K.append(dict(id=B[f][0], name=B[f][1], kind=B[f][2], layer=B[f][3], date=b['date'], beam=f"{b['rgt']} {b['beam']}", level=round(lv, 2), n=cnt, sd=round(sd, 2),
                              ground=round(float(np.median(a[:, 1])), 2) if len(a) else None, x=round(float(np.median(b['x'][q])), 1), z=round(float(np.median(b['z'][q])), 1)))
        if any(p in tag for p in plot): picture(b, sig, g, [r for r in R if r['date'] == b['date'] and r['beam'].endswith(b['beam'])], tag)
    geo.save('survey_icesat2', dict(ground=np.array([r[:7] for r in G]), gtag=[r[7] for r in G], roofs=R, decks=K, unmapped=U, info=info))
    for t in info: print('  %-24s photons %6d  sun %.4f  signal %6d  lit %5d m  ground points %4d  best shift %+d %+d (%.2f -> %.2f)' % t)
    print(len(G), 'ground points,', len(R), 'roof readings on', len({r['id'] for r in R}), 'buildings,', len(K), 'deck readings,', len(U), 'roofs outside every outline')


def picture(b, sig, g, roofs, tag):
    from PIL import Image, ImageDraw
    W, H = 2600, 520; lo, hi = 535, 700; im = Image.new('RGB', (W, H), (12, 13, 16)); d = ImageDraw.Draw(im); s0, s1 = b['s'].min(), b['s'].max()
    X = lambda s: (s - s0) / (s1 - s0) * W; Y = lambda y: H - (y - lo) / (hi - lo) * H
    for s, y, k in zip(b['s'], b['y'], sig): d.point((X(s), Y(y)), fill=(130, 240, 130) if k else (90, 90, 100))
    for r in roofs: s = -r['z'] * np.hypot(1, 0.1); d.line([(X(s - r['chord'] / 2), Y(r['roof'])), (X(s + r['chord'] / 2), Y(r['roof']))], fill=(255, 80, 80), width=3)
    for r in g: d.ellipse([X(r[0]) - 2, Y(r[1]) - 2, X(r[0]) + 2, Y(r[1]) + 2], fill=(255, 190, 40))
    d.text((8, 6), tag, fill=(255, 255, 255)); im.save(f"{geo.BUILD}/survey_{tag.replace(' ', '_')}.png")


if __name__ == '__main__':
    if 'fetch' in sys.argv: fetch()
    if 'make' in sys.argv: make(sys.argv[sys.argv.index('--plot') + 1:] if '--plot' in sys.argv else ())
