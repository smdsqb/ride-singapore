"""How far does each tall OSM outline stand from the building in the height raster? Measures and grades only: nothing here moves a building.
  data/.venv/bin/python pipeline/buildings_shift.py      writes data/dossier/building_shift.json, prints the 20 highest
Method, limits and witnesses: docs/research/building-shift.md. Local metres, x east, z south."""
import json, math
import numpy as np
import shapely
from scipy.signal import fftconvolve
from shapely.affinity import translate
import geo, buildings_lib as l

R = l.Raster(); H = R.h
LEAN = .17          # the raster stands up to this many metres too far west per metre of height (photo-solved buildings: 0 to 0.17)


def fit(p, h=None, reach=30, pad=8):
    x0,z0,x1,z1=[int(math.floor(v)) for v in p.bounds]; x0-=pad; z0-=pad; x1+=pad+1; z1+=pad+1
    a,b=x0-reach-R.x0, z0-reach-R.z0; c,d=x1+reach-R.x0, z1+reach-R.z0
    if a<0 or b<0 or c>H.shape[1] or d>H.shape[0]: return None
    X,Z=np.meshgrid(np.arange(x0,x1)+.5,np.arange(z0,z1)+.5)
    A=shapely.contains_xy(p,X,Z); B=shapely.contains_xy(p.buffer(pad-1),X,Z)&~shapely.contains_xy(p.buffer(1),X,Z)
    if A.sum()<20: return None
    W=H[b:d,a:c]
    if h is None: h=np.percentile(H[z0-R.z0:z1-R.z0,x0-R.x0:x1-R.x0][A],85)
    if h<2.5: return None
    V=np.clip((W/h-.25)/.5,0,1)                              # soft step at half the height
    K=A/A.sum()-B/B.sum(); s=fftconvolve(V,K[::-1,::-1],mode='valid')
    j,i=np.unravel_index(np.argmax(s),s.shape); best=s[j,i]
    def sub(v,k): 
        if 0<k<len(v)-1: q=v[k-1]-2*v[k]+v[k+1]; return k+(0 if q==0 else .5*(v[k-1]-v[k+1])/q)
        return k
    dx,dz=sub(s[j],i)-reach, sub(s[:,i],j)-reach
    near=np.argwhere(s>best-.04); sp=(np.ptp(near[:,1])/2,np.ptp(near[:,0])/2)
    return dict(dx=round(float(dx),1),dz=round(float(dz),1),fit=round(float(best),2),at0=round(float(s[reach,reach]),2),sx=float(sp[0]),sz=float(sp[1]),hr=round(float(h),1),edge=bool(i in(0,2*reach) or j in(0,2*reach)))

def main():
    game = {b['id']: b for b in json.load(open(f'{geo.WORLD}/buildings/all.json'))}
    dos = json.load(open(f'{geo.ROOT}/data/dossier/buildings.json'))
    O = {}
    for e in geo.load_osm('buildings'):
        g = l.shape_of(e); ps = sorted(l.polys(shapely.make_valid(g)), key=lambda q: -q.area) if g is not None else []
        if ps: O[e['type'][0] + str(e['id'])] = ps[0]
    low = [f for i, p in O.items() if i in game and 80 < p.area < 900 and game[i]['h'] < 13 for f in [fit(p)] if f and f['fit'] > .55 and not f['edge'] and max(f['sx'], f['sz']) < 6]
    ox, oz = (float(np.median([f[k] for f in low])) for k in ('dx', 'dz'))
    ids = list(game); P = np.array([shapely.Polygon(game[i]['p']) for i in ids], object); T = shapely.STRtree(P)
    rd = [r for r in l.roads()[0] if not r[4] and r[3] == 0]; L = np.array([r[0] for r in rd], object); hw = np.array([r[1] for r in rd]); TR = shapely.STRtree(L)
    def roads(p): return round(sum(max(0, p.intersection(L[k].buffer(hw[k])).area) for k in TR.query(p, predicate='dwithin', distance=12)))
    def hits(i, p): return round(sum(p.intersection(P[k]).area for k in T.query(p, predicate='intersects') if ids[k].split('.')[0] != i))
    out = {}
    for i, p in O.items():
        b = game.get(i)
        if not b or b['h'] < 25 or p.area < 150: continue
        f = fit(p); h = b['h']; c = p.centroid; o = dict(name=b.get('name'), lm=b.get('lm'), h=h, at=[round(c.x, 1), round(c.y, 1)])
        if not f: out[i] = {**o, 'grade': 'unsure', 'reason': 'nothing in the raster'}; continue
        dx, dz = f['dx'] - ox, f['dz'] - oz; east = dx + LEAN * h / 2                     # middle of the possible lean
        ex = max(0, dx - 0, -(dx + LEAN * h)) ; far = math.hypot(ex, dz)                  # what is left after granting the raster any lean from 0 to LEAN
        q = translate(p, east, dz)
        o.update(raster=[round(dx, 1), round(dz, 1)], fit=[f['at0'], f['fit']], blur=[f['sx'], f['sz']], hr=f['hr'], best=[round(east, 1), round(dz, 1)], pm=round(LEAN * h / 2 + 2, 1), sure=round(far, 1),
                 road=[roads(p), roads(q)], neighbour=[hits(i, p), hits(i, q)])
        if dos.get(i, {}).get('outline'): g, why = 'done', 'the dossier has its own outline'
        elif f['hr'] < .6 * h: g, why = 'unsure', 'the raster of mid 2023 is far lower than the building: built later'
        elif f['edge'] or f['fit'] < .6 or max(f['sx'], f['sz']) >= 6: g, why = 'unsure', 'weak or flat fit'
        elif far <= 4: g, why = 'stay', 'within 4 m once the lean of the raster is allowed for'
        elif f['fit'] - f['at0'] < .15: g, why = 'unsure', 'moving hardly improves the fit'
        elif o['road'][1] > o['road'][0] + 5 or o['neighbour'][1] > o['neighbour'][0] + 5: g, why = 'unsure', 'the new place stands on a road or a neighbour'
        else: g, why = 'candidate', 'raster only; needs a second witness'
        out[i] = {**o, 'grade': g, 'reason': why}
    out = dict(sorted(out.items(), key=lambda t: -t[1]['h']))
    with open(f'{geo.ROOT}/data/dossier/building_shift.json', 'w') as w:
        w.write('{\n "_readme": ' + json.dumps('Written by pipeline/buildings_shift.py; not read by any bake. raster = shift from the OSM outline to the best fit in the height raster, metres [east, south], general offset of low houses removed. The raster itself leans west by 0 to %.2f m per metre of height, so best = raster + half of that, +- pm east-west. sure = metres left whatever the lean is. fit = [now, best]. road and neighbour = m2 covered [now, at best].' % LEAN))
        for i, v in out.items(): w.write(',\n "%s": %s' % (i, json.dumps({k: x for k, x in v.items() if x is not None}, ensure_ascii=False)))
        w.write('\n}\n')
    from collections import Counter
    print('low houses', len(low), 'offset', round(ox, 1), round(oz, 1), '| tall', len(out), Counter(v['grade'] for v in out.values()))
    for i, v in list(out.items())[:20]: print(i, v)
    print('CANDIDATES'); [print(i, v.get('name', ''), v.get('lm', ''), v['h'], v['at'], 'raster', v['raster'], 'fit', v['fit'], 'sure', v['sure'], 'best', v['best'], '+-', v['pm'], 'road', v['road']) for i, v in out.items() if v['grade'] == 'candidate']


if __name__ == '__main__':
    main()
