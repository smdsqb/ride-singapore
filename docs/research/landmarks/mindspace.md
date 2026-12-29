# Raheja Mindspace campus (`mindspace`)

K Raheja / Mindspace REIT office park, 97.2 acres, 13.8 M sq ft, 2005 to now. Facts with grades: `mindspace.json`. Written 2026-12-24, first usable version.
The big junction outside the gate, the skywalk and both circles are measured in `mindspace-junction.md`; the hotel at the north gate is `westin.md`.
Local metres (x east, z south, origin 17.4380, 78.3830); **y = metres above 560 m asl**. "Faces 214" = compass direction of the wall's outward normal.
Grades: **M** measured (map, laser, two-view solve, published) · **C** counted on a picture · **E** estimated · **G** guess. **A number without a grade is E.**
Evidence: 14 CC0 photos of 8 Nov 2025 (`data/raw/photos/mindspace-junction/`, `street/`, `towers-raidurg/`), KartaView 2020, REIT valuation reports and
April 2026 results, and street panoramas **looked at only** (Aug 2013 inside the park, Jan 2025 at the circles, Apr and Oct 2026 on the main inner road).

**Build the park of December 2026, not the map's.** OSM still shows Buildings 1A, 1B, 7 and 8 of 2009. They are gone.

| New since 2023 | State in Dec 2026 | Where |
|---|---|---|
| **Building 8** (replaces 7 and 8, imploded 23 Sep 2023) | full height, glass on most sides, bare white parking decks, hoarding, tower crane; handover early 2027 | w89898428 + w89898429 |
| **Building 1** (replaces 1A, 1B) | finished outside, occupancy certificate received | w122449734 + w122449736 |
| **The Pearl Club** (experience centre), 129,439 sq ft | finished | **w1496345303 (-265,-519)**, west of the Westin. This is NOT Building 18 |
| **Building 18** (hotel, 0.5 M sq ft) | deep rock pit with first footings, white sheet hoarding | **S of the entry road, about (-565,-274)**, between gate and main junction |
| **Building 22** = The Westin Hyderabad HITEC City, 168 rooms, 2023 | open | `g-75_72` (-67,73), triangle beside Building 14 |

## 1. Plan
```
 N                    [2B]   [2A]     [ NEW 1 ]         Colruyt Rd, lanes of Madhapur
                     [3B][3A]   \  football turf  [21]
  TCS Deccan Park     [ 4 ]      )  PEARL CLUB crescent   [WESTIN]
  (round, west)     [5B] [5A]   ((N CIRCLE, 6 silver feathers))====== gate N, Vittal Rao Nagar
 junction   GATE    [ 6 ]    //          [    9    ]
  ====>[|]====== ((S CIRCLE, 4 pylons)) [ NEW 8 ]   \
     [18 pit]  JVP  MINDSPACE SOCIAL  \\               \ rock and wood
             SoftSol, Cyient ...        \\==[10]==[11]==[12A]==[12B]==garden==[12C]==[12D]  loop end
                                         ==skywalk==   [22][14]  [ 20 ]            Inorbit behind
```
Inner road: dual carriageway, right of way 36 m (published). Entry from the main junction heads 113, S circle (-391,-246), then SE (128) to the crossing with the Inorbit link road at (-262,-125), past 10, 11, 22, 14, 20, 12C, loop at (405,230). From the S circle a second leg heads 31 to the N circle (-281,-430), which sends one leg N past Pearl Club to 2, 3, 1 and one leg E (98) between Westin and 9 to the N gate at (-105,-427).
Ground falls from y 31 at the gate to 27 at the S circle, 20 at the N circle, 15 at the N gate; 24 at Building 11, 30 at 14, 9 to 22 under 12D.

## 2. Buildings
Storeys: published in the REIT valuation report 2023 (Annexure 3), checked by eye where "C". Height = ground to parapet. Laser and raster heights from `data/survey/building_heights.json`. The JSON gives the survey value above mean ground; raster values here are up to 4 m larger because they count from the lowest corner of the sloping site. M raster means ±5 to 12 m.

| No. | OSM | Storeys | Height m | Skin | Signs seen (plain letters) |
|---|---|---|---|---|---|
| 1 new | w122449734+6 | not published, about 21 (C ±1: 6 to 7 open levels + 14 to 15 glass storeys) | **100, range 92 to 108, roof y 112** (E) | reflective grey-blue glass in stepped overhanging boxes, white louvred terrace bands, open white parking decks below | none seen |
| 2A | w116078983 | stilt + 10 (M) | 39 (M raster) | today charcoal and dark green front, stepped glass volume, white side walls (pictures 17, 18); in 2013 pink-grey panels with a curved bay | "food republic" (2013) |
| 2B | w116078985 | G + 9 (M, **C 10 rows**) | 42 (E: 10 x 4.2; the raster says 54) | twin of 2A | - |
| 3A | w122449732 | G + 4 (M) | 24 (M raster) | long concave blue glass front on the road side | - |
| 3B | w297095564 | G + 6 (M) | 32 (M raster) | white bands, blue-green ribbons | - |
| 4 | w122449737 | G + 2P + 8 (M; **C 6 ribbons + 1 colonnade floor over a plinth**) | 40 (E: raster 33 to 40) | pale pink-grey bands, blue-green ribbons, flying roof on fins | - |
| 5A | w89898294 | G + 3 (M, **C**) | 21 (M raster) | beige-grey panels, ribbon windows | - |
| 5B | w89898297 | G + 3P + 5 (M) | 32 (M raster) | dark grey wall with small windows + light grey block | - |
| 6 | w122449741 | G + 9 (M; **C at least 5 ribbons + 1 tall top floor**) | 50 (E: one sight line on a map corner gives canopy y 77.6; raster 43 calibrated, 54 raw) | white bands and blue ribbons, curved W nose, canopy | "Qualcomm" on roof fascia |
| 8 new | w89898428+9 | ground + 5 parking decks (**C**), then about 14 glass storeys (E) | **84, step 88 above the road** (M: solved from two panoramas, ±3) | see section 4 | - |
| 9 | w68907576 | G + 15 (M) | 62 (E: one sight line gives y 81 at the S corner; 16 storeys agree; raster 51 calibrated, 60 to 66 raw) | concave white bands and blue ribbons, white stair towers | "Google" on a stone sign wall |
| 10 | w116078979 | G + 10 (M) | 52 (M raster) | white panels, blue ribbons, louvred blue glass corner box | one red sign on the dark side, not legible |
| 11 | w292748904 | G + 14 (M) | 74 (M raster ±12; 15 storeys give 65) | convex white panels + blue ribbons, big stepped white cantilevers | "THOMSON REUTERS" on white arched crown, "AMD" on a grey band |
| 12A | w625040462 | G + 14 (M) | **58.4, crown 62.6** (M laser) | white bands, blue ribbons, 3 beige slab towers | "Cognizant", "PEGA" |
| 12B | w625040466 | G + 14 (M) | 55 (M raster) | same family as 12A (E, seen from air only) | - |
| 12C | w502048933 | G + 13 + terrace (M; **C 13 rows on the W wall**) | **59, roof y 79.9** (E ±2: owner's picture 07 against the lasers of 12B and 12D; hall on the roof to y 85.5) | white bands, blue ribbons, beige towers | "Arcesium", "Carrier", "NCR VOYIX" |
| 12D | w754163951 | G + P + 13 + terrace (M) | **67.4, crown 69.9** (M laser) | flat blue glass, white balcony stack, stone lattice | 12 tenants on one white fin, section 4 |
| 14 | w292750667 | G + 2P + 8 (M) | 44 (M raster) | silver panels with punched windows, blue glass corner, grey roof frame | "opentext" |
| 20 | w292755261 | G + 4.5P + 7 (M) | **52.9, crown 57.1** (M laser) | grey stair towers, dark glass, wide parking podium with a green-netted cage on top (E: photo 32581 not tied to the map) | - |
| 21 | w297108912 | see westin.md, section 5b | | built by the landmark `westin` since 25 Dec 2026 | |
| 22 | g-75_72 | about 9 (E) | 36 (M raster) | beige render, slot windows, concave SW side | "WESTIN" |

Typical office storey 4.0 to 4.2 m; parking deck 3.3 to 3.6 m.

## 3. Colours (sRGB, medians sampled in the CC0 photos unless "eye")
| Part | Hex |
|---|---|
| Blue ribbon glass, sky side / shaded side | `#586c87` / `#17375c` |
| Clear blue curtain wall (12D) | `#3c608e` |
| White metal bands (12A, 12C) in light shade | `#bdcde5`, true white `#e6e9ec` (eye) |
| Beige slab towers | `#d7cac1` |
| Silver panels (14) sun / shade | `#adb5c8` / `#93a0b2` |
| Dark grey towers (14, 20) | `#4a5160` (eye) |
| Pink-grey panels (2A, 2B) | `#a8979a` pink, `#8f979e` grey (eye) |
| Red granite porch (2A, 2B) | `#a3472f` (eye) |
| Blue-green glass (2A, 2B, 4) | `#5b8a90` (eye) |
| New 8 and 1 glass | `#a9bccb` reflecting sky (eye), joints darker `#7f93a3` |
| Bare parking slabs of 8 | `#d9d5cc` (eye) |
| 22 render | `#a39a8c` (eye) |

## 4. Facades a rider sees, block by block
**Building 8, SW wall on the inner road**: straight, 93 m, from W corner (-333,-245) to S corner (-260,-188), faces 218 (M). From the road (y 26.5) up (levels M, ±3 m; the split into storeys E):
| y | What |
|---|---|
| 26 to 50 | ground floor about 5 m, then **5 to 6 open white parking decks (C)**, white edge beams about 1.2 m, dark slots about 2 m, columns behind |
| 50 to about 71 | lower glass volume, full width, plain grid, no ribbons |
| 71 to 74 | recessed floor in the W third: open terrace with round columns, 1.5 storeys tall |
| 74 to 108.7 | upper glass box, hangs out over the terrace; two-storey square cut-outs in the glass, and a vertical glass slot between the W and the E part |
| 108.7 to 113 | only over the E 40 %: two more floors, set back glass between 3 thick flying white slabs |
Glass panes about 1.5 m wide x one storey (G). In front: fence of white sheets; tower crane above. The other three walls were not seen: repeat this one (G).

**Building 6, W nose and SW front**: OSM corners are right. The SW wall bulges, 77 m; blue ribbons between white bands (at least 5 C, 7 to 8 fit the height), **tall glazed top floor between paired grey columns**, about 6 m apart; big slatted roof canopy hanging out 3 to 4 m; **brown stone portal**: 20 m wide, middle 2 m W of the map's corner 5, head three ribbons under the tall storey (picture 18; the older note said 3 storeys). E corner: stacked blue glass with dark slab lines, white panels, brown stone base.
**Building 9, W and SW**: white, 16 storeys, ribbons follow a concave curve. Corrected 25 Dec: no white corner tower at W or S (owner's pictures 17, 18); the N front has a stone tower with small windows and the names Qualcomm, oppo, verizon at its NW end, a dark slot, a front with 8 ribbons (HSBC) over a tall colonnade with a roof terrace, and a stone block at the E end (REIT half-year report 2025-26, looked at only). Mostly hidden from the road by tall trees. Sign wall at the N circle, by its NW corner: brown and pink stone, "Google", about 4 x 2 m.
**Building 4, E end (63.7 m side on S, 47.5 m E end)**: **6 ribbon rows (C)**, above them a tall colonnaded floor, **about 9 bays (C)**, under a large tilted grey roof slab. Black gate on stone piers with dish lamps at (-330,-520).
**2A and 2B, S fronts (71 m each)**: the same family (seen Aug 2013). Pink and grey panels with **10 window rows on 2B (C)**; curved green-blue glass volume with a **tall cut-out recess**; separate grey stair tower with paired small windows and a sloping pergola on top; wide grey canopy on a red granite portal.
**Building 1** (REIT picture March 2026 + aerial of 21 Aug 2026, E throughout). The REIT picture very likely shows the **NE corner** (the pale louvre field sits near the N end of the E face in the aerial too). From the ground up at that corner: 6 to 7 open levels of white parking decks, cut away at the corner as a tall open hall with 3 round columns and one floating slab; glass box of 3 storeys; 2 storeys of white-edged ledges; glass box of 6 storeys with white vertical fins; 3 thick projecting slabs as a cornice. E face from N to S: glass, then a **field of about 12 cream horizontal louvre bands (C)** over the full height above the decks, then glass. N face: long, the upper glass box steps back along a dark slot with a recessed terrace. S face: plain dark blue-black glass over the full height (aerial). Outline: roof about 100 x 85 to 95 m inside x -225 to -125, z -770 to -680.
Height: two readings, 93 m (counted storeys) and 106 m (aerial, camera error removed), so 100 ±8 m. The uncorrected aerial gives 120 to 125 m; do not use that: the same camera puts the Westin 10 m and Building 8 13 m too high.
**Building 10, S and SW**: white panels with **8 window rows (C, from SE)**, louvred blue glass box at the corner, one dark side; part wrapped in scaffold in Oct 2026.
**Building 11, S front**: white panels with square punched windows; curved white crown with letters; blue glass with white vertical lines; grey louvre column at the E end; curved canopies; big stepped white overhangs at the corner.
**12A, S front (92 m)**: from W to E: beige stair tower about 13 m wide, white wall with **11 ribbons (C)** over about 40 m, lower part with **7 ribbons (C)** over about 25 m, beige tower; the towers rise above the roof (seen 2013). **12C** W wall: 13 rows: louvre panel, small window, small window; beige towers at the corners, crown of dark glass set back; ribbon walls right of it.
**12D, W end**: flat blue glass, about 14 storeys, horizontal joints; corner stack of **11 white balcony slabs (C)**; a leaning white fin, full height, with the tenant names from top to bottom: tanla, (one small red name, not legible), IBM, Model N, keyloop, LTIMindtree, vitech, thryve, Carrier, Schneider Electric, wipro; both sides of the fin covered with a **grey stone lattice of irregular polygons**. Tent canopies on masts at the door.
**14, NW front**: silver wall and blue glass wall, **both with about 8 rows of small dark windows (C), in threes or fours**; blue glass corner with at least 5 white lines, one per storey; dark grey frame standing free on the roof; N of it a box with a dark lattice front on a wedge-shaped cantilever with 2 columns, "opentext" at the top right. **20**: photo 32581 (inner road, looking S) shows two grey blocks joined by a wide low parking podium with a green-netted cage on top. Left block, very likely 20 (E): two grey stair towers, dark glass between, white band half way up. Right block, very likely the E end of 14 (E): 8 ribbon rows (C), open glass stair shaft at the left corner, steel fire-escape balconies on every floor.
**22**: triangle (-128,43) (-48,58) (-66,101) from the 2023 raster (E ±3 m); plain beige render, tall blue slots, one per bay, roof garden with bougainvillea, plant tower; "WESTIN" in dark letters hung at the top corner.

## 5. Main gate, W entrance (built, seen Apr and Oct 2026)
Portal across both carriageways. **Corrected 24 Dec: 36.5 m long (N-S), 11 m deep, x -557 to -546, z -357 to -320; top at y 40.1 = 9.0 m above the road (y 31.1); clear height about 6 m** (M, ±1.5 m: the 2023 height raster shows it as a bar of exactly this outline, the map's two gate nodes lie on it at x -551, and two panoramas solved with a real depth agree. The first version said 50.7 x 12 x 11.9 m; that was wrong, it mixed up the outer and the inner face). Feet along z (E, ±2 m): N pier -352 to -343, middle pier -340 to -333, S pier -325 to -321; S opening about 9 m, N opening about 7 m at the ground, both wider or narrower higher up as the piers splay. Three splayed trapezoid piers (N, middle, S), each leaning outwards at the top; **outside dark bronze-grey sheet `#5b5a56`, inside and soffit warm timber boards `#7a5638`** with small round downlights. On the middle pier, facing the junction: a dark blue-green ball, a small ball at its upper right, white capitals "MINDSPACE", small line "BUSINESS PARKS REIT" (project rule: use plain letters only). Glass guard cabin with grey flat roof in front of the pier, planted island in front of it.
Entry lane S side, exit N side (left-hand traffic). Barriers, block paving on the IN side. Whether vehicles are checked is not known.
Other gates: N gate (-105,-427); link road from Inorbit Mall Road at (-385,0) to (-262,-125); each block has its own black slatted gate, stone piers, guard cabin and blue number totem.

## 6. Street furniture and planting along the inner road
- **Kerbs: black and white** (greenish black), 0.5 m blocks, 2025-26. In 2013 white with yellow-black pairs. So the city's yellow and black does not hold inside the park.
- Median: 4 to 6 m wide, rough granite block wall 0.4 to 0.6 m with a white painted top, clipped golden and green hedge, one row of flat-tiered *Terminalia* (species E), 8 to 10 m; taller old trees on the 10-11 stretch.
- Footpath (N side) 5 to 6 m: grey, pink and dark pavers in a chequer; beige concrete planter-benches 0.45 m; low granite wall with black picket railing behind.
- **Bollards: pairs of bronze steel flats 0.95 m tall, joined by two cross bars, about 1.5 m apart, with 4 steel wires (C) between them.** At the circles short steel posts with red reflective bands.
- Litter bins: twin brown boxes. Small yellow lamps or markers on top of the median wall, about 6 m apart (photo 32581). Lamp posts: grey, 9 to 10 m, two arms.
- Blue totems 2.5 m at each gate: "Bldg. 10 to 20 / Gate C / Bldg. 7" and a large white number.
- Sites: white or blue corrugated hoarding 3 m, red and yellow water barriers, concrete mixers, a water tanker (photos 30932, 65773).
- People: walkers with backpacks, autos, motorbikes (photos 30932, 32581).

## 7. Food and life
- **Mindspace Social**, S side of the S circle: **5 gables (C)** like folded cards, diamond lattice of brown and clear panes, terrace at skywalk level with parasols, over a rough dark stone wall 25 m long carrying "MINDSPACE SOCIAL" in white stencil capitals 1.8 m high and the name again in thin bronze Telugu letters. To its E "SOCIAL ROCKS" in rust letters on a hedge wall and real boulders 3 to 4 m.
- Kiosk strip under the skywalk stairs, "Eat Central" at (-52,-362) and the ground floor of 9 (coffee, pizza, ice cream; use invented names).
- **Pearl Club**: corrected 25 Dec: a long teardrop with a planted roof that climbs from the N circle along the W side and round the N to a glass prow, about four storeys, that faces S; in its middle the open oval court Liora Square, glass between fluted piers over a glazed ground floor; amphitheatre, round terrace and white pavilion on the roof, white service towers at the NE, porte-cochere at the NW (owner's pictures 17, 18; thepearlclub.in, looked at only). Its outline inside the plot is estimated, +-4 m; a green turf pitch and a blue court N of it (seen from the air only; exact spots not measured).

## 8. Night
Not seen in any open photo. Guess: ribbons lit cool white on 1 floor in 3 until 01:00, sign letters lit white, warm strips under the gate soffit and the skywalk.

## 9. Riding through (junction to Inorbit side, left lane)
Portal overhead, pit hoarding on the right, a brown-clad skywalk ramp wall on the left. Trees in the median, then the circle: brown ring above you, four silver pylons ahead, folded gables on the right, Building 6 on the left. Bear left: huge pale glass box of 8 on the left, wooded slope and Social Rocks on the right. Skywalk crosses at the four-way. Then white blocks 10 and 11 behind tall trees on the left, the beige slot hotel and silver 14 on the right, blue-and-white 12A to 12C left, the glass 12D at the end of the view.

## 10. Southern row: what solving the photos gave (`mindspace-south`, 2026-12-24)
Cameras are solved from building corners of the map and known heights; x, z in world metres, heading and pitch in degrees, vertical field of view.
| Photo | x, z | eye | heading | pitch | fov |
|---|---|---|---|---|---|
| 26900 | -41.2, 20.4 | 1.6 m | 66.1 | 28.4 | 56.8 |
| 40385 | 191.2, 96.2 | 1.6 m | 62.0 | 31.8 | 56.8 |
| 45520 | 277.5, 137.3 | 1.6 m | 81.9 | 25.1 | 71.6 |
| 65773 | -42.2, 30.8 | 2.4 m above the road | 151.0 | 17.5 | 56.8 |
| 73354 | 310, 167.9 | 1.6 m | 57.5 | 34.9 | 71.6 |
| 96961 | -127.7, -8.3 | 1.6 m | 154.3 | 23.5 | 13.2 |

- **Building 14** is 4 to 6 m higher than the facts file says: roof about y 61.8 (12 level and 8 upright edges of 65773, error about 1 px; the height raster gives 42.2 m; 6 m stone foot, two parking floors, 8 storeys). Westin roof edge y 56.1.
- Counted: 12A S ribbons 10 on the left and about 6 on the right; 12C S ribbons 9; Building 14 silver wall 8 rows, blue wall 7, dark tower 3 window columns; Building 11 storeys 4.15 m, only the W end reaches 82 m. The fin of 12D does not lean. Photo 32581 shows Inorbit, not Building 20.
- Path before 12A (98175): tiles 0.3 m, about 15 across; strip of grass; white kerb; parking bay of dark grey 0.3 m tiles; then asphalt.

- **Building 20** (rebuilt 25 Dec 2026). N front measured on the 2014 photo, its camera solved on the seven piers: W glass box to 19.6 m from the W end, E box from 61.5 m, recess 11 m deep between them with eight fins every 4.25 m and two box frames (y 63 to 65, 72.4 to 74.3); ledge at y 58, parking floors to y 50.6. S side and E wall from the owner's aerial 07 (facts only, along the walls and in height +-1 m): 7 office rows every 4.24 m over 5 parking rows every 3.65 m. guess: W side as finished (it was under repair cloth in 2025 and 2026), the short W side of the step.
- **Building 12C**: 59 m, main parapet y 79.9 (decided 25 Dec 2026, estimated +-2 m).
- **What stops a wheel at the foot of the blocks** follows what is drawn: 12C behind its square pillars (1.6 m and 0.7 m back), 12D at the lobby glass 3.2 m back with the round columns, or at the breast walls where parking floors stand open; piers of 20, pillars, planters and steps of 14, posts of 11. guess: the lobby glass of 12D beside the two lattice bays, which no photo shows.

**Ground that disagrees with the photos** (for the next ground bake; "hidden" = my own paving covers it until then)
| | Where | Baked | Photo | Hidden |
|---|---|---|---|---|
| 1 | N side of the inner road, (6,38) to (41,46) | raised footpath with kerb | 98175: parking bay flush with the asphalt, no footpath | no, my bay ends at the kerb |
| 2 | Median opening before the hotel gate | x -66 to -56 | 65773: x about -41 to -32, stone walls end at (-38,47) and (-29,48) | no; the walls stand at the right places |
| 3 | S wall of 12A, x 20 to 85 | ground falls from 23.6 to 21.4 m in the last 5 m | 26900, 98175: level forecourt | no, my paving follows the slope |
| 4 | Lane before the E half of 12C; lane at the NW corner of 12A | touches the mapped S face; 0.9 m from the wall | 40385: a few metres of forecourt between wall and lane. For 12A no photo, only the map | no |
| 5 | Forecourts of all nine blocks | soil, scrub, plot | 26900, 45520, 65773, 98175: paved | yes inside the 20 `paved` rings of `data/dossier/clear/mindspace-south.json`, no between them |
| 6 | W forecourt of 12D | climbs 1.3 m in the 20 m before the doors | 45520: looks level (hedge and tents hide the foot, not certain) | no, each door has its own landing |

## Top 8 things that make it recognisable
1. The bronze and timber portal with "MINDSPACE".
2. The brown skywalk ring with red sails over the circle, and the four curved silver pylons in it.
3. White bands and blue ribbon windows on almost every older block.
4. Building 6: curved nose, flying canopy, "Qualcomm".
5. New Building 8: pale mirror glass on open white parking decks, higher than everything near it.
6. The folded gables of Mindspace Social over the white stencil letters.
7. The Westin's beige slot walls: the tower in the north, the triangle at Building 14.
8. Rows of flat-tiered *Terminalia* in stone-walled medians with black and white kerbs.

## Walls and small additions of 25 December 2026 (`mindspace`)
Collision of 8 and 9 follows the walls behind their open columns; 1 has its hoarding, the three hall columns and the edge of the first deck where the slope leaves less than 1.9 m under it; the club its glass prow and three service blocks; 2A and 2B their canopy posts; 6 the piers of its portal. guess: a clipped hedge in a stone trough, 7 m long, between the lift of Mindspace Social and the corner of the house, where the yard behind the wall is not modelled.

## Not known
- Published height or floor count of new 1 and 8; NE and NW walls of 8; anything of 1 except the SW view.
- Fronts of 3B, 5B, 12B, 21 close up; N sides of 9, 10, 12A, 12B, 12C.
- Tenant signs of 2026 on 2 to 6 and 10. Night lighting.
- Exact outline of Building 22 and of the Building 18 pit.
- 2B: raster 54 m and 10 counted storeys (42 m) disagree. Prefer the count.

## What the owner's aerial pictures gave (25 December 2026, facts only)
Pictures 17 and 18 (north campus) and 07 (south row), compared with stills of the model from about the same places. 03 shows these blocks too small. 08 and 19 were not opened for this.
- **2A, 2B:** charcoal flanks, dark green front, glass volume in two steps (5 and 8 storeys) with a cut-out, louvre fields at the inner top edges, white W wall. guess: E and N walls white too.
- **3A, 3B:** walls that look S are dark with green glass; a glass box stands W of the hollow front. **4:** S wall slate and charcoal in upright bays, nine rows, small windows, a glazed recess, green ribbons in the E quarter; pale roof in a grey rim.
- **6:** brown-red rim round a pale roof with two white plant rooms, green coolers and panels; columns of the tall storey 11 to 18 m apart, not 6; the last 11 m of the front are dark glass with white lines; portal as in section 2. guess: height and slope of its white glass porch. White tents and terrace at the W foot: two rows of five, 23.5 m along the wall between nose and portal, terrace out to the hedge 6.5 m from the wall, as far as the service lane allows (length and rows from picture 18, +-2 m; guess: posts, tables, height 2.6 m at the eaves).
- **Street level (`street.ts`):** guess: which grey fields of 9 are louvres and which are doors, planters before 6 and 9, piers before the set-back glass of 6. New 8: E corner drawn in by 6.2 m so that the mapped service lane stays open (the depth was an estimate anyway).
- **14:** SW and S walls white, E wall grey, small windows in pairs, blue-grey stair block, dark hall and two green coolers on the roof. **5A, 5B, 9, 20, 2A, 2B, 4:** solar panels, drawn only from near.
- Not followed: buildings 1 and 8 and the club are unfinished in the pictures. The bands of 6 look grey from the air and white in the ground photo; white was kept.

## New ground of 25 December 2026
Paving, steps, wall feet and collision of the south row now start from the height one stands on (`G` in `site.ts`), not from the bare grid; the list of bumps in `lifts.ts` was measured again. The median of the inner road opens at x -41 to -30.
