# Street kit

Every fixed thing at the roadside: size, colour, where, how many.
Marks: [n] = source below. **P** = photo in `data/raw/photos/street/`, colours sampled, **sizes worked out by hand from the photo, ±15 %**. **E** = estimate. **G** = guess.
Photo names: `kv_...` KartaView, `wc_...` Wikimedia Commons; place and licence are in `sources.json` there. Reference only, not for shipping.
Colours are camera values. "Lit" is the sunlit face.

## 1. Who runs the street
The area left the old city corporation on 11 February 2026: Madhapur, HITEC City and Raidurg are now in **Cyberabad Municipal Corporation**; Jubilee Hills stayed with GHMC [1][2][3].
Old GHMC boards and paint are still up (inference: the office only opened in April 2026). Use "GHMC" on old, worn things and "CMC" on a few new ones. Police things say **Cyberabad** Traffic Police.

## 2. How many per 100 m
Both sides and median together, both carriageways counted as one road. All E, set from the photos, meant as spawn targets. "Metro" = the road under the viaduct. "Bazaar" = Madhapur main road frontage.
Road classes as in `roads.json`; `trunk` = flyover and bridge columns.
| Thing | Metro | Bazaar | primary | secondary | tertiary | campus road | residential | service | Flyover | Cable bridge |
|---|---|---|---|---|---|---|---|---|---|---|
| Street light poles | 7 | 7 | 6.5 | 6 | 3.5 | 6 | 2.5 | 1 | 4 | see dossier |
| Power poles, concrete or steel | 3 | 5 | 3 | 3 | 3.5 | 0.3 | 4 | 2 | 0 | 0 |
| Cable bundles crossing or along, spans | 5 | 9 | 5 | 5 | 6 | 0.5 | 7 | 3 | 0.5 | 0 |
| Cable coils on poles | 3 | 6 | 2.5 | 2.5 | 3 | 0 | 3 | 1 | 0 | 0 |
| Transformers | 0.3 | 0.5 | 0.3 | 0.3 | 0.4 | 0.1 | 0.4 | 0.1 | 0 | 0 |
| Manhole covers | 3 | 4 | 3 | 3 | 3.5 | 2 | 4 | 2 | 0 | 0 |
| Traffic signs | 3 | 2 | 3 | 2.5 | 1 | 2.5 | 0.3 | 0.2 | 2 | 1 |
| Direction boards, overhead or on a flyover side | 0.3 | 0.1 | 0.25 | 0.15 | 0 | 0.2 | 0 | 0 | 0.2 | 0.1 |
| Street or colony name boards | 0.3 | 0.6 | 0.4 | 0.6 | 0.8 | 0.6 | 1.2 | 0 | 0 | 0 |
| Speed breakers or rumble strips | 0.1 | 0 | 0.1 | 0.3 | 0.7 | 0.6 | 0.8 | 0.6 | 0.1 | 0 |
| Police barricades, outside junctions | 0.6 | 0.6 | 0.6 | 0.5 | 0.1 | 0.8 | 0 | 0 | 0 | 0.5 |
| Cones and spring posts | 1 | 0.5 | 1.5 | 1 | 0.2 | 2 | 0 | 0 | 3 | 0 |
| Hoardings on roofs or posts, incl. empty frames | 0.8 | 2 | 0.9 | 0.6 | 0.2 | 0.1 | 0.05 | 0 | 0.1 | 0 |
| Flex banners, small posters | 5 | 14 | 4 | 5 | 6 | 0.5 | 6 | 1 | 0 | 0 |
| Shop signs | 6 | 30 | 6 | 8 | 10 | 1 | 4 | 0 | 0 | 0 |
| Bins | 0.3 | 0.6 | 0.3 | 0.3 | 0.4 | 2 | 0.4 | 0.2 | 0 | 0 |
| Small litter heaps | 2 | 5 | 2 | 2.5 | 4 | 0 | 3 | 2 | 0.3 | 0 |
| Building material or rubble heaps | 0.4 | 0.8 | 0.4 | 0.5 | 0.8 | 0.2 | 1 | 0.5 | 0 | 0 |
| Stalls and carts, 9 to 21 h | 2 | 5 | 1.5 | 2 | 2.5 | 0.3 | 0.6 | 0.1 | 0 | 0 |
| Parked two-wheelers, day | 14 | 45 | 9 | 14 | 20 | 2 | 16 | 12 | 0 | 0 |
| Parked cars and autos at the kerb, day | 4 | 9 | 5 | 7 | 9 | 3 | 11 | 6 | 0 | 0 |
| Granite boulders, loose | 0 | 0 | 0.5 | 0.8 | 1 | 2 | 0.6 | 0 | 0 | 0 |
| Benches | 0.1 | 0 | 0.1 | 0.2 | 0 | 1.5 | 0 | 0 | 0 | 0 |

Do not space things evenly. Clump stalls, bikes, cables and litter at corners, bus stops and gates; leave 20 to 40 m quieter stretches between.
OSM already gives real positions for 47 bus stops, 23 signals, 33 crossings, 80 lift gates, 668 gates and 44 power towers (`data/raw/osm_nodes.json`). Use them first.

## 3. Kerbs, medians, barriers
| Thing | Size m | Colour, lit / worn | Notes | Source |
|---|---|---|---|---|
| Kerb stripes | blocks **0.45 to 0.50** long | see the next table | national rule is 0.50 [4]; paint is worn on tops and tyre-scuffed on corners | P, [4] |
| Footpath kerb | 0.15 to 0.22 high, 0.15 wide, chamfered | | plain concrete gutter strip 0.3 wide beside it | P kv_1097833606 |
| Median kerb | 0.30 to 0.45 high, 0.15 to 0.20 wide | | often a second, taller planter wall behind | P kv_2483759897, kv_1208519917 |
| Cable bridge kerb | 0.30 to 0.35 high | yellow and black | | P kv_1202985205 |
| Stone planter wall in the median | 0.65 high, rough dressed granite blocks 0.25 x 0.4 | stone #777964 / #988e77, painted coping | Gachibowli to Raidurg road | P kv_2556495001 |
| Metro planter wall | 0.75 high concrete, blocks 1.2 to 1.5 long in **white and blue-grey**; kerb below in the same two colours | white #c9c7c2, grey #7d7a7b | along Madhapur main road | P wc_Madhapur__91805_, kv_1187502881 |
| Metro planter wall at the HITEC City curve | 0.75 high, **painted plain black** | #434653, scuffed grey | | P wc_Hitec_City__Hyderabad__26528_ |
| Median width | 1.2 to 2.5 normal; 3 to 5 under the metro; up to 8 with trees near the lake road | | measure from the raster | E |
| Median nose | rounded, hazard board, spring posts, yellow diagonal paint | | | P |
| Precast concrete barrier | 0.80 high, 0.60 base, 2.0 to 3.0 long | yellow #f3cb10, black faded to #595f4f | amber blinker on some | P kv_2556494537 |
| Flyover parapet | 0.9 concrete, some with one red-brown pipe rail to 1.15 | **yellow and black chevrons** | black and white in 2020, yellow and black from 2022 | P kv_2536361977, kv_1202984869, kv_1417463225 |
| Underpass or ramp parapet, Knowledge City | 0.9 | **white and green chevrons**, green #3f644f at night | | P wc_Night_in_Hyderabad__India__81726_ |
| W-beam steel rail | 0.75 high | galvanised #9aa0a2, red and white reflectors | few, at ramps | E |

### Which kerb colour where
| Colours | Where seen | Hex |
|---|---|---|
| **Yellow and black: the default**, most main roads 2022 to 2026 | 17.4317,78.3715; 17.4347,78.3684; 17.4249,78.3790; 17.4443,78.3940; 17.4391,78.3764 | yellow new #fdc94d in morning sun, worn #9a723e, wet #bd9e55; black #252527 new, #595f4f faded |
| **Green and white** | the corridor Raidurg metro, IKEA, T-Hub, Knowledge City, Inorbit, ITC (2026), see the borders below | green #4c7658 to #3b6146, white #c8c1be |
| **Black and white** | inside the Mindspace park (2025, 2026); in front of the Westin (Jan 2025) | |
| White and grey | metro median, Madhapur main road | above |
| Plain concrete | plain footpaths, new roads, black at Mindspace roundabout | #a7a49c; #2c2c2d |
Not the all-India black and white: it is nearly gone here.

**Where each colour ends in the game** (`pipeline/ground_kerbs.py`; local metres x, z). The newest dated frame wins. How far a stretch reaches *across* the road is a guess everywhere: wide enough for both kerbs and the median.
| Stretch | Colours | From, to | Source |
|---|---|---|---|
| Main road Raidurg metro to T-Hub, both sides and median | green and white | (-609,-342) to (-182,726) | corridor-knowledge.md, line on painted kerbs, ride A, Apr and Oct 2026; tech-park.md, t-hub.md |
| Campus lane of Sattva, both sides | green and white | (-182,726) to (77,422) | same, A 1600 to 2000 |
| Road in front of Sattva, CapitaLand and Inorbit, to ITC | green and white | (-573,-126) to (260,515) | same, rides B and C; knowledge-city.md; inorbit.md |
| On to the bridge | green and white, then yellow and black | border at about (330,583) | corridor-bridge.md: green to 200 m (313,568), yellow and black from 250 m (352,599) |
| Cable bridge and Road No. 45 flyover | yellow and black | | corridor-bridge.md; cable-bridge.md |
| Mindspace flyover, kerbs at its foot and its four decks' parapet foot | green and white | whole length; **guess** for the western ramp | ride F Oct 2026; pier P19 Jan 2025 |
| Mindspace Junction | green and white; north-east entry yellow and black | rotary (-617,-178), radius 50; entry x > -617, z < -178 | mindspace-junction.md, photo Aug 2024 |
| Mindspace park | black and white | OSM way 292816639, east of the gate x -541 | mindspace.md, 2025 and 2026 |
| The Westin's front | black and white | x -178 to -84, z -472 to -432 | westin.md, Jan 2025; it was green and white in Feb 2020 |
| Dallas Centre Road at Knowledge Park and Commerzone | green and white | (-496,732) to (-443,1056); both ends **guess** | knowledge-park.md, commerzone.md |
| Knowledge City Road on Commerzone's east side | green and white | (-182,726) to (-262,951); ends **guess** | commerzone.md |
| Stations HITEC City, Durgam Cheruvu, Madhapur: all kerbs under the box and 30 m beyond | black and white | 17 m each side of the axis | metro-stations.md, section 5, Street View 2026 |
| Raidurg station, east kerb | green and white | x > -617, z -545 to -365 | same place, counted. corridor-knowledge.md has it plain grey under the metro; the newer view wins |
| Raidurg station, west kerb; the left footpath from T-Hub to Orwell; ITC's front | footpath kerb plain grey | x < -617, z -475 to -365; (-453,505) to (-221,695); (289,554) to (249,523) | corridor-knowledge.md, same line |
| Cyber Towers | yellow and black | | cyber-towers.md, black and yellow in front (2020). The junction itself was black and white in 2020; **not built**, no newer frame |
| Everywhere else | yellow and black | | the town's rule, table above |

Two sources disagree about IKEA's front: ikea.md has it black and white and worn (24 Jan 2022), the corridor frames of Apr and Oct 2026 show green and white only. The game follows 2026.
Not in the game: white and blue-grey blocks under the metro at Madhapur (no paint class for them).

## 4. Railings
| Kind | Size | Colour | Where | Source |
|---|---|---|---|---|
| Footpath rail, vertical bars | 1.0 high, posts each 2 m, bars each 0.12, round steel top pipe | silver-grey, dusty | junctions, metro | P kv_1097833606 |
| "Wave" median rail: arched panels in turn bronze and dark grey | 1.1 high, panels 2.0 to 2.5 long | bronze #98897b lit, #8c7a6a; dark grey #4a4a4b | Khajaguda road | P kv_2483759897 |
| Light blue tube rail over a hedge | 1.0 | #87aab5 lit, #56757f | near Gachibowli | P kv_2556494537 |
| Brown pointed bars on a low wall | 1.1 | #5a4236 | green plots | P wc_Tgsrtc_electric_bus |
| Bridge outer rail, steel waves | see landmark dossier | stainless | cable bridge | P kv_1202985205 |
| Mindspace roundabout: pairs of flat steel posts with 5 wire ropes | 1.0 high, pairs each 3 m | dark bronze #5c5048 | round the circle | P wc_Mindspace_Madhapur_road__30932_ |
| Bollards | 0.9 to 1.0 high, Ø 0.11 | white with grey cap; or steel with yellow and red bands; or yellow and black, Ø 0.14 | gates, crossings | P wc_Hitec_City__43754_, wc_Night_in_Hyderabad__India__81726_ |
| Spring posts | 0.75 high, Ø 0.08, base Ø 0.20 | orange faded to #b18f75, new #d58c77, 2 white bands | gores, flyover centre lines, some roped together | P kv_2536361977 |

## 5. Footpaths and small ground things
| Thing | Size | Look | Source |
|---|---|---|---|
| Footpath width | 1.2 to 2.5; campus 2.5 to 4 | blocked every 15 to 30 m by a pole, stall, bike or box | P, E |
| **Zigzag concrete pavers in a red and grey chequer** | units 0.225 x 0.11, colour squares about 0.22 | red faded to pink #dbb4ac in glare, shaded #a0706a (E); grey #d6d3cd lit, #ada69f | the HITEC City standard, P wc_Hitec_City__Hyderabad__53165_ |
| Rectangular pavers, red, grey, dark grey at random | 0.30 x 0.20 to 0.30 | | Madhapur main road, P wc_Madhapur__91805_ |
| Chequered square tiles, red and grey | 0.30 | | bus shelter at Hitech City X Roads, P wc_Between_Hitec_City_and_Timmidkunta |
| Plain grey pavers | 0.20 x 0.10 | | IKEA |
| Damage | 8 to 15 % of tiles missing or sunk, sand and weeds in gaps, trenches filled with loose earth | | E |
| Yellow tactile strip | 0.30 wide, bumps | #d2a93a, on new paths only | E |
| **Aqua cycle lane**, wide median road near HITEC City | 1.8 to 2.0 wide with 0.25 white border lines, kerb blocks between it and the road, large white rider symbol 2.2 long | faded aqua #8aa39d in sun (E from P), cracked | autos park on it; P wc_Bicycle_lane (two photos) |
| Manhole, round concrete in a square frame | Ø 0.60, up to 0.90 | #a59f94, two lifting eyes, often 2 to 5 cm above or below the road | P wc_Durgan_Cheruvu_Road__43207_ |
| Iron manhole or valve box | Ø 0.56, 0.3 square | rusty black | E |
| Kerb inlet and slot drain | 0.5 to 0.9 | broken grating | E |
| Zebra | bars 0.5 wide, 0.5 gaps, 3 long | worn 30 to 60 % | bar width by rule [4], P wc_Night |
| Lane dash | about 3.0 to 3.5, gap about the same | white; studs between | P kv_1202985205 |
| Edge line | 0.10 to 0.15 solid white, yellow by the median | | P |
| Potholes and patches | patches 0.5 to 3 m, darker | 1 to 2 per 100 m on side roads | P kv_2623729279 |

### Speed breakers
| Kind | Size | Look | Source |
|---|---|---|---|
| Rubber, bolted | units **0.50 x 0.35 x 0.05 high** | black and yellow in turn, some units missing | tender [5] |
| Asphalt hump | 3 to 4 long, 0.08 to 0.10 high | white or yellow stripes, worn | E |
| Rough local hump | 0.6 to 1.0 long, 0.10 high | unpainted | side streets, E |
| Rumble strips | sets of 5 to 6 thick paint bars, 0.3 wide, 0.3 to 0.5 apart, 10 to 15 mm | yellow or white | before flyovers and junctions; people complain that they are too thick [6] |

## 6. Lights and signals
| Thing | Size | Look | Source |
|---|---|---|---|
| **Median pole, twin arm** | 9 to 9.5 high, arms 1.5 to 2.0 each way, spacing about 30 | octagonal grey galvanised pole; curved arms on older, straight on newer | P kv_2556494537 |
| Flyover pole, twin straight arms in a flat V | about 12 above the deck, each 25 | on the centre barrier | P kv_2556497337 |
| Flyover or side pole, single | 8 to 9, arm 1.5 to 2.0 | on the parapet | P kv_2536361977 |
| Footpath pole, single LED | 7 to 9, spacing 25 to 30 | flat square-ended LED head 0.65 x 0.30 x 0.10, grey, tilted 10 to 15 degrees | P wc_Mindspace_Madhapur_road__79133_, wc_Mindspace_Madhapur_road__96961_ |
| Lamp on a power pole | at 5.5 to 6.5, arm 1 to 1.5 | side streets | E |
| Decorative two-level pole | 8, arms at two heights | Knowledge City road, 2020 | P kv_1202985001 |
| High mast | 20 to 25, ring of 8 to 12 floodlights | IKEA junction, Cyber Towers | P wc_Hyderabad_motorcycle_traffic |
| Pole base | concrete block 0.45 x 0.45 x 0.5, bolts, open cable box | poster scraps, painted number | P wc_Near_Hitec_City_Road__42168_ |
Light colour and how many are dead: `light-weather.md`.

| Signal part | Size | Look | Source |
|---|---|---|---|
| Side post | 3.2 to 3.6 high, Ø 0.11 | black, or black and white bands | P kv_2483760009 |
| Cantilever | 5.5 to 6 clear, arm 4 to 7 | galvanised | P kv_1721049625 |
| Lamp heads | 0.30 lenses, housing 0.35 x 1.05 x 0.2, visor | LED dots, **full arrows** for each direction, green arrow shown with a red ball | P |
| Countdown | box 0.35 x 0.35, two digits | red, then green; on 60 to 70 % of signals (E) | P, `traffic.md` |
| Message board | 1.5 to 2 x 0.5 | black, amber dots | on the post arm, P kv_2483760009 |
| Cameras | 2 to 4 white bullet cameras on each junction, grey box, solar panel on some | | P wc_Hitec_City__Hyderabad__81533_ |
| People signal | 0.2 lenses, red standing person | Cyber Towers | P wc_Hitec_City__Hyderabad__81533_ |

## 7. Signs and boards
| Sign | Size | Colour | Source |
|---|---|---|---|
| Round order sign | Ø 0.60 up to 65 km/h; 0.90 above 80 | red ring 0.05, white, black | rule [7] |
| Warning triangle | side 0.60 up to 50 km/h, 0.75 to 65, 0.90 to 80 | red border 0.045 to 0.07 | rule [7] |
| Lower edge | 2.1 to 2.5 above the kerb; at least 0.30 from the kerb line | backs are grey, posts black and white bands of 0.25 to 0.30 | rule [7], P |
| Blue square signs (U-turn, parking, bus) | 0.60 x 0.60, or 0.45 x 0.60 with text | blue #1f57a5, white | [7], P kv_846825186 |
| "30 SPEED LIMIT" local board | 0.45 x 0.60 | white, red border | P kv_1175118265 |
| Chevron board | 0.45 x 0.60 | **yellow #ce8c08 with black arrow** | P wc_Bicycle_lane |
| **Direction board on a flyover side** | about 3.5 x 1.0 | blue #08689f (glare #589ac4), white border 0.04, 3 columns, two place names each, arrow below, Latin letters only | P wc_Hyderabad_motorcycle_traffic (17.4399,78.3774) |
| Gantry over the road | lower edge at least **5.5** [7], posts 0.35 steel, panels 1.5 to 2 high | the city type is **mostly advert with a small navy panel at the left**, Telugu and English, arrows | P kv_588801878 |
| Estate direction board (industrial area) | 1.5 wide, 2.6 high, slab standing on the footpath | light grey, black letters, small red arrows, list of 12 places | P wc_Hitec_City__Hyderabad__53165_ |
| Distance to lettering | x-height 65 to 100 mm on side boards | | [7] |

Place names for boards (Telugu as on real signs; spelling checked by the author only):
| English | Telugu | English | Telugu |
|---|---|---|---|
| HITEC City | హైటెక్ సిటీ | Kondapur | కొండాపూర్ |
| Madhapur | మాదాపూర్ | Jubilee Hills | జూబ్లీ హిల్స్ |
| Raidurg | రాయదుర్గం | Durgam Cheruvu | దుర్గం చెరువు |
| Gachibowli | గచ్చిబౌలి | Kothaguda | కొత్తగూడ |
| Mindspace | మైండ్‌స్పేస్ | Mehdipatnam | మెహదీపట్నం |

### Street name boards
**No official size or drawing was found.** Three kinds seen, all with their own layout:
| Kind | Size | Layout | Use |
|---|---|---|---|
| Old concrete **arrow-shaped** colony board, on one post | 0.95 long (with 0.15 point) x 0.35 high x 0.06 thick, post Ø 0.13, lower edge 1.0; a sponsor plate 0.35 x 0.35 hangs below | white field, light blue #3f86c9 frame, navy hand-painted capitals: avenue and colony with PIN on line 1, street number and house ranges on lines 2 and 3 | Patrika Nagar and Madhapur colonies, leaning, chipped (P wc_Near_Hitec_City_Road__42168_) |
| Navy enamel plate nailed to a wall or post | 0.45 to 0.60 wide x 0.60 to 0.70 high | navy #1d3363, white capitals, arrow | colony entrances (P wc_Kavuri_Hills_Road__25547_), auto stands 0.9 x 0.5 (P wc_Hitec_City__Hyderabad__73828_) |
| Blue city board on two posts | 0.90 x 0.45, lower edge 2.1 | blue #1f57a5, white border; **Telugu above, English below**, letters 70 and 60 mm; ward or circle in small type | **G**: general Hyderabad pattern, no local photo |

## 8. Overhead cables and power
| Thing | Size | Look | Source |
|---|---|---|---|
| Concrete power pole | made 8.0, 9.1 and 11 long [8], 1.5 in the ground: **6.5, 7.6 and 9.2 showing**; tapering, about 0.30 x 0.15 at the foot, 0.15 x 0.12 on top | #9a958a, hollows on the wide faces, bill scraps | [8], section E |
| Rusty steel rail or tube pole | 8 to 9 | brown #6b4a3a | very common in Madhapur (P wc_Kavuri_Hills_Road) |
| Cross-arms | V-shaped 1.2 to 1.5, brown or white insulators | 3 wires on top (11 kV), 4 to 5 below or one twisted black bundle | P kv_588794930 |
| **Fibre and TV tangle** | 15 to 40 black cables of 5 to 12 mm in a sagging bundle at 4 to 5.5; sag 0.4 to 1.0 over 25 to 35 | loose ends hanging to 2, **coils Ø 0.4 to 0.7 at about 3**, black plastic boxes, orange pipes at the foot | P kv_576118326, wc_Durgan_Cheruvu_Road__43207_ |
| Clearance drives | cut in 2025, tangles were back or never gone in 2026 | cut stumps, heaps of cable on the footpath | [9][10] |
| Transformer on a two-pole frame | 100 kVA: 1.2 x 0.9 x 1.4 on a platform at 2.5 to 3; poles 2.4 apart | dark grey #3d4348, fins, brown insulators, red danger plate | size E |
| Transformer on a plinth | plinth 0.5 to 1.0, in a **mesh cage 1.8 high**, 2.5 x 2.5, dull yellow | adverts tied to the mesh, rubbish behind | P wc_Hitec_City__12757_ |
| Danger plate | 0.20 x 0.25, red, white skull, "415 VOLTS" in Telugu, Hindi, English, Urdu and more | | P `High_voltage_danger` photo |
| Street cabinet, telecom or LT box | 0.8 x 0.4 x 1.2 | grey-green, open door | E |
| Lattice high-voltage tower | see `osm_nodes.json`, 44 of them; 25 to 35 high | galvanised | P kv_2556495001 |

## 9. Police things
| Thing | Size | Look | Source |
|---|---|---|---|
| **Barricade, Cyberabad type** | 1.8 to 2.0 wide x 1.2 high, two hinged or fixed frames 0.6 deep, four iron wheels Ø 0.12; round tube 40 to 50 mm | yellow tube #dbad30 (shade #aa781d) with **dark red bands #a5444b on top and side**; wire mesh; white board with red border and red capitals, crests left and right, number in a navy disc; red blinker in a yellow cage on each corner; chained in rows | P kv_2483760009 |
| Barricade, older sponsored type | 1.5 x 1.2, A-frame | blue tube #1c5269 to #3b7e9d, white board, sponsor below; small iron wheels blocked with a stone | P wc_Hyderabad_Traffic_Police_booth |
| Texts on boards | | "BETTER LATE THAN NEVER, DRIVE SAFE FOREVER"; మీ భద్రత కోసం హెల్మెట్ ధరించండి (wear a helmet for your safety) | P |
| **Traffic booth** | drum Ø 1.1 x 1.1 high on a round plinth Ø 1.5 x 0.45; four posts; flat roof at about 2.3 above the plinth with a name box 1.7 x 0.30 | near black #1b1d25, red band #e41d2d, yellow line #edb20f, white capitals "CYBERABAD TRAFFIC POLICE", one ceiling light; plinth green and white | P wc_Hyderabad_Traffic_Police_booth, 17.4374,78.3802 |
| Closed police kiosk | 1.5 x 1.5 x 2.4 | white and blue, sponsor board on the roof | P kv_846825186 |
| Cone | 0.75 high, base 0.4 | red #b63d4f with two white bands | P kv_2483759897 |
Junctions have 6 to 16 barricades standing in rows, some pushed aside, one lying flat (E). Draw your own crest, do not copy it.

## 10. Bus shelters
| Kind | Size | Look | Source |
|---|---|---|---|
| Standard | 6 to 9 long, 1.8 deep, 2.6 to the roof | white posts, curved or flat roof, **light blue fascia 0.4 high** with the stop name in Telugu and English in white, bench of steel pipes, advert box on the back, a huge advert 1.5 to 2 high on the roof, solar panels on some | P kv_2556496409, wc_Between_Hitec_City_and_Timmidkunta |
| Air-conditioned | about 12 x 3, glass | opposite Shilparamam, opened 22 May 2018 | [11], size E |
| No shelter | a pole with a round or square sign, people stand in the road | only 13 of 47 mapped stops are tagged with a shelter (`osm_nodes.json`) | |

## 11. Hoardings, banners, posters
| Thing | Size | Look | Source |
|---|---|---|---|
| Roof hoarding | 12 x 6 or 9 x 6 (E) | **many are bare steel grids**: adverts above 15 feet (4.6 m) are banned, confirmed again in 2026 [12][13]; lamps on arms still stand | P kv_1187502881 (empty frame), kv_588801878 |
| Low hoarding on posts | 6 x 3, lower edge 1.5 | flats, schools, jewellery | E |
| Pier advert | 1.5 x 3.0 framed light box, lower edge 1.8 to 2.0 | on the **faces towards traffic** | P kv_1187502881 |
| Median box | 1.2 x 1.8 or a black panel 1.0 x 1.6 on a post | each 40 to 60 m under the metro | P wc_Hitec_City__Hyderabad__26528_ |
| Flex banner | 1.2 x 0.9 up to 3 x 6 on bamboo or tied to rails | illegal but always there; fined now and then [14] | |
| Small bills | A4 to A3 | "TO LET", hostels, coaching, plumbers on every pole up to 2.2 | P |
| Hand-painted wall adverts | wall high | blue, yellow, black on white, half scraped off | P wc_Streetviews_near_Durgam_Cheruvu_lake__30822_ |
| Plot notice | 1 x 0.7 | "THIS LAND BELONGS TO ..." in white on black or black on white | P; invent the name |

### Political and greeting banners: invented only
Look: portraits in a row (one large, 6 to 20 small round ones along the bottom), folded hands, party colours as a gradient, flowers, big Telugu script with a white outline, corner tied with rope, sagging. Put on railings, medians and at junctions before festivals and birthdays. Texts:
| Telugu | English |
|---|---|
| జన్మదిన శుభాకాంక్షలు | Birthday greetings |
| హార్దిక స్వాగతం | A warm welcome |
| దీపావళి శుభాకాంక్షలు | Happy Deepavali |
| మీ సేవలో... | At your service... |

| Invented party | Symbol | Colours |
|---|---|---|
| Nava Cheruvu Samithi, నవ చెరువు సమితి (New Lake Committee) | a heron | teal #12807a and sand #e8d7a5 |
| Mamidi Mitra Mandali, మామిడి మిత్ర మండలి (Friends of the Mango) | a mango | mustard #d59a1c and maroon #6e1f2e |
| Nagara Needa Vedika, నగర నీడ వేదిక (City Shade Forum) | an umbrella | violet #5a3f99 and white |
Avoid real parties' signs and colour pairs: hand, lotus, car, bicycle, kite, elephant, broom; pink alone, saffron with green, yellow with red. Drawn or generated faces must not resemble real politicians. Search each invented name once before release.

## 12. Bins, waste, building sites
| Thing | Size | Look | Source |
|---|---|---|---|
| Twin public bin | 2 x 60 l on a frame, 1.1 high | green and blue, one lid gone | E |
| Wheeled bin | 0.58 x 0.74 x 1.07 (240 l) or 1100 l steel | dark green | P wc_Bicycle_lane (green bin), size standard, E |
| Mindspace bin | 0.45 x 0.45 x 0.95, in pairs | dark bronze-black | P wc_Mindspace_Madhapur_road__30932_ |
| Litter heap | 0.5 to 2 m | plastic bags, coconut shells, flower garlands | P |
| **Corrugated sheet fence round plots** | 2.4 to 3.0 high; sheets 1.0 wide | blue #2682af (new) to rusty; white-grey #b9babb upright sheets up to 5 m near Raidurg station | P kv_2623793295, wc_Along_Hitec_City_Road__50516_ |
| Sand, gravel heap | 3 to 6 m wide, 1 to 1.8 high | sand #b89a6c, gravel #8f8a84 | on the road edge, P wc_Madhapur__50937_ |
| Brick stack | 1.5 x 1 x 1.2 | #9b5a45 | P wc_Madhapur__20297_ |
| Scaffold: bamboo or timber poles, rope | | small sites | P |
| Safety net on towers | | green #2f7d5b or blue #2f66b5 | P wc_Mindspace_Madhapur_road__94522_, kv_2483760009 |

## 13. Walls and gates of IT parks
| Thing | Size | Look | Source |
|---|---|---|---|
| Compound wall, IT park | 1.8 to 2.4, plus 0.5 to 0.9 of mesh, grille or razor coil | white, cream or grey plaster with rain streaks; stone cladding at the gate; hedge or creepers in front | P wc_Along_Hitec_City_Road__89477_ |
| Raised part | precast panels to 4 to 5 | off-white | data centre wall, same photo |
| Block wall | 1.8 to 2.0 | unplastered grey blocks, concrete posts each 3 m | P wc_Hitec_City__Hyderabad__53165_ |
| Precast slab wall round plots | posts each 2.1, 5 to 6 slabs of 0.3 | grey, panels missing | P wc_Hitec_City__75790_ |
| Gate | sliding or swing, black steel bars, 5 to 7 wide x 2 | "IN GATE" and "OUT GATE" plates, white on dark green 0.6 x 0.2 | P wc_Along_Hitec_City_Road__61833_ |
| Boom | arm 3.5 to 6, at 1.0; cabinet 0.35 x 0.35 x 1.05 | red and white bands; cabinet red, orange or grey | P wc_Along_Hitec_City_Road__89477_ |
| Cabin | 1.5 x 1.5 to 2.5 x 2.5, 2.5 high | white or grey steel with windows on 3 sides, red or blue striped awning, chair outside, register | P wc_Hitec_City__43754_, wc_Along_Hitec_City_Road__89477_ |
| At the gate | 2 to 4 cones, convex mirror Ø 0.6, tyre killer or hump, "NO PARKING", "VISITORS" board, fire extinguisher, water can | | E |
| Name sign | wall 4 to 8 long x 1.5 to 2 high, steel or lit letters | invent the names | P |

## 14. Granite boulders
| Thing | Value | Source |
|---|---|---|
| Size | loose 0.8 to 4; outcrops 5 to 25, rounded, stacked and balanced | E |
| Colour | pink-grey #a8988a lit, #7d7268, black water streaks #3f3b38, orange lichen stains | E |
| Where | lake slopes, Kavuri Hills, plots, preserved in campuses with lighting ("rocks" garden at Mindspace) | P wc_Mindspace_Madhapur_road__28923_ |
| Broken rubble, blasting faces | sharp, fresh grey #9d9a96, drill grooves | at building sites, E |

## 15. Metro piers
| Thing | Value | Source |
|---|---|---|
| **Spacing** | **31 m**: piers 18 and 43 are 783 m apart (25 gaps, GPS error about ±0.6 m per gap). Agrees with 49 piers over 1.5 km | P kv_1187502881 (17.45007,78.37946) and kv_1100409354 (17.44332,78.37723), [15] |
| Shaft | 1.7 ± 0.2 wide, square with rounded or chamfered edges and upright grooves, flaring to 2.9 at the head | P kv_1187502881, wc_Hitec_City__Hyderabad__26528_ |
| Underside of the viaduct | about 7 above the road there; tracks about 8.5 [16] | P, [16] |
| Colour | #7a7b76, sun #a0a5ac, streaked black under joints | P |
| Ids | stencilled "HTCRDM-18" and up (HITEC City to Raidurg); a blue plate "C1677" 0.4 x 0.2 further back | P kv_1187502881, kv_1100409354 |
| Dressing | advert on faces towards traffic; art or creepers on the sides; about each fifth was planned as a garden [17], few are green now (E) | |
| Foot | red and white chevrons, shrubs, planter wall | P kv_846825186 |

## 16. Stalls and carts
Sizes are E unless P. Reference height for the counter 0.85 to 0.95.
| Stall | Size L x W x H | Look and goods | Hours |
|---|---|---|---|
| **Tea stall, cart** | 1.8 x 1.0, roof at 2.2 | steel top, gas ring, big aluminium pot, strainer, row of glasses and paper cups, biscuit jars, blue tarp or umbrella, 3 to 6 plastic stools, bin full of cups | 6 to 1 h |
| Tea kiosk, box shop | 2.4 x 1.8 x 2.4 | painted steel box, flap shutter up as an awning, signs of tea brands (invent) | 6 to 23 h |
| Irani chai and bakery | shop with counter, 5 to 8 wide | dark red sign with cream letters, glass case with biscuits and puffs, standing tables | 7 to 23 h, P wc_Madhapur__36070_ |
| **Tiffin cart** | 2.0 x 1.1, roof at 2.2 | steel body, black griddle 0.7, steamer, chutney buckets, banana leaf or paper plates | 6.30 to 11, 18 to 23 h |
| Fast food box | 2.2 x 1.2 x 2.4 | steel and glass, red panels with yellow letters, rows of eggs on shelves, wok flame | 17 to 0.30 h, P wc_Hitec_City__12757_ |
| **Fruit cart** | 1.8 x 1.1, deck at 0.9, four spoked wheels Ø 0.55 | pyramids of fruit on green or red paper: guava, papaya, banana, apple, orange, custard apple until November; scales, umbrella Ø 1.8 | 8 to 21 h |
| Fruit table | 1.0 x 0.6 steel folding table | 3 to 5 bunches of bananas, seller on a plastic chair | P wc_Madhapur__91805_ |
| **Coconut seller** | pile 1.5 to 2.5 x 1.2, 1.0 to 1.3 high, on a cart or the ground | green coconuts #7a8a3a to #a39a4a, long knife, straws, heap of empty shells, palm frond | 8 to 19 h, P wc_Hyderabad_India_-_Cocnouts_on_a_cart |
| Pan and cigarette box | 1.2 x 1.0 x 2.1 on legs or blocks | red, blue or green box, hanging strings of sachets, jars, wet cloth, lighter on a string | 8 to 0 h |
| Sugar cane juice | 1.6 x 0.9 | green cart, roller with a wheel, cane bundle, ice box | 10 to 20 h |
| Flowers | basket or 1.0 table | jasmine and marigold strings #f0a020 | 6 to 10, 16 to 20 h |
| Momo, corn, pani puri | 1.2 to 1.5 carts | glass case, bright letters, LED strip | 16 to 22.30 h |
| Breakfast on a bicycle | bicycle with two steel cans | idli, chai | 5.30 to 9 h, P wc_Breakfast_on_Wheels |
| Helmets, phone covers, sunglasses | 2 to 4 m along a railing or on a sheet | rows of helmets | 10 to 21 h |
Tarps are mostly **blue #2f6fb0**, some black, orange or yellow. Umbrellas: big, patched, red and yellow or rainbow. Lamps: one white LED bulb or strip from a battery.
Stalls stand on the footpath edge, facing the footpath in commercial streets and facing the road at stops. In 2026 many were cleared in drives; carts come back sooner than built stalls [18], `people.md`.

## 17. Parked two-wheelers
| Rule | Value | Mark |
|---|---|---|
| Angle | 60 to 90 degrees to the kerb, front wheel in, side by side each 0.65 to 0.75 | P, E |
| On the footpath | half of them on main roads | P |
| Stand | side stand, leaning 10 to 13 degrees **to the left**; tight rows on the centre stand | E |
| Handlebar | turned to the left, locked | P wc_Hitec_City__43754_ |
| Row length | shops 4 to 15, office gates and metro 30 to 200 | E |
| On them | dust, helmet on the mirror or lock, cardboard or newspaper on the seat against sun, a crow or a person sitting | E |
| Turnover | shops 10 to 40 min, metro all day | E |

## 18. Small things that make it Hyderabad
Lemon and chillies on a string over shop doors; marigold garland on a gate; rangoli in white powder at a doorstep in the morning; a small shrine at a peepal with red and yellow cloth; plaster arch with painted gods over a lane (P wc_Hitec_City__12757_); flag strings between poles; water cans (20 l, blue) at doors; a dog on a gatepost (P); a cow now and then in side streets (E); shoes outside a shop; a plastic chair with three good legs; coils of cable used as a seat.

## Gaps
- Street name boards: no city drawing or size. Lamp poles: no published height or spacing; mine come from single photos.
- Sizes marked P are from one photo each with an assumed camera height of 1.3 m.
- All "per 100 m" values are estimates for tuning. No inventory exists in the open.
- Stall sizes were not measured. Kerb colours change with each repaint: date them by the photo.

## Sources
1. Siasat, Telangana splits GHMC. https://www.siasat.com/telangana-govt-splits-ghmc-cyberabad-and-malkajgiri-corporations-created-3340108/
2. Siasat, areas under the new corporations. https://www.siasat.com/check-out-areas-under-new-ghmc-malkajgiri-and-cyberabad-corporations-3340409/
3. Siasat, CMC office inaugurated. https://www.siasat.com/cyberabad-municipal-corporation-office-inaugurated-at-hitech-city-3448363/
4. IRC:35-2015 road markings (0.50 m kerb and zebra blocks). https://law.resource.org/pub/in/bis/irc/irc.gov.in.035.2015.pdf
5. GHMC tender, rubber speed breakers, Feb 2025. https://ghmc.gov.in/Documents/20250204111958072Tender_Speedbreaker.pdf
6. Deccan Chronicle, rumble strips at PJR flyover. https://www.deccanchronicle.com/southern-states/telangana/ghmc-breaks-promise-rumble-strips-pjr-flyover-1887780
7. IRC:67-2012 road signs, clauses 4.2 to 4.7, tables 14.4 and 15.1, read in the document. https://law.resource.org/pub/in/bis/irc/irc.gov.in.067.2012.pdf
8. TGSPDCL cost data 2024-25, pole lengths (from search results). https://tgsouthernpower.org/resources/PDF/Tarrif_Regulations/Cost-data%20FY%2024-25.pdf ; depth 1.5 m from the APSPDCL schedule.
9. Deccan Chronicle, tangled cables. https://www.deccanchronicle.com/southern-states/telangana/tangled-unused-cables-continue-to-endanger-hyderabad-despite-rental-relief-1998630
10. Telangana Today, cable removal. https://telanganatoday.com/spdcl-asks-cable-operators-internet-providers-to-remove-cables-from-electric-poles
11. The News Minute, AC bus shelter. https://www.thenewsminute.com/article/hyderabad-gets-its-first-ac-bus-shelter-baby-feeding-room-wifi-atms-and-more-81728
12. NewsMeter, no hoardings above 15 feet. https://newsmeter.in/hyderabad/no-hoardings-above-15-feet-within-ghmc-says-rti-732872
13. Telangana High Court, March 2026. https://tshc.gov.in/documents/currentsection_2026_03_07T12_23_49.pdf
14. Telangana Today, unauthorised adverts. https://telanganatoday.com/ghmc-launches-special-drive-to-remove-unauthorised-advertisements
15. A 2017 news report on the HITEC City to Raidurg extension (49 pillars, 1.5 km), read only as a search summary.
16. Telugu360, track height. https://telugu360.com/?p=14201
17. Deccan Chronicle, vertical gardens. https://www.deccanchronicle.com/nation/current-affairs/170618/ghmc-will-install-vertical-gardens-to-adorn-metro-rail-pillars.html
18. Deccan Chronicle, vending zones. https://www.deccanchronicle.com/southern-states/telangana/street-vending-zones-fail-to-take-off-in-hyderabad-1958023
