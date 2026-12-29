"""Picks the prominent buildings for the towers tier and splits them by zone, most prominent first. See docs/TOWERS.md."""
import glob, json, math
from pathlib import Path
B = [b for f in sorted(glob.glob('public/world/buildings/t_*.json')) for b in json.load(open(f))]
def area(p): return abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(len(p))))/2
out = {k: [] for k in ('raidurg', 'hitec', 'kondapur', 'lake')}
for b in B:
    A = area(b['p']); x = sum(q[0] for q in b['p'])/len(b['p']); z = sum(q[1] for q in b['p'])/len(b['p'])
    if b.get('lm') or not (b['h'] >= 30 or (A >= 1800 and b['use'] in ('it', 'office', 'mall', 'hotel', 'hospital', 'apartments'))): continue
    zone = 'lake' if x >= 250 and z > -900 else 'raidurg' if z > -150 else 'hitec' if x >= -700 else 'kondapur'
    near = math.exp(-math.hypot(x - 50, z - 200) / 1400)  # prominence: bulk, and closeness to the heart of the game
    out[zone].append({'id': b['id'], 'name': b.get('name', ''), 'use': b['use'], 'style': b['style'], 'h': b['h'], 'hSource': b['src'], 'levels': b['lv'], 'area': round(A), 'x': round(x, 1), 'z': round(z, 1), 'lat': round(17.438 - z/110668, 6), 'lon': round(78.383 + x/106212, 6), 'corners': len(b['p']), 'rank': round(b['h'] * math.sqrt(A) * (0.35 + near))})
Path('data/dossier/towers').mkdir(parents=True, exist_ok=True)
for k, v in out.items():
    v.sort(key=lambda t: -t['rank']); json.dump(v, open(f'data/dossier/towers/todo_{k}.json', 'w'), indent=0); print(k, len(v), 'first:', [t['name'] or t['id'] for t in v[:5]])
