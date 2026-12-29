# Materials for modellers

Everything made with `Mesher` is drawn by three materials: **solid**, **glass**, **cut** (bucket 0, 1, 2). You only choose numbers per
face; there is nothing to create. Owner: materials agent. Requests: add a line to `docs/research/materials-wishes.md`.

## Solid: `m.look({...})`
| field | meaning | default |
|---|---|---|
| `tex` | key of `TEX` in `src/core/texindex.ts`, 0 = plain | 0 |
| `col` | sRGB hex. Without `tex`: the colour. With `tex`: the texture is tinted so that its **average** is `col`. Leave `col` out to keep the texture's own colour. | texture's own |
| `rough` | 0.05 polished granite, 0.3 painted metal, 0.45 ACP panel, 0.85 paint and plaster, 0.95 bare concrete. With `tex` it scales the roughness map. | 0.85 |
| `metal` | 1 for steel, aluminium, chrome; 0.3-0.6 for metallic ACP; 0 for everything else (15 steps) | 0 |
| `glow` | light given off at night, 0..1 in the face's colour. 1 = lit sign that blooms (white does, deep red and blue glow without turning pink), 0.5 = lit panel, 0.25 = lit ceiling, 0.1 = dim | 0 |
| `bump` | strength of the normal map (15 steps) | 1 |
| `age` | 0 new and clean, 0.4 normal for HITEC City, 0.8 neglected, 1 abandoned: rain streaks from the top of walls and below ledges, red dust near the ground, bleached and stained roofs (15 steps) | 0.4 |
| `tri` | texture laid on by world position from three sides; for rocks, statues, tree trunks and anything where uv would stretch. uv are ignored. | off |

- uv are **metres** (that is what `quad`, `box`, `wall`, `cap`, `bar` make). The shader knows how many metres each texture covers.
- Streaks start at the upper edge of every `quad`/`wall`/`box` face that is upright and more than 0.5 m tall. A facade split into
  floors by ledges therefore streaks below each ledge, as in reality. A wall that is one surface should be one quad, not a stack.
- Do not darken colours by hand to fake dirt or shade; use `age`.
- Recipes. ACP panel: `{ tex: TEX.acp_panel, col, rough: 0.4 }`, silver or champagne ACP adds `metal: 0.6`. Bare steel or aluminium: `{ col: 0xb4b8bb, rough: 0.35, metal: 1, age: 0.1 }`.
  Polished granite: `{ tex: TEX.granite_clad, col }`. Painted wall: `{ tex: TEX.plaster_clean, col }`, older ones `plaster_stained` with `age: 0.7`.
- Smooth solids (`rough` below 0.6) mirror the real surroundings, rougher ones the sky.

## Glass: `m.glass(tint, mirror, lit, seed, options)`
uv are **bays and floors**: u grows by 1 from one mullion to the next, v by 1 from one floor slab to the next. The size of a bay
and a floor in metres is worked out by the shader, so rooms have true depth.

| parameter | meaning | default |
|---|---|---|
| `tint` | colour of the glass seen in reflection and through it. `m.glass(...GLASS.blue, 0.5, 3)` takes ready pairs of tint and mirror: `blueGreen blue darkBlue bronze grey black silver clear green`. Office glass of the district: `PANE` in `src/core/glass.ts`, see `glass.md` | |
| `mirror` | 0.1 clear shop window, 0.42 to 0.5 office glass, above 0.6 a sky-coloured mirror. Given back seen straight on: 3.5 % + 11.5 % x mirror²; below 0.45 rooms show by day | 0.6 |
| `lit` | share of rooms with lights on at night | 0.45 |
| `seed` | varies the rooms; use another number for each building | 0 |
| `options.rooms` | `ROOMS.office` `flat` `shop` `lobby` `empty` (building shell) `dark` (nothing to see) | office |
| `options.spandrel` | opaque share of each floor height, above the ceiling: 0..0.5. Use 0 when you model the spandrel as geometry | 0.2 |
| `options.frit` | ceramic print: 0 none, 1 dots fading in from both ends of the pane, 2 fine level lines, 3 even dots | 0 |
| `options.joints` | lines at whole u and v drawn by the shader: 0 none (you model the mullions), 1 thin dark silicone joints, 2 aluminium caps, 3 caps at the floors only | 1 |

- In `far()` use joints 1 to 3 instead of mullion geometry. In `near()` model mullions that stand proud, and set `joints: 0` or 1.
- Rooms are drawn from v = 0 (floor) to 1 - spandrel (ceiling). With wrong uv (metres instead of bays) you get rooms 1 m wide: divide by the bay and floor height.
- Ready types against the photos: Sattva and JP Morgan towers `PANE.petrol`; Galaxy `PANE.greyGreen`; other neutral towers `grey`; older Mindspace blocks `blueGreen`; shop fronts and lobbies `clear` with `ROOMS.shop` or `ROOMS.lobby`; flats `clear` or `grey` with `ROOMS.flat`.
- Glass mirrors the houses around the rider (a small picture of the city, renewed as you ride) and the sky further off. Trees, people and traffic are not in it. Trial `?glass=map` (off): mirrored rays walk across a map of the whole city (`reflect.ts`, `citymap.ts`), with trees and what moves within 42 m. Trial `?glass=deep` (off): see `glass.md`.
- Shadows do not fall on glass. Glass is never see-through: put no geometry behind it. Curved facades are fine as flat strips, one bay wide.

## Cut: `m.look({ tex, pitch, fill, col, ... }, BUCKET.CUT)`
For railings, nets, chain-link and louvres that are too fine to model. Two-sided, casts shadows. uv are metres. `tex` is a `PATTERN`:
`bars` (upright), `slats` (level), `mesh` (square, welded), `chain` (diamond), `net` (shade and scaffold net), `holes` (perforated sheet).

| field | meaning | default |
|---|---|---|
| `pitch` | metres from one bar, wire or hole to the next, 0.01 to 1.8 | 0.12 |
| `fill` | share of the pitch that is solid, 0.07 to 1. Railing 0.15, chain-link 0.08, scaffold net 0.4, louvres 0.45 | 0.2 |
| `col` `rough` `metal` `glow` | as for solids | |

The coverage of each pixel is worked out, not looked up: bars do not flicker, and far away only their mean density is left.
Anything thicker than 3 cm that is passed closer than 10 m should be geometry in the solid bucket.

## From a worker
`Mesher` runs in a worker. `const b = m.out(); postMessage(b, transfer(b))`, then on the main thread `ctx.mats.meshes(b, 'name')`.
28 bytes a vertex, two buffers, no copying on the main thread. Meshes that are only seen from afar take the cheap materials: pass
`true` as third argument, `meshes(b, name, true)`, or end the name in `:far`.

## Looking at it
`?lm=zz-test&only=sky,landmarks` opens a proving ground with every glass type, texture layer, pattern, metal and sign.
Cost of each material: `node tests/mats-perf.mjs` (add `--parts` for the parts of a shader).

## Building on the shared materials
- `ctx.mats.solid.clone()` gives a full copy (weather, city reflection). On the copy you may set `maskNode` (fading), `colorNode` (use the old
  one: `const old = m.colorNode; m.colorNode = f(old.rgb)`), `positionNode`, and `emissiveNode`, which then replaces the glow.
- A plain `MeshStandardNodeMaterial` may borrow `colorNode`, `roughnessNode`, `metalnessNode`, `normalNode` and `emissiveNode` of `solid`; it gets
  colour, texture, relief and glow, but not the weathering nor the city reflection. Prefer `clone()`.
- Quality 0 and 1 make `solid`, `glass` and their copies cheaper in place; the objects stay the same, so comparing with `ctx.mats.solid` is safe.
- Beyond 150 m glass leaves out rooms and the real surroundings by itself (faded from 110 m).
- Only meshes from `ctx.mats.meshes()` within 350 m are mirrored in glass; behind them stands a made-up skyline.
- WebGPU passes at most 16 values from corner to pixel. `solid` uses about 9, so a copy may add 7 `varying`s; pack single numbers into a vec4.
- Street lamps light solids up to 13 m above the street by themselves (`lampLight`); a copy that sets its own `emissiveNode` keeps that light.
- Costs: `node tests/mats-view.mjs` compares the current materials with an older mats.ts in the same scene, `node tests/mats-perf.mjs` measures each one alone.
