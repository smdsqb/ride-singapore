#!/usr/bin/env python3
"""Query data/raw/vehicles/index.json.  assets-vehicles-query.py REGEX [--name] [--max-faces N] [--min-faces N] [--top N] [--sheet out.png]
--sheet downloads the public thumbnails and tiles them so a person can look at the candidates."""
import json, re, sys, argparse, io, urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
D = Path(__file__).resolve().parent.parent / 'data/raw/vehicles'
ap = argparse.ArgumentParser(); ap.add_argument('re'); ap.add_argument('--name', action='store_true'); ap.add_argument('--not', dest='no', default='$^')
ap.add_argument('--max-faces', type=int, default=400000); ap.add_argument('--min-faces', type=int, default=800); ap.add_argument('--top', type=int, default=40)
ap.add_argument('--sheet'); a = ap.parse_args()
R, N = re.compile(a.re, re.I), re.compile(a.no, re.I)
rows = []
for o in json.load(open(D / 'index.json')):
    s = o['name'] if a.name else o['name'] + ' ' + ' '.join(o['tags'])
    if R.search(s) and not N.search(o['name'] + ' ' + ' '.join(o['tags'])) and a.min_faces <= (o['faces'] or 0) <= a.max_faces and (o['size'] or 0) < 80e6: rows.append(o)
rows.sort(key=lambda o: -(o['likes'] or 0)); print(len(rows), 'matches')
rows = rows[:a.top]
for i, o in enumerate(rows): print(i, o['uid'][:8], o['lic'], o['faces'], f"{(o['size'] or 0)/1e6:.1f}MB", 'likes', o['likes'], '|', o['name'][:60], '|', o['user'])
if a.sheet:
    from PIL import Image, ImageDraw
    def get(o):
        try: return Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(o['thumb'], headers={'User-Agent': 'python'}), timeout=20).read())).convert('RGB').resize((320, 180))
        except Exception: return Image.new('RGB', (320, 180), (90, 0, 0))
    C = 6; im = Image.new('RGB', (C * 320, -(-len(rows) // C) * 198)); d = ImageDraw.Draw(im)
    with ThreadPoolExecutor(8) as ex:
        for i, t in enumerate(ex.map(get, rows)): x, y = i % C * 320, i // C * 198; im.paste(t, (x, y + 18)); d.text((x + 4, y + 3), f"{i} {rows[i]['uid'][:8]} {rows[i]['faces']//1000}k {rows[i]['name'][:32]}", fill=(255, 255, 255))
    im.save(a.sheet)
