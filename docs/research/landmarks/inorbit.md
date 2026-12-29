# Inorbit Mall Cyberabad (`inorbit`)

K Raheja mall, opened 2009, architect P. G. Patki & Associates. OSM way 68871414. Facts with grades: `inorbit.json`.
Photos: `data/raw/photos/inorbit/` (16), aerials in `cable-bridge/`, lake panorama in `durgam-lake/`.
Grades: **M** measured (map, published) · **C** counted · **E** estimated from photos · **G** guess.

**Build the building as it is now (2025-26), not the 2020 one.** Until about 2020 the lake side was open, yellow, with a lawn. It is now a flat
copper-coloured screen with a big LED wall, and an office block stands on the north half.

## 1. Plan
Long axis heads 17° (S end to N end). Oriented box 232 x 87 m, 16,391 m² (M, OSM). Heights are "above bridge road" (u); roof solve ±3.7 m, differences ±1 m.

```
                 N  (office drop-off, P3 parking)
        (387,270)______________(464,293)
          /  OFFICE BLOCK   NE /|<- LED wall 24.6 m
 service /   59 x 71 m        / |<- blue "Inorbit" sign
 lane,  /    7 floors on roof/  |
 docks /--------------------/   |  E wall: FLAT, 174 m, copper + white + grey
 (350,430)  big beige dome  :   |  (OSM shows a bay here from (445,368) to (419,461);
      /     (347,373)       :   |   it is now closed by the screen, ~1,410 m² more)
     /   small dome         : __|(419,461)
 cylinder  ENTRANCE   CENTRO wing
 (329,490) (375,476)   (411,478)
        S  forecourt, "Inorbit" pylon sign, main road
```
| Corner / part | local x, z | grade |
|---|---|---|
| NE, NW corners | (464,293), (387,270) | M; the solve hits NE within 7 px |
| E wall | straight from (464,293) to (419,461) | E: both ends match OSM corners within 1 m in aer2 |
| Cylinder centre | (329,490) | E ±3 m |
| Entrance recess and Telugu sign | (375,476) | E ±5 m |
| Office block corners | SE (422,351), NE (444,283), SW (363,333), NW (385,265) | E ±3 m |
| Loading dock | (350,430) | photo GPS |

## 2. Heights
| Part | Value | Grade |
|---|---|---|
| Mall roof | u 28.5: about 25 m above the S forecourt, 30-34 m above the back lane on the lake side (site falls ~10-14 m to the lake) | E |
| Office block | roof u 58.5, 30 m above the mall roof, **7 floors** of ~4.2 m | E / C |
| Levels | 5 above ground + 3 basements | M (student case study with floor plans; not an official source) |
| Copper zone | 16.2 m tall: 4 rows of 3.9-4.0 m | C rows, E size |
| White band under it | 7.9 m | E |
| Grey base | white band down to the ground, 6-10 m | E |

## 3. Facades
### East, facing the lake (best seen from the bridge and the east bank). `inorbit_mall_from_other_side_of_durgam_cheruvu.jpg`, 2025-01-06
Measured from the S end (0 m) to the N end (174 m):
| Zone | From-to (m) | What |
|---|---|---|
| Copper folded screen | 0-150 | 4 rows. **Pitch 2.2 m, about 68 modules** (C). Each module: two folded fins leave a white diamond gap 1.2 m wide; upper half of each fin light copper, lower half dark brown; white ball at each joint. Row 1 is a parapet with sky or roof behind it |
| Window group A | 1-16 | 3 storeys (one more than the screen is deep), 2 bays of 7.4 m, glass balustrades; replaces rows 2-4 |
| Middle opening | 31-69 upper, 37-63 lower | upper floor 5 bays: open roof garden with palms, shrubs, tables; lower floor 3 bays of 7.6 m, restaurant with pull-down screens |
| Window group B | 83-99 | 3 storeys, 2 bays |
| Sign | 111-139 | **"Inorbit"**, yellow letters, orange and purple ring logo at the left, on blue `#1f4fa3`, 28.5 x 6.8 m, over rows 2-3 (use plain lettering, no logo) |
| LED wall | 150-174 | 24.6 x 15.7 m, dark grey `#465265` when off, bright adverts at night, stands slightly proud |
| White band | 0-174 | plain, thin grey lines drawing a net of 6.2 m triangles |
| Grey base | 0-174 | `#828993` in full sun, darker (`#757b84`) in the owner's pictures; openings see section 5 |

### South, facing the main road. `inorbit_mall_hyderabad_55908.jpg`, `_54057`, `inorbit_mall_hyderabad.jpg`, 2025-11
From W to E: **white cylinder**, ~9 m across, ~25 m tall, slightly wider at the foot, gold panelled drum on top with a projecting rim, grey glazed ring at the foot;
**long convex blank wall**, white with thin horizontal joints, roof edge falling to the right in view, steel frame and green netting of a rooftop sports court above;
wall signs in two rows: red "SMART BAZAAR", black "Shoppers Stop" (Telugu above English), taupe "Lifestyle", black "home...", with 2 x 2 blocks of square posters under them on spotlights;
**entrance**: concave recess, sloping grey roof canopy, blue Telugu sign (ఇనార్బిట్, white letters), dark glazing with ~6 bays below;
**white curved wing** with 4 storeys of ribbon windows, ~8 panes each, "CENTRO" on the side that faces the lake.
- Foreground: tall blue pylon sign, ~12 m (E), vertical yellow "Inorbit", ring panel at its foot; clipped hedges and ball shrubs; red-brown gate piers with black fence; peepal tree.
- August 2026 aerials show scaffolding and green net over the middle of the convex wall: new cladding is on the way, final look not known. Build the 2025 state.
- Shop names on walls: the project rule asks for invented small brands; keep panel sizes and colours.

### West, service lane. `_87797`, `_38445`, `_16513`, 2025-11
Rough grey plaster `#4d515c` to about one third up with banks of white louvres, off-white above; four continuous concrete ledges ~1.2 m deep on brackets; black and yellow roof rail;
3-bay loading dock (yellow bumper, teal hoarding "GREEN HOUSE"); two-wheeler park entry with delivery bikes in front; boom barrier; red and blue cones; footpath of yellow and grey tactile tiles, low brown wall and trees on the other side.
Farther N an orange timber-soffit band of the office block sticks out.

### North, office entrance. `_82158`, 2025-11
Two tall grey stair towers, each with a single column of small square windows; between them 7 storeys of open balconies with glass rails and orange-brown timber soffits, over a blank cream wall;
wide flat black canopy, dark stone base; blue glass and brown louvre bands behind. Signs "VIAPLUS", "INDIQUBE" (Telugu above). Stepped planters, red cordyline, frangipani, black totem "OFFICE DROP OFF / P3 PARKING".

### Office block, E face
Blue-grey curtain wall, 7 floors, ~43 panes across; four shallow boxes push out in two pairs, each with a dark slot balcony; roof garden; "Intouch" sign top right, green mark; grey stair tower at the N end 5 m higher.

## 4. Colours (sRGB)
| Part | Hex |
|---|---|
| Copper light / dark | `#d69c6b` / `#5a3a2d` |
| White render, sun | `#e8e7e2` |
| White cylinder and S wall | `#e4e7e9` |
| Grey base E / W | `#828993` / `#4d515c` |
| N towers / recess | `#949292` / `#b2afa7` |
| Timber soffit | `#8a5a38` (E by eye, sampled `#61422b` in shade) |
| Beige domes | `#cdbda4` (E by eye) |
| Sign yellow | `#eebd43` |

## 5. Roof
Built on 25 December 2026 in `src/landmarks/inorbit/roof.ts` from the owner's aerials 03, 04 and 07 (three solved cameras, places agree within about 2 m; heights by eye against the parapet, so estimated):
half-lens metal roof about 29 x 76 m with a skirt and a blue duct on its south-west side, two raised solar roofs, solar rows, four long chillers, blue tanks, sheds, brown oval terrace behind the offices, sports court 31 x 17 m. Colours are read by eye.
Porch at the main doors: 3 cm over the ground, level before the three doors, falling 0.6 m to the wing's corner with the ground (guess: no photo shows that corner close up).
Big shallow **beige metal dome**, ~45 m across, centre (347,373), and a small beige disc ~20 m across in front of it, over the entrance; solar panels around both; fenced sports court behind the convex wall; plant and dishes at the E edge.

### From the owner's picture 30 (east side, 25 December 2026), with 04 and the lake photo beside it
- Picture 30 is stored with 256 colours, so its colours mislead: the scales look golden and the sign's field nearly black. Picture 04 (full colour, same flight) and the lake photo show copper and navy blue. Shapes and places agree in all three.
- One scale: light triangle on each side of the crease (tip 0.53 m beside it, 1.55 m down), below it a dark shield with a sharp point at the top, a small facet over every white gap. Gap 1.1 m wide, ends 3.4 m down.
- The big roof is a shell, low (1 m over the deck) along its straight east edge, 7.8 m high along the round west edge, falling to 2 m at both tips. West edge measured in 03 and 04 together (rays 0.0 to 0.4 m apart).
- Solar roofs: north one e 39.5 to 71, s 85 to 103; south one e 52 to 72, s 108 to 151, with a grey ribbed roof of the same height west of it (office axes).
- Car park openings: four groups of three (2.1, 4.2, 2.2 m wide, 10.85 m apart) from 115 m north of the south corner; under them long ones at ground level (three built; what the houses in front hide is a guess).
- Offices: the middle bay of the east face lies back above a planted ledge 20 m below the roof; roof garden with lawns, pale paths and a terracotta strip along the edge.
- CENTRO board on the second storey of the round wing. OpenStreetMap does not map that shop in this mall. The offices' boards read Vertafore and Intouch in the pictures, and picture 30 names Planful here; the model carries these names in plain lettering since the owner wants real names (25 December 2026). Which board is Planful's is a guess.

## 6. Night (`cable-bridge/durgam_cheruvu_cable_bridge.jpg`, dusk 2026-01-26)
Rows of single warm white lamps on every copper module (4 dotted lines the whole length), sign lit white and violet-pink, LED wall almost white and the brightest thing on the shore, yellow glow from the restaurant floor. Its long reflection reaches across the lake.

## 7. Around it
- Lake side: back lane, then a row of 4-6 storey buildings (Varma Steels roof sign, A&A LakeFront, white flats, La Palazzo 746947572, Ratnadeep 754163943) between mall and Durgam Cheruvu Road.
- SE: **"SANALI" tower** (747204274, solve puts its NE roof peak at (478,516), u 57): grey stone wedge walls with diagonal blue glass stripe; yellow retaining wall beside it.
- S: iLabs Centre (white bands), across the forecourt. SW across the road: ITC Kohenur, My Home/Sattva towers. W: Mindspace campus lane.

**Riding past (main road, eastbound):** mall is on your left behind trees and a green-white kerb for ~150 m; you see the cylinder and the convex sign wall, then the ticket booth and the turning.
From the bridge (westbound) the copper wall and LED screen sit above the shoreline trees to the right.

## Top 8 things that make it recognisable
1. Copper folded-diamond screen, 150 m long.
2. Giant blue "Inorbit" sign with yellow letters, and the LED wall next to it.
3. White cylinder tower with a gold drum.
4. White convex wall full of brand panels.
5. Blue glass office block standing on the north half.
6. White band and grey base like a plinth, high above the lake.
7. Beige domes seen from the bridge and the air.
8. Blue vertical pylon sign and the Telugu sign over the entrance.

## Not known
- What the south wall will look like after the 2026 works.
- Entrance doors close up; forecourt levels (terrain model reads 26 m here, my solve gives ~20 m for the forecourt in the same datum).
- Official roof height or drawings; the student study's areas do not add up cleanly.
- W facade ledge count north of the dock; anything on the N third of the W side above the lane.
