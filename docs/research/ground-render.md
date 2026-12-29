# Ground, road, deck and water rendering

How `src/ground` and `src/water` draw what the ground pipeline bakes, what is measured, and what is a guess.
The geometry itself (heights, widths, paint layout) is documented in `ground.md`; street habits in `street/street-kit.md`.

## Where the far view comes from
| File in `src/ground/far` | Content | Source | Licence |
|---|---|---|---|
| `overview.webp` | play area from above, 2 m a pixel | mean colour of each surface over our own surface raster | ours (roads and land use: OpenStreetMap, ODbL) |
| `ring.webp` | 16.4 km square, 8 m a pixel | OpenStreetMap roads, water, parks; Overture buildings | ODbL |
| `ring.bin` | heights, 128 m apart | Copernicus GLO-30 | free with attribution |
| `blocks.bin` | 9,000 skyline boxes out of 302,203 buildings; 400 of them towers missing on the map | Overture footprints (ODbL), Google Open Buildings 2.5D Temporal heights (CC BY 4.0) | see left |

Fetch: `src/ground/bake/ring_fetch.py`. Bake: `far_bake.py overview | ring | blocks`. Run `overview` again after every ground bake
and after every change to `src/ground/looks.ts`, or near and far ground no longer match in colour.

## From sources
- Kerb blocks, yellow and black, 0.5 m; green and white at the foot of the Mindspace flyover and on Knowledge City Road: `street/street-kit.md`.
  The class (0 yellow and black, 1 black and white, 2 green and white) comes with the bake in the two low bits of `wear`, once `height.json` says `kerbClass`.
- Yellow and black chevrons on flyover parapets; metro spans 31 m: `street/street-kit.md`. The approaches of the cable bridge have plain upright
  blocks instead (dashcam photos kv_3277305_92, kv_3322917_148).
- Asphalt of the cable bridge and its approaches, new in 2020, is darker than on the streets (`DECK` in `looks.ts`); older flyovers are as grey as the streets: in dashcam photos of the cable bridge and its approaches (kv_3277305_100,
  kv_3322917_176) a white car is about 15 times brighter than the road. The values are in the table of colours below.
- Lake: olive, darker than the sky it mirrors in every photo (`data/raw/photos/durgam-lake`). Level -1.6 m, bridge road 22.2 m, so 23.8 m between them;
  the laser survey gives 23.5 to 24 m.
- Cable bridge: 3 m dash, 3 m gap, no barrier or girder drawn here (the landmark module owns them): `landmarks/cable-bridge.md`.
- Road under lamps at night reads #4f4c44, concrete #524738: sampled from a photo, `street/light-weather.md`.
- Wave slopes: Cox and Munk 1954, cut to a third because the lake is sheltered (the third is a guess).
- Lane dashes: 3 m mark, 3 m gap, a stud in the middle of the gap (street-kit; kv_1202985205, kv_3277305_100). On our decks everywhere; on the ground as the bake has it.
- Solid edge line 0.16 to 0.18 m wide and about 3.8 times lighter than the road, worn dashes only about 1.5 times (measured in dashcam photos).
- Metro piers: shaft 2.1 m along the line x 2.4 m across, bevelled edges, a smooth flare into a head about 3.4 m wide with an upright lip, plain concrete without a
  painted foot (photos hitecmetrogalleria.jpg, hiteccitymetromedicover.jpg, HITEC City 2019; sizes read off them by the metro station builder). None stands at a station's end: the girder
  lies on the station's own last pier, 2.6 m inside, and the next is a span away (plates C1777/C1778 at HITEC City, the same at Durgam Cheruvu and Madhapur). C1777 at (85.8, -1132.5).
- Pipe rail on the approaches of the cable bridge: thick and black on stub posts (kv_3322917_176). The bridge's own cross section (median, kerbs, paths) comes from
  the frame of its landmark module; the edge lines keep to its kerbs.

## Guesses
- Number and place of patches, trenches, cracks, stains and covers. By eye from street photos; drawn from the edge number, so they stay put.
- Extent of the two green and white kerb stretches (circles of 90 m and 140 m), used only for bakes without `kerbClass`.
- Portals: where a pier would stand on a carriageway of any level, and for the metro also 3.5 m to either side, it becomes two columns and a beam outside the road. That there is a portal is a rule, its form a guess.
- How much brighter asphalt looks under lamps than its day colour says (`tarNight` in `material.ts`).
- Mirror strength of the lake at grazing angles (0.7 instead of 1): waves tilt towards the viewer and show higher, darker sky.
- Forecourts get the common local paver, greyer than on footpaths.
- Glow of the city on unlit ground (`CITY` in `material.ts`, `NIGHT` in `far.ts`): set by eye against two night photos.
- Metro piers: height of the flare (2.8 m) and of the lip (0.4 m), by eye from the two photos. Where the line leaves the middle of the median the shaft stands up to 3.5 m beside the axis;
  the published roads leave 0 to 1.3 m of median between Raidurg and HITEC City, so portal frames stand there that do not exist (13 of them, until the road data is corrected).
- Two piers south of Raidurg: solved by the station's builder from aerial 19 at 19.5 and 40 m behind the S end wall. The first stands there; the second stands under the end of our line, which stops 9 m short of the real one.
- Cracks in concrete: across or along the slab, never filled. Number by eye.
- Track of the metro line: two concrete plinths per track. By eye.

## Rules the shader relies on
- **Late textures.** Arrays arrive in parts. A missing layer holds a plain grey, which made soil and dust look like snow. Until all layers
  are in, `standin.ts` lends them the asphalt grain in their own mean colour.
- **Decks carry a flag** (`gb.w`). The info raster (neighbour surface, distance to the border, hollows) describes the ground, so whatever
  passes over it must not read it. Without the flag the cable bridge showed lake bed on its deck.
- **Night.** No lamp is a real light. Ground = albedo x (`lampLight` from the props system + city glow) + the rider's own beam. In the wet, lamps
  are mirrored by following the reflected ray up to lamp height and reading the same map there.
- Laid patterns (pavers, tiles) are never shifted against repeats; asphalt, soil and concrete are.
- **Painted kerbs are measured along the kerb** (`kerbRun` in `build.ts`), at loading time. The bake stores the distance along the nearest road in steps
  of 0.25 m; 12 % of the kerb edges were off by more than 15 %, seen as blocks of a few centimetres or of several metres.
- **Puddles** are one rule (`PUD` in `puddle.ts`) for the shader, the spray and the splash events: in the wheel ruts and along the kerb, 2 % of the road at
  `env.wet` 0.5 and 9 % at 1. The rest of a wet road is a film on rough asphalt, not a mirror.
- **Lake mirror** is drawn only while water is in sight, and once in `warm(ctx)` so that its pipelines exist before the ride.
- **Parapets open where tarmac is shared**: with another deck at the same height that does not run the other way, with a road that comes in from the side, and
  with a road that leaves the ramp at a small angle, until their edges are 0.4 m apart. The parts of one deck meet on the line that halves the bend, as
  in `core/ground.ts`. Walls in the physics follow the same rule. `tests/ground-mesh.test.ts` checks that no wall crosses the middle of a driven road.
- **Every free parapet end has a sloping nose**, and the end of a deck is closed downwards.
- **Light sums in three.js (r188).** The renderer sets a light sum (`directDiffuse` and its like) to zero at the place where a shader first uses it. If that place is inside an
  `If`, the sum is zeroed again behind lights that were already added, and the sun is lost. So the sums are touched once before the branch (`src/ground/light.ts`, `src/core/mats.ts`).

- **Border raster: one mark to mind.** Where the nearest neighbour changes inside one surface, the stored signed distance jumps from plus to minus, and a read between
  two cells passes zero as if a border ran there. Those cells carry +32 in the first channel. Whoever turns the distance into an edge must read the mark; the dust did not, and
  laid a brown ribbon across the tarmac of Knowledge City Road.
- **Shadow casters give their coverage in `opacityNode`, not in the alpha of `colorNode`.** three.js multiplies the shadow by `colorNode.a` too, and there the "camera" is the sun, 800 m
  away: whatever thins out with distance is gone (the stays of the cable bridge had 0.3 % left).
- **Lake mirror draws like the scene does** (`mirror=share`: same samples, formats, lights), so three.js finds its pipelines ready made instead of compiling 22 more.
  The far trees are in it (`woods`). On trial until measured.

## Colours read off photos
Read against a level grey card of albedo 0.18 in our light for the hour of each photo (`tools/colour.py card`). A dashcam sets its own exposure, so single values are good to about a third.
| | albedo, linear RGB | from |
|---|---|---|
| tarmac, main roads | 0.05 to 0.07 (IKEA), near 0.1 (Skyview flyover, if it lies in the shade of the towers as in our picture), 0.125/0.105/0.093 (Knowledge City Road, 2020) | kv_4379673_437, _392; kv3277305_0159 |
| used: streets and flyovers / old tarmac / cable bridge | 0.073 / 0.10 to 0.08 / 0.045 | between those; bridges by kv_3277305_100, _116 |
| white edge line in the sun | 0.52/0.48/0.41 | kv3277305_0159; about 4 times lighter than the road beside it |
| lake water | body colour so that an aerial view gives sRGB 97 to 109 / 100 to 116 / 74 to 106 | aerials without colour grading; the teal ones are graded |

## Cost, M4, 2268 x 1339, sky + ground + water only, GPU ms (paired runs in a `perf` slot, 2026-12-24)
| | HITEC City | cable bridge |
|---|---|---|
| everything | 3.23 | 2.97 |
| without small relief | 2.94 | |
| without cracks, patches, night, wet and relief | 3.03 | 2.79 |
| the same and flat | 2.64 | 2.57 |
| one plain grey | 1.92 | 1.96 |
| sky alone | 1.25 to 1.48 | |

Ground and water take about 2.0 ms, over the budget of 1.4 ms. The cost is spread evenly; no single part stands out. The lake mirror
adds 0.03 ms on the bridge and 0.17 ms on the shore in the whole city.
- **The mirror must not darken the water itself.** The mirrored picture is put in front of the sky in `envNode`, and three.js takes that node for the light falling *into* a surface as
  well. Where a dark crown was mirrored the lake lost its own colour (4/6/3 instead of about 60 in sRGB). `emissiveNode` gives the open sky's light back to the body.
- **What lies on a deck is cut at the deck's own cross rows.** Decks are arched: a straight joint or lane line of 6 m sinks 9 mm into the crest, and only its ends show.

## Drawn ground against ridden ground (25 December 2026, whole map, no browser)
`ground.at()` (height grid of 4 m, read bilinearly, plus the raise of the surface) against the tile mesh, one sample per square metre, 22.7 km2. Share more than 3 cm above / below, inside surfaces:

| | near tiles as baked | with `?fit` | tiles past 300 m (thinned) |
|---|---|---|---|
| asphalt, old asphalt, shoulder, dirt, concrete | 0.0 to 0.1 % / 0.0 to 0.1 % | 0.00 / 0.00 | 1.0 to 3.6 / 1.0 to 3.2 |
| footpath, path | 0.1 / 0.1 | 0.00 / 0.00 | 1.6 to 1.8 / 1.5 to 2.2 |
| plaza (forecourts) | 6.6 / 7.6 | 0.04 / 0.04 | 8.3 / 9.1 |
| plot, soil, grass, scrub | 6.8 to 7.9 / 6.8 to 9.0 | 2.6 to 4.6 / 2.4 to 5.5 | 7.6 to 10.7 / 7.8 to 12.9 |
| rock | 6.9 / 12.6 | 3.6 / 7.7 | 10.0 / 21.5 |
| worst single place | 73 cm | 17 cm (3 m2 of footpath at (-243,-1563), raster and mesh disagree), else 9 cm | 73 cm |

Footpaths are **not** drawn higher than they are ridden. The bake keeps roads within 1 cm but lets forecourts and soft ground run 5 cm off, and where the grid falls steeply between two points (walls, ramps) the mesh cuts the corner.
`?fit` (`refine()` in `build.ts`, off until seen) halves every edge that the grid leaves by more than 2.5 cm within 8 to 12 m of streets, pavements and yards (6 cm elsewhere). It adds 19,000 to 53,000 triangles to the near tiles
(start 51,700 to 76,200, Inorbit 73,700 to 118,200, Cyber Towers 57,200 to 75,900, cable bridge 69,500 to 122,400) and a few ms in the worker. `tests/ground-fit.test.ts` checks height, gaps and area.

## Aerial pictures as a check of the colours (trial `gx=aerial`, not seen in the game)
Judged by eye on the pictures of `apple-views.md` as ratios to the tarmac in the same picture; good to about a third. sRGB of the mean colour, before and after:

| surface | before | after | seen in |
|---|---|---|---|
| soil | 126/109/78 | 137/112/82 | orange-brown strips and plots: 02, 05, 07, 21 |
| scrub ground | 113/107/70 | 123/103/73 | brown between the bushes: 03, 08 |
| median | 102/103/59 | 120/107/68 | brown soil with single plants: 05, 11 |
| plot (yards) | 151/136/116 | 147/140/132 | grey concrete: 11, 19 |
| footpath | 144/123/106 | 144/128/115 | pale grey pavers, pink pattern: 11, 13 |
| grass | 114/121/68 | 103/114/61 | 05, 11 |
| asphalt | 77/77/77 | the same, times a tone per road | |
| old asphalt, concrete, plaza, shoulder, rock, cable bridge | 90/87/81, 145/139/129, 126/120/114, 135/113/89, 148/137/122, 84/82/78 | unchanged, agree within what the eye can tell | 02, 08, 13, 21 |

Tones (`tones.ts`): south of the ITC hotel 1.65, Knowledge City Road 1.5 (also from kv3277305_0159), Dallas Centre Road 1.4, HITEC City Main Road south of the metro 1.25, Mindspace Road 1.15, Durgam Cheruvu Road 0.9, bridge approach on the ground 0.85.
On the two lightest roads the lane paint is worn further (05: hardly any dash left). Rubble hills (07, 21) have no surface of their own; `rock` stands in. The far overview keeps the old colours until it is baked again.

## Trials waiting for eyes and a clock
| flag | what | known |
|---|---|---|
| `fit` | near ground follows the ridden grid | tested offline only |
| `gx=aerial` | colours above | types only |
| `gx=rain` | soft puddle rims, darker wet road, none on paint or slopes over 2 %, and since 25 December far puddles mirror a ragged line of trees and houses (guess: 2 to 15 m high, 22 m away) instead of white sky; with `glass=map` added they ask the map of the city instead | the first three seen on 24 December, the last not |
| `gx=dark` | night road: road class counts for lamps only, shade under people and vehicles | looks right in three pictures; +0.04 ms at the start at 20 h, -0.07 ms by day (noise about 0.08) |
| `soft=new`, `soft=lean` | sun shadows soften with the distance of the caster, no saw teeth on grazed rails; `lean` reads the near map 4 times instead of 9 | `new`: bicycle, rail and stays look right; start -0.28, Inorbit +0.14, bridge +0.14 ms, over the aim of +0.05. `lean` never drawn |
| `mirror=share&woods=1` | lake mirror with trees and the scene's own pipelines | looks right by day and night; cost not measured |

Picture pairs: `npm run shot -- --size 1512x893 --list shots/ground-1-colours.json`, then `ground-2-shadows.json`, `ground-3-rain-night-lake.json`. Times: `npm run perf -- --route start --ab "soft=lean"` and its like.

## People who stand too low: who is wrong (25 December)
Picture `feet2-on.png` of 24 December 21:44. Its camera is not at the point of its job (17.440520, 78.379131): the script moves to the tightest group within 90 m; the log says
"seen from 60 degrees", so it stands SW of the Mindspace circle, about (-413,-233), on the paving in front of Social.

| place | `ground.at()` | drawn above it | who draws |
|---|---|---|---|
| (-411,-279), point of the job | 27.086 m | -14 to +9 mm | ground mesh, no landmark paving |
| (-409,-226), the picture, source and bake of 21:44 | 28.395 m (`plaza`, no raise) | **+70 mm** (5 to 95 %: 68 to 75) | `pavement` in `src/landmarks/mindspace/social.ts`: height grid + 0.07 |
| the same, today | 27.229 m (`footpath`, raise 0.17) | +25 mm (24 to 29) | the same since 1ee40411: `ground.at` + 0.025 |
| (-711.6,-1073.5) | 40.053 m | -8 to -2 mm | ground mesh; no landmark paving within 110 m |

People stand on `ground.at()` (`src/people/world.ts`), in the pack soles are at 0 and hems at 84 mm in every standing clip: 84 - 70 = 14 mm of shoe above the tiles, as in the picture.
Neither the ground mesh nor the crowd is wrong; paving laid by a landmark is. Counted for the 35 places whose modules load (25 December, about 11:35) (even sheets only, 0.5 m grid, m2):

| under the sheet | 1-3 cm | 3-6 | 6-10 | 10-20 | 20-30 |
|---|---|---|---|---|---|
| footpath, path, plaza | 3109 | 527 | 153 | 322 | 436 |
| plot, soil, grass, scrub | 12859 | 4049 | 276 | 28 | 91 |

Largest on footway: Spire Abhra (210,530) 349 m2 at 13 cm on average, (169,511) 107 m2 at 7 cm; Cyber Towers (-230,-1408) and (-236,-1393) 236 m2 at 22 cm; Knowledge City (-71,549) 100 m2 at 14 cm.
Not told apart here: a plinth with a wall round it, where nobody can stand, counts as well. Twelve folders without an `index.ts` are not in the count: cyber-gateway, deloitte, flyover-offices, galaxy, itc-kohenur, knowledge-park, orbit, orion, skyview, t-hub, vega, westin.
