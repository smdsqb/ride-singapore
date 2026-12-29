#!/usr/bin/env python3
"""Streams the Objaverse 1.0 metadata shards (public, no login) and keeps only openly licensed vehicles.
One shard is in memory at a time per worker; the shard itself is never written to disk.
  python3 -I tools/assets-vehicles-search.py  ->  data/raw/vehicles/index.json"""
import gzip, json, re, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
OUT = Path(__file__).resolve().parent.parent / 'data/raw/vehicles'
BASE = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'
OK = {'by', 'cc0'}
WORDS = re.compile(r"""\b(auto[- ]?rick?shaws?|rick?shaws?|tuk[- ]?tuks?|bajaj|piaggio|ape ?50|three[- ]?wheelers?|3[- ]?wheelers?|trishaw|
 motor ?cycles?|motor ?bikes?|royal ?enfield|enfield|splendor|hero honda|honda|yamaha|scooters?|scooty|vespa|activa|moped|triumph|bsa|cafe ?racer|
 bicycles?|bikes?|cycles?|hatchbacks?|sedans?|suvs?|crossover|mpv|minivans?|maruti|suzuki|hyundai|tata|mahindra|bolero|innova|toyota|taxi|cab|
 cars?|swift|alto|wagon ?r|creta|city ?bus|bus|buses|coach|tractors?|jcb|back ?hoe|excavator|water ?tankers?|tankers?|tanker truck|trucks?|lorry|lorries|
 pick ?up|mini ?truck|kei ?truck|delivery van|vans?|ashok leyland|eicher|kia|nissan|renault|volkswagen|polo|skoda|fiat|ford|chevrolet|spark)\b""".replace('\n', '').replace('  ', ''), re.I)
WORDS = re.compile(WORDS.pattern.replace('| ', '|').replace('\n ', ''), re.I)
def shard(i):
    p = f'metadata/000-{i:03d}.json.gz'
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(BASE + p, headers={'User-Agent': 'python'}), timeout=90) as r:
                d = json.loads(gzip.decompress(r.read())); break
        except Exception as e:
            if t == 3: return i, 0, [], str(e)
            time.sleep(2 * (t + 1))
    keep = []
    for uid, o in d.items():
        if o.get('license') not in OK: continue
        tags = [t['name'] for t in o.get('tags') or []]
        cats = [c['name'] for c in o.get('categories') or []]
        name = o.get('name') or ''
        hit_n = bool(WORDS.search(name)); hit_t = bool(WORDS.search(' '.join(tags).replace('-', ' ')))
        if not (hit_n or hit_t): continue
        glb = (o.get('archives') or {}).get('glb') or {}
        th = sorted(((o.get('thumbnails') or {}).get('images') or []), key=lambda t: abs((t.get('width') or 0) - 480))
        keep.append(dict(uid=uid, name=name, tags=tags, cats=cats, lic=o['license'], user=(o.get('user') or {}).get('username'),
            disp=(o.get('user') or {}).get('displayName'), url=o.get('viewerUrl'), faces=o.get('faceCount'), likes=o.get('likeCount'),
            views=o.get('viewCount'), size=glb.get('size'), tex=glb.get('textureCount'), texmax=glb.get('textureMaxResolution'),
            thumb=th[0]['url'] if th else None, desc=(o.get('description') or '')[:200], n=hit_n))
    n = len(d); del d
    return i, n, keep, None
def main():
    OUT.mkdir(parents=True, exist_ok=True); idx, seen = [], 0
    with ThreadPoolExecutor(5) as ex:
        for i, n, k, e in ex.map(shard, range(160)):
            seen += n; idx += k
            if e: print('shard', i, 'failed', e)
            if i % 20 == 19: print(i + 1, 'shards', seen, 'objects', len(idx), 'kept', flush=True)
    json.dump(idx, open(OUT / 'index.json', 'w'))
main()
