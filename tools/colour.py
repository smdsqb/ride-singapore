#!/usr/bin/env python3
"""Colours of our picture against open photos, from the same solved cameras (data/dossier/colour.json).
  colour.py lists              writes shot lists to shots/colour/list-<tag>-*.json and prints the two commands that take them
  colour.py table [--tag x]    photo, ours, difference per patch; kept as shots/colour/table-x.json. Pictures: shots/colour/<tag>/
  colour.py boxes [--tag x]    photo and render side by side with the boxes drawn, to see that both hold the same thing
  colour.py card               sRGB of a level surface with albedo 0.18, sun and open shade, for every photo's sun and weather"""
import argparse, json, math, os, subprocess, datetime as dt
import numpy as np
from PIL import Image, ImageDraw, ImageOps
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = json.load(open(f'{R}/data/dossier/colour.json')); O = f'{R}/shots/colour'
def height(day, hour):
    d = math.radians(23.44) * math.sin(2 * math.pi * (284 + day) / 365); B = 2 * math.pi * (day - 81) / 364
    solar = hour + (9.87 * math.sin(2 * B) - 7.53 * math.cos(B) - 1.5 * math.sin(B)) / 60 + (78.38 - 82.5) / 15
    la, H = math.radians(17.44), math.radians(15 * (solar - 12)); return math.degrees(math.asin(math.sin(la) * math.sin(d) + math.cos(la) * math.cos(d) * math.cos(H)))
def game(hour): d, H, la = math.radians(-13.85), (hour - 12) / 24 * 2 * math.pi, math.radians(17.44); return math.degrees(math.asin(math.sin(la) * math.sin(d) + math.cos(la) * math.cos(d) * math.cos(H)))
def when(v):
    """The game hour with the photo's sun height, on the same side of noon."""
    t = dt.datetime.strptime(v['time'], '%Y-%m-%d %H:%M'); h = t.hour + t.minute / 60; a = height(t.timetuple().tm_yday, h); hs = [x / 50 for x in (range(250, 600) if h < 12.1 else range(600, 950))]; return min(hs, key=lambda x: abs(game(x) - a)), a
def aspect(v): return '4x3' if v['photo'] and (lambda s: s[0] / s[1] < 1.5)(Image.open(f"{R}/data/raw/photos/{v['photo']}").size) else '16x9'
SIZE = {'16x9': '1200x675', '4x3': '1200x900'}
def lists(tag, extra):
    os.makedirs(O, exist_ok=True)
    for a in SIZE:
        L = []
        for v in D['views']:
            if aspect(v) != a: continue
            w = D['weather'][v['weather']]; q = '&'.join(['skip=traffic,people', *(f'{k}={x}' for k, x in w.items() if k != 'cloud'), *([extra] if extra else [])])
            L.append({**{k: v[k] for k in ('ll', 'y', 'alt', 'pitch', 'fov') if k in v}, 'pitch': v.get('pitch', 0), 'hour': when(v)[0], 'cloud': w.get('cloud', 0.35), 'extra': q, 'settle': 4, 'out': f"shots/colour/{tag}/{v['id']}.png"})
        L.sort(key=lambda j: (j['extra'], j['cloud'])); json.dump(L, open(f'{O}/list-{tag}-{a}.json', 'w'), indent=1); print(f'npm run shot -- --size {SIZE[a]} --list shots/colour/list-{tag}-{a}.json   # {len(L)} pictures')
def pick(im, b, pct=None):
    w, h = im.size; x = np.asarray(im.crop((round(b[0] * w), round(b[1] * h), round(b[2] * w), round(b[3] * h)))).reshape(-1, 3).astype(float)
    if pct is not None: l = x @ [.2126, .7152, .0722]; q = np.percentile(l, pct); x = x[np.argsort(np.abs(l - q))[:max(20, len(x) // 50)]]
    return np.median(x, 0)
def views(tag):
    for v in D['views']:
        f = f"{O}/{tag}/{v['id']}.png"
        if os.path.exists(f): yield v, ImageOps.exif_transpose(Image.open(f"{R}/data/raw/photos/{v['photo']}")).convert('RGB') if v['photo'] else None, Image.open(f).convert('RGB')
def table(tag, against):
    rows = []; old = {(r['view'], r['patch']): r for r in json.load(open(f'{O}/table-{against}.json'))} if against else {}
    for v, a, b in views(tag):
        for n, p in v['patches'].items():
            p = p if isinstance(p, dict) else {'box': p}
            if p.get('ours', 1) is None: continue
            ph = np.array(p['photo'], float) if 'photo' in p else pick(a, p['box'], p.get('pct')); us = pick(b, p.get('ours', p['box']), p.get('pct')); d = us - ph
            rows.append({'view': v['id'], 'weather': 'late' if v.get('late') else v['weather'], 'patch': n, 'photo': ph.tolist(), 'ours': us.tolist(), 'diff': d.tolist(), 'ok': bool(np.abs(d).max() <= D['limit'])})
    s = lambda c: '/'.join(f'{x:.0f}' for x in c)
    for w in ('pale', 'clear', 'late'):
        W = [r for r in rows if r['weather'] == w]; print(f'\n## {w}\n| view | patch | photo | ' + (f'{against} | ' if old else '') + f'{tag} | difference | |\n|---|---|---|---|---|---|' + ('---|' if old else ''))
        for r in sorted(W, key=lambda r: r['patch']): o = old.get((r['view'], r['patch'])); print(f"| {r['view']} | {r['patch']} | {s(r['photo'])} | " + ((s(o['ours']) if o else '-') + ' | ' if old else '') + f"{s(r['ours'])} | {'/'.join(f'{x:+.0f}' for x in r['diff'])} | {'ok' if r['ok'] else ''} |")
        for n in sorted({r['patch'] for r in W}):
            q = [r for r in W if r['patch'] == n]
            if len(q) > 1: m = [np.median([r[k] for r in q], 0) for k in ('photo', 'ours')]; print(f"| **median of {len(q)}** | **{n}** | {s(m[0])} | " + ('| ' if old else '') + f"{s(m[1])} | {'/'.join(f'{x:+.0f}' for x in m[1] - m[0])} | {'ok' if np.abs(m[1] - m[0]).max() <= D['limit'] else ''} |")
        if W: print(f"{sum(r['ok'] for r in W)} of {len(W)} within {D['limit']}")
    json.dump(rows, open(f'{O}/table-{tag}.json', 'w'))
def boxes(tag):
    for v, a, b in views(tag):
        W = 900; ims = [i.resize((W, round(i.height * W / i.width))) for i in (a or b, b)]; im = Image.new('RGB', (W * 2, max(i.height for i in ims)))
        for k, i in enumerate(ims):
            d = ImageDraw.Draw(i)
            for n, p in v['patches'].items(): p = p if isinstance(p, dict) else {'box': p}; q = p.get('ours', p['box']) if k else p['box']; q and d.rectangle([q[0] * W, q[1] * i.height, q[2] * W, q[3] * i.height], outline=(255, 0, 255)); q and d.text((q[0] * W + 2, q[1] * i.height + 1), n, fill=(255, 255, 0))
            im.paste(i, (k * W, 0))
        # The same pair at full size and without boxes, for looking at.
        big = [i.resize((1200, round(i.height * 1200 / i.width))) for i in (a or b, b)]; pair = Image.new('RGB', (2400, max(i.height for i in big))); [pair.paste(i, (k * 1200, 0)) for k, i in enumerate(big)]
        os.makedirs(f'{O}/{tag}/pairs', exist_ok=True); pair.save(f"{O}/{tag}/pairs/{v['id']}.jpg", quality=90)
        os.makedirs(f'{O}/{tag}/boxes', exist_ok=True); im.save(f"{O}/{tag}/boxes/{v['id']}.jpg", quality=88)
def card():
    q = [{'id': v['id'], 'hour': when(v)[0], 'late': bool(v.get('late')), **{'cloud': 0.35}, **D['weather'][v['weather']]} for v in D['views']]
    print(subprocess.run(['node', f'{R}/tools/colour-card.mjs', json.dumps(q)], capture_output=True, text=True, check=True).stdout)
p = argparse.ArgumentParser(); p.add_argument('do', choices=['lists', 'table', 'boxes', 'card']); p.add_argument('--tag', default='now'); p.add_argument('--against'); p.add_argument('--extra', default=''); a = p.parse_args()
{'lists': lambda: lists(a.tag, a.extra), 'table': lambda: table(a.tag, a.against), 'boxes': lambda: boxes(a.tag), 'card': card}[a.do]()
