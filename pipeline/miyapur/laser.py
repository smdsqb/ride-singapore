"""Roof heights in Miyapur from NASA's ICESat-2 laser (ATL03 v7 photons, public domain): the method of survey_icesat2.py on this district's box.

    python pipeline/miyapur/laser.py fetch   every pass from OpenAltimetry's public API (no account) into data/raw/miyapur/survey/icesat2/
    python pipeline/miyapur/laser.py make    roofs of the buildings a track crosses -> pipeline/miyapur/laser.json

Heights count from the ground beside the building, as seen by the same beam, so the geoid cancels out."""
import json, os, pickle, sys
from collections import defaultdict
from pathlib import Path

os.environ['HYD_DISTRICT'] = 'miyapur'
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import numpy as np
import geo
import survey_icesat2 as ice

S, W, N, E = 17.4845, 78.3445, 17.5055, 78.3795
ice.BOX = f'minx={W}&miny={S}&maxx={E}&maxy={N}'
ice.CMR = f'https://cmr.earthdata.nasa.gov/search/granules.json?short_name=ATL08&version=007&page_size=200&bounding_box={W},{S},{E},{N}'
# guess: the geoid of the main area carried on to the north by its own slope; it only moves levels above the sea, which are not used here
ice.GEOID = dict(lat=(17.460, 17.504), lon=(78.362, 78.404), n=((-76.485, -76.493), (-76.288, -76.285)))
OUT = Path(__file__).with_name('laser.json')


def roofs():
    """{id: (height, standard deviation, reading)} of buildings a track crosses, the raster's correction on them, and what is left over."""
    import shapely
    import survey_make as sm
    F, _ = ice.footprints(); A = {f[0]: f[2].area for f in F}; P = {f[0]: f[2] for f in F}
    H, by = ice.Heights(), defaultdict(list)
    for r in geo.load('survey_icesat2')['roofs']: by[r['id']].append(r)
    def raster(p):
        q = p.buffer(-1); q = q if not q.is_empty and q.area > .35*p.area else p
        a, b, c, d = (int(np.floor(v)) for v in q.bounds)
        X, Z = np.meshgrid(np.arange(a, c+1)+.5, np.arange(b, d+1)+.5)
        m = shapely.contains_xy(q, X, Z); v = H.at(X[m], Z[m]); v = v[v >= 0]
        return [*np.percentile(v, [50, 75, 90]), (v > 2).mean()] if len(v) else [np.nan]*4
    old = json.loads((Path(geo.ROOT)/'data/survey/building_heights.json').read_text())['_']['raster_fix']['coef']
    out, cal = {}, []
    for k, rs in sorted(by.items()):
        ob = raster(P[k]); r = sm.pick_laser(rs, np.nan_to_num(ob[1]))
        if not r or r['gsrc'] != 'laser': continue          # the terrain sheet is too coarse to be the foot of a house
        h, seen = r['roof']-r['ground'], ob[3] > .5 and ob[1] > 2.2
        fix = float((sm.basis(np.array(ob[2:3])) @ old)[0]) if seen else None
        if r['date'] < '2023-06' and seen and fix > 1.35*h+9 or r['date'] < '2022' and not seen: continue   # rebuilt or pulled down since
        out[k] = dict(h=round(float(h), 1), sd=round(sm.laser_sd(r, A[k], r['ground']), 1), date=r['date'], photons=r['n'], passes=len({q['date'] for q in rs}))
        if r['n'] >= 12 and r['share'] >= .2 and A[k] >= 90 and r['date'] >= '2020' and ob[1] >= 2 and not (r['date'] > '2023-06' and h > 1.5*ob[1]+8):
            cal.append((h, ob[1], fix if fix else np.nan, ob[2], k))
    return out, np.array([c[:4] for c in cal], float), old


if __name__ == '__main__':
    if 'fetch' in sys.argv: ice.fetch()
    if 'make' in sys.argv:
        # the terrain sheet stands in where a beam saw no ground; those readings are left out below
        load = geo.load
        geo.load = lambda name: dict(bare=load('level')['h']/100) if name == 'dem' else load(name)
        ice.make()
        out, cal, coef = roofs()
        say = lambda n, e: print(f'  {n:42s} median {np.median(e):+.1f} m, rms {np.sqrt(np.mean(e**2)):.1f} m')
        print(len(out), 'buildings with a laser height;', len(cal), 'of them good enough to judge the height map:')
        for lo, hi in ((0, 8), (8, 15), (15, 30), (30, 200)):
            q = cal[(cal[:, 0] >= lo) & (cal[:, 0] < hi)]; q = q[~np.isnan(q[:, 2])]
            if len(q) < 4: continue
            print(f' roofs of {lo} to {hi} m, {len(q)}:'); say('height map as it is, 75th percentile', q[:, 1]-q[:, 0]); say('corrected as in the main area', q[:, 2]-q[:, 0])
        head = dict(about='Roof heights above the ground beside them, from NASA ICESat-2 ATL03 v7 (public domain). Made by laser.py. raster_fix: the correction of the Open Buildings height map found in the main area, checked here.', raster_fix=coef)
        OUT.write_text(json.dumps({'_': head}, ensure_ascii=False)[:-1]+''.join(f',\n"{k}": {json.dumps(v)}' for k, v in out.items())+'\n}\n')
