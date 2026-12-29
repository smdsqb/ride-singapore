"""How far do the numbers in the game lie from the survey? Compares public/world (buildings, height.bin) and the terrain models with the laser.
Usage: data/.venv/bin/python pipeline/survey_check.py buildings|ground"""
import glob, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import geo


def line(n, e):
    e = np.asarray(e, float); e = e[np.isfinite(e)]
    if len(e) < 3: return print(f'{n:44s} n {len(e)}')
    print(f'{n:44s} n {len(e):5d}  mean {e.mean():+6.2f}  median {np.median(e):+6.2f}  MAE {np.abs(e).mean():5.2f}  rms {np.sqrt((e ** 2).mean()):5.2f}  p90 {np.percentile(np.abs(e), 90):5.1f}  worst {e[np.argmax(np.abs(e))]:+.1f}')


def buildings():
    S = {k: v for k, v in json.load(open(f'{geo.ROOT}/data/survey/building_heights.json')).items() if k != '_'}
    G = {o['id']: o for f in glob.glob(f'{geo.WORLD}/buildings/t_*.json') for o in json.load(open(f))}
    L = [(k, v, G[k]) for k, v in S.items() if v.get('src') == 'laser' and v['laser']['n'] >= 12 and k in G]
    print(len(G), 'buildings in the game,', len(L), 'with a good laser roof')
    h = np.array([v['best'] for k, v, g in L]); e = np.array([g['h'] for k, v, g in L]) - h; r = np.array([g['y'] + 560 + g['h'] - v['laser']['roof_asl'] for k, v, g in L])
    for a, b in ((0, 300), (0, 12), (12, 30), (30, 60), (60, 300)): m = (h >= a) & (h < b); line(f'game height - laser, {a}-{b} m', e[m]); line(f'   roof above sea level, {a}-{b} m', r[m])
    for i in np.argsort(-np.abs(e))[:12]: k, v, g = L[i]; print('  ', k, g.get('name', ''), 'game', g['h'], g['src'], 'laser', v['best'], '+-', v['sd'], v['laser']['date'])
    P = [(g['h'] - v['pub']['h'], k, g['h'], v['pub']['h']) for k, v in S.items() if 'pub' in v and k in G for g in [G[k]]]; line('game height - published', [p[0] for p in P]); print('  ', P)


def ground():
    from scipy.ndimage import map_coordinates
    rows = [l.split(',') for l in open(f'{geo.ROOT}/data/survey/ground_points.csv').read().split('\n') if l and l[0] in '17' and l[:3] == '17.']
    la, lo, y, sd = (np.array([float(r[k]) for r in rows]) for k in (0, 1, 2, 4)); src = np.array([r[3] for r in rows]); x, z = geo.ll2xz(la, lo); note = np.array([','.join(r[6:]) for r in rows]); k = np.char.startswith(src, 'icesat2 atl03') & (note != 'water')     # height.bin holds the lake bed, the laser the water
    la, lo, y, x, z, note = la[k], lo[k], y[k], x[k], z[k], note[k]; sure = np.char.find(note, 'one pass') < 0; print(k.sum(), 'laser ground points on land,', sure.sum(), 'without doubt')
    M = {}
    g = np.load(f'{geo.RAW}/survey/grids.npz')
    for n, off, half in (('cop30', 0, 0), ('nasadem', -.22, 0), ('aw3d30', -.22, .5), ('gedtm_rf_m_30m', 0, .5)):
        t = g[n + '_t']; M[n] = map_coordinates(g[n][0].astype(float), [(la - t[5]) / t[4] - half, (lo - t[2]) / t[0] - half], order=1) + off
    d = geo.load('dem'); M['pipeline dem.pkl bare (' + d['src'] + ')'] = geo.Grid(d['bare']).at(x, z) + 560
    if os.path.exists(f'{geo.WORLD}/height.bin'):
        j = json.load(open(f'{geo.WORLD}/height.json')); M['game height.bin'] = geo.Grid(np.fromfile(f'{geo.WORLD}/height.bin', '<i2').reshape(j['nz'], j['nx']) / 100, j['x0'], j['z0'], j['step']).at(x, z) + 560
    if os.path.exists(f'{geo.ROOT}/data/survey/bare_earth.npz'):
        b = np.load(f'{geo.ROOT}/data/survey/bare_earth.npz'); M['survey bare_earth.npz (fitted to these points)'] = geo.Grid(b['h'] / 100., float(b['x0']), float(b['z0']), float(b['step'])).at(x, z)
    for lab, m in (('all', sure | True), ('without the doubtful points', sure)):
        print(lab)
        for n, v in M.items(): line('  ' + n[:44], (v - y)[m])


if __name__ == '__main__': (buildings if 'buildings' in sys.argv else ground)()
