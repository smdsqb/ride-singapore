# Knowledge City, Tech Park Block A and the data centre: hand-over, 25 December 12:40

## State
- `src/landmarks/knowledge-city/` JPMorgan, Octave = the long AMD block (`towers.ts`), its north-west wall with the slot and the AMD roof board (`west.ts`), uprights and entrances (`doors.ts`), roofs (`roofs.ts`), Elixir (`elixir.ts`, `elixir-roof.ts`), court canopy (`canopy.ts`), gates and road front (`front.ts`), court (`court.ts`), walls (`walls.ts`). Near about 56,000 of 60,000 triangles, close 15,817, far about 1,700 of 3,000.
- `src/landmarks/tech-park/` Block A, its roof in `roof.ts`. Near about 35,600 of 45,000, close 20,571 (agreed), far 863. `src/landmarks/tech-park-dc/` data centre. Near 13,878, far 254.
- **Nothing built on 25 December has been seen in the game by its builders**, only in CPU stills beside the aerial pictures.
- Done last (after pictures 01, 07, 25, 26 with solved cameras, +-1.5 m): Octave's north-west wall; Block A's roof and green strips (u 89.6 to 95.2, 103.6 to 111.4, 171.6 to 179.2: these replace the older reading 95.5 to 98, 108.6 to 111.4, 172 to 174.6); glass tones by run of bays; pale uprights on JPMorgan's court side; ground floors with uprights, rails and doors.
- `west.ts` imports from `towers.ts`, never the other way round: a circle stopped the module from loading.

## To do, most visible first
1. Look at `knowledge-city.views.json` in the game: glass tones, slot and AMD board, entrances, Block A's roof from the bridge ramp, by day and 20 h.
2. **Elixir's sides** look nearly black from above, silver from the street: a dark wall behind a light woven mesh would fit both (`elixir-roof.ts`, `body`).
3. Facts file: "Amenity block (probably Elixir)" still has height 43, roofY 68; the body ends at y 59, the lift tower at 65.
4. Next bakes: `data/dossier/clear/tech-park-dc.json` (six trees) and the moved peepal.
Guesses in the new parts: places and shapes of all entrances, which runs of glass are dark or teal, storeys, planting and depth of the terraces in the slot, its lowest terrace; on Block A's roof what the map's labels hide (u 97 to 120, 8 to 30 m behind the front), posts, small pipes, doors. Older: Elixir's terrace floor, underside and columns of the strip, court lines, hedges; canopy posts, its last metres in the middle and at JPMorgan; lawns.

## Traps
- `pylon()` and `blob` are imported by others. `JPM` has eight corners now: 6 and 7 are the south-west end, 7 to 0 the lane side.
- JPMorgan stands 3 to 5 m south-east of the map: facts file `ring`. Do not move it back.
- The peepal at (32.1,361.3) goes back to a 2.3, c 5.6 only when the road mouth is corrected.
- Aerial pictures: facts only, no pixels, no tracing.
