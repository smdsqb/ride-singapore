# Sattva Knowledge City (the campus facing Inorbit Mall)

Id `knowledge-city`. Facts file: `knowledge-city.json`. Written 2026-12-24.
Coordinates are local metres (x east, z south, origin 17.4380, 78.3830). **y is metres above 560 m asl.** Inorbit Mall Road is at y 29.2 here.
Compass: the campus grid is turned. "NE" = the side facing Inorbit Mall Road (normal 39°), "SE" = 129°, "SW" = 219°, "NW" = 309°.

**How the numbers were made.** `measured` = solved from photos: nine road frames of KartaView sequence 3277305 (Nov 2020, GPS) adjusted
together against OSM corners (focal length, positions and roof heights free, 1.5 m freedom per corner). Roof heights carry about ±3 m,
floor pitch ±0.15 m. `counted` = counted on a flattened picture of the wall. Colours: medians sampled from the photos named (unlit, camera-exposed values, not paint codes) unless marked; whites, reds and lit colours are read by eye.
`SV` = seen on Google Street View, captures of April 2026 (two of December 2024, marked), looked at 2026-12-24; nothing was saved. `SV measured` =
bearings and slopes from two or more panoramas intersected (positions ±1.5 m, heights ±2 m). `raster` = Google Research Open Buildings 2.5D 2023 (CC BY 4.0), ±5 m.

## 1. Who is who
Published parcels: 01 Novartis (Nova), 02 Argus, 03 Octave, 04 Orwell + Magma + Elixir, 05 Opel. 30 acres, 9.7 M sq ft built, 4 basements,
11 m clear grid, 70 % open space, ground floors are shops and restaurants (sattvagroup.com/commercial/sattva-knowledge-city). Architect RSP
Design Consultants (India); landscape Naveen Associates; IGBC Platinum.

| Block | OSM | Footprint | Roof y | Height | Storeys | Evidence |
|---|---|---|---|---|---|---|
| **JPMorgan** (Octave 4B: inferred from floor area) | w852979201 | main bar 127 x 25 to 28 m, long axis 40°, plus a lower wing on its NW side | 101.6, white middle part 104.5 | 72.4 over road, 76 over own ground | G+16 | roof measured twice (photo, SV) |
| **Octave** (4A) | w852979202 | S-shaped bar 200 m long, 20 to 63 m deep | 102.0 | 72.8 over road | G+16 | roof measured, floors counted on NE |
| **Nova / Novartis** | w558351785 | 107 x 87 m, two NE wings with a 20 m slot | 71.3 | 42 over road, 47 over own ground | G+11 | roof measured, G+11 published, 7 floors counted above the trees |
| **Orwell** | w558276571 | 124 x 122 m, U open to SW | glass 85, canopy 90 | about 57 + 5 over its plaza | G+13 | published + estimated from Knowledge_City_2 |
| **Argus** (the SW twin block; Microsoft, ServiceNow). Name read on its gate pavilion, SV | w793742588 | 107 x 85 m, U open to SW | 98.6 | 78 over own ground | G+18 | SV measured, storey 4.07 |
| **Elixir, NOT IN OSM** (sign "SATTVA ELIXIR"; Hard Rock Cafe, Monastery, clubhouse) | none | gold SE front (-88,570) to (-49,528), 58 m; body behind it to (-87,489) (-130,543) | gold box 61 (S end) to 58 (N end), grey box behind 67 to 69 | 34 to 43 | tall floors, count not readable | SV measured; body raster |
| New block | w1496345306 | 82 x 38 m | about 90 | about 72 | 16 (guess) | raster only, **not seen** |

**OSM outlines sit too far out on the street sides.** Corners found by SV and photo solves (three independent ones for Orwell):
| Wall | Built position | Against OSM |
|---|---|---|
| Orwell SE wing, canopy | W (-186.2,640.1), S (-159.5,662.4), E (-101.1,591.9) | 17 to 19 m further NE at the S corner (3 to 5 panoramas, rays meet within 0.3 m) |
| Orwell NW wing, canopy | W (-267.8,609.4), S (-225.6,644.9) | 18 m further NE at the S corner |
| Argus S wing, SW end | (-325.6,547.4) to (-300.1,569.0) | 6 m further NE (joint solve, builder of the west half) |
| Argus W wing, SW end | (-380.9,502.2) to (-355.3,523.7) | 6 to 9 m further NE (joint solve) |
| JPMorgan SE wall | (-35,510) to (47.5,414) | 4 to 5 m nearer the lane |

```
                    N^        Inorbit Mall Road (runs 129/309) ------------------>  footbridge, Inorbit, cable bridge
   flyover to   \\  EY building (north side of the road)
   Mindspace     \\=======================================================================
              [gate N][portal N]      [Octave exit][cabins] [visitor pav.] [portal O 53 m] [gate O]  trees | signal junction (95,398)
              |  NOVARTIS  |  |          |  OCTAVE NE end  |  gap/drop-off  | JPMORGAN NE end |  road down to Knowledge City Road
   new block  |            |             \\   long bar     \\  plaza strip  \\   long bar     \\  w117508708  | My Home Abhra (cream)
   SW TWIN block           ORWELL (U)     \\ SW head       \\ AMENITY block  \\ SW end
   ------------------- Knowledge City Road (y 19 to 32) ------ rock cliff on the far (SW) side --------------
```

## 2. JPMorgan block (the first tower on the left when you come from Inorbit)
Main bar: S corner (-35,510), E corner (47.5,414), W corner (-55,494), N corner about (25.5,396). Storey 3.9 m, module 1.2 m. One white ledge 0.5 m deep runs round at y 37.4 (SE) to 39.6 (NE).

**SE side, 127 m, on the lane to Knowledge City Road. Metres from the S corner (SV measured):**
| From | To | What |
|---|---|---|
| 0 | 23.6 | light blue reflecting glass; three small dark openings 4.2 m wide, one storey row high, at 3.2 to 7.4 m, tops at y 88, 72, 56 |
| 23.6 | 24.5 | **dark vertical slot** from y 44 to the roof; the ledge steps by 0.5 m here |
| 24.5 | 42.4 | same glass with two **columns of beige-gold panels**, 1 m wide, at 29 and 37 m, one panel per storey |
| 42.4 | 82 | **white panel wall**, rising 2 to 3 m above the glass (y 104.5), cut by five full-height dark glass strips: 43 to 44, 46.4 to 49.4, 54.9 to 58.8, 65.4 to 69.7, 75.5 to 79; a thin dark line at 80 |
| 82 | 127 | blue glass, two gold panel columns at 87.5 and 96; sign "JPMORGAN CHASE & CO." from 104 to 126 m at y 98.5 |
Ground floor: white panels and shop glass; **vehicle tunnel mouth** at 20.4 to 29.7 m, 4.5 m high; above it an orange cafe sign.

**SW end, 25.4 m:** blue glass with **three stacked open terraces** (dark rectangular holes, 7.6 m wide, 5.5 to 6.5 m high) at 5 to 12.6 m from the S corner:
y 86 to 92.5, 70 to 75.5, 54 to 59. In front a white wall with a **scalloped wavy top**, date palms and the **Hard Rock guitar**: a guitar
sign about 9 m tall (7 to 11), leaning left, cream face with black contour lines, red rim, at about (-28,528) (size and place estimated). Set plain letters on it, not the logo.

**NE end, 28.5 m, faces the road.** Flush glass, **24 columns counted** (1.19 m). The dark "slash" is the edge of a slightly out-leaning, paler upper facet: from 3 m right of the E corner at the roof
it runs straight down to a point 17 to 22 m from the E corner at y 58 to 61, then a **horizontal dark edge** goes to the N corner, and a thin dark slot runs down the N edge to the ground.
Left of it plain blue glass `#718ba9`, right of it paler glass `#93a6b5` with grey spandrel bands `#7d88a0`. Below the ledge teal glass; in front of the E half a two-storey dark-green
glass pavilion about 27 m long, 8 m high, with a flat pale roof edge, on a stone wall.
- **NW side:** a lower wing, set back, 4 to 7 storeys below the roof, glass with strong grey spandrel bands. The rest **not seen**.
- Crown 5.8 m of glass above the top storey: 3 short rows, sign band, 1 row. No slab. Sign: white serif capitals about 1.8 m, on NE and SE.
- SE glass by eye: day blue `#365988`, spandrel `#4a6a94`; it mirrors My Home Abhra, lower storeys look teal.

## 3. Octave (the long block with the tenant tower)
Corners (-14,362) (-52,330) (-186,489) (-138,529) (-102,486) (-126,466) (-51,376) (-36,388).
**NE end, 51 m wide, from its E corner (left as seen from the road) to its N corner:**
| Metres from left | What |
|---|---|
| 0 to 14 | blue glass `#8f9bb4` by day, 14 columns of 1.0 m |
| 14 to 15 | **vertical white/cream fin** `#e9e2cf`, 0.9 m wide, stands proud, full height; on its left a dark shadow gap with a small white bracket at each floor |
| 15.5 to 23.5 | **grey metal-panel spine** `#6b6b69` (sampled in warm light), full height, carries the signs |
| 23.5 to 25 | one open top-hung vent per storey, all in one column (14 visible, at 13.4 m above the road and every 3.9 m up) |
| 23.5 to 51 | blue glass, **26 columns** of 1.03 m counted |

Rows: storey 3.9 m = 1.0 m spandrel + 2.9 m vision, only hairline joints. **16 storeys counted between the white ledge and the roof.**
A white horizontal ledge, 0.5 m deep, runs across at 9.2 m above the road; below it recessed darker glass (ground floor plus mezzanine).

- **Tenant boards on the spine, April 2026 (SV), top to bottom:** square board "KNOWLEDGE CITY" at the very top; square board "SATTVA" with four bars about storey 13 to 14; then a stack of boards 7 x 1.4 to 1.8 m:
  AMD, Lloyds Technology Centre, Silicon Labs (white), MathWorks (blue), Blue Yonder, pwc (white), The Executive Centre (blue), OTIS (white), CHUBB (blue), TJX (white, red letters). Plain lettering.

- **SE side of the NE head**, 34.7 m: darker. Vision rows `#344c66` lit teal `#2f8f8c`, spandrels brown-black `#3a3836`; columns 0.95 m; crown rows blue `#466188`.
- **Crown sign "SATTVA"** on that SE side near the roof: white capitals about 1.6 m high, 7.5 m wide, above them four rising bars blue, green, orange, red. Not there in 2020.
- Roof: flat glass parapet about 1 m above the top storey, a plant room and a window-cleaning arm behind it.
- **NW wall from above** (owner's aerial pictures 25 and 26, cameras solved, the two agree within 1.5 m), metres from the N corner: glass to 46.5 with rows of pale strokes at 31 and 40 and SATTVA with four bars at 3 to 12; grey panel wall to 86.7 with dark strips at 59.7 to 64 and 69.5 to 73.4 and columns of small recesses at 51.6 to 56.9 and 76.2 to 81.5, all ending at y 95.5; glass with strokes at 92 and 111; grey pier 114.8 to 119.3, slot 7 m deep with four open terraces, pier 146.2 to 151.6, both piers up to y 104.6; glass with strokes at 156 and 165.5. AMD board on raking steel on the roof, 54.6 to 74, y 104.2 to 110.9, 6 m behind the wall.
- **NW wall (SV from the Novartis gate), from the N corner:** about 55 to 60 m of mirror-smooth blue-white glass with two columns of small beige vents; then a **white panel section** with grey letters "AMD" at its top,
  two tall narrow window strips and beside each a column of small dark square recesses, one per storey; then glass again; then a blank grey pier standing free with a small link balcony. Lengths beyond 60 m estimated.
- Inner courtyard walls and SW head: **not seen**. White panel sections with dark strips are the house style of the long sides (JPMorgan SE, Argus SE, Orwell SE); use that, not endless glass.

## 4. Nova / Novartis
Two flat NE ends, each 35 m: (-100,307)-(-128,284) and (-141,275)-(-166,253), a dark slot 20 m wide between them running 40 m into the block.
- **27 columns counted** on the 35 m of the S wing (1.3 m). Only horizontal joints read from the road: per storey a 1.1 m and a 2.9 m row, pitch 3.97 m. Glass sampled `#586476` in the afternoon frame.
  Joint heights above the road: 41.1 / 40.0 / 37.2 / 36.1 / 33.3 / 32.3 / 29.3 / 28.3 / 25.4 / 24.0 / 21.0 / 20.0 / 17.2.
- The glass box ends at a **soffit 7 m above the road (y 36.4)**; below it a recessed double-height ground floor of clear glass with cream curtains (SV).
- **Roof sign** (SV): "NOVARTIS", dark blue capitals about 2.2 m, standing on the roof edge in the middle of the S wing's NE end. A small flame mark stands before it; leave the mark out.
- SE side of the S wing: a row of blank light grey piers stepping back between dark glass (SV).
- In the slot, near the E corner of the N wing, high up: a projecting **box window** in a white-grey frame, about 5 m wide, over a dark slot.
- Light grey ribbed-metal plant room on the roof of the N wing, about 4 m high, set back. SW: **not seen**.
- **NW wall of the N wing** (SV from the flyover), from the N corner: glass about 20 m, then dark glass bays between **beige-grey concrete-look piers**: a wide one with a column of small square recesses, narrow ones, two big bays of dark glass
  about 20 m each (the first with a column of small grilles), a last wide pier. Sign "SATTVA" (blue letters, four bars) on the roof corner. A long grey plant room behind.
- **Portal** (SV): rust-brown, timber-grained, frame of three openings with square posts, beam about 3 m deep; white slatted gates with brown posts; on the stone wall left of it a white board with the name in **Telugu** letters.

## 5. Orwell (faces Knowledge City Road; gates 7, 8 and 9)
Photo `Knowledge_City_2.jpg` (July 2020) and SV (April 2026). Storey 3.96 to 4.05 m (measured by the builder of the west half).
- **SW ends** (canopy 55 m wide on the NW wing, 35 m on the SE wing): white metal spandrel bands `#c9d3d6` 1.1 m and blue ribbon glass `#2a588a` 2.8 m, columns about 1.4 m. On the NW wing a full-height dark shadow slot splits off a strip near the W corner. 13 rows, then a tall glass ground floor between white panels.
- **Courtyard walls** (SE wall of the NW wing, NW wall of the SE wing): the same bands cut by **full-height light grey piers** 1 m wide, 4.85 m apart, two double windows (4 panes) between them; three double windows only in the 7 m corner bay.
- **Taupe-brown tower on the NW wing's SE wall**, 24.9 to 34.1 m from the canopy's S corner: (-209.5,625.9) to (-204.3,618.3), full height, flush with the canopy edge, 1.8 m proud of the glass. Boards (SV, top to bottom): SATTVA (square, white, four bars), epam, synchrony (dark), STATE STREET (blue), Schrodinger, zoetis, KPMG (blue).
- **Outer SE wall of the SE wing (on the lane), 91.5 m.** SV measured from two panoramas, agreeing to 0.6 m. Metres from the canopy's S corner:

| From | To | What |
|---|---|---|
| 3 | 17.5 | glass with white bands, set back 2 m under the canopy (the recess box at the top hangs over it) |
| 17.5 | 19.5 | dark slot |
| 19.5 | 74.6 | **flat cream panels, flush with the canopy edge**, with the strips below |
| 23, 31, 62.1, 69.2 | each +1.2 | grey ribbed strips |
| 27.8, 34.5, 59, 65.4 | each +1.2 | slot windows, one dark pane per storey, cream or white between |
| 36.9 | 39.1 | unbroken dark glass strip |
| 44.2 | 48.8 | windows 3 panes wide with white spandrels |
| 55.2 | 57.4 | windows with white spandrels |
| 36.5 and 58 | | thin fins, full height, standing proud |
| 77 | 89 | glass with white bands, set back |

  The NW wall of the NW wing has the same cream panels with a taupe pier at the W corner.
- **Recess**: storeys 4 and 5 from the top are cut back about 2 m at the S corner behind clear square-paned glass; three storeys hang over it as a box with a thin dark soffit.
- **Top**: open terrace storey, 5 m, light square posts and beams (a pergola you see the sky through), under a **thin flat slab** that oversails about 3 m.
- **Sign "SATTVA"** on the SW canopy edge of the NW wing: letters 2.7 m high, silver-grey, 27.0 to 38.4 m from the S corner, four bars (red, orange, green, blue) at 38.8 to 40.6. The lattice KNOWLEDGE CITY roof sign of 2020 is **gone** in April 2026.
- Rear wing joins both: glass with white bands, about 9 rows seen above white saucer canopies in the court.
- Tenants: Microsoft, KPMG, ServiceNow, Synchrony, EPAM, HPE. Ground floor: Tesla (-227,581), HDFC Bank, Narumi and Tales of Telugu (-173,651).

## 6. Argus, the SW twin block (w793742588)
Two wings end on Knowledge City Road, 33.5 m wide each (corners in section 1). Module 1.2 m, storey 4.07 m, glass top y 98.6, a 3 m glass parapet above 10 storeys over the gap.
- **S wing, SW end, from its W corner:** 16 columns of blue glass (0 to 20 m), a **pale grey strip** 3 m wide, set back 1 m, two panes wide, full height (20 to 23.2 m), then 9 to 10 columns.
  On the first part a **one-storey open gap**: soffit y 55, white ledge y 52.8, dark behind. Rows: spandrel 1.0, vision 3.07.
- **W wing, SW end:** the same with the gap high up at y 72.6, on the part SE of the strip; it turns the corner and runs along the whole courtyard wall.
- **Outer SE wall of the S wing, about 87 m** (grazing view, ±2 m), metres from the S corner: dark strips at 8, 15, 18 to 19.5, 22 to 25 (slot windows), 30.5 to 35, 38 to 40, 44 to 48, 54 to 57 (slot windows), 58 to 62, 65 to 68; cream-white panels between; glass corner at the far end. Outer NW wall of the W wing: same rhythm, light grey fins, not measured. Courtyard walls and rear wing: dark blue glass, the rear with a gap lower down.
- Flat top, a window-cleaning arm on the S wing.
- Forecourt: at least four **saucer canopies**, dark steel lattice trumpets with translucent skins, 8 to 10 m high (estimated), on V legs.

## 6a. New block (w1496345306; Opel by elimination)
Finished. Seen from the flyover at (-216,141), SV, 260 to 300 m away. Glass top y 91, about 72 m over its ground.
- **NE face**: blue glass between full-height grey piers; metres from the N corner: a wide grey pier 0 to 6 (top y 93), piers 1.5 m wide at 12, 23, 34.5, 46.5, then a plainer glass part set back to about 65.
  Between the last two piers two open terraces, y 72 to 75 and 59.5 to 62.5.
- **NW end**: plain dark blue glass, two signs near the top, the second "SATTVA". Steel pergola frames on the roof. SW and SE sides **not seen**.

## 6b. Elixir (club and restaurants; gate 6)
Long side to the lane. **A box of gold mirror glass** (by eye `#b9a55a` in sun, darker olive in shade) hangs over an open double-height ground floor.
- Front (-88,570) to (-49,528). Bottom edge y 36.5, about 10 m over the lane; top y 61 at the S end falling to 58 at the N end; at the N end the wall leans outwards going up.
- Square panes about 1.5 m, hairline joints, and over them **dark bronze ribs crossing at odd angles** (about four long rising ones and six steep ones; no repeat). Sign "SATTVA ELIXIR" white with four bars, top right.
- Ground floor: round light-grey columns 1.2 m, about 9 m high, dark glass, terraces with plants.
- Behind and N of it a **silver-grey woven-metal box**, blank, roof y 67 to 69.
- In front: 7 to 8 Terminalia mantaly 7 to 8 m high with flat yellow-green tiers.

## 7. The front on Inorbit Mall Road, riding from the signal to the flyover (left side)
| Place | What stands there | Evidence |
|---|---|---|
| (95,398) to (45,395) | Dense copperpod, rain tree and shrubs behind a black fence on a low wall; ground floor of JPMorgan hidden | seen 2020, 2023 |
| (34,385) to (-7,351) | **Octave portal**: rust-red folded frame, **53 m long, parallel to the road**, top 9.3 m above the road, beam face about 2.5 m deep, `#34201a` in shade, end walls `#bd7850` in low sun (paint about `#a9552f`, estimated), each about 3 m wide and leaning inwards at the foot; two rows of round grey concrete columns, 0.9 m | measured by intersecting frames 156, 157, 159 |
| about (22,366) | Gate O (entry): red-brick guard cabin with a thin white flat roof 6 x 4 m, white picket fence 1.6 m, chains and orange cones, board "ENTRY ONLY" in Telugu, Hindi, English; black/blue and green twin bins | seen 2020 |
| (-12,345) | "VISITOR'S CENTRE": glass pavilion about 12 x 5 x 3.5 m, pale frame, grey blind panels | seen 2020 |
| (-25,330) to (-60,300) | Grey rough-stone wall 1.2 m with white steel railing between white posts; in front a sloping bed of yellow-green duranta, croton and low hedge; **topiary "cloud" trees** (ficus, 2.5 to 3 m), frangipani with white flowers, African tulip trees 8 to 10 m with orange flowers | seen 2020 |
| about (-55,307) | "OCTAVE EXIT" black board; two long guard cabins, terracotta base, thin white roofs with 1.5 m overhang | seen 2020 |
| about (-105,278) | **Novartis portal**, same rust-red frame, about 25 m long, about 10 m high; cabin; orange-red board "Associate Entry" | seen 2020, size estimated |
| (-150,235) on | row of dark round trees, blue site hoarding (2020), the flyover ramp rises | seen 2020 |

Bed and footpath: green/white kerb, 2 m footpath of red and grey stripes, then the beds. Boundary to the kerb about 8 to 12 m (estimated).

**Changes seen in April 2026 (SV), Inorbit Mall Road:** the pavilion is now lettered "OCTAVE" (white slanted capitals). On the stone wall N of it stand free white letters on thin posts, "SATTVA" small with four bars over "KNOWLEDGE CITY".
A **red slatted leaning pylon "2"** marks the gate. In front of JPMorgan, left of the portal, **about ten big Bismarck palms** stand in a row on a terrace behind a 1.5 m rubble wall, then ball topiary along the glass pavilion. The Octave pavilion is a long low glass strip (about 25 to 30 m, 3.5 m high) with a stone wall and hedge beside it. NW of the gate, in front of Novartis, about ten dense green trees 8 to 9 m high stand behind the rubble wall.
Every 50 m of the roads round the campus: `../corridor-knowledge.md`. NW of the Novartis gate the rubble wall (2 m) carries **dark-red letters "KNOWLEDGE CITY"**; clipped balls and a hedge in front, then a wide red/grey footpath, green/white kerb.
The portals look **rust-brown, timber-grained** rather than red. The Novartis portal stands on the campus side of the lay-by with wood-clad posts, white picket gates, booms, an araucaria and a frangipani on the island.

## 7b. Gates, all with a leaning slatted pylon about 4 m high carrying the number (SV)
| Gate | Place | Pylon | What |
|---|---|---|---|
| 2 | Inorbit Mall Road, about (-55,307) | red | Octave exit |
| 5 or none read | (0,500) | blue one further NE | ramp and tunnel under JPMorgan, black/white slat gate, flat dark cabin, "NO ENTRY" boards |
| 6 | (-52,570) | green | Elixir, thin flat canopy, hanging board "ELIXIR" |
| 7 | (-98,612) | orange | flat bronze-grey portal about 25 m, two pairs of square posts, cabin, big silver date palm |
| 8 | (-180,705), corner of the lane | red | portal of taupe-bronze panels about 30 m, stone end walls 8 m high, cabin; ORWELL pavilion |
| 9 | (-292,618) | blue | basement exit in a concrete frame, "EXIT ONLY" |
| 10 and 11 | (-318,606), (-335,592) | green, orange | Argus: long flat portal, taupe end walls, cabin; beside it a **stepped water wall** of black and grey granite 12 m wide with cloud-pruned trees and a white lattice screen |
| not read | (-405,515) | red, further on | T-Hub side: basement ramp under a concrete louvre deck, red/white boom, transformer gantry |
Letters on Knowledge City Road: "SATTVA KNOWLEDGE CITY" on posts beside the ARGUS pavilion (dark-green glass 12 x 5 m with green, red, blue and orange bars) at (-335,580); "KNOWLEDGE CITY" on the hedge at (-240,660); a white slatted frame with blue letters "ORWELL" at (-205,683).

## 8. Middle of the campus
- Drop-offs and the bus stop are covered by "Clouds", thin free-form canopies between the buildings; water bodies; a spine road and connecting bridges tie both halves (Sattva page). Shapes **not seen**.
- A user panorama at (-75,470), at night: paved court with lawn strips and black planters, violet light on a curved canopy roof on one side, lit shop fronts on both sides (SV).
- Google footprints show a slim roof 75 x 11 m on (-97,485) (-86,489) (-45,440) (-52,434) in the lane between Octave and JPMorgan, raster height 8 to 26 m: covered retail street (guess).
- A fountain and a big screen (cricket evenings) stand in the public plaza (Telangana Today). Position not found; put them in the lane between Octave, JPMorgan and the amenity block near (-75,470) `guess`.
- Open to the public at the ground floor: Whisky Samba (-27,371), Toscano (-57,381), Cream Centre (-83,446), Third Wave Coffee (-67,491), Hard Rock Cafe (-43,524), Underdoggs (-36,517),
  Monastery (-82,565), Raasta (-136,473), The Quorum / District150 (-113,404 to -123,483), Tevar (-360,520), Haldiram's, Karachi Bakery, Burma Burma, Flurys, Subko, Manam. Positions from Overture places, ±30 m.
- Planting: long parallel beds "like horizontal lines", 15 tree and 35 shrub species, 5.4 acres (Naveen Associates).

## 9. Road between the campus and the north side (section at the footbridge, looking 309°)
| From left | Width | Note |
|---|---|---|
| Footpath, red/grey striped tiles | 2.0 to 2.5 | green/white kerb 0.15 to 0.2 high |
| Carriageway NW-bound | 13.5 | 3 lanes of 3.5 with dashed lines, white edge lines, 2 m strip on the left where vehicles stop |
| Median | 3.3 | rough grey stone-block wall 0.6 high, green/white coping, amber reflectors every 10 m, clipped hedge 0.8, Bismarck palms; double-arm lamps about every 25 m, 9.5 m high |
| Carriageway SE-bound (to the bridge) | 8.6 | 2 lanes and a parking or queue strip |
| Footpath | 2.0 | red/grey, then trees and fence |

Measured on a ground projection of the 2023 photo and frame 163, ±10 %; OSM ways w310895560 and w1310173483 (tagged 2 lanes each).
Lamp: round grey pole, two curved arms, two small folded triangles under the arms and a **white bow-tie wing** 1.5 m below; footpath lamps have one arm.
Signal junction at (95,398) with zebra and gantry. Footbridge: blue tube lattice, (174,481)-(196,453).

## 10. Night
Facades are washed from below with **white** light (Color Kinetics eW Reach, "ground plus 15 storied towers", showcase page). No night photo of this front was found.
Assume office floors 40 % lit, neutral white, SATTVA and JPMorgan signs lit, portals grazed warm `guess`.
The often seen night pictures with two SATTVA signs show **Sattva Knowledge Park at (-414,780)**, not this campus.

Which storeys are lit in the model is a `guess`; the shares come from 41 storeys of glass towers in this quarter counted by eye on two night photos of unknown hour (`HCLTech_T_Works_Sattva_Towers...`, `Hyderabad_Hi_Tech_City_Skyline_at_Night...`): 17 lit from end to end, 13 in part or dim, 11 dark.

### Guesses in the model, added on 2026-12-24
Portal colour: sheet `#866347`, soffit `#6c422e`, set so that the picture in the game comes near the red to green ratio of the 2020 frames (1.5 to 1.66: (140,91,68) and (174,105,66) on the end wall, (55,36,30) on the soffit in shade) and the "rust-brown" of April 2026. Height of each tenant board, and that the stack begins where it did in 2020.
Which way the OCTAVE pavilion grew and where the word stands on it. Size and exact place of the letters over the stone wall. Depth of the terrace before JPMorgan, spacing (3.5 m) and height of its ten palms. Places of the amber studs on the median.
Corrected: the six dense trees once planted before JPMorgan were wrong; frames 154 to 156 show only low shrubs there. The dense trees of the table in chapter 9 stand south-east of the lane mouth. The median's stone wall stands on both sides (frames 111, 114, 117).
JPMorgan's end wall: frame 154 (2020) shows three open sashes in one column, the photo of 2023 none; the model draws the column of sashes shut, only their joints show. guess: that every storey has one.
Portal sheet: frames 154, 156 and 158 show an upright grain and at most faint upright seams, no level ones; the roof plate is pale grey in the aerial of August 2026. guess: distance of the seams (1.3 m on the end walls, 2.4 m on the soffit). Portal N keeps its level joints. guess: size of the pit round the big tree at gate O (1.3 m square).
The big tree in the mouth of gate O (frame 157, about 10 m high and wide) has tiers of level branches with whorls of large drooping leaves, so it is no neem; guess: Alstonia scholaris or, by the level limbs and the whorls, more likely Terminalia catappa. In the game it is a thinned `peepal`, whose crown (9.4 m wide, airy) comes nearest to the frames; the alstonia model is a narrow dark column.
Portal colour, second look: end wall (193,122,80) in the sun and (109,69,50) in shade, soffit (54,34,28) and (55,30,25), frames 157 and 158; sheet `#8a6043`, soffit `#67462f`.

### The corner at the way in and the median, measured on 2026-12-24
Camera fit of frames 157, 158 and 159 (one lens for all: focal length 1102 px, barrel distortion 0.031) on the corners of Octave and both portals; the kerb feet then land within 5 cm of the ground heights. Cameras in the road frame (a along the
road to the north-west, c into the campus, origin (38, 358)): (-31.0,-5.1), (-11.2,-4.9), (0.4,-3.4). From it come the paved strip along the asphalt (a 16 to 35), its front kerb 0.33 m and back wall 0.57 m, the brick pier at (28.25,17.1), the white rail from (35.6,13.4) to (36.55,10.2),
the two white frames 2.05 m high at a 33.6 to 36.2, the grey fences, both planters, the pickets, the four cloud-pruned ficus at (4.1,18.6), (10.2,18.3), (11.4,17) and (20.9,17), the golden duranta at (37,15.9), the cones, both pairs of bins and the two black boards.
Places along the view of one frame alone are good to about 1 m, all others to 0.2 m.
Mouth of the way in: path tip at (-9.6,5.5), bed corner at (-6.6,9.2); the baked ground has 7 m more asphalt to the left (asked for).
The big tree in the mouth: bearings of frames 155, 156 (each fitted on Octave and portal O, 1 to 4 px) and 157 cross at a 2.3, c 5.6, in line with the end of the kerb (0.4 m among themselves; with the median held they cross at a 5, c 6.4, so +-1.5 m over all); top 9.6 m, crown 4.9 m to the road side and 4.4 m to the campus side; it stood 1.9 m off before. For now it stands at a 2.5, c 6.3 (32.1, 361.3) with its pit, 0.7 m from the measured place (32.7, 360.9): there the trunk reached 0.11 m into the lane of the baked road line (13.5 m wide), whose mouth is about 7 m too wide. When the ground gets the right mouth, put tree and pit back to a 2.3, c 5.6.
Campus side of the road before the way in, frames 154, 156 and 157, each camera fitted on Octave and portal O with the foot of the median wall held at c -7.93 (2 to 5 px; places +-0.8 m): foot of the kerb (a,c): (-65,5.6), (-61,4.9), then the **mouth of a side lane** with signals, its far corner in white-painted concrete (-52,7.2) to (-46,6.3) with a signal pole,
kerb on along (-43.6,4.3), (-35.5,3.6), (-27,3.2), (-16,4.7), (-10,5.0). Asphalt from wall foot to kerb foot: 13.3 m at a -65, 11.3 to 11.5 m between a -36 and -27, 12.9 m at a -10. Kerb and plain pale footpath 2 to 2.5 m together, then red earth. The baked ground has a straight kerb at c 5.5 and no lane mouth yet.
Without the median as a constraint the same frames put the median at c -9.1 and everything 0.7 to 1.2 m nearer to the road: mapped median and mapped Octave are about 1 m closer to each other than in the pictures.
Past the way in (a 40 to 75) frames 161 and 162 show the kerb at about c 2 to 4, three lanes of 3.5 m (weak fit, +-1.5 m); the baked ground has asphalt to c 8 there.
Bed a -45 to -9: golden duranta (yellow-green (98,85,30) beside asphalt (102,88,78) in low sun) 1.5 to 1.8 m high in a dense band at c 10 to 11.5, a row of thin upright stems 0.6 to 0.75 m before it, low green cover at the path at a -15 to -8, two dark bushes 2.1 to 2.4 m behind.
Median: stone wall in two courses with a painted cap; on frame 159 stone and green measure 0.6 and 0.15 of the grey paint. It also stands from the pier of the blue footbridge (a -162) to the palm at the signals (a -98), frames 148 to 153, with a white pier on the campus side at a -119;
hedge inside it up to there, sparse low shrubs after it. guess: that its south-western side is alike there; both ends +-4 m. Between a -88 and -62 the real median has an opening with signals; the map has none.
Trees behind the pavilion: 8 to 10.8 m, from their tops in frames 159 to 162.
Plants are entries in `data/dossier/clear/knowledge-city.json` (`lift` = height of the foot above the baked ground, for planters). guess: single species and places inside the beds; the red crotons are `potcroton` sunk by the height of its pot; flowers west of a -98.

## 11. North side of the road, opposite the campus (belongs to the towers agent)
w1496345307, CapitaLand ITPH Block A (EY), 180 x 50 m, roof y about 92 (63 m over the road; raster 67). SE end: **16 glass columns, 7.5 m brown-grey louvre strip `#535a6c` with "EY" (yellow beam), 17 glass columns** of about 1.3 m;
glass `#3e608e`; storey about 3.85 m; from the roof: 4 storeys, a dark open terrace 1.5 storeys high, 2 storeys, second open terrace, glass. "CapitaLand" white at the top left. SW side: paler glass `#838ea2`, large shifted panels
outlined by dark L-shaped frames, scattered open vents, terracotta louvres at the foot. Black thin roof edge. West of it Pioneer Towers: white, grey and sky-blue horizontal stripes, a curved roof hood.

## Top 8 things that make it recognisable
1. Octave's grey spine with the white fin and the stack of white tenant signs.
2. The JPMorgan end with the slanted dark slash and white serif letters.
3. The 53 m rust-red portal at the gate, with the leaning end wall.
4. Smooth blue glass towers of equal height (about 73 m over the road) side by side, stepping down to Novartis.
5. SATTVA sign with four coloured bars.
6. On Knowledge City Road: Elixir's gold glass box with crossing ribs and the giant Hard Rock guitar; Orwell's white bands under a floating roof slab.
7. Stone wall, white railing, cloud-pruned trees and yellow-green beds along the footpath.
8. Median with stone wall, green/white coping, Bismarck palms and bow-tie lamps.

## Not known
Courtyard walls of Octave and JPMorgan, Novartis SW side; SW and SE sides of the new block w1496345306 (its name Opel is by elimination, not proven); exact place of fountain and screen; night look of the front; number of floors in Elixir.

## Aerial pictures of 2026 (docs/research/apple-views.md 01, 02, 16; looked at for facts, solved cameras, +-1.5 m)
- JPMorgan has one height all round (101.6). Its court side was wrongly a low wing before. Outline in the facts file, `ring`.
- Outlines v0c2a321d06, v4c0692ecc9, g-46_427 and v5c027fab8a of the height raster are the white canopy of triangles over the court (y 35), not buildings. v8507c5f03b lies in the open court: spill between two towers. g-94_533 is Elixir.
- v6932a06b6d is Elixir's grey lift tower: real, corners (-73.1,503.3) (-67.1,497) (-59.7,503.3) (-66.1,510), top y 65 (41 m, not 29). Still to be modelled, see docs/handover/knowledge-city.md. v09122a7142 was not looked at.
- Elixir's roof is an open terrace at y 56 to 59, not a silver box up to 68. guess: the "silver box" seen from the road is the lift tower with the walls beside it.
