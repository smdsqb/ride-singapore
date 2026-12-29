# Street furniture (`props`): hand-over, 25 December

## 1. State
- `src/props/`: 11 new roadside kinds (`kinds/roadside.ts`, pictures in `art.ts` `roadside()`, `atlas-layout.ts`), looked at only as CPU drawings. Types clean. `town.ts` fixes of today: a tile is filled once, `props.bin` is asked for again when it fails, lamps follow the T key within 1.2 s, stalls spill when touched. `tests/props-town.test.ts` 8 of 8.
- `pipeline/scatter_props.py`: all new rules are in, committed (113cf0a8), **not baked**. The live pack is still the one of 24 Dec 22:44: none of the new kinds, 45 seats at 1400 food stalls, about 60 things inside piers, 2 solids reaching into lanes, things inside rings drawn since (`metro-stations`, `tech-park-dc`): `tests/props-scatter.test.ts` has 1 failure from that and 2 skipped tests until the run.
- Tried on a copy, changed sections only (55 s): 2875 stalls, 3606 stools, 1197 chairs, 6 arches, 57 light boxes, 8 police boxes, 34 plot notices, 0 of 11,313 things in a pier. Sections 3, 5 to 10, 13 (most), 14, 15 and 16 have not run with the new pier and lane rules.
- `tests/props-piers.mjs`: where piers stand (used by the script and the test). `tests/props-find.mjs`: finds things, writes views.
- `?few=1` in `material.ts`/`index.ts` (other agent, off): read and checked in node, same instances, a third of the bytes. Not seen or measured.

## 2. The placement run (on mains, AFTER the new ground and plants are baked, before the manifest is rebuilt)
```
cp public/world/scatter/props.bin .run/props.old.bin
node tools/heavy.mjs bake -- data/.venv/bin/python pipeline/scatter_props.py > .run/props-bake.txt 2>&1; tail -4 .run/props-bake.txt | cut -c1-600
for f in scatter town lamps bodies; do node --test tests/props-$f.test.ts 2>&1 | grep "^✖\|^ℹ pass\|^ℹ fail\|AssertionError"; done
node tests/ride-solids.ts 0.25 .run/props-in-road.json | tail -14 | cut -c1-200
git add public/world/scatter/props.bin public/world/scatter/props_places.json public/world/scatter/props_names.json
git commit -m "Street furniture on the new ground" -- public/world/scatter/props.bin public/world/scatter/props_places.json public/world/scatter/props_names.json
```
About 20 minutes (sum of its steps on 24 Dec, on mains). Run it in the background, not in a foreground call: those end at 10 minutes. The last lines must say `standing on a carriageway: 0`. It reads every `data/dossier/clear/*.json` by itself, so run it after the last landmark has its ring. Then rebuild the manifest (lead).

## 3. To do, most visible first
1. The run above. A thing at a wrong place: rule in the section named in the script's `# ----` heads; never move single rows in the pack.
2. Pictures: `npm run shot -- --list docs/handover/props.views.json` (10 views; the arch, auto plate and grey board stand by fixed rules, the other places may shift with the ground). Stalls move with every run, so afterwards: `node tests/props-find.mjs fastfood,helmet_rack -59 254 20 .run/v1.json` and `node tests/props-find.mjs idli_bike,gate_mirror,plot_notice -59 254 8 .run/v2.json`, then `npm run shot -- --list` on each.
3. In the game: `node tools/heavy.mjs gpu -- node tests/props-life.mjs` (spills, stools, gate arms, hours).
4. Cost: `npm run -s perf -- --route start --secs 6 --ab skip=props`. Old pack: +0.18 ms GPU, 4 draws, 47k triangles, 0.03 ms main thread. Budget: 0.4 ms, 40 draws, 200k. If over: ranges in the `meta({...})` at the end of `kinds/roadside.ts`.
5. If too many seats block footpaths: `goods()` in the script, `rng.integers(2, 6)`.

## 4. Traps
- A clear ring added after the run leaves things inside it: run again. If `roads.json` is baked again, traffic needs a new `props_places.json` (edge numbers), so the run belongs after it.
- New kinds go at the END of the props list in `src/core/kinds.ts`: the pack stores numbers.
- Every stall must stay in `TRADE`, or it lands on medians. The arch skips the lane check on purpose; `arch()` checks both feet.
- Guesses: which lane at the photo carries the arch, the five other arches, spacing of light boxes, police boxes but one, plot notices, share of gates with mirror or cones, which gates have a grey board. Arch niches show a lamp instead of the painted gods.
- Known gaps: direction boards 53 of 89 wanted; few hoardings (120 m rule); 25 street names without Telugu; no zebra or signal at the lane mouth (95, 398).
