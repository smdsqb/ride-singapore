"""Adds LVIS category ids, keeps CC0/CC BY, fetches thumbnails and lays them out as numbered sheets for looking at."""
import gzip, json, sys, re
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent))
import cv2, numpy as np, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import importlib.util
D = Path(__file__).resolve().parents[3] / 'data/raw/people/objaverse'
UA = {'User-Agent': 'python-urllib'}
import time
def get(u, raw=False):
    for t in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40) as r: return r.read() if raw else json.load(r)
        except urllib.error.HTTPError as e:
            if e.code in (404, 410): return None
            time.sleep(4 * (t + 1))
        except Exception: time.sleep(2 * (t + 1))
hit = json.load(open(D / 'animals-hit.json')); lv = json.load(gzip.open(D / 'lvis-annotations.json.gz')); paths = json.load(gzip.open(D / 'object-paths.json.gz'))
KIND = dict(dog='dog shepherd_dog puppy', cow='cow horned_cow calf', pigeon='pigeon dove', crow='crow', myna='bird', egret='heron')
def slim(m, kind):
    th = sorted((m.get('thumbnails') or {}).get('images') or [], key=lambda t: abs((t.get('width') or 0) - 400))
    return dict(uid=m['uid'], name=m['name'], kind=kind, lic=(m.get('license') or {}).get('label'), faces=m.get('faceCount'), anim=m.get('animationCount'),
        user=(m.get('user') or {}).get('displayName'), url=m.get('viewerUrl'), likes=m.get('likeCount'), thumb=th[0]['url'] if th else None, tags=[t['name'] for t in m.get('tags') or []], path=paths.get(m['uid']))
todo = [(u, k) for k, cs in KIND.items() for c in cs.split() for u in lv[c] if u not in hit] if "lvis" in sys.argv else []  # the models endpoint limits the rate
print(len(todo), 'lvis lookups')
with ThreadPoolExecutor(4) as ex:
    for (u, k), m in zip(todo, ex.map(lambda a: get('https://api.sketchfab.com/v3/models/' + a[0]), todo)):
        if m: hit[u] = slim(m, k); hit[u]['lvis'] = 1
WORD = dict(dog=r'dog|canine|hound|shepherd|dingo|jackal|wolf|fox|shiba|husky|retriever|terrier|labrador|puppy|perro|собак|hund|chien', cow=r'cow|bull|zebu|cattle|ox|calf|brahman|buffalo|bovine|vaca|корова',
    pigeon=r'pigeon|dove|paloma|bird', crow=r'crow|raven|corvid|jackdaw|bird|corvus', myna=r'myna|starling|bird|robin|sparrow|blackbird|thrush', egret=r'egret|heron|stork|crane|bird|ibis')
keep = [m for m in hit.values() if m['lic'] in ('CC Attribution', 'CC0 Public Domain') and m['thumb'] and (m.get('lvis') or re.search(WORD[m['kind']], (m['name'] + ' ' + ' '.join(m['tags'])).lower()))]
json.dump({m['uid']: m for m in hit.values()}, open(D / 'animals-all.json', 'w'))
def img(m):
    b = get(m['thumb'], True)
    return cv2.imdecode(np.frombuffer(b, np.uint8), 1) if b else None
num = 0; table = {}
for k in KIND:
    L = sorted([m for m in keep if m['kind'] == k], key=lambda m: -(m['likes'] or 0)); print(k, len(L))
    with ThreadPoolExecutor(6) as ex: im = list(ex.map(img, L))
    W, H, C = 200, 150, 9
    for s in range(0, len(L), 72):
        sub = list(zip(L[s:s + 72], im[s:s + 72])); sheet = np.zeros((((len(sub) + C - 1) // C) * H, C * W, 3), np.uint8)
        for i, (m, a) in enumerate(sub):
            if a is not None:
                r = min(W / a.shape[1], (H - 14) / a.shape[0]); a = cv2.resize(a, None, fx=r, fy=r, interpolation=cv2.INTER_AREA); y, x = i // C * H + 14, i % C * W; sheet[y:y + a.shape[0], x:x + a.shape[1]] = a
            table[num] = m['uid']; cv2.putText(sheet, f"{num} {(m['faces'] or 0)//1000}k a{m['anim']} {m['name'].encode('ascii','ignore').decode()[:20]}", (i % C * W + 2, i // C * H + 10), 0, .34, (0, 255, 255), 1); num += 1
        cv2.imwrite(str(Path(sys.argv[1]) / f'th-{k}-{s // 72}.jpg'), sheet)
json.dump(table, open(D / 'animals-num.json', 'w'))
