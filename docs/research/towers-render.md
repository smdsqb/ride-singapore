# How the towers tier draws

342 prominent buildings (`public/world/towers.json`), one recipe each. Format: `docs/TOWERS.md`; additions are listed below.
Code: `src/towers/`. Data: `pipeline/towers_bake.py`. Tests: `tests/towers-kit.test.ts`. Gallery: `?gallery=towers&only=towers,sky`.

## From data to picture
1. `towers_bake.py` takes every building without `lm` that is 30 m or taller, or a large IT, office, mall, hotel, hospital or
   apartment block, and every id a dossier names. Order of trust: dossier, `PATCH` (the dossier's own notes put into the kit's terms,
   and corrections from photographs), `SEEN` and `PANO` (looked up in openly licensed photographs), then a filling.
2. **Fillings are guesses** and carry `ev.sides = "g"`. For each one 36 drafts are drawn from the building's use, style and seed; the
   draft least like the towers within 320 m wins. Facade kind, colour, crown, podium, glass, balcony rail and mullions count. Blocks of one family match.
3. Plots: outline of the footprint plus up to 18 m, minus public roads, decks and other buildings. Drives inside a campus open the
   wall; the crossing nearest a public road gets gate, cabin and barrier. **Where a wall really stands is not known**: a guess.
4. `worker.ts` turns recipe and outline into triangles (`kit.ts`), `index.ts` puts them on screen.

`ev` grades: m measured, c counted, e estimated, g guess. Names on roofs are the mapped names; where they hang is a guess unless
`ev.signs` says otherwise. Firms on tenant boards and on unnamed blocks are invented.

## Levels
| level | content | where |
|---|---|---|
| far | flat walls, three storeys drawn as one, all of them in two draws | always |
| base | every storey, opening, balcony, fin, band, roof box | blocks of 512 m within `REACH.base` |
| near | adds reveals, rails, hoods, AC units, roof plant, site, gate, letters' sides | cells of 192 m within `REACH.near` |
| close | adds mullion caps, frames, joints, washing, plants, doors, glow on the ground | single towers within `REACH.close` |
| leaf | the leaves of hedges and bushes, nothing else (`Leaves` in `green.ts`) | squares of 40 m within `REACH.leaf` |
| hull | closed boxes that only the sun sees | always, shadow layers |

Near and close are laid over base, so nothing is ever drawn twice and nothing swaps shape. Levels melt in over 0.55 s with a fixed screen pattern; the far
stand-in gives up exactly the pixels that base takes. Beyond 210 m a block uses `solidFar` and `glassFar`.
Depth is cheap here: a wall with windows is one recessed sheet of glass per column behind full-height piers and full-width bands,
so 20 storeys cost hardly more than two.

Side doors above the ground get steps, a hood and a lamp (`sideSteps` in `ground.ts`); where the drop is more than 1.05 m or the steps would leave the plot a window takes the door's place. Which walls have side doors is a guess.
Roof lamps are 0.16 m wide and never smaller than a pixel or so by night (`beacons` in `index.ts`). Painted walls send back 60 % of the light at most (`dusty` in `recipe.ts`): recipe colours come from sunlit photos and burnt out in our own sun.
`REACH` for quality 0 to 3: base 420, 560, 700, 1000 m; near 100, 130, 150, 240; close 45, 65, 80, 110; leaf 12, 18, 24, 34. Fine parts cast their own shadows within 70 m.

## A landmark takes a tower over
`src/landmarks/<id>/ids.ts` with `export const ids = ['w413287727', 'r5167102']` is enough; no bake. At every start `claims.ts` loads the landmark, runs its `far()` and looks from above in cells of 3 m: the tower is left out only if at least 60 % of its
plan is covered at 40 % of its height or more. A landmark that does not load, throws, is switched off (`skip`, `only`, `lm`), draws next to nothing, or names the wrong building takes nothing over, and the console says why. `w1` also means `w1.b`.
Builders check it with `node tests/towers-claims.ts <id>` (2 s), which also warns when `near()` would leave a hole. Plain buildings that are not towers go with the next bake, by `docs/research/landmarks/<id>.json`.

## Gowra Fountainhead (g-5_-659) and Melange Tower (w642086175)
Counted in the owner's aerial no. 17 (December 2026, looked at only, nothing copied). Its camera was solved on eleven corners of our own footprints: (-426, -198), 244 m high, heading 28.8, 29.7 down, vertical field 34.8 degrees; corners fit within 2 to 11 pixels of 2052, heights within about 2 m.
| | was | now | how sure |
|---|---|---|---|
| Gowra, height | 69 m (raster) | 53 m + 1.5 m parapet | measured 54.2 m; 13 rows of windows at 3.75 m over a ground floor; listings also say 13 floors |
| Gowra, west wall and the west 17.5 m of the south wall | dark glass with diamonds | white grid, bays of 5.6 m, two dark windows and beige panels in each | counted; which panel is beige is chance |
| Gowra, rest of the south wall | the same dark glass | grey panels 9 m wide, then black glass with two pale ledges at floors 6 and 10 | counted |
| Gowra, north and east walls | dark glass | grid in the north, black glass with ledges along the road | **guess**, not seen |
| Melange, height | 42.6 m + 7 m screen | 44.2 m + 1.2 m parapet | measured 43.5 to 45 m |
| Melange, walls | glass ribbons all along, screen on the roof | white panels with 1.4 m slits that stop short of the corners, two black storeys on top at both ends, slot 2.6 m wide 22 m from the west end | west and south counted, north from the dossier, **east a guess** |
| Melange, foot | two parking floors | one open storey on columns, nine rows of slits above | counted |

`crown.wall` (new, optional): colour of a solid parapet over a grid wall; parts of plain glass keep their glass up to the edge. The new tower behind the Pearl Club in the same picture is Mindspace Building 1 and belongs to `src/landmarks/mindspace`. None of this has been seen in the game yet.

## Aerial no. 21: seen, not built yet
Which tower is which was found by laying our own footprints over the picture (first camera: (-1659, 312), 537 m, heading 29.6, 30.2 down, field 32.9 degrees; good for telling buildings apart, **not for heights**: a second solution on eight buildings gives 35 and 28 m where the laser has 48.7 and 38.3 m). The recipes of all of these are still guesses.
| tower | what the picture shows |
|---|---|
| g-1542_-532 | black glass; five pale ledges near each end of the south wall, about four floors apart; a column of grey balconies on every floor left of the middle; grey base; pale stepped piece at the roof right of the middle |
| w413783553 with .b | one building with one roof, not a high and a low one: black frame, two white grids of small black windows on the south wall, each with a black square opening two bays by four floors |
| g-1364_-706 | five-sided plan with a pointed west end, white slanting roof frame, glass in dark green and grey bands |
| w793742580 | light grey plaster, small wide windows, a column of open stairs in the middle of the south wall, green glass strips at both ends |
| w793742579 | dark grey, one large field of upright ribs over dark glass in the south wall, two level bars at its left |
| w1152313429 | black and pale upright stripes of uneven width, broken by blocks of level bars |
| g-1071_-864 | dark blue-green glass with rows of light dots, short ledges at both edges, on a pale parking podium of four decks that is much longer than the tower |
| g-1111_-966 | black and blue glass, one thin line that runs down it in a long curve, four short ledges at the right; our recipe says flats, it looks like offices |
| g-1430_-505, g-1367_-484 | nothing stands there: forecourt and road north of the Deloitte towers. Probably ghosts of the height raster; to be taken out once a second source agrees |

## Cost
Measured on 24 December 2026, 22:20, bridge route, quality 2, one run each with and without towers: GPU 7.06 against 6.07 ms, draws 275 against 226, triangles 2.82 against 2.31 million, shadow layers included. Budget: 0.7 ms, 30 draws, 400,000 triangles. The towers were over it.
Without a browser `node tests/towers-budget.ts` (3 s) builds all towers and counts what lies in view along four rides, picture only, no shadow layers; `along=1 metres=154` is the way `towers-cost.mjs` rides. It agrees with the browser within 10 % on three rides; near is lower because its shadows are not in it.

| ride | today | after 34 towers have gone to landmarks | today, lean | both |
|---|---|---|---|---|
| start | 275k, 19 draws | 150k, 12 | 231k, 16 | 123k, 10 |
| knowledge | 216k, 12 | 116k, 9 | 203k, 11 | 112k, 8 |
| bridge | 371k, 28 | 183k, 16 | 285k, 23 | 137k, 12 |
| hitec | 226k, 21 | 201k, 21 | 226k, 21 | 201k, 21 |

The seven Bhooja towers alone make 206k of the 1,516k triangles of the base level; the bridge ride looks straight at them. Larger blocks (768, 1024 m) save two or three draws and double the triangles: not worth it. `?towers=lean` shortens base from 700 to 560 m, near from 150 to 120 m, fine glass from 210 to 160 m
and makes near cells of 96 m. It is off until it has been looked at and measured: `npm run perf -- --route bridge --ab "towers=lean"`. A count is not a time: what the landmarks cost instead of these towers is not in the table.

## Additions to the recipe format (all optional)
Side: `col trim mirror win[w,h,sill] pair vary frame lattice led cornice hood grille ac wash zones[{u:[a,b], d, ...side}] slash weave frit`,
`fins.w`, `fins.dir: "h"` (sunshades), `bands.deep`. Recipe: `podium.fh`, `podium.face: "green"`, `ground.face: shops|stilt|panel|louvre`, `ground.recess`,
`shape.shift`, `shape.cut: [heading, share]` (terraces on one side), `cornerSize`, `balcony.col`, `balcony.fin`, `crown.type: "arch"`, `crown.to`,
`signs.at: "edge"|"roof"|"stack"`, `signs.u`, `site.kind: wall|rail|glass|sheet`, `site.col`, `site.flags`, `clad`. A `null` inside `sides` takes something away on that side.

From the Raidurg batch (same rules, all optional):
| field | meaning |
|---|---|
| side `boxes: [{u, f:[from,to], d, open, edge, frame, ...side}]` | part of a wall for some floors only: a box standing out (`d` > 0), a recess (`d` < 0), `open` = sky terrace with slab edges, glass rail, columns, plants |
| side `crates {share, deep, w, col}` | projecting frames round one or two rooms, shifted from floor to floor (ITC Kohenur) |
| side `arch {up, every, tint, col}` | window columns that end in a round arch below each cornice; the last `up` floors are one glazed strip (My Home Bhooja) |
| side `slash` | now also a list of slanting glass strips |
| `fins.stagger`, `fins.n` | upright fins one storey high, shifted by half a step per floor; `n` level blades per floor for `dir: "h"` |
| `lean: [{to, by, span, upto, keep}]` | an end of the building leans by `by` metres; `keep: "foot"` holds the ground outline, else the roof; `upto` stops at a share of the height |
| `net` | colour of slab-edge nets on a tower under construction |
| `crown.caps` | tiled caps on the corner bays |
| side `wrap` | window bands run round the corners without a pier |
| `cols: [[metres, width, kind]]`, `rep`, `surround` | openings read off photos, from the left end of the wall seen from outside (negative: from the right): w window, s small, l balcony inside the wall with an arched head |
| `shafts`, `shaft`, `parts` | deep shafts cut into a wall, their inner walls, beams and piers; a description for one part between them |
| `pavilions: [{side, at, w}]` | small raised roofs with cornice and red tiles |
| `over: [[x, z]]` | outline of the storeys above a set-back ground floor |

A tower whose ground falls more than 3 m below its lobby shows storeys down there instead of a bare foundation. That those storeys exist is a guess.

## Measuring in the drone panorama of August 2026
"Panorama of Hitech city (Aerial view)", iMahesh, CC BY-SA 4.0, Commons, original 9222 x 5188 px, 21 Aug 2026; looked at and measured only. Kept in `data/raw/photos/towers-raidurg/aerial/`.
The file carries the drone's own position: 17.430065 N, 78.393642 E (x 1130.3, z 878.1), 199.8 m above take-off. An earlier version of this note solved the camera from map outlines and
was 11 m off in x and in z; that error, not the picture, made roofs at Mindspace look 5 to 6 px too high. **Use this camera** (original pixels, a = bearing from the drone minus 291.96 degrees, in radians):
`px = 4611 + 5207 a - 616 a^2 - 743 a^3`, `py = 1643 - 5207 (y - 228.5) / distance`. Fitted between px 2500 and 4900; one pixel is 0.2 m at 1 km.
The square and cubic terms are the stitching. Without them the Bhooja towers seem to be pulled apart by 5 %.

**Test.** Known roofs: Vega -1.3 m, Building 20 +1.4, HCL (Sattva Knowledge Park) +1.7, Octave 4B +2.8, Dallas -2.6, Spire +0.9 and +2.9, Nexity 30 +3.7. Floors of Orbit are 12.0 px apart, 4.26 m at its distance; the dossier says 4.2.
The picture looks west, so it shows shifts to the north or south and no shifts to the east or west. Trusted buildings were held within 2.5 m of the map, the others left free; readings +-4 px.

| tower | north (-) or south (+), photo | raster | reading |
|---|---|---|---|
| Bhooja w820206335 | -7.3 +- 2.1 m (-5.6 to -8.5 if one reference is left out) | -10.1 | both agree: move north. 8 m stays 1.2 m clear of the residential road, 10 m does not |
| Bhooja 334, 336, 337 | -4.0, -4.8, -3.5, each +- 2.5 | -8.9, -10.1, -7.8 | same direction, but 4 to 5 m apart: not confirmed |
| Bhooja 338, 339, 332 | -1.8, -0.7, +1.4, each +- 2.5 | -7.3, -5.0, -2.6 | stay |
| Orbit w940530591 | +0.3 +- 2.4 | -5.1 | stays |
| Gowra Palladium w1586368262 | right end of the north-east wall 3.4 +- 2.5 m to the left of the outline | its shift predicts 3.7 m | agrees with the raster, but says nothing about the 12 to 21 m to the east |

| height above foot | photo | drawn on 24 Dec 2026 | |
|---|---|---|---|
| Orbit | 127 +- 3 m, three corners | 105.8 (published: Wikipedia's list of tall buildings has 105 m and 25 floors) | about 21 m too low; since 24 December 127 m and 30 floors in the building data |
| Gowra Palladium | 84 +- 3 m to the edge of the facade, plant and screens to about 95 | 107.3 (raster) | about 23 m too high |
| Bhooja | 128 to 131 m to the parapet | 125 | within the error |

Not settled: a dark tower left of Orbit fits My Home Twitza's outline to 5.5 m and reads 108 m, but Twitza has a laser roof of January 2024 at 90 m. It may be another building. Twitza keeps the laser height.
Street frames of 2019 to 2022 cannot decide these cases: Palladium was not built, Orbit was a shell, and Skyview hides most of Bhooja. For Abhra seven frames, solved from GPS and the vanishing point of the road alone,
put the two road corners within 6 and 9 m of the map with an error of about 6 m: no shift visible.

Read earlier in the same picture, +-4 m: Sanali 57 to 60 m (map 67.9), Seec 19 to 20 (laser of 10 March 2020 agrees), Orion (International Tech Park) 64 to 65 (2023 raster 36). Of all towers 69 have a laser roof; the median difference to what is drawn is 0.9 m.

## My Home Abhra and ITC Kohenur, from street frames
KartaView (CC BY-SA 4.0, looked at only): sequence 3322917 no. 105 to 116 from the start of the ride, 3277305 no. 130 to 147 from the other side. No. 108 was taken about 6 m from the start.
Its camera, fitted to the roof corners of Abhra: x -70.5, z 259.6, heading 120.8, tilt -3.3 degrees, f 1189 px at 1600 px width.

**Abhra, sourced:** outline and height (roof line within 1 to 2 px of the photo), 18 storeys, cream walls with paler frames, yellow base round the first shaft and the entrance, window columns of the corner tower and of the
road face (+-1 m), glazed stair in the middle of that face, shafts 4.4 to 5.5 m wide with beams at floors 5 and 10, arched balconies set into the wall, raised roofs with red tiles.
**Guess:** the same rhythm along the rest of the 172 m, the south-west wall, the courtyard, the depth of the shafts (9 m). The panorama of 2026 shows the walls paler than the frames of 2020 to 2021: perhaps repainted.

**ITC, sourced:** ground floor set back below the body, end walls that lean out, slit windows, open terrace near the top, name on the south-east wall, framed boxes between ribbons of windows (right half read off frame 130).
The body reaches out at the road end to about (285, 616) and (272, 603), bearings from six frames and the panorama, +-5 m; the hotel's mapped drive passes below. **Guess:** the boxes of the left half, the logo on the end wall is left out on purpose.

## Roads come first
Podium, compound wall, gate, cabin and name wall keep every road that wheels use at its full mapped width plus 0.5 m. Layer -1 without a tunnel counts: it is an open road in a cutting. Only footpaths do not count.
An outline traced from a raster (ids `g`, `v`) gives way to a public road always, and to a service lane if at least three quarters of the building remain. A surveyed outline (OSM) stays, and the lane below it goes on a list for the
owner of the ground (`towers_bake.py --roads FILE`). `node tests/towers-roads.ts` shows in half a second what stands in a road and which roads it closes.
On the ground of 24 December 2026, 21:56: no road closed, nine places on service lanes.
Walls that nobody sees are the worst kind: `node --test tests/landmark-walls.test.ts` (1 s) fails when a landmark sends a wall further than 300 m, off the map or to a number that is not finite.
Shaders: `node tools/heavy.mjs gpu -- node tests/towers-warm.mjs` rides 800 m from Raidurg towards Knowledge City; no shader was made after the loading screen (24 December 2026, 22:17, q 2, towers, ground and sky only).

## Kondapur from street frames (24 December 2026)
No open photograph of these buildings was found on Commons. KartaView frames (CC BY-SA 4.0, for measuring only, `data/raw/photos/towers-kondapur/kartaview`) show the walls towards the road.
Each outline was laid over its frame before a recipe was written. Camera heading comes from the frames before and after, so it is off by 3 to 13 degrees and was corrected by hand.

| Building | Frame | Read off | Still a guess |
|---|---|---|---|
| TCS Kohinoor Park w613451639 | 10087193/72, Oct 2024 | wall of 12 + 22 + 12 m as in the outline, 9 ribbon floors over a grey base, ring strip, two glass bays, name on the roof edge | floors in all (14), north and east walls |
| Krishe Emerald w776432080 | 10087193/72, 79 | patchwork, white lines every 4 floors with setbacks, two strips, galleries, box windows, name over the ground floor | which panel has which tone |
| Jyothi Pinnacle w776432079 | 10087193/79 | blue north wall, white end panel, dark west wall, roof frame, GLOBALDATA a third of the way up. GlobalData's contact page gives this address | south and east walls; the round holes in the roof frame are left out |
| Office slab w1413617252, 206 m | 10087193/79, 10088009/83 | south wall, beige frame, grey base | the long walls beyond the first 40 m; no name was seen, so it has none |
| v3d37e57567 | none of its own | drawn like the slab it touches | whether it is a separate building at all |
| Prestige Ivy League w342062281, w574673963 | 10087193/79 | west wall in metres from its left end: red panels at 14 to 20 m and 28 to 33 m, balconies, recesses. 16 floors from a listing | the left third, hidden by TCS |
| w1067895341 | 10087193/72, right edge | dark glass, three ledges | everything but the west end |
| w357979391, w357979393 | 2080226/136, 2070490/111, early 2020 | red, white and dark-blue wall, roof frame | which of the two the frame shows: the height fits the first (57 m), the place lies between them |
| Cream row w356267046, w375658503, w625492897, w625492898 | 2080226/136 to 157, 2070490/111 to 132 | pale walls, five beige storeys, dark rails, frames on the roof | curved balconies are drawn straight |
| w1591817724 | 10087193/107 | triangle lattice, two bare storeys on top in Oct 2024, at least 40 m | Atluri Ascend: 50 m, 13 storeys (buildings.json, estimated). RERA completion date 30 June 2027: drawn as finished, a guess |

The complex with "Deloitte" on a grey wall is w416916164 and w122795103, which have a landmark model; w413783553 (G/H Block) is not in any frame.

## Names on the street
Shops and tenants come from OpenStreetMap through the building data (`shop[].name`, `boards`): 18 fronts and 54 names on boards on 33 towers. A name is not repeated where the building carries it already (6 cases).
Mapped are the place of a front and the building of a tenant. Where the board stands (name wall at the gate, else beside the door) is a guess. Colours of boards are invented; no logo is copied.
Telugu lines are shaped by the browser with a font of the machine; without one the line is left out.

## The dome (iLabs Oval Office, w292730757)
Seen from the whole cable bridge. Two aerials of 21 August 2026 (iMahesh, Commons, CC BY-SA 4.0, for measuring only) were solved together, rms 2.1 px. Code: `dome.ts`; values: `DOME` in `towers_bake.py`.

| Measured in the photos | value |
|---|---|
| foot, half axes | 29.0 x 11.4 m, long axis at 85.5 degrees; foot 12.2 m, +-0.25 |
| rings above the foot | 3.9, 7.0, 10.4 m; crown at 18.45 (16.3 x 6.6), flat roof at 20.96 (7.5 x 3.4); +-0.2 to 0.45 |
| panes round the dome | 32.3 to 33.1 on four rings: 33 |
| white zigzag tubes | meet on every other pane, shifted by half a step from storey to storey |
| tents | four, on bent white masts; both photos agree within 0.3 m |

The photos put the middle 6 m from OpenStreetMap's outline. The mapped place is kept (rule: nothing is moved without two witnesses within 3 m).
**Guess:** south and west edge of the deck, both doors, lamps, rooms and light behind the glass. Colours were read by eye. The deck keeps clear of every road; the bake stops if it does not.

## Orion, International Tech Park (w68879527)
Not DivyaSree Orion, as this note said until 25 December 2026: that is the campus of the Wells Fargo towers on Old Bombay Highway, 1.4 km to the south-west (landmark `orion`).
South-east side from the same aerial, +-10 %: tan slab 14.4 m, recess 23.8 m wide and about 17 m deep (from its shadow), right part 19.8 m wide and one storey lower.
Ribs are about 0.85 m wide with fields of about 7.3 m, storeys 7.2 m, one small window each. An earlier estimate by eye was 1 m and 9 m. On the roof: braced steel deck with coolers, a frame of flues, a silver tank, a plant room.
**Guess:** how far the ribs stand out, the depth of the roof plant, and the same ribs on the three other sides. No open photo shows the road side.

## Flats at night
Counted on two night photos of My Home Bhooja: 25 to 32 of 90 windows and about 32 of 160, so 20 to 36 in 100, seven of ten warm. Flats therefore get a share of 0.20 to 0.32, clearer glass, and one column of cold white stair windows.
Which side has the stairs is read off for Bhooja and Abhra and a guess for all others.
