# Orbit, My Home Twitza, Cafe Niloufer, TG Transco Raidurg (orbit)

Two plots between Dallas Centre Road, Time Square Avenue and HITEC City Main Road. World metres: x east, z south, y 0 = 560 m. Model: `src/landmarks/orbit/` (world coordinates, `frame.ts` moves it).
Pictures: the owner's aerial views 09, 11, 20 and 24 (measured, nothing copied), a frontal photo of Orbit's east face, a night photo of its north side, 20 KartaView frames of 2020 and 2022 (`data/raw/photos/orbit/`, looked at only).

## Cameras (x, y, z, heading, pitch, focal length in px, picture size)
- 11: -548.34, 151.11, 318.67, 272.22, -28.20, 2796.6, 2034x1530. Ground points good to 1 to 3 m: the painted wall falls on the mapped plot line within 1 m.
- 09: -276.09, 266.07, 185.18, 231.22, -26.72, 2824.36, 2034x1512.
- 24: -370.72, 180.05, 358.93, 254.53, -24.81, 2662.2, 2038x1528. Fitted to our own outlines (both roofs, garden walls, pylon); points good to 1 to 3 m.
- 20: -1227.9, 555.82, 1334.92, 30.57, -29.09, 3483.52, 2020x1532.

## Heights
| what | roof y | above ground | from | other sources |
|---|---|---|---|---|
| Orbit | 121.2 | 106 | 25 levels counted and scaled on the frontal photo | picture 09: 105.9, picture 20: 108.9; published 105 m, G+24 at 4.2 m; height raster 127.8 is wrong |
| My Home Twitza | 104.25 | 92.9 | ICESat-2 laser | picture 20: 86.7 |
| Cafe Niloufer | 38.3 | 22.3 | picture 09, rim of the louvred screen | raster 18.1 |
| Transco control building | 31.2 | 16.7 | picture 11, +-2 m | raster 14.7 |
| 220 kV GIS hall | 37.6 | 18.4 to 20.3 | picture 11 | raster 14.9 |
| block beside the label "Storable" | 35.4 | 17.8 | picture 11, four storeys | raster 25.4 |
| pump house | 25.6 | 6 to 8 | picture 11 | raster 10.5 |

## Orbit
- Outline: OSM ways 940530591 and 940530590. Together they leave a slot in the east side; the photo shows that face closed and flat for 65 m, so the model closes it. The notch in the west (19 m deep) is real.
- Five champagne strips at each corner, 3.35 m apart, bent by 33 degrees at 15.8 to 23.4 m over the foot and running to the corner. See-through crown storey, lintel over four openings below it.
- Refuge terraces at the north-west corner every fourth floor. Glass: `PANE.petrol`.
- Readable tenant names: AURO REALTY, ArcelorMittal, iSprout, Storable. The others are drawn as plain lit bars without a name.
- Roof, picture 24: louvred tower at the north edge and a block with a bank of pipes at the south edge, both about 10 m over the roof (this is what the height raster saw at 127.8); long plant room in the west with an overhanging roof; two tables of solar panels on a grey base near the east edge.
- Crown glass pale in the middle field, dark between the strips. Rows of light blinds behind the panes of the east face read off picture 24 by eye; guess: the same rows on the south and north faces.
- Paved strips of large pale slabs with dark joints along the south side (5.7 m wide, one every 5.9 m) and the north side (6 m wide, one every 8 m). Scooter shed 21 x 8.8 m round -705, 360 (pictures 09 and 24 agree to 2 m).
- Drive-in canopy: roof of dark sheet, champagne edge, 8.2 m deep, inner edge 8.6 m longer than the outer one because the north end runs along the plot wall (09 and 24).
- Black pylon at the T-junction with ten lit plates a side, blank as in the photo.
- guess: revolving door, doors on the other sides, which sashes stand open.

## My Home Twitza
- Ground floor and 20 floors, 4.2 m. Glass `PANE.greyGreen`, white blades: four to a storey in the side triangles, one in the hourglass between. West: shaft of grey panels, "pwc" near the top; TWITZA on the north edge and on a concrete slab at the main road.
- guess: the east side (27 m from Orbit, on no picture) repeats the west side.

## Cafe Niloufer
- OSM way 1206817965. Four floors of dark blue glass (`PANE.petrol`; the cafe itself is not in glass.md, chosen by eye), louvred screen round the roof machines, champagne strips, panes 5, 24, 5 between them on the road side.
- Sign CAFE / NILOUFER / SINCE 1978 in the middle of the louvred screen (picture 24), the big line about 11.6 m long and 3 m high, narrow letters on an arched line; plain letters.
- Roof, picture 24: open steel frame level with the rim, a flat lattice 2.9 m wide along the south and west sides; cooling units with a pale green top 1.5 m below the rim, in the south two of four fans and one of two, in the north one of four; steel stair, white tank; flat roof of the plant room over the north third. guess: whatever stands under the map's own label in the middle.
- Two glass roofs on the road side, at 9 to 14.6 m and 28.7 to 33.8 m from the south-east corner. guess: doors under them.
- Plot, picture 24: strip of slabs on the south side (3.8 m wide, one every 5.9 m) that ends in a row of dark round balls; two rows of large slabs on the road side; raised bed with a sharp corner behind the inner wall, low bed with small palms before it; three teal sunshades at the way in; cabin with a pale roof frame; shelter 5.8 x 4.6 m north of the way in. guess: the orange blocks along the south wall are planters; kinds of plants; tables under the sunshades.

## TG Transco 400/220/132 kV
- Plot: OSM way 1327796913. Road wall drawn 2.3 m inside it, so that the mapped drives stay clear. Painted wall in the north: only POWER can be read, the rest of the painting is a guess after its colours.
- Two transformers, four white fire walls, pipe buses on posts, cable ends, measured in picture 11 to about 2 m; sizes of the machines and the number of insulators are guesses.
- guess: the two lattice masts are 44 m high and their feet are estimated.

## Buildings taken over (`ids.ts`)
`far()` draws the halls as blocks and the yard's machines as low grey blocks where the height raster saw them; with that 23 of 30 ids go. Seven stay until somebody drops them in the data, because nothing stands there and nothing may be drawn there:
v93ed371944 (23 m) and va423f735c3 (29 m) between the towers, v13eef97b7a north of Orbit, v46da039b93, v5ae45db662, v368c59dc30, vcd1a77c072 over open gravel in the yard (checked against picture 11, except the first two, which lie outside it).

## Trees (`data/dossier/clear/orbit.json`)
Feet of the row on the south side of the yard wall read off picture 11 (+-2 m), heights by eye, kinds unknown. Beds round Cafe Niloufer after picture 24: outline and height by eye, kinds and spacing a guess; `lift` 1.5 m is the soil of the raised bed.
