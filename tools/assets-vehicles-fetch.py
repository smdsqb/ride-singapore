#!/usr/bin/env python3
"""Download Objaverse GLBs by uid prefix into data/raw/vehicles/glb/<uid8>/model.glb (data only, never executed).
  assets-vehicles-fetch.py uid8 [uid8 ...]"""
import gzip, json, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
D = Path(__file__).resolve().parent.parent / 'data/raw/vehicles'
paths = json.load(gzip.open(D / 'object-paths.json.gz')); idx = {o['uid'][:8]: o for o in json.load(open(D / 'index.json'))}
def get(p):
    o = idx.get(p)
    if not o: return p, 'not in the open-licence index'
    f = D / 'glb' / p / 'model.glb'
    if f.exists(): return p, 'have it'
    f.parent.mkdir(parents=True, exist_ok=True)
    try:
        with urllib.request.urlopen(urllib.request.Request('https://huggingface.co/datasets/allenai/objaverse/resolve/main/' + paths[o['uid']], headers={'User-Agent': 'python'}), timeout=120) as r, open(f.with_suffix('.part'), 'wb') as w:
            while b := r.read(1 << 20): w.write(b)
        ok = open(f.with_suffix('.part'), 'rb').read(4) == b'glTF'
        if not ok: return p, 'not a GLB'
        f.with_suffix('.part').rename(f); (f.parent / 'meta.json').write_text(json.dumps(o, indent=1)); return p, f'{f.stat().st_size/1e6:.1f} MB  {o["name"][:50]}'
    except Exception as e: return p, 'FAILED ' + str(e)[:100]
with ThreadPoolExecutor(4) as ex:
    for p, m in ex.map(get, sys.argv[1:]): print(p, m, flush=True)
