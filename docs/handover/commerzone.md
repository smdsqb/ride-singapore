# commerzone: handover (25 December, 11:31)

Finished 2026-12-25: every check of FINISH section 2 is clean, the list below is done unless named here. Left out: the raster slab v18e1d65c51 beside the tower (picture 15 shows a drive and planting there), object g-375_1015, a surface for the lawn x -255..-215, z 805..870. Not yet looked at in the browser.
**State.** `src/landmarks/commerzone/`: `frame.ts` corners, levels, helpers (`on` = draw on a wall, x along it, z out) | `facade.ts` all walls, `under` = plain stand-in below y 51 | `roof.ts` terraces, plant houses, cooling towers | `signs.ts` | `walls.ts` tower outline only | `ids.ts` | `index.ts`.
Modelled: the whole tower. Missing: podium garden, service building, cliff, gates, drives' furniture, plants, lamps, night check. No clear file, no `lamps.ts`, no close pieces yet. Never seen in the game, only in a CPU still.
Passes types, accuracy (IoU 0.949, roof 141.4 against 138), floors. Walls test: see "Traps". Overlaps not run. Far 1,917, near 12,799 triangles (32,000 left), longest piece under 3 ms.
Views: `docs/handover/commerzone.views.json`.

**Numbers for what is missing** (world metres x, z; y over 560 m; from solves of aerial pictures, +-1.5 m; follow the game's ground, which is up to 5 m lower than the real one on the court side)
- Tower corners W(-382.8,994.5) N(-274.8,862.8) E(-231,899) I(-302.9,986.2) Q(-269.3,1016.6) S(-306.4,1057.3). Ground W 37, N 31.5, E 34.4, I 37.9, Q 41.5, S 44.4.
- Garden deck y 53: E, D2(-193.4,930), (-214.3,953.3), (-219.6,953.1), (-226.2,947.9), (-255.4,982.6), (-262,990.5), (-267.3,998), (-276,1010.6), then along Q-I to I. North-east wall E to D2 (49 m): three white jali panels (lattice of triangles and hexagons = three families of straight strips) between dark posts, 12 to 46 m from E, y 40.5 to 51, dark fascia 51 to 53.6, white ledge under them, dark stone plinth to the ground. South-east wall jali 28 m from D2, white coping.
- Teal glass lift pavilion with white grid 3 x 7 and green roof: on line E-D2, first 10 m from E, 4 m deep, 2 m proud, ground to y 55.3.
- Garden wall along the lane: grey columns every 5 m, dark openings between. Lane (-225,953) to (-263,1010), 4.8 m wide, stays open; portal across it at (-222.8,950.4). Outer wall (-216,953) to (-256,1000), top y 54 falling to 46.
- On the deck: lawns in slanted strips, pale paths, two white lattice pergolas (-268,958) 15 x 9 m and (-237,943) 8 x 6 m, dense small trees at the east end (`lift` = 53 minus ground).
- White barrel canopy 18 x 10 m, centre (-234,985), along the lane, over a basement ramp with dark red-brown walls.
- Windmills Craftworks terrace, red paving, tables, blue umbrella: x -207..-190, z 930..955. Entrance lane (-185,911) to (-160,891): slatted steel and terracotta pergola, rust-brown sign wall "Windmills Craftworks / Oota", Telugu and English.
- Main gate, lanes (-189,856)-(-217,883) and (-228,874)-(-198,846), 3.6 m wide: green-roofed cabin (-214.5,873), second cabin (-208,883) with red bougainvillea, booms, white umbrellas (-202,863), (-214,877). Large lawn x -255..-215, z 805..870.
- South gate, lanes (-261,1094)-(-288,1072) and (-281,1064)-(-255,1086): white-roofed cabin (-280,1074), second (-272.5,1064.5), red barricade; corrugated shed 14 x 9 m at (-287,1087). Green-roofed cabin (-189,967). White gabled two-wheeler shed about 25 x 6 m, 4 m high, (-242,1038) to (-222,1017), check it against the dual road.
- NE entrance canopy: 4 to 5 white suspension rods from y 46 to 50 at its left part, round lights. SE drop-off canopy: grey, 8 to 32 m from S, 10 m out, y 49.5.
- White service building on line (-427,940)-(-422,985), outside is west: from z 957 on a smooth box, top y 46, underside 39.2, five grey louvre panels 3.2 x 3.7 m every 4.7 m, on slanting white struts; north of it (z 945 to 956) a set-back white wall in square relief, flat slab at y 42.4. Below: white picket fence y 31.1 to 33.8, grey rubble wall to 25.6. Roof: six rows of white chillers, green cooling towers behind.
- Exhaust towers: galvanised lattice, six pipes with bent black mouths, platform y 63, tall pair to 67.6, at (-421,993); a second one 15 to 20 m further south.
- Utility strip outside the north-west lane, 10 to 14.5 m from the wall, 95 to 160 m from N: white chillers under blue sheet roofs, top y 40 to 44, white tanks.
- Granite cliff along Dallas Centre Road from z 1000 to 1110, x -430..-405, 25 to 30 m over the road (y 26 to 29), cream and rust blocks, steel netting, gabion wall 2 m at its foot with up-lights, bushes and boulders on top. Pattern: `src/landmarks/knowledge-city-west/rock.ts`.
- Colours: service white e1eaf3, rubble 999a95, kerb green 024739 and 138a55, blue roofs 66a9d8.

**To do, most visible first**
1. Service building, struts, fence, rubble wall, exhaust towers: new `yard.ts`, add to TOWER in `index.ts:15`; then `v1c42d5c208` into `ids.ts` (knowledge-park lists it too but does not draw it: tell that builder).
2. Cliff: new `cliff.ts`.
3. Podium with jali, lift pavilion, garden: new `podium.ts`; replace the stand-in `under` (last block of `facade.ts`) for the entrance and its canopy; then `v0913c4419f`, `v0de8ab2e82` into `ids.ts`.
4. Gates, cabins, sheds, Windmills: new `site.ts`; `v5b29a705c7`, `v917ca9040f` into `ids.ts`.
5. `walls.ts` for all of it, `lamps.ts`, `data/dossier/clear/commerzone.json` with trees and hedges.
6. Doors and louvres on the plain north-west wall below y 42 (`foot` in `facade.ts`): riders pass it on the lane 5 m away. guess: what is there.

**Traps.** Seen from outside, walls run left to right; `m.wall` shows its right-hand side. A building in `ids.ts` goes only if far() covers 60 % of it. Storey 4.15 m is measured, not the 3.94 of the old dossier text (section 9 has the corrections). The walls test fails for the reason printed there; commerzone itself shows 7 walls, no fault. No pixel of data/raw/apple into the game or git.
