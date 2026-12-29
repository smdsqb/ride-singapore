# DivyaSree Orion (Wells Fargo towers), G Square, National Council for Cement

Code: `src/landmarks/orion/`. Facts: `orion.json`. World metres as in CONTRACTS. Nobody has looked at it in the game yet, only at pictures drawn by the processor.

## Which outline is which
| id | what | top, world y |
|---|---|---|
| w1299545984 | Wells Fargo Tower 4, Block 8 of the campus | parapet 112.5, open frame 116.9 |
| w630932401 | Wells Fargo Tower 3 | 64.2, corner box 71 |
| w630932400 | block beside it | 63.6, corner frame 67 |
| w630932398 | curved front, Wells Fargo | 51.5, light roof 53.6 |
| w297099095 | Block 5 | 90.3 |
| w715656771 | S&P Global | 73.9 |
| g-630_1678 | block behind it | 75.6 |
| w771251606, w356275103 | Block 6 and its twin (Value Momentum, IBM) | 88, 79.8 |
| r5317949 | National Council for Cement and Building Materials | 34.4 |
| w356275112 | low flat roof beside Tower 4 | 5.6 |
| w1461906011 | G Square (Anvita, Flechazo) | 25.8 |

Not part of it: w68879527; Arete Hospitals (g-871_1154), the glass block w356275178 and the white slab block on Prof CR Rao Road (`src/landmarks/cr-rao/`, see `docs/handover/cr-rao.md`); DSR stays in `src/towers`.

## Sources
- Owner's aerial of 25 December 2026, `data/raw/apple/22.png`: looked at and measured, nothing copied. Camera at (90, 266, 1426), solved from 22 mapped corners; most of them fall within 5 px (1 px is about 0.23 m), Block 5 is off by up to 33 px, the south end of S&P Global by 32 px (about 8 m).
- Drone panorama of August 2026 by iMahesh, Wikimedia Commons, `data/raw/photos/towers-raidurg/aerial/`: rows and columns of the sides to the north-east.
- Clearance form of 2017 for Block 8: https://environmentclearance.nic.in/writereaddata/FormB/EC/FORM_1/12042017QW7QDMETDivyasreeB8Forms.pdf
- Outlines and tenants: OpenStreetMap contributors, ODbL. Laser and raster heights: `public/world/buildings/all.json`.

The height of 127 +-5 for Tower 4 in `knowledge-park.json`, estimated from street frames, is replaced by 112.5 (parapet) and 116.9 (frame).

## Guesses
- Sizes of the roof huts, chillers and solar panels: read off the aerial by eye. Two huts and the light roof of Tower 3 were made smaller after the height check (80th percentile of all tops) read 4 m too high because of them.
- Walls in no picture: Tower 4 south-west and the far part of its north-west side; Tower 3 north-west and south-west; w630932400 the same two; the curved block's south-west; Block 5 and S&P Global north-west and south-west; all of g-630_1678 below its roof.
- Block 6 and its twin: the kinds of parts are seen (square windows, tall dark panels, cornice, grey base), on which wall each stands is not. No lettering on them.
- Cement building: number of floors seen, height estimated. Its fins and glass are simplified.
- Colour of the name bands: the aerial shows dull gold with white letters, street frames of April 2025 and the panorama of August 2026 show red. Built gold (`paint.sign` in `frame.ts`, one line to change).
- G Square: size and place of the shop boards.

## Still wrong
- **Ring road.** In reality DivyaSree Orion Road climbs on a retaining wall: about y 9 at (-430, 1551), 9 to 12 along the curved front, 18 at (-425, 1636), about 20 at the south side, 7 m above the plots outside. `roads.json` and the ground have it at 1 to 5. It needs deck and ground data; nothing is built for it here. The feet of S&P Global and the curved block therefore reach down further than they really show.
- w356275112 is 25.3 m high in `all.json`, the edge of Tower 4 in the height raster. The old block stays until the landmark is in `SETTLED` (`src/build/claims.ts`) and the buildings are baked again.
- Forecourt (paving in stripes, flower bed, trough, guard rooms, temple, lamps) is in `forecourt.ts` since 25 December; places from aerials 33 and 34, +-4 m, heights guessed.
- Not built: what stands on the terraces, interiors, the retaining wall of the ring road.
