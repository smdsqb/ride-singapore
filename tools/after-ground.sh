#!/bin/zsh
# Run after every ground bake: seats buildings and towers on the new ground, then checks both.
#   node tools/heavy.mjs bake -- tools/after-ground.sh
set -e; cd ${0:A:h:h}; P=data/.venv/bin/python
$P pipeline/bake_buildings.py | tail -3
$P pipeline/towers_bake.py | head -1
$P pipeline/verify_buildings.py | tail -1
$P - <<'PY'
import json,glob,sys
t=json.load(open('public/world/towers.json')); T=t if isinstance(t,list) else t.get('towers',t); L=T if isinstance(T,list) else [dict(id=k,**v) for k,v in T.items()]
B={b['id']:b for f in glob.glob('public/world/buildings/t_*.json') for b in json.load(open(f))}
bad=[x['id'] for x in L if x['id'] not in B or B[x['id']].get('lm') or abs((x.get('h') or 0)-B[x['id']]['h'])>1]
print(len(L),'towers,',len(bad),'do not match their building',bad[:5]); sys.exit(bool(bad))
PY
