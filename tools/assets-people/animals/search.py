"""Looks for openly licensed animal models that are both on Sketchfab (public search API) and in Objaverse 1.0 (public files).
  python -I search.py  ->  data/raw/people/objaverse/animals-candidates.json"""
import gzip, json, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
D = Path(__file__).resolve().parents[3] / 'data/raw/people/objaverse'
UA = {'User-Agent': 'python-urllib'}
OKL = {'CC Attribution', 'CC0 Public Domain'}
def get(u):
    for t in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r: return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(4 * (t + 1))
        except Exception: time.sleep(2 * (t + 1))
def slim(m, kind):
    lic = m.get('license') or {}
    th = sorted((m.get('thumbnails') or {}).get('images') or [], key=lambda t: abs((t.get('width') or 0) - 400))
    return dict(uid=m['uid'], name=m['name'], kind=kind, lic=lic.get('label') if isinstance(lic, dict) else lic, faces=m.get('faceCount'), anim=m.get('animationCount'),
        user=(m.get('user') or {}).get('displayName'), url=m.get('viewerUrl'), likes=m.get('likeCount'), thumb=th[0]['url'] if th else None,
        tags=[t['name'] for t in m.get('tags') or []])
Q = {'dog': ['dog', 'stray dog', 'indian dog', 'street dog', 'pariah dog', 'dog animated', 'dog rigged', 'dingo', 'canine', 'dog scan', 'basenji', 'low poly dog realistic', 'jackal'],
     'cow': ['cow', 'zebu', 'indian cow', 'bull', 'brahman', 'cow animated', 'cattle', 'ox', 'cow rigged'],
     'pigeon': ['pigeon', 'rock dove', 'dove', 'pigeon animated'], 'crow': ['crow', 'raven', 'house crow', 'crow animated', 'jackdaw'],
     'myna': ['myna', 'mynah', 'starling', 'blackbird', 'bird animated', 'bird realistic'], 'egret': ['egret', 'heron', 'stork', 'crane bird', 'white heron']}
def search(a):
    kind, q, lic = a; out = []; u = 'https://api.sketchfab.com/v3/search?' + urllib.parse.urlencode(dict(type='models', q=q, license=lic, count=24))
    for _ in range(4 if lic == 'by' else 1):
        d = get(u)
        if not d: break
        out += [slim(m, kind) for m in d['results']]; u = d.get('next')
        if not u: break
    return out
found = {}
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(search, [(k, q, l) for k, qs in Q.items() for q in qs for l in ('by', 'cc0')]):
        for m in r: found.setdefault(m['uid'], m)
print(len(found), 'found by search')
json.dump(found, open(D / 'animals-search.json', 'w'))
