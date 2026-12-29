# Towers: the middle tier
Three tiers of buildings: **landmarks** (hand-made, src/landmarks), **towers** (about 455 prominent buildings, each with its own recipe,
drawn by src/towers), **generic** (all others, src/build). The user: "even all the skyscrapers and buildings around get as much detail as possible".

`pipeline/towers_select.py` picks them (30 m or taller, or a large IT, office, mall, hotel, hospital or apartment block) and splits
the list by zone into `data/dossier/towers/todo_<zone>.json`, most prominent first. Researchers write `data/dossier/towers/<zone>.json`:
```
{ "<building id>": {
  "name": "Gowra Palladium", "family": "",        // family: id of the first of several equal blocks; the others give only differences
  "h": 98.9, "floors": 24, "podium": { "floors": 4, "use": "parking|retail|lobby", "face": "louvre|glass|panel|open", "col": "#b8b4aa", "grow": 0 },
  "ground": { "h": 6, "face": "glass", "entrance": "north", "canopy": true },
  "sides": { "all": { "sys": "curtain", "glass": "bluegreen|bronze|grey|darkblue|clear|green", "tint": "#3f6f7f", "bay": 1.5, "floor": 4.0,
      "mullion": "vertical|horizontal|grid|none", "spandrel": 0.9, "fins": { "every": 3, "deep": 0.5, "col": "#d8d8d4" },
      "bands": [{ "from": 1, "to": 24, "col": "#e8e4da", "h": 0.8 }] }, "south": { "...": "only what differs" } },
  "shape": [{ "from": 0, "to": 1, "inset": 0 }, { "from": 0.9, "to": 1, "inset": 3 }],   // setbacks by share of height
  "corner": "sharp|chamfer|round", "balcony": { "every": 1, "deep": 1.5, "rail": "glass|bars|wall", "sides": ["east"] },
  "crown": { "type": "flat|parapet|screen|slope|fins|helipad|frame", "h": 4, "col": "#cccccc" },
  "roof": ["chiller", "tank", "mast", "solar", "lift"], "signs": [{ "text": "GOWRA PALLADIUM", "side": "north", "at": "top", "col": "#ffffff", "h": 2.2, "lit": true }],
  "night": { "lit": 0.4, "crownLight": "#ffffff", "wash": null }, "site": { "wall": true, "gate": "east", "cabin": true, "drop": true, "trees": "palm" },
  "state": "built|construction",
  "evidence": { "h": "measured", "floors": "counted", "sides": "counted", "col": "estimated" }, "source": ["..."], "seen": ["north", "east"] } }
```
`sys`: curtain (glass wall), ribbon (bands of windows and panels), punched (windows in a wall), balcony (apartments), louvre, frame (open concrete), panel.
Leave out what you do not know: the generator fills gaps from the building's style. **Never fill a gap with an invention marked as fact**: `evidence`
says measured, counted, estimated or guess, as in docs/ACCURACY.md. `pipeline/towers_bake.py` (by the towers agent) joins everything into
`public/world/towers.json`; the generic generator leaves out every id found there. A landmark (`lm`) always wins over a tower.
