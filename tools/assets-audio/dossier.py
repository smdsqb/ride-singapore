#!/usr/bin/env python3
"""Rewrites the table between the marks in docs/research/audio-assets.md from audio.json and credits/audio.json.
   data/.venv/bin/python tools/assets-audio/dossier.py"""
import json, re, collections, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from cuts import CLASS
M = json.load(open('public/assets/audio/audio.json'))['sounds']; C = json.load(open('credits/audio.json'))['items']; DOC = 'docs/research/audio-assets.md'
src = collections.defaultdict(list)
for e in C:
    for n in e['usedIn']: src[n].append(e)
by = collections.defaultdict(list)
for n, s in M.items(): by[s['c']].append(n)
def tag(e):
    i = re.search(r'/sounds/(\d+)', e['source']); l = e['licence'].replace('CC BY 3.0 or CC BY 4.0', 'BY 3/4').replace('CC BY ', 'BY ').replace('CC0 1.0', 'CC0')
    return f"[{i[1]}]({e['source']}) {l}" if i else 'made here'
out = ['| Class | Files | KB | Loudness aim | Sounds | Sources (Freesound number, licence) |', '|---|---|---|---|---|---|']
for c, l in by.items():
    g = collections.Counter(re.sub(r'_\d+$', '', n) for n in l); seen = {}
    for n in l:
        for e in src[n]: seen[e['source'] + e['title']] = tag(e)
    out.append(f"| {c} | {len(l)} | {round(sum(M[n]['kb'] for n in l))} | {CLASS[c][0]} | {', '.join(k + (f' ×{v}' if v > 1 else '') for k, v in g.items())} | {', '.join(seen.values())} |")
lic = collections.Counter(e['licence'] for e in C); out.append(''); out.append(f"{len(M)} sounds, {sum(s['kb'] for s in M.values()) / 1024:.2f} MB. Credits: " + ', '.join(f'{v} × {k}' for k, v in lic.most_common()) + '.')
t = open(DOC).read(); a, b = '<!-- table -->', '<!-- /table -->'; i, j = t.index(a) + len(a), t.index(b); open(DOC, 'w').write(t[:i] + '\n' + '\n'.join(out) + '\n' + t[j:]); print(out[-1])
