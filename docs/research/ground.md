# Ground: terrain, roads, decks

What `pipeline/` puts into `public/world`, where each number comes from, and what is a guess. Local metres, y = 0 at 560 m above sea level.
Rebuild with `node tools/heavy.mjs cpu -- data/.venv/bin/python pipeline/bake_ground.py`, prove with `python pipeline/verify_ground.py`.

## Sources
| What | Source | Licence |
|---|---|---|
| Relief | Copernicus DEM GLO-30, tile N17 E078, two blocks (`terrain_fetch.py`) | Copernicus DEM licence, free with attribution |
| Check of the relief, lake levels | ICESat-2 laser heights ATL03, ATL06, ATL08, ATL13, 37 passes 2018 to 2026 (`data/raw/survey/icesat2`) | NASA, public domain |
| Open water and green cover | Sentinel-2 L2A scenes of 2026-12-13 and 2026-04-07 (`terrain_sat.py`) | Copernicus Sentinel licence, free with attribution |
| Roads, bridges, land use, lake shore, crossings, signals | OpenStreetMap, 2026-12-24 | ODbL |
| Bridge deck | `landmarks/cable-bridge.md` | own measurements |

## Terrain
- A stiff sheet is fitted under the radar surface, pulled up less than down, so that houses and trees fall away. It bends over about 13 m on open hills and 40 m between dense houses.
- **Independent check:** 504 ICESat-2 ground segments (ATL08, geoid EGM2008 +76.59 m) minus the fitted ground: median -0.13 m, middle half -1.6 to +1.7 m. No bias, but single places can be 2 to 3 m off.
- **Laser correction** (`terrain_laser.py`): the sheet is bent towards 2,064 laser ground points (`data/survey/ground_points.csv`), weaker with distance, nothing beyond about 90 m. Another 295 points lie more than 4.5 m from the sheet; they are taken for roofs, pits or building sites and left out (*guess*: a few may be real slopes).
  Tested by leaving out whole satellite passes and predicting them: error 1.70 -> 1.60 m rms over all, mean 1.32 -> 0.92 m where a fitted point is close (589 points), unchanged where none is within about 60 m. So most of the city is as good as the radar: **1 to 3 m, not centimetres**.
  Shapes between fitted points are smooth by construction: walls, terraces and small cuttings are missing.
- Start place in front of Sattva Knowledge City: levels, kerb line, gate mouths, lanes and widths of both carriageways come from camera solves of photographs by the modeller of that front (`ground_sattva.py`).
- Roads at grade are then solved together (about 80,000 heights): smooth, neighbours level with each other, grades within limits. Where a lane climbs a hill off a main road, the lane gives way: Dallas Centre Road runs in a cutting near (-438, 1161). The owner's own pictures of the junction (apple-views 33, 34) show that cutting with bare rock on both sides; its depth in the game, up to about 20 m, comes from solving the road heights and is not measured. The ground is pulled to them; the pull fades out between 6 and 13 m from the asphalt, so verges are slopes, not steps.
- Grade limits: trunk to secondary and links 8 %, tertiary 10 %, residential and service 12 %, foot paths 22 %, mapped steps 50 %.

- **Cyber Towers' podium** (`ground_podium.py`): solved photo cameras put the main road 2.4 m (north-east) to 4 m (east) above the podium floor, +-1 m (`landmarks/cyber-towers.md`). The elevation data are too coarse to show it and no laser track passes within 420 m, so the site is cut 3.6 m into the ground, to y 19.65. *Guess:* that the podium lies low and not the road high, and where the bank runs.
- **Known doubt, Knowledge City Road** between about (-230,700) and (-100,820): one solved photo camera puts the lay-by near y 28; the ground has 34. No laser point lies on that stretch. The nearest good ones, at (1,869) to (-3,910), read 1.6 to 2.6 m below our ground. Not changed.

- **Building 18's pit** (`ground_mindspace.py`), about (-565,-274): place, rock and hoarding are known (`landmarks/mindspace.md`). *Guess:* its outline on the free ground there, and the floor some 10 m under the street.

### Water
- **Pit beside Mindspace junction** (OSM 122796940): still dark water in the infrared scenes of April and December 2026 (`landmarks/mindspace-junction.md`). *Guess:* its level, y 29.7, 6 m under the road.
| Lake | Level (y) | From |
|---|---|---|
| Durgam Cheruvu | **-1.6** (558.4 m) | ICESat-2 ATL13: -1.82 (Nov 2021), -1.63 (Mar 2024), -1.40 (Oct 2024). High water -0.87 (Aug 2026). Copernicus says -4.5 and is not used |
| Khajaguda Talab / Malakam Cheruvu / Sunnam Cheruvu | -3.3 / -17.1 / -0.25 | ICESat-2 ATL06 on the water |
| others | Copernicus | not checked |

- Shores: Durgam Cheruvu keeps the mapped shore (93 % of it is water in the satellite scene). The other lakes are cut to the open water of 13 December 2026; the rest of their outlines is dry bed or weed. OSM ways 736415579 and 738077250 show no water and are left out.
- **OSM way 122796940** at (-665, -256), beside Mindspace junction: outline unchanged since 2011. Both 2026 scenes show a dark overgrown patch (near infrared 0.09, lake 0.025), not open water. *Guess: plain ground.*
- *Guess:* lake beds, 3 m deep at most. No depth survey found.

## Structures
Published figures used for width, lanes and headroom. No profile drawing was found for any of them. **Heights are solved, and pulled to laser readings where a satellite track crosses** (`data/survey/deck_levels.csv`, met within 0.5 m on the cable bridge, Road No. 45, Mindspace, Shaikpet, the metro and Bio-Diversity level 2). Everything between the readings: grades up to 5.5 %, 5.5 m headroom over roads, long crest curves, and default levels of 7.6, 14.8 and 20.5 m above ground for OSM layers 1, 2 and 3 (*guess*).

| Structure | Published | Source |
|---|---|---|
| Durgam Cheruvu cable bridge | stayed part 426 m (96 + 233.85 + 96), 764 m with ramps, deck 25.8 m, 3 + 3 lanes, footpaths 1.8 m | [Wikipedia](https://en.wikipedia.org/wiki/Durgam_Cheruvu_Bridge), [Construction World](https://www.constructionworld.in/gold/transport-infrastructure/highways-and-roads-infrastructure/span-of-success/24878) |
| | road at y 21.3 (west end), 22.5 (middle), 22.2 (east end): 23 to 24 m above the water | ICESat-2, five readings on the deck; the 19 m estimated from photographs was too low |
| Road No. 45 elevated corridor | four lanes, joins the bridge | same articles |
| Mindspace underpass | 365 m, box 83 m, 28.8 m wide, headroom 5.5 m, six lanes | [The News Minute](https://www.thenewsminute.com/article/major-relief-techies-ktr-opens-underpass-mindspace-junction-ease-traffic-80385) |
| Mindspace flyover | 830 m, four lanes | [The News Minute](https://www.thenewsminute.com/article/crucial-mindspace-flyover-hyderabad-be-ready-august-ghmc-says-84321) |
| Bio-Diversity level 2 / level 1 | 990 m (viaduct 825), 11.5 m, three lanes one way / 690 m (viaduct 480), 11.5 m | [The News Minute](https://www.thenewsminute.com/telangana/flyover-opened-hyderabads-biodiversity-junction-ease-traffic-citys-it-sector-111687), [Siasat](https://www.siasat.com/hyderabad-first-level-flyover-biodiversity-junction-opened-1891978/) |
| PJR (ORR to Kondapur) flyover | 1.2 km, 24 m, six lanes both ways, third tier above two flyovers | [Telangana Today](https://telanganatoday.com/hyderabads-orr-to-kondapur-shilpa-layout-phase-2-flyover-to-open-soon), [Siasat](https://www.siasat.com/telangana-cm-to-inaugurate-hyderabad-orr-kondapur-flyover-on-june-28-3235246) |
| Shilpa Layout flyover | 823 m (another report 956), 16.6 m, four lanes, some spans 18 m above ground | [Telangana Today](https://telanganatoday.com/hyderabad-shilpa-layout-flyover-all-set-for-inauguration-by-november), [the same](https://telanganatoday.com/hyderabad-shilpa-layout-orr-flyover-an-engineering-feat) |
| Kothaguda flyover and underpass | 2.21 km, five to three lanes; underpass 470 m, 11 m, three lanes one way | [The Hans India](https://www.thehansindia.com/news/cities/hyderabad/kothaguda-flyover-thrown-open-to-public-775879), [Telangana Today](https://telanganatoday.com/hyderabad-three-new-flyovers-to-be-thrown-open-to-public-soon) |
| Shaikpet flyover | 2.71 to 2.8 km, 24 m, six lanes | [Telangana Today](https://telanganatoday.com/ktr-to-throw-open-shaikpet-flyover-on-jan-1) |
| Metro Blue Line | rail at mid-station: Raidurg 48.9, HITEC City 36.3, Durgam Cheruvu 25.9, Madhapur 31.2 (each +-1.2 to 1.5 m). Built at Madhapur: 30.5, because a laser pass of 6 December 2021 has the deck at 27.2 at (1935,221), 110 m past the station, and the line climbs 3 % at most | `landmarks/metro-stations.md`; between the stations 15 m above the street, *guess* from the 14.7 to 16.3 m at the stations |

OSM names 2.4 km of road "Durgam Cheruvu Bridge". Here only the 426 m over the lake are `cable`; then come `Durgam Cheruvu Cable Bridge Approach` up to 604 m and `Road No. 45 Elevated Corridor`.
OSM draws PJR as a layer 3 way beside a layer 1 way; both reports say one 24 m deck, so both carriageways are on the third level.
PJR's two mapped lines run only 3 to 14 m apart; its halves are set 11.9 m apart, and at the northern foot the old Gachibowli-Miyapur Road carriageways are moved up to 8 m outwards to lie beside the ramp (*guess*: the new alignment is not mapped).
Where a mapped road runs under the low end of a ramp, the road steps aside by up to 4.5 m (7 m where the two part), and the first 20 m behind a ramp's foot are asphalt across its full width (*guess: how far*). The ground is level across every ramp foot, because the decks have no crossfall.
The service lane round Cyber Towers' podium is moved about 7 m outwards, onto the pavers where a photograph shows it (+-1.5 m, `landmarks/cyber-towers.md`).
Foot bridges without mapped stairs get a flight at each open end, turned away from roads and houses (*guess*).

### Corrections by hand (`roads_local.py`, `ground_inorbit.py`, `ground_mindspace.py`)
Where a photograph or a landmark's dossier contradicts the map, the road gives way. Each line stands in the code with its source.

| Place | What was changed | Known from | Guess in it |
|---|---|---|---|
| Inorbit, front | drive (OSM 754214102) and the north arm to the doors are ground, not bridges: 27.9 at the west gate, 29.4 at x 374, 29.3 at the doors; bank to the road planted; footpath 2 m along the whole front | camera solve of photo 55908 by the mall's modeller, +-0.5 m | the ramp down to the lake lane (18 %) and that lane's height, 16.6 at the ramp's foot: the dossier's 14 to 18 m against 13 m in the satellite terrain; footpath width |
| Inorbit, west and east lanes | level from the mall's wall across the lane | photo 38445 (west) | the same on the east side |
| Circle in Mindspace (-391,-246) | island radius 10.5, kerb radius 22.6, three lanes; pavement to the stone wall at 28.1 level at 27.2; ground under the terrace 27.3 | three photographs and the measured skywalk ring, +-1 m | depth of the terrace, 12 m |
| Medians under the metro stations | carriageways stand 1.7 m clear of the station's axis | `metro-stations.json`, photographs | the 1.7 m |
| Raidurg foot bridges | south one at z -390, 7 m wide; a second one at z -541.6; their stairs end on the footpath | `metro-stations.md` | |
| Kerb radius round Durgam Cheruvu station | 12.5 m between 105 and 145 m along the platform | `metro-stations.md`, the station's modeller | |
| CapitaLand, front | between lane and road: bed of bare earth behind a 3 m footpath with black and white kerb, u 50 to 86 and 99 to 180 | street view April 2026, the front's modeller | that the footpath keeps 3 m all along |
| Beside Knowledge City (98,396) | 9 m gap in the median between lane mouth and the other carriageway | photo kv3277305_0156 | its width |
| Tech Park Block A, Nexity Tower 20, Gowra Palladium, T-Hub, Orwell | lanes that the map runs through the real buildings are cut, ended or moved (Orwell 7 m) | the towers' dossiers, `data/dossier/roads.json` | |
| PJR flyover, (-2132,-538) | road beside the house narrowed to 7.4 m, two lanes | 8.2 m lie between deck and house, which stood there in August 2025 | two lanes; whether the house still stands |
| Bridge approaches | concrete slabs from 250 m of the bridge ride on | `corridor-bridge.md` | where asphalt returns on the elevated part: x 488 in this data, the dossier says only "about 50 m before the bridge" |

**Signals.** OpenStreetMap has 23. Used are 22; the last one (node 9684884112, Bio-Diversity junction) stands on carriageways that are mapped as under construction. Three junctions were missing and are set from photographs:
the lane mouth beside Knowledge City (98,396), the junction before Knowledge Park (-484,858), Old Bombay Highway with Khajaguda Road (-95,1697). *Not decided:* the crossing of the Madhapur road and Durgam Cheruvu Road (746,-366) has a zebra and a cantilever
in a night photograph (kv_1721049625), but no lamp heads can be read on it.

**Deck ends.** For the first 3 m behind a deck the ground lies level across the deck's width and follows the road lengthwise; the crossfall comes back over 12 m. Where a road leaves a deck over its side within 45 m of the foot, the ground there is held at the deck's height too.
Where decks join, no ground stands above them. `height.bin` still holds values under `hole` cells (up to 0.29 m above the joint at (405,496)); the game has no ground there, and `verify_ground.py` counts them apart.

**Steep paving.** Compounds steeper than 1 in 3.3 are planted banks instead of pavers (*guess:* some will be walls). `verify_ground.py slope` lists every paved place above 1 in 3.

**Hilltops.** Around (-1228,1852) and (1540,1992) the relief is steeper than the 12 % allowed for a lane, so lanes run in cuttings of 2 to 6 m. No laser point lies near; the relief may be wrong there.

## Widths, kerbs, paint
- Width: OSM `width`, else lanes x 3.5 m (main roads), 3.3 m (tertiary), 3.0 m and less (lanes), then squeezed where a neighbour or a house is in the way. *Most lanes under tertiary have no mapped width: guess.*
- Footpaths 1.8 to 2.4 m with gaps on 6 to 34 % of the length: *guess, only the habit is known.* Raises: 17 cm footpath, 20 cm median. People watching the street put median kerbs at 30 to 45 cm (`street/people.md`), so 20 is low.
- Kerb colours: yellow and black; black and white inside the Mindspace park; green and white in front of Sattva (11 dashcam photos) and at the foot of the Mindspace flyover (photo of January 2025; *guess:* within 90 m). The class sits in the two low bits of `wear` on kerb vertices (0, 1, 2), announced by `kerbClass` in `height.json`.
- Mindspace gate: both carriageways bend about 7 m north of the mapped lines through the portal, as measured (`landmarks/mindspace.md`); how they ease back is a *guess*. The service road of the demolished Building 7 is left out.
- Medians fill the space between opposite carriageways. Roundabouts have islands.
- Paint follows IRC:35 from memory (line 10 cm; stop line 30 cm; zebra bars 50 cm). Lane dashes are 3 m long with 3 m between them: counted on the cable bridge, *guess* that it is the same everywhere.
- **Speed breakers are guesses**: OSM maps none here. They stand 11 m before many lanes meet a main road and along long colony roads.
- Zebras and stop lines: at the signals, the mapped crossings, and by chance on 45 % of the arms of larger junctions without mapped signals (*guess*).
- Yellow boxes at signalled junctions, rumble strips (six bars, twice) where flyovers and underpasses begin: *places are guesses*, except the six bars at (56,361) (photo kv3322917_0117), sizes from IRC:35 as remembered and `street/street-kit.md`. Edge lines are yellow beside medians, dashes 3 m on, 3 m off along the bridge corridor (`street-kit.md`).

## Land cover
OSM land use first. Where it is silent, the December scene decides: vegetation index above 0.30 is scrub, above 0.50 inside plots is green yard, the rest is bare soil.
*Guess:* rock. Nobody has mapped the outcrops; steep wild ground gets patches, more of them within 200 m of Durgam Cheruvu.
Friction and roughness in `surfaces.ts` are typical textbook values, not measured here.

## Next bake
Wishes and faults that are known and not in the ground yet. Who measured it stands in front; a, c are the coordinates of `ground_sattva.py`.

**In the code since 25 December, live after `tools/bake-next.sh`** (the measurements below stay as their source): Mindspace South; Knowledge City Road before Octave and before Sattva, with the height between
(-230,700) and (-100,820), which comes down by up to 7.2 m; laser points on main roads set the road's height (up to 3 m at (-648,344), 2.5 m at (1744,1552)); and
- Viaduct 9 m longer, to (-616.0,-356.1) (stations' modeller, aerial view 19, +-1.5 m). The stair 1095373410 is drawn by the station alone. The line keeps 3 m over foot bridges, not 5.5: with more it would rise 1.7 m above the measured rail at Raidurg.
- Stairs of the blue tube bridge along the mapped ways 852980148 and 852980149: level to 1.5 m from the deck line, down to 32.0 at 10.5 m, level to 12 m, on the ground at 18.5 m (tube-bridge.md, section 4); the footways begin at their feet.
- The strip before 12A is held at 23.5 m while the terrain is relaxed (`ground_mindspace.hold`): raising the bare earth alone was not enough, the floor of 12A drew it back to 21.4 m.
- No zebra crossings and stop lines at the opening before gate 8 (aerial picture 26, looked at only).
- The service lane 354537285 beside the lake's west walk is gone: it does not exist (the lake's modeller).

Everything else in this list is still open: Cyber Towers, the width of the median under the metro line, all points under "From the checks".

**In front of Mindspace South** (its modeller, dossier of the landmark)
- No raised footpath from (6,38) to (41,46) along the north side of the inner road: plaza flush with the asphalt from the bench line to the lane edge (photo 98175).
- The opening in the median lies at x -41 to -32, not -66 to -56 (photo 65773, camera solved; the walls end at (-38,47) and (-29,48)).
- Before 12A's south wall the ground holds 23.5 m up to the wall between x 20 and 85; now it falls to 21.4 within 5 m (photos 26900, 98175).
- The service lanes before the east half of 12C and at 12A's north-west corner lie 1.5 m further from the walls.
- Plaza instead of soil and scrub inside the rings `paved` of `data/dossier/clear/mindspace-south.json`.

**Knowledge City Road before Octave** (Tech Park's modeller; frames kv3277305_0154 to 0162, cameras fitted, +-0.8 m)
- Foot of the campus side kerb (a,c): (-65,5.6) (-61,4.9), mouth of a side lane with signals, (-52,7.2) (-46,6.3) (-43.6,4.3) (-35.5,3.6) (-27,3.2) (-16,4.7) (-10,5.0). Asphalt 11.3 to 11.5 m between a -36 and -27, 13.3 m at a -65. Kerb and footpath together 2 to 2.5 m, earth behind.
- Median open between a -88 and -62, with signals.
- Way in: old asphalt a -9.5 to 36, c 4 to 14.5, instead of a -17 to 37, c 4 to 16.5; plaza from c 14.5 to 16.5.
- *Not decided:* between a 40 and 75 the frames show the kerb at c 2 to 4 (+-1.5 m), the bake has asphalt to c 8 between a 37 and 101.
- Raised edge of the bed before CapitaLand towards the front lane.

**Knowledge City Road before Sattva** (the campus front's modeller; nine street views of October 2026, one of April 2026)
Frame: x = -389 + 0.77019 s + 0.63781 c, z = 556 + 0.63781 s - 0.77019 c; straight lines from s -60 to 230. Campus kerb +-0.6 m (seven views), median +-0.7 m, far side +-1 m (one view).
| Line | c, measured | c in the bake of 24 December 21:36 (s 0 to 220) |
|---|---|---|
| far footpath, grey pavers with red stars | -22 to -18.5 | -19.8 to -17.2, missing at s 0 |
| far carriageway, 3 lanes and a parking lane | -18.5 to -4 | -19 to -9.5 |
| median, stone planter walls of the landmark on it | -4 to -1.4 | -12 to -3.2 |
| campus carriageway | -1.4 to 12.8 | -4.5 to 4 |
| footpath, plain light concrete, low unpainted kerb; flush at s 44 to 98 and 106 to 130 | 12.8 to 18.6 | 3 to 7.2 |
- Bare concrete all along, not asphalt; yellow dashes; a solid yellow line 0.6 m from the campus edge. Far kerb 0.35 m high, green and white blocks of 0.6 m; low green and white kerbs at c -22 and 18.6.
- Lanes: road centres at about c -11 and 5.7 (now -14.1 and about -0.3). At T-Hub (s -143) the campus carriageway is as wide, median edge at c 2.5.
- If only part fits, the campus side comes first.
- **Decided by the lead (24 December): this width goes into the next bake.** Its lines, instead of the straight ones in the table (the road is turned 0.6 degrees against that frame); views with places and dates: `landmarks/knowledge-city-west.json`, "road":
  median edge of the campus carriageway (-509.9,451.1) (-437.1,516.8) (-343.9,595.7) (-259.9,666.7) (-191.6,723.7) (-146.9,762.2) (-0.4,884.7);
  campus edge (-501.4,440.9) (-427.7,505.5) (-334.6,584.4) (-250.2,654.9) (-137.5,750.9) (8.1,874.5).
  Median 2.6 m south-west of the first line, far carriageway 14 to 14.5 m, far footpath 3.5 m, campus footpath 5.8 m (about 7 m before Gowra Palladium).
- Ends: no taper from T-Works (s -160) to s 509. Median open at the T-Works junction from about s -165, and at gate 8 from s 259 to about 275. Beyond s 509 not measured: 40 m of easing to the kerb before Octave, *guess*.
- Lanes: three of 3.4 to 4 m each way and an outer strip of 3 to 3.4 m for parking, no bay marks. Worn yellow dashes with studs; solid yellow line 0.5 m from the edge at s 50 to 230, 3.2 m from it at s 509. Rumble bars at s -150 and s 312.
- Heights: footpath 0.1 to 0.15 m above the road, level; crossfall goes on to c 18.6.
- Second sources: free width 34 m from the map's plot edge to the scrub opposite (35 m in the views), hedge line in the canopy raster. The median's place rests on the views and one solved photo, +-2 m; the map's two centre lines lie 3 to 5 m further south-west.
- Gate lanes, flush through the footpath, no kerb across; the footpath is paved like the road from 2 m left to 2 m right of each lane (s, c of the frame above, +-0.5 m):
  gate 12 (way 1188049067) s -0.1 to 4.7, c 12.8 to 28, falls about 1 m to c 28 (basement ramp); the lane behind it (1188049064, s -39 to 0) to c 31.5, 4.5 m wide;
  gate 11, in (1188049065) s 77 to 83.5, and gate 10, out (1188049066) s 92.6 to 99, both to c 31, `plaza` between them; gate 9 (1188050915) s 121.8 to 127.6, c 12.4 to 33, rises 0.8 m to c 24 (the landmark draws the tunnel); gate 8 (1188050916) s 246.6 to 254.5, to c 33.
- Side road at gate 8: island s 255 to 265, footpath round it (red and grey tiles, green and white kerb) through (255.7,13.7) (262.4,13.7) (264,13.9) (265.6,15.1) (267,17.2) (268.3,24.2) (269.5,41.8); the side road lies beyond that line.
- The landmark draws the kerb at c 18.6, all beds and walls behind it to c 28.5, the island's inner bed, the median walls and the hoarding (s -62 to 336 on c = -20.9 - 0.0093 s). From the ground only level land on the road's crossfall up to c 29 between the gates: no kerb, no bed behind the footpath.
- Solve in the same step: the kerb before Octave above, which joins this road, and the height of the road between (-230,700) and (-100,820), which may be up to 6 m too high.
- Touched by it: traffic lanes, plants of the median, the front of Knowledge City west.

**Cyber Towers** (its modeller, photo hitec_city_52853): forecourt 0.85 m below the podium floor, now 0.7; level out to 66 m from the drum between headings 35 and 80, now 60.
- North side (photo cyber_towers_20483, camera solved: 17.451275,78.381101, heading 179.0; +-0.3 m, rests on a lamp post of 4.6 to 4.85 m). Heights above the podium floor (20.64), compass headings from the drum:
  service lane at -11 to -63 (r 58 to 66, edges 3445 and 5569 of the bake of 24 December 21:36) +1.9, rising to +2.3 at -63; now about -1.0.
- Foot of the white wall on the slip road (r 74) +2.4 at heading 10, +2.7 at heading 2; between -3 and about -18 the paving runs down from the slip road to the lane without a wall (the way in).
- Between the building (r 42.5) and the inner edge of that lane (its centre line less 2.35 m), headings -44 to 28: ground at -0.1 or lower, step up to the lane right at that edge; the landmark draws floor, retaining wall and rail.
- East and front (28 to 95) stay as they are. Paving: hexagons 0.3 m wide, grey on the north side, brown-red before the door; no such texture yet.

**Metro line** (the stations' modeller; photos hitecmetrogalleria, hiteccitymetromedicover, 72999)
- Outside the stations the real viaduct stands in the median all the way. Here the line leaves it: HITEC City at along 170 / 180 / 192 it lies at v 2.3 / 2.9 / 3.4 while the median reaches from about -1.8 to 1.8, at along -63 at v -2.0 (median -2.4 to -1.4, 1.0 m wide); Raidurg at along -53 v 0.6; Madhapur at along -53 v 2.5, over the north-east carriageway. Wish: the line in the middle between both carriageways wherever they run beside it, median at least 3 m wide at the piers.
- Same from the decks' code (portal frames stand where the median is too narrow for a pier 2.4 m across; 3 m needed, better 3.5 m, along the whole viaduct). Free width at the line now: HITEC City Main Road (-622,-650) 1.3 m, (-617,-745) 0.3 m, (-603,-834), (-583,-926) and (-554,-978) none;
  (-508,-1056) an unnamed residential lane 6 m wide runs 0.4 m beside the axis; Cyber Towers to Madhapur (-108,-1392) 0.5 m, (-59,-1317) 0.9 m, (320,-803) one side 0.7 m over the axis. Carriageways move apart or get a little narrower; the portals then vanish by themselves.

**From the checks**
- First, by the lead's order: the ramps of the Inorbit loop at 20 % (before: 16.5 %), the foot path at (371,511), solids on roads.
- Far tiles in a coarser form, or later: ground and paint are 25.6 MB for the whole city and every player downloads all of it (budget 9 MB).
- Heights that moved without a known reason: Old Bombay Road at (-464,1384) from 2.7 to -0.5 (relief -1.3); residential lane 354536707 at (1192,1284) up by 1.1 m, it stands on a bank 6.6 m above the dip it crosses.
- Asphalt steeper than 1 in 3: lane at Cyber Towers (-164,-1437), south arm of the Inorbit forecourt (388,504), (1605,1984), (-1273,-239), where the main road lies 1.1 m above the Shilpa approach 8.6 m beside it.
- Lanes over their limit: residential 13.2 % at (1428,1357), service 13.4 % at (394,491), link 8.9 % at (1287,324), foot path 34 % at (371,511) (should be steps).
- Medians end square; ends that slope down need the height in the surface raster, the ride and the picture together.
- Real median kerbs are 0.30 to 0.45 m high, here 0.20 m.
