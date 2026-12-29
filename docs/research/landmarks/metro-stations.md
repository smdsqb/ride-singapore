# Hyderabad Metro, Blue Line: the four stations inside the play area

Id `metro-stations`. Facts: `metro-stations.json`. 2026-12-24. All numbers of the tables below are also in the facts file, with x and z worked out.
Local metres (x east, z south, origin 17.4380, 78.3830). **y = metres above 560 m asl.** From west to east along the line: Raidurg (last stop), HITEC City, Durgam Cheruvu, Madhapur.
Evidence: **M** measured (map, laser, published), **C** counted, **E** estimated from a photo, **G** guess.

## 1. Outlines (OpenStreetMap, M)
| Station | OSM | Outline corners (x, z) | Size | Long axis |
|---|---|---|---|---|
| **Raidurg** (whole box) | way 854204711 | (-633.7,-524.9) (-610.6,-525.1) (-609.1,-403.5) (-632.2,-403.2) | 121.6 x 23.1 | N to S, 179° |
| **HITEC City** (whole box) | way 635428041 | (-28.4,-1259.4) (-9.1,-1274.9) (77.7,-1167.9) (58.4,-1152.4) | 137.9 x 24.8 | NW to SE, 141° |
| **Durgam Cheruvu** W roof | way 744820508 | (503.0,-468.6) (451.4,-598.1) (458.6,-601.0) (510.1,-471.4) | 139.5 x 7.7 | NNW to SSE, 158° |
| Durgam Cheruvu E roof | way 754218436 | (516.6,-474.1) (465.1,-603.7) (472.3,-606.5) (483.3,-578.6) (501.9,-536.5) (521.6,-476.2) | 139.4 x 7.7 (bulges to 9.4) | same |
| **Madhapur** W roof | way 750404647 | (1799.1,15.6) (1805.8,11.7) (1875.8,129.4) (1869.2,133.4) | 137.0 x 7.8 | NNW to SSE, 149° |
| Madhapur E roof | way 754214103 | (1810.9,8.6) (1817.3,4.8) (1887.5,123.5) (1881.1,127.2) | 137.9 x 7.4 | same |

**Axis to build on: the middle of the two carriageways** (piers stand in the median in every picture). **Raidurg's OSM outline is also 17 m too short:** Street View puts the end walls 138.9 m apart (M ±1), the builder's photo solves 139 m. The OSM outlines lie beside the axis: Raidurg 3.6 m too far west, HITEC City 4 m too far north-east, the roofs at Durgam Cheruvu and Madhapur 2 to 4 m too far west. Corrected rings are in the facts file (`ring`, `ringWhy`).
| Station | One end | Other end | Length |
|---|---|---|---|
| Raidurg | N (-619.1,-536.1) | S (-616.7,-397.1) | 139.0 |
| HITEC City | NW (-20.9,-1265.5) | SE (65.4,-1157.6) | 138.2 |
| Durgam Cheruvu | N (464.9,-603.4) | S (517.2,-474.3) | 139.3 |
| Madhapur | N (1809.9,8.8) | S (1879.8,127.7) | 137.9 |

**Widths:** box (concourse walls) **20.0 m** (measured at HITEC City; 20 m published), roof over the eaves **23.1 m**. Length published 134 to 135 m, measured 138 to 139.

## 2. Levels
All four are the same building on taller or shorter piers. Heights solved from both ends of each station (Street View of Oct and Nov 2026, looked at only), scaled by the 20 m box and the 7.5 m side wall; one CC0 tele photo (33645) with people on the bridge gives the same 7.4 m.
| Level (y) | Raidurg | HITEC City | Durgam Cheruvu | Madhapur | From platform |
|---|---|---|---|---|---|
| Roof crown, outside | 57.3 | 44.7 | 34.3 | 39.6 | +7.3 |
| Roof eave | 53.8 | 41.2 | 30.8 | 36.1 | +3.8 |
| **Platform floor** = top of the side wall | **50.0** | **37.4** | **27.0** | **32.3** | 0 |
| **Rail top** | **48.9** | **36.3** | **25.9** | **31.2** | -1.1 (G) |
| Viaduct girder soffit where it meets the box | 46.2 | 33.6 | 23.2 | 28.5 | -3.8 |
| **Concourse floor** = footbridge floor | **42.7** | **30.1** | **19.7** | **25.0** | -7.3 |
| Bottom of the side wall | 42.5 | 29.9 | 19.5 | 24.8 | -7.5 |
| Underside of the middle spine | 39.7 | 27.1 | 16.7 | 22.0 | -10.3 |
| Street, first end / middle / second end | 34.2 / 32.9 / 32.6 | 21.4 / 20.0 / 18.4 | 10.7 / 9.7 / 9.0 | 16.3 / 16.5 / 16.9 | M |
| **Rail over the street, middle** | **16.0** | **16.3** | **16.2** | **14.7** | |
| Error of all levels together | ±1.0 | ±1.2 | ±1.5 | ±1.2 | |

**The game's track is 2 to 7 m too low here** (deck now about 45 to 46, 30, 21.5, 28). The viaduct has to climb to these levels; section 9 has more points along it.
At Raidurg Street View from both ends gives 49.3 and 49.6 for the rail with the corrected box, the wall in photo 29584 48.1, older solves by GPS position 46 to 47 (left out).

## 3. Shape
One row of fat piers stands in the median and carries a spine with curved ribs reaching out over both carriageways, so the box floats over the traffic (exception: HITEC City SE half, below). In the box: the concourse behind plain off-white walls. On top: two side platforms with the two tracks between them. Over each platform half a barrel of grey sheet, open slot of 3 to 4 m with ribs over the tracks (E). Section from the platform: see section 2.

**Local frame for all tables:** *along* = metres from the first end of the axis (N or NW) to the second; negative = beyond the first end. *Across* = metres from the axis, plus = right-hand side when looking from the first to the second end (W at Raidurg, Durgam Cheruvu, Madhapur; SW at HITEC City).
Source of sections 4 to 7 unless named: Street View of Oct (Raidurg, Madhapur) and Nov 2026 (HITEC City, Durgam Cheruvu), looked at only, solved against the axis above.

## 4. Stairs and entrances
Top y is the concourse floor, at the SE half of HITEC City the lower floor. **Placed relative to the box:** Street View and the map disagree along the road by about 8 m at Durgam Cheruvu and 5.5 m at Madhapur; this is taken out, so the arms fit the box as drawn. Widths are guesses: 3 to 3.5 m for a stair, 4.5 m for stair plus escalator.
### Raidurg
| Arm | Foot along, across | Foot x, z | y | Top along, across | Top x, z | Roof | What | Grade |
|---|---|---|---|---|---|---|---|---|
| NW, W footpath | -26, 18.7 | -638.2, -561.8 | 36.6 | -14, 18.7 | -638.0, -549.8 | one dark sheet roof with a bend at the top and at the foot, on grey steel posts | escalator on the road side (stainless side panels) and concrete stair with a landing behind it, grey support wall under the lower end; raised roofed entrance from along -26 to -39, about 1.4 m over the street, with railing and steps at its N end. flight descends to the NORTH; tea kiosk under it | M ±2 |
| NE, E footpath (C) | -26, -18.7 | -600.9, -562.4 | 36.6 | -14.5, -18.7 | -600.7, -550.9 | one dark sheet roof with a bend at the top, on grey steel posts (not a half barrel) | concrete stair with bar railing; lift tower at its head; entrance behind a grey railing from along -26 northwards to about -39 (mirrored from NW). flight descends to the NORTH; food stalls under it | E ±3 |
| SW, W footpath | 127, 18.8 | -635.7, -408.8 | 34.0 | 140, 18.8 | -635.5, -395.8 | one long dark sheet roof following the slope | stair (behind, two landings, white bar railing) and escalator (road side, stainless side panels); roofed entrance from along 127 to 108.6. line and N end = OSM steps way 1095373407 (measured); foot of the flight mirrored from NW. Descends to the NORTH beside the box | E ±3 |
| SE, E side | 183.4, -46.2 | -569.7, -353.5 | 31.5 | 164.1, -21.7 | -594.6, -372.4 | not seen | stair at the start of the Mindspace walkway. line = OSM steps way 1095373410; leaves the E end of the S bridge. y of both ends estimated | M ±2 |

**Footbridges:** one beyond each end of the box, across the whole road, 4.4 to 9.2 m from the end wall (M ±1), 4.8 m wide. Floor y 42.7 (E). Section, from photo 33645 scaled by people (E): underside 1.6 below the floor, bar railing 1.2, canopy eave 3.8 and top 4.2 over the floor, posts every 3.7 m. N bridge: raised solid board to 1.0 over the floor, 6.5 to 7 m long (across -12.5 to -5.5), the name in letters on the beam below the floor; no roof under the viaduct girder (across -3.3 to 4.5). Twin columns in the median under each bridge (C). E tower at the N bridge: concrete, along -11.5 to -3.5, near face 16 m from the axis, overhanging top slab, grey below and off-white above, top y 50, telecom cylinder on a mast (E). W tower at the S bridge: grey, tall advertising frame. A short link joins each bridge to the end wall beside the spine; the S one is light blue steel. (Board length, roof gap, slab and link colour: the builder's reading of the photos.)
### HITEC City
| Arm | Foot along, across | Foot x, z | y | Top along, across | Top x, z | Roof | What | Grade |
|---|---|---|---|---|---|---|---|---|
| N corner, NE footpath | -19, -15 | -21.1, -1289.7 | 22.2 | 3, -14.5 | -7.7, -1272.2 | 4 stepped arched sheets, grey-white (counted), on slanting grey posts, last sheet ends at along -24 | stair with 3 flights and 2 landings (floors at about y 25 and 27.2). descends to the NORTH-WEST, away from the station. Restaurant on two floors under and behind it | E ±2 |
| W corner, SW footpath | -17, 15 | -43.2, -1269.4 | 22.2 | 5, 14.5 | -29.1, -1252.5 | 4 stepped arched sheets, the top one flat (counted) | stair. mirror of the N corner, descends to the NORTH-WEST; foot hidden by cars and a tree | E ±4 |
| E side, NE footpath, inside the length of the box | 84, -15 | 43.3, -1209.3 | 20.0 | 105, -15 | 56.4, -1192.9 | arched sheet | stair. rises to the SOUTH-EAST to the extra lower floor. Top and its level are a guess | E ±2 |
| S side, SW footpath, at the My Home Hub gate | 100, 16 | 29.1, -1177.4 | 19.1 | 125, 16 | 44.7, -1157.9 | flat sheet over the lower landing | stair; first a roofed landing 2.7 m over the street with bar railing, red and white edge. landing seen at along 104 to 112, across 12 to 18. The rest is a guess | E ±2 |

No cross bridge. **Lower floor in the SE half** (E ±3): from along about 82 to the SE end there is one more floor, underside y 24.6, floor about 27.6, on deep cross beams and on outer columns on both footpaths (13 to 14 m from the axis, about 1.2 m wide; the one at along 93, across +13.7 solved).
**SE end wall, y of the tiers** (E ±0.8): beam 24.4 | advertising board 24.6 to 27.4 | open railed floor 27.4 to 29.3 | advertising board 29.3 to 31.8 | two openings 31.8 to 33.6 | wall with the name 33.6 to 37.3 | platform railing to 38.5 | eave 40.6. The tiers with advertising reach 13.4 m from the axis, the name wall goes from 4 to 11 m.
**Skywalk to Next Galleria Mall** (opened 21 Oct 2019; E ±4; route in the facts file, `skywalk`): leaves the SE end beside the spine at y 27.6, climbs in steps along the median to a small platform round pier C1777 (along 165, y 34), runs under the edge of the viaduct to a lattice tower at along 190, then a box truss crosses the NW-bound carriageway to the mall front at (along 200, across -30). Dark grey steel, bar railings, open to the sky on the climb.
### Durgam Cheruvu
| Arm | Foot along, across | Foot x, z | y | Top along, across | Top x, z | Roof | What | Grade |
|---|---|---|---|---|---|---|---|---|
| NW, W footpath | 0, 14.5 | 451.5, -598.0 | 10.7 | 23.5, 14.5 | 460.3, -576.2 | dark corrugated sheet, bent: level over the entrance, then up with the slope | covered level entrance 1.7 m over the street from along 0 (+-4) to 6.5 (steps at its N end), then one straight flight from (6.5, y 12.2): stair and escalator, grey side panel covered with advertising. rises to the SOUTH beside the box | E ±2 |
| SW, W footpath | 139, 15 | 503.2, -468.9 | 8.9 | 112, 14.5 | 493.5, -494.2 | smooth grey half barrel | stair with 3 landings on single round-edged columns; lift tower at the head. descends to the SOUTH. Foot mirrored from SE | E ±4 |
| SE, E footpath | 139, -14 | 530.1, -479.8 | 8.9 | 116.5, -14 | 521.6, -500.7 | flat corrugated sheet over the entrance, sloping sheet above | stair, 4 or 5 grey steps at the foot, then railings; wheel ramp not seen. descends to the SOUTH; foot level with the end of the box, blue sign board over it | E ±2 |

No arm was seen at the N end on the E side.
### Madhapur
| Arm | Foot along, across | Foot x, z | y | Top along, across | Top x, z | Roof | What | Grade |
|---|---|---|---|---|---|---|---|---|
| NE, NE footpath | -3.5, -15 | 1821.1, -1.8 | 16.3 | 20.5, -15 | 1833.2, 18.9 | light corrugated sheet: level over the entrance, then up with the slope | covered level entrance 1.2 m over the street from along -3.5 to 6.5 (steps at its N end), then one straight flight from (6.5, y 17.7): stair and escalator, side panel with advertising. rises to the SOUTH-EAST beside the box | E ±2 |
| NW, SW footpath | -9.5, 15 | 1792.2, 8.2 | 16.2 | 20.5, 15 | 1807.4, 34.1 | white corrugated half barrel, flat arch over the entrance | stair. rises to the SOUTH-EAST; upper end mirrored from NE | E ±4 |
| SW, SW footpath | 134.5, 15 | 1865.1, 132.3 | 17.0 | 110.5, 15 | 1853.0, 111.7 | light corrugated sheet, bent | covered level entrance from along 134.5 to 126.5, 1.0 m over the street (4 or 5 steps at its S end), then up: stair, yellow notice boards. rises to the NORTH-WEST beside the box | E ±2 |
| SE, NE footpath | 134.5, -15 | 1891.0, 117.1 | 17.0 | 110.5, -15 | 1878.8, 96.5 | not seen | stair. railing seen at along 123 at y 19; the rest mirrored from SW | E ±4 |

Durgam Cheruvu and Madhapur have no cross bridge: the arms leave the box sideways and run beside it over the footpath.

**Outlines of all arms, bridges and the skywalk** (roof edges, world metres) are in the facts file as `parts` with their own `ring`; every one names its error. They come from the sources above, not from the model.

## 5. Piers, median, street level
| Station | Piers under the box | Just outside | Heads |
|---|---|---|---|
| Raidurg | 11 (E), spacing 13.6 m on average (read 12.7 to 14.3; 13.3 in the photos), end piers flush with the box ends (M ±0.3), 3.0 m along x 2.0 m across | HTCRDM-43 just N | bare concrete |
| HITEC City | C1778 (SE) to C1787 (NW), 10 | C1777 at along 167; C1788, C1789 NW | dark blue, white sponsor name |
| Durgam Cheruvu | C1746 (S) to C1755 (N), 10 | C1745 S; C1756 at along -37 | C1746 light blue, next yellow-green, next yellow, C1755 yellow-green |
| Madhapur | C1686 (S) to C1695 (N), 10 | C1685 S; C1696 N | bright blue |

Plates counted (C) from those that could be read; at HITEC City the spans are unequal (C1781 at along 90, C1780 at 109).
**Plates:** blue, white letters, about 0.6 x 0.25 m (G), 3 to 4 m over the road. **On the piers:** backlit advertising panel about 1.3 x 2.8 m (E) on the faces towards the traffic.
| Station | In the median | At the stair feet |
|---|---|---|
| Raidurg | panels on the piers; parking and stalls under the E tower (small cafes, food kiosks with roller shutters) | E: food kiosks, coffee stall, autos. W: shops of the Pause building behind the stair |
| HITEC City | low concrete planter wall 0.9 m, black and white blocks, with grass-like plants; backlit advertising panels on the pier faces, small free-standing panels; at the SE end two cabinets, then a pinkish plastered enclosure along 139 to 157 with its top at y 23 (5 m high), skywalk legs on it | NE: restaurant under the stair, egg stall, queue of 5 to 8 autos. SW: autos, bikes, umbrella stall, tyre stand |
| Durgam Cheruvu | N end: dark grey concrete enclosure in the median from along -17 to 0, 5.4 m high, with stub columns to 7 m; painted no-bills text; diesel generator container between C1746 and C1747 (along 113 to 121) | NW: shops with steps right behind the arm, bikes in rows. SW: cafe kiosk between the columns. SE: steps between shops |
| Madhapur | S end: two grey generator containers along 114 to 130; dark grey enclosure with stub columns S of C1686 from along 143; planter with shrubs at the N end | NE: open paved forecourt of shops, autos. SW: blue sheet fence with film posters behind |

Along every kerb here: bar railing (grey steel, about 1.1 m, cloth banners tied on) along the kerb; short bollards; waiting autos in a row at the kerb; two-wheelers parked under the stairs; blue entrance board; yellow notice. Kerbs in black and white (grey) blocks here, not yellow and black. Green and white blocks at the E kerb of Raidurg (C).

## 6. End walls and boards
Seen from outside at every end: the LEFT half (over the lanes that run towards the station) carries the name in four scripts high on the wall, two large openings under it and an advertising board across them. The girder and the spine (big sponsor panel) fill the middle. At the FIRST end (N, NW) the RIGHT half is a plain wall with a row of small square windows and one louvre above. At the SECOND end the right half has an opening with bar railing. Counted at HITEC City (both), Durgam Cheruvu N, Madhapur S; the rest by analogy (E). Raidurg is different at the S end: its right (E) half is a plain wall with 4 small windows in a lower row and 3 higher ones (C).
Windows on the plain half at the first end: HITEC City 5 small squares and a louvre; Durgam Cheruvu 5 and a louvre; Madhapur 2 and a louvre (C).
| Station | Text in 2026 | Trim |
|---|---|---|
| Raidurg | on both footbridges: సింక్రొని @ రాయదుర్గ్ | Synchrony@Raidurg; below: सिंक्रोनि@रायदुर्ग | سینکرونے @ راۓ درگ. On the end wall: synchrony, CHANGING WHAT'S POSSIBLE | none; gold bars beside the name |
| HITEC City | ఎస్ బి ఐ / హైటెక్ సిటీ; एस बी आई / हाईटेक सिटी; SBI / HITEC City; ایس بی آئی / ہائی ٹیک سٹی. Medicover is gone. Big panel: SBI | dark blue stripes on the edges of the walls |
| Durgam Cheruvu | సత్వా నాలెడ్జ్ సిటీ / దుర్గం చెరువు; दुर्गम चेरुवु; Sattva Knowledge City / Durgam Cheruvu; دوگرم چیروو | none; the W half also has a small "Knowledge City" |
| Madhapur | మాదాపూర్; माधापुर; Indian Immunologicals Limited / Madhapur; مادھاپور | bright blue frame about 0.4 m wide round the end walls |

Letters: dark navy, raised, in two columns with a thin bar between them; round badge of the operator above the bar (draw a plain ring, no logo); 3 or 4 spot lamps on arms. Spelling: Telugu and Hindi read from the boards at low resolution; Urdu uncertain.

## 7. Side walls
**Raidurg, E wall** (M; photos 29584 and 72999, solved with their focal length, scale from the 7.4 m wall; ±0.3 m near the corners, 15 % of the distance further in). Depths are metres below the platform.
| Part | Depth | Along the wall |
|---|---|---|
| Upper gutter, grey steel, brackets every 1.87 m; red fire main with loops under it | 0 to 1.4 | whole length |
| Plain wall, thin horizontal joints at 2.2, 3.8, 5.9 | 1.4 to 6.3 | whole length |
| Lower gutter, brackets every 2.04 m, white-grey pipe 0.2 m round the corner | 6.3 to 6.8 | whole length |
| Edge beam | 6.8 to 7.4 | whole length |
| 6 small windows 0.45 x 0.36 | top 2.4 | 3.3, 4.6, 5.8, 7.1, 8.4, 9.4 m from the **S** end |
| 4 small louvred windows 0.5 x 0.8 | top 3.4 | 6.3, 7.7, 17.2, 18.5 m from the **N** end |
| Drain pipe | whole wall | 16 m from the N end |
| 3 tall louvres, 2.5 m high, down to the wall foot | | 20.3, 22.9, 25.2 m from the N end |
| Large opening with a projecting slab | top 1.9 | about 27 to 33 m from the N end |

The roof posts lean outwards as struts about every 5 m. All other long walls: not seen squarely, take this one as the type (G).
**End wall windows** (M ±0.3): HITEC City NW, centres 2.7, 4.0, 5.2, 7.2, 8.5 m from the axis, 0.55 m wide, from 4.7 to 5.3 m below the platform; louvre at 8.9 to 9.5 m, 3.0 to 3.4 below. Durgam Cheruvu N has the same five at the same places.

## 8. Roof ends, platforms, light
- **Roof ends** (Tarnaka, same type, straight-on aerial of June 2026): both halves end in a smooth grey-blue rim, crown 7.2 to 7.6 m over the platform; the sheets curl in down to platform level there. At our four stations the eave stops 3.8 m over the platform and the sides are open with a railing (E). Solar panels lie on both halves at Tarnaka; not checked here.
- **Platform** (Raidurg 2023): dark blue-grey granite, cream tactile strip and yellow edge line, no screen doors, bar railings, Y-shaped columns, arched ribs every 5 to 6 m, train boards with orange letters, name boards in four scripts on white-grey with a blue bar.
- **Night:** rows of cool white tube lamps under the roof, 3 or 4 spot lamps on arms at every name board and advertising board, backlit panels on the piers, lamps under the box over the road (seen: small white boxes on the soffit). Colour temperature 5000 to 6500 K is a guess.

## 9. Viaduct levels near the stations (for the line builder)
| Where | Rail y | Grade |
|---|---|---|
| Raidurg, line end at z about -368 | 46.3 to 48.9 | E, two methods disagree |
| Raidurg box | 48.9 | E ±1.0 |
| HITEC City, C1789 (150 m NW of the middle) | 37.6 | E ±1 |
| HITEC City box | 36.3 | E ±1.2 |
| first pier SE of HITEC City | 35.8 | E ±1 |
| (192, -962) | deck top 29.4 | M, laser |
| Durgam Cheruvu box | 25.9 | E ±1.5 |
| (627, -369) | deck top 23.3 | M, laser |
| Madhapur box | 31.2 | E ±1.2 |
| (1935, 221) | deck top 27.2 | M, laser |

**Line end:** the viaduct runs about 30 m S beyond the Raidurg box on two piers (last span about 20 m) and is closed by a steel lattice frame with a large lit advertising board facing S, about 9 m wide, its top 3 m over the parapet, six lamps on top (E, Oct 2026). Tracks: OSM ways 755364262 and 755364263. Trains reverse in the platforms; crossovers N of the station at (-618,-608) to (-621,-556) and (-623,-675) to (-618,-625) (OSM, M).

## 10. Trains and timetable
| What | Value | Grade, source |
|---|---|---|
| Set | 3 cars, Hyundai Rotem, 1435 mm gauge | M, ltmetro.in |
| Doors per side and car | **4**, two leaves each, hung outside | C, photo hyderabad_metro_blue_line_14042019.jpg |
| Windows per side and car | 3 large ones, one between each two doors; a narrow one at every end with a gangway | C, same |
| End cars | cab door behind the black windscreen; round badge beside it; red, green and blue line from the first door to the nose | C |
| Roof | ribbed, two grey air-conditioning units per car | C |
| Size of a car | 22.6 x 2.9 x 3.8 m | E, third-party page |
| Colours | silver-white body, grey doors, blue-grey band at the roof edge, blue nose; many trains carry advertising | E |
| First and last train | 06:00; 23:00 from the terminals, every day | M, hmrl.co.in (undated), press Nov 2025 |
| Headway in the peak (08:00 to 10:30, 17:00 to 20:00) | **3 min 40 s** | M, Telangana Today 22 Apr 2026; Deccan Chronicle 22 Sep 2026 says about 4 min |
| Headway off-peak | **5 min 20 s** | M, Telangana Today |
| Dwell | 25 s | G |

Opened: HITEC City and Durgam Cheruvu 20 Mar 2019, Madhapur 13 Apr 2019, Raidurg 29 Nov 2019.

## Top 8 things that make it recognisable
1. The off-white box hanging over both carriageways on one row of median piers, 6 to 9 m of air under it.
2. The grey half-barrel roofs with the open slot over the tracks.
3. The name in four scripts in navy letters high on the left half of the end wall, with spot lamps on arms.
4. HITEC City: dark blue SBI pier heads and panels, and the open steel skywalk climbing round pier C1777 to the mall.
5. HITEC City NW end: open stairs on both footpaths under four stepped arched sheets.
6. Raidurg: the two roofed footbridges with "Synchrony@Raidurg", people always walking on them.
7. Durgam Cheruvu: every pier head in another colour. Madhapur: the bright blue frame.
8. Raidurg: the line simply stops, closed by a lit advertising board.

## Not known
- long side walls: only the E wall of Raidurg is measured, its middle 80 m and all other long walls are unseen
- position of the boxes along the road: map and Street View disagree by up to 8 m (Durgam Cheruvu), 6 m (Madhapur); the map is used and the arms are placed relative to the box
- letters of the entrances except C at Raidurg
- lift positions at HITEC City and Madhapur
- stairs at the N end, E side of Durgam Cheruvu: none seen
- foot of the W corner arm at HITEC City
- plates of the Raidurg piers
- stair and escalator widths
- dwell time and reversal time
- published car dimensions from the maker
- night pictures newer than 2019
