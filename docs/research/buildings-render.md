# Generic buildings: how they are drawn
Code: `src/build/`. All buildings of `public/world/buildings/all.json` that are neither a landmark (`lm` with a module) nor in `public/world/towers.json`.
Position, outline, height, floors and style come from that file. Everything finer (which window has a grille, which flat hangs out washing) is
**drawn by lot from the building's seed and its street's name, not observed**. It is typical of the area, not a record of that house.

## Levels
| level | where | what | file |
|---|---|---|---|
| city | everywhere, always loaded | flat walls, roof; windows, shops, plinths by the shader; rooftop boxes within 450 m (quality 2), cut by piece | city.ts, facade.ts |
| near | squares of 128 m within 95 m (quality 2), 60k triangles at most | adds what stands out of the walls: sunshades, balconies, boards, tanks, compound walls | detail.ts, lod 1 |
| close | cells of 64 m within 42 m, 88k triangles at most | replaces the walls by real openings with frames, bars, rooms, shops one looks into | detail.ts, lod 2 |

Real openings end 12 m above the ground at the front and 4.6 m at other walls; above that the shader draws them. A cell changes level by a dither of
0.35 s (`CellFade`): one texel a cell says how much of each level is visible, both levels use opposite halves of the same pattern.
The random numbers are the same on the processor (`cellHash` in plan.ts) and in the shader (`hash` in facade.ts). **Change both or neither.**

## Draws
A skyline block is 1024 m, one buffer, sorted by 256 m pieces. Each frame its draw range is cut to the run of pieces in view (`cull` in index.ts).
Walls and roofs come first in the index, rooftop boxes last, so far blocks skip them; walls that face away are dropped in the vertex stage while the eye is less than 5 m above the ground. Shadows of walls come from the plain block at every level.

## What keeps a house from looking like a box
- **Foot.** Ground floors stand 0.15 to 0.75 m above the street by style (`LIFT` in plan.ts), shops at most as high as the space for steps to the road
  allows (`stepRoom`). Below: stone, cement or a dark coat with a lip, soil and damp fading over the lowest metre, drain slabs along the front.
- **Openings.** 15 cm deep (`RECESS`). Real geometry only at the close level (42 m, first 12 m of height); beyond that the shader draws the recess with
  parallax and the sun's shadow in it. About one window in eight stands open: one leaf, hinged at the frame, 60 to 110 degrees.
- **Edges.** Plastered corners carry a worn, uneven bead with chips between the ground and 2.1 m (`corners` in detail.ts). Ledges of 5 to 8 cm between the floors
  where the scheme has bands (`ledged`), dirt below them by the shader.
- **Stains have a cause.** Sill, air conditioner, cooler, roof spout, coping. The shader finds the same units as the mesh, with the same random numbers.
- **Roof edge.** Slab lip, parapet rails, tin rooms, columns with rods for a floor to come, tanks, dishes.
- One number a building, `ownOf` in plan.ts and `own` in facade.ts, chooses base, sides and repairs. **Change both or neither.**

- **Shops.** Counters with panels or glass cases, goods on shelves, a strip board whose lettering stays above the strip. Behind shop glass the shader
  draws the room (3 m deep) and what stands half a metre behind the pane: figures in clothes shops, cartons in others, paper bills on the rest.
- **Sheds.** Sheets lap every 3 m; a hall of 5.2 m and more has a lorry's roller shutter in its front (guess: size and place).
- **Plant rooms.** A record with `use: shed` and `style: institute` is a small plastered plant room: blind walls, flat roof with a 0.25 m edge, grey steel
  double door, louvre, no roof kit (`plantRoom` in plan.ts, `plantFront` in detail.ts). The bake writes that pair instead of `tin_shed` inside or within
  30 m of mapped commercial ground above 7000 m2 (guess), except where tags or the dossier say it is a shed.

## Guesses (marked in the code)
- Height of the ground floor, tin rooms (1 roof in 5), columns for another floor (9 %, unplastered brick 50 %), coolers, open windows, repairs, unpainted sides.
- Compound walls: plot lines are not mapped. They stand just inside the road edge, 0.9 to 6 m from the house, never on a road or in a building (tested).
- Plant on big flat roofs. No roof plans are published.
- Plinths: the drop is measured (terrain against ground floor); stone or plaster, parking openings, grilles and notices are by lot.
- Which way stairs run. A flight is built only where the wall is long enough; otherwise the high door is left out.
- Direction of dishes (south-east, high) and share of balconies with washing.

## Lettering
One texture, 4096 wide, two channels, drawn in a worker; the browser shapes the Telugu. The upper 2048 rows hold the invented trades of `shopnames.ts`, by how
often they occur. Below them every real name of the world file gets a cell (320 x 80 for fronts and buildings, 256 x 64 for tenants' lines), so its height
follows the data, at most 5120 rows; a warning says how many names found no room. On 2026-12-24: 737 names, 4224 rows, 46 MB of GPU memory with mipmaps, none left out.
Names never shrink below what can be read: up to three lines, or one line across two cells on boards of 5.5 m and more.
Names of towers and landmarks are not drawn here. Without a Telugu font the boards are in English only and the console says so.

Raised letters for landmarks are in `letters.ts`: `letters()` for centred capitals, `words()` for upper and lower case. Strokes are mitred.

## Checks
`node --test tests/build-detail.test.ts` (planning, all levels on the real city, compound walls, steps, names), `tests/build-letters.test.ts` (raised letters). `node tests/build-perf.mjs` (cost by turns).

## Not done
Upper floors that jut out over the ground floor (common in Madhapur lanes) are not modelled: the outlines of the data are kept on every floor.
Board colours are by lot and may by chance be those of a brand.
