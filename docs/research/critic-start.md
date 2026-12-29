# Critic's list: the start of the ride and 400 m round it

2026-12-24. Two rounds of pictures, 2268x1340 (`--dpr 1.5`): round 1 at 12:44 in `shots/critic-start/`, round 2 at 15:48 to 15:58 in `shots/critic-start/r2/` (hours 9, 16.4 and 20; views in `shots/critic-start/round2.json`).
Every picture was opened at full size, doubtful spots cropped at 100 % or more.
Order: what somebody who works in Knowledge City notices first, the worst class on top. Bad: 1 to 5. Size: min = minutes, h = hours.
Known how: "code" = cause read in code or baked data; "photo" = compared with a photo; "measured" = colour or length read from the picture; "crop" = looked at enlarged; "seen" = only seen in the picture, cause not looked for.
Round 2: gone, better or same against round 1; "new" = first found in round 2.

**Not covered by round 2.** These came in while or after it was taken: people 67b2ac7 and 4267db8, props placement 1ae5e5e (`props.bin` is still the bake of 10:39), start c69e6fc, ground 6c3a14e, traffic 3051248. Where a row is touched by one of them, it says so. I have not seen their result.

## Scores (likeness, out of 10; 9 is the bar, so all go back)

| Place | Score | Why |
|---|---|---|
| Tech Park Block A | 7.5 | Layout, storeys, louvres, shaft, terracotta right. Salt noise in the glass, square-leaf bushes, jagged screen text |
| Sattva Knowledge City front (Octave, JPMorgan) | 7 | Boards, portals, pavilion, walls now right. Reflections in steps, bare lawn before JPMorgan |
| Knowledge City Road, Argus, Orwell | 6 | Masses and gates right. Median mounds, faceted green walls, kerb in the wrong place |
| The street between them | 5.5 | Paving and kerbs good. Foot bridge, signal and trees missing, stalls on the median, invented rails and coils |
| People and vehicles at 2 m | 5 | Faces good. Clothes break open, hands beside the grips, bikes in loose pieces |
| Night at 20 h | 4.5 | Evenly lit from nowhere, homes without lights |

## Faults

| # | Bad | What | Where (x, z) | Picture | What is right, source | Owner | Size | Known how | Round 2 |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 | Blue tube footbridge is not drawn; its walkers go through the air 6.5 m up (couple, woman, worker in one picture) | (174,481) to (196,453) | r2/16-datacentre, r2/16-mouth, nw-030, se-300 | blue lattice tube, oval stairs, two billboards; kv3322917_0114, 0117 | new builder tube-bridge; cause pipeline/roads_profile.py:345 (draw false, "a model of its own stands there") | h | code | same |
| 2 | 5 | Bare grey plain where tall trees stand close together: north-east side from Tech Park to Orion; before Octave and JPMorgan the trees are 3 to 6 m, not 10 to 14 m | (110..200,320..420); (0..60,380..420) | r2/09-junction-10m, r2/16-junction, r2/16-ref-0117 | footbridge photo July 2023, aerial_2026_08_21_full.jpg: closed dark canopy on both sides, half the road in its shade | src/veg, pipeline/scatter_plants.py, src/landmarks/tech-park/forecourt.ts | h | photo | better: a few trees, a wall, a good row before My Home Abhra; the plain itself still empty |
| 3 | 5 | People stand and walk waist-deep in walls, planters and hedges: two in the planter behind the Tech Park fence, a couple and a man cut at the hip by the median wall of Knowledge City Road | (-45,240); (-205,722) | r2/16-start-foot, r2/16-kerb-2m, r2/09-kcr-median, r2/20-kcr |  | src/people net.ts, world.ts | h | seen | new; commits 67b2ac7 (15:51) and 4267db8 (15:58) say it is solved, not seen by me |
| 4 | 5 | No signal, stop line or lane arrows at the lane mouth | (95,398) | r2/09-junction-10m, se-180, se-240 | cantilever signal, side post blue with red bands, zebra, arrows; kv3322917_0117, kv3277305_0156 | pipeline/roads_graph.py (node 1317 has flag 0), pipeline/ground_paint.py | h | code | better: zebra bars are there now; signal, stop line, arrows still missing |
| 5 | 4 | Stair-step edges in every reflection of a building; at the ground floor they look like the lines of a circuit board | all glass, worst Elixir (-49,527), Argus (-335,592), JPMorgan foot (25,392) | r2/16-jpm-foot, r2/09-octave-lobby, r2/16-junction | smooth, slightly bent picture; Knowledge_City_2.jpg | src/core/mats.ts | h | seen | same |
| 6 | 4 | Bands of white salt noise in glass by day. A metre further on every grain has changed, so it glitters while riding | Tech Park from (0,300) to (45,330), JPMorgan, Octave | r2/16-flick-a against r2/16-flick-b, r2/16-tp-facade-10m | ceiling lamps show as thin parallel slanting lines, row under row; footbridge photo 2023 | src/core/mats.ts | h | seen, pair, photo | same |
| 7 | 4 | Lamps are plain twin arms | the whole road | all saddle views | bow-tie: two curved arms, two folded triangles, white wing below; 0111, 0156, 0159, footbridge photo | src/props/kinds/lights.ts lamp_twin | h | code, photo | same |
| 8 | 4 | Carts, kiosks and a tea stall on the median. The tea stall stands inside the hedge, with only its board and the seller's head above it | (117,409), (131,420), (41,348), (93,390), (65,367), (152,439), (27,337), (109,403), (145,432) | r2/16-stall-tea, r2/20-stall, r2/16-stall-coco | hedge only; all photos | props bake | min | code | same; rule is in 1ae5e5e, props.bin is still of 10:39 |
| 9 | 4 | The same orange and black cable coil at the same height on every pole, poles every 15 m on both sides | the whole road, Knowledge City Road | r2/09-start, r2/20-argus, r2/20-kcr | plain grey poles, one line in the median; 0111, 0114 | src/props/kinds/utility.ts, pipeline/scatter_props.py | h | code | same |
| 10 | 4 | Night: light from nowhere. Every wall, road and tree is evenly bright; no pool under a lamp, no dark between two lamps, no shadow under people, bikes and cars | whole place | r2/20-se-120, r2/20-nw-150, r2/20-portal | night photo of Raidurg, data/raw/photos/knowledge-city/Urban_Landscape_of_Hi_Tech_City_Hyderabad_Architecture_and_Nightlife_i.jpg: road grey-green and bright under lamps and headlights, trees beside it nearly black, walls fade to dark above the ground floor | src/sky night light, src/ground, src/props lamps | h | seen | better: round 1 was black, now one can see; but it is flat. The start itself was not taken again |
| 11 | 4 | Night: leaves bright green to the top of the crown, as if photographed with flash | (20..60,300..345) | r2/20-se-120, r2/20-portal | same night photo: crowns nearly black, green only right beside a lamp | src/veg/material.ts, src/sky | h | seen | same |
| 12 | 4 | Night: My Home Abhra and the towers behind Knowledge City Road have hardly a warm window (three in r2/20-nw-150, none in the other two); windows are black, grey or beige and hardly brighter than the wall, which itself glows | (110,470); (-420,560) and beyond | r2/20-se-120, r2/20-kcr | same night photo, tower at the left: about one window in five lit, most of them warm yellow and far brighter than the wall; one stair column cold white on every floor; wall dark, only its foot lit orange. Hour unknown | src/towers/facade.ts (lit, rooms), src/core/mats.ts | h | seen | new |
| 13 | 3 | Night: lit office windows are flat blue-grey strips, duller than road and walls; no warm floor among them | fronts of Octave, JPMorgan, new block; from (60,366) | r2/20-portal, r2/20-nw-150 | same night photo and Hyderabad_Hi_Tech_City_Skyline_at_Night...jpg: lit floors are the brightest thing in the street, white-green, some orange | src/core/mats.ts, src/towers | h | photo | new; c69e6fc (15:59) changed which storeys are lit, not seen by me |
| 14 | 4 | Motorbike from 2 m behind falls to pieces: indicators and plate hang free beside the tail, plate is a green-red smear with pale letters, chain and engine are loose shards | (150,447) | r2/20-nw-150 (crop at 380..900, 880..1340) |  | tools/assets-vehicles, src/traffic | h | seen, crop | new |
| 15 | 4 | Scooter at 2 m: one smooth dark lump without plate, seams or badge, headlamp a flat white oval | (86,395) | r2/09-junction-10m, r2/09-orwell-gate |  | tools/assets-vehicles, src/traffic | h | seen, crop | new |
| 16 | 4 | Riders' hands: fingers spread in the air beside the grips | everywhere | r2/09-junction-10m, r2/20-nw-150, r2/09-orwell-gate |  | src/traffic/riders.ts | h | seen, crop | same |
| 17 | 4 | Clothes break open: black holes between kameez and salwar, torn shirt hems, the sandal pierces the dhoti as black spikes, lungi flies open on the scooter | everywhere, first at (-52,258) | r2/09-start, r2/09-junction-10m, r2/20-nw-150 |  | src/people, src/traffic/riders.ts | h | seen, crop | new |
| 18 | 4 | Feet sunk in the Tech Park bay path: two walkers without feet; a woman is cut lengthwise by the wall corner at the steps | (-45,245); (28,305) | r2/16-start-foot, r2/16-tp-facade-10m |  | src/people net.ts (walkable strip), src/landmarks/tech-park/ colliders | h | seen, crop | new |
| 19 | 4 | Median of Knowledge City Road: planting is a row of big faceted turf mounds with triangles for flowers | (-260..-185,690..740) | r2/09-kcr-median, r2/16-kc-road-50m, r2/20-kcr | low stone wall with pink flowering shrubs, seen 2020; site.ts:154 | src/landmarks/knowledge-city-west/site.ts | h | seen | new |
| 20 | 4 | Rows of tan and black arched rails on the median, panels run into each other | (98,401) and on | r2/16-junction, se-240 | in no photo | props bake | min | code | better: gone near (30,331), still at the junction; rule is in 1ae5e5e |
| 21 | 4 | Octave's tenant boards are the set of 2020 and their letters are jagged | spine at (-28,340) | nw-1750; r2/09-start, r2/16-boards | April 2026: AMD, Lloyds Technology Centre, Silicon Labs, MathWorks, Blue Yonder, pwc, The Executive Centre, OTIS, CHUBB, TJX | src/landmarks/knowledge-city/towers.ts | min | code | gone |
| 22 | 4 | Median wall only on the campus side | a -59 to 91 | se-060; r2/09-se-120 | stone wall about 0.6 m with coping and studs on both sides; 0111, 0114, 0117 | src/landmarks/knowledge-city/front.ts | h | code | gone |
| 23 | 3 | New median wall: a black grid of straight joints lies over a rubble texture and cuts through the stones; coping spotless | (30,318) | r2/20-se-120, r2/16-stall-coco | joints follow the stones; 0159 | src/landmarks/knowledge-city/front.ts median() | min | seen | new |
| 24 | 3 | Portals too orange | (33,363), (-60,320) | nw-270; r2/09-portal-10m, r2/20-portal | #34201a in shade, #bd7850 in low sun (dossier); aerial 2026 ochre, roof plate grey | src/landmarks/knowledge-city/front.ts | min | measured | better: dark red-brown with grain. Left: grain runs askew in the middle band of the leg while the joints stay level (r2/16-portal-foot-2m) |
| 25 | 3 | Letters with notched rims and overlapping strokes | WELCOME TO BLOCK A (57,335), ORWELL (-195,700), KNOWLEDGE CITY (-355,588) | r2/20-tp-gate3, r2/09-kcr-median, r2/20-argus | smooth block letters | src/build/letters.ts, src/landmarks/tech-park/sans.ts | h | seen | better: ARGUS smooth; O and C still eight-sided, WELCOME and ORWELL still jagged |
| 26 | 3 | Car at 2 m: black windows, mirror a plain egg, wipers as loose sticks above the glass | (128,412) | r2/16-stall-tea, r2/20-nw-150 |  | tools/assets-vehicles, src/traffic | h | seen | better at 10 m (r2/09-orwell-gate, r2/16-kc-road-50m), same at 1 to 2 m |
| 27 | 3 | Unipole hoarding in the gate plaza of Tech Park, tree grows through it; its post has a rust mark like a door frame | (50.7,335.4) | r2/16-flick-a, r2/20-se-120 | none there | props bake | min | code | same |
| 28 | 3 | Square leaf cards of 10 to 15 cm float round every clipped ball: croton bed, planter bowls, planters along the steps | (-45,240), (40,310), (70,345) | r2/16-start-foot, r2/09-tp-gate3-10m, r2/20-tp-gate3 | leaves of 5 to 10 cm, dense | src/landmarks/tech-park/forecourt.ts bush() | h | seen, crop | same |
| 29 | 3 | Bowls on the Tech Park steps are cut by the next step: rim 0.66 m wide on a tread of 0.389 m, so half of the foot is inside the stone | (70,345) | r2/09-tp-gate3-10m, r2/20-tp-gate3 | a bowl stands on two treads with a block, or on the landing; no photo close enough | src/landmarks/tech-park/forecourt.ts:123 | min | code | new |
| 30 | 3 | Tail lamps bloom in daylight; at night the glow is a red fog 0.6 m wide that covers half of the bike | everywhere | r2/09-start, r2/16-junction, r2/20-nw-150 | dull red glass by day, small hard light at night | src/traffic, src/core post | min | seen | same |
| 31 | 3 | Mirrored text on pole banners from behind | (180,461), (128,412) | r2/20-nw-150, r2/20-stall, r2/09-nw-150 | printed on both sides | src/props/kinds/street.ts:42 pole_banner | min | code | same |
| 32 | 3 | Tarmac meets lawn, soil and paving in razor-straight lines without kerb, dust or worn edge | (-52,250), (168,434), (-205,722) | r2/16-kerb-2m, r2/16-mouth, r2/20-kcr | kerb or a ragged edge with sand | src/ground, pipeline ground bake | h | seen | new; 6c3a14e (16:02) runs soil and rock into each other, not seen by me |
| 33 | 3 | Lawn is a flat printed texture: no blade, no bump, golf green | (20,395), (-55,250) | r2/16-jpm-foot, r2/16-kerb-2m | coarse grass with bare soil after the rains | src/ground, src/veg | h | seen | new |
| 34 | 3 | Tree trunks: six to eight flat sides, cut off straight at the soil without root flare, seam round the trunk, blotches like camouflage | (-54,251) | r2/16-kerb-2m, r2/16-jpm-foot |  | src/veg | h | seen, crop | new |
| 35 | 3 | Low shrubs are rings of flat fronds with a bare hole in the middle | (-54,249) | r2/16-kerb-2m |  | src/veg | h | seen, crop | new |
| 36 | 3 | Hedges one even wall 1.25 to 1.3 m high; it hides wall, road and railing, and covers the kerb | median (30..165,330..450) | r2/20-stall, r2/16-bridge | about 0.8 m; footbridge photo | src/veg, pipeline/scatter_plants.py | min | photo | better: bed before Octave is now low and yellow-green, median same |
| 37 | 3 | Hedge drawn as a mesh of dots where two levels of detail change over | (28,378) | r2/20-portal (crop 200..620, 620..710) |  | src/veg | h | seen, crop | new |
| 38 | 3 | Green walls (KNOWLEDGE CITY, Argus) and the bushes on the cut rock are flat facets of different greens | (-350,590); (-250,750) | r2/09-argus-10m, r2/20-argus, r2/09-kcr-median | clipped hedge 2.5 m; street view April 2026 | src/landmarks/knowledge-city-west/site.ts:139, rock.ts | h | seen | new |
| 39 | 3 | Glass panes run past the corner column of Octave and cross as fins | (-5,335) | r2/09-octave-lobby |  | src/landmarks/knowledge-city/towers.ts | min | seen | new |
| 40 | 3 | Orion: fine black lines dominate, the broad ribs are darker than the fields; two joint grids do not fit each other, and ribs end 3 m above the ground in one straight line | (231,431) | r2/16-datacentre, r2/16-bridge | pale ribs about 1 m wide, lighter than the fields; aerial_2026_08_21_full.jpg | data/dossier/towers/raidurg.json, src/towers | h | seen, photo | same |
| 41 | 3 | Row of about ten Bismarck palms behind a 1.5 m rubble wall missing before JPMorgan | (50,390) | r2/16-jpm-foot | dossier, April 2026 | src/landmarks/knowledge-city/front.ts, src/veg | h | seen | same in r2; ten palms now in data/dossier/clear/knowledge-city.json and front.ts:233, not seen by me |
| 42 | 3 | Six white bars and four yellow ones at the start, none where the photo has them | (-52,262) | r2/09-start | six thin bars about 10 m past (45,352); 0117 | pipeline/ground_paint.py | min | seen | same |
| 43 | 3 | Rangoli and litter are coarse coloured rectangles | (-15,290), (160,430) | r2/16-mouth, se-060 |  | src/props or src/ground decals | min | seen, crop | same |
| 44 | 3 | One crack decal again and again, same bend and length; old cracks filled with an even brown band 10 cm wide | (-205,722), (-355,588), (15,352) | r2/20-kcr, r2/20-argus, r2/09-kcr-median, r2/16-portal-foot-2m |  | src/ground decals | min | seen | new |
| 45 | 3 | Knowledge City Road has a grey granite kerb; the green and white one stands alone 4 m behind on the soil, in blocks of 1.6 m that end in the open | (-345,590) | r2/09-argus-10m, r2/20-argus | green and white kerb at the road; site.ts:133 | src/landmarks/knowledge-city-west/site.ts:150, pipeline/ground_paint.py | min | code | new |
| 46 | 3 | Kerb and a thin white bar run straight across the footpath | (166,431) | r2/16-mouth (crop 900..1500, 420..700) | footpath goes through or is dropped at the lane | pipeline ground bake | min | seen, crop | new |
| 47 | 3 | NOVARTIS, JPMorgan and CapitaLand signs: letters overlap or crumble at 100 to 200 m | (-140,280) | r2/16-boards, r2/09-start, r2/20-tp-gate3 | smooth white letters with gaps | src/build/letters.ts, texture filtering | h | seen | same |
| 48 | 3 | Tech Park bay kerb in blocks of 2 m, flat plastic colours, beside the worn road kerb of 0.5 to 1 m | (-45,247) | r2/16-start-foot, r2/16-kerb-2m | 0.45 to 0.5 m blocks; docs/research/street/street-kit.md | src/landmarks/tech-park/forecourt.ts | min | seen | new |
| 49 | 3 | Red corrugated hut beside Tech Park gate 3: plain box without door or window on this side | (78,355) | r2/16-tp-gate3-2m, r2/16-junction | not seen in a photo | src/landmarks/tech-park/ | min | seen | new |
| 50 | 3 | Pavilion says VISITORS CENTRE; SATTVA KNOWLEDGE CITY at the wall is missing | (-17,341) | nw-330; r2/09-start, r2/09-portal-10m | OCTAVE in white slanted capitals; dossier line 174 | src/landmarks/knowledge-city/front.ts | min | code | gone |
| 51 | 3 | My Home Abhra: no cream compound wall along the road, flat yellow block at its foot | (110,470) | nw-030; r2/09-nw-150 | cream wall with trees in front; footbridge photo | src/towers, data/dossier/towers/raidurg.json | h | photo | better: wall stands; the yellow lower floors remain (r2/20-se-120), no photo shows them |
| 52 | 3 | Median wall reads as clean new cream brick | (38,358) | nw-1750; r2/16-stall-coco | rough grey dirty stone; 0159 | src/landmarks/knowledge-city/front.ts | min | photo | better |
| 53 | 3 | Saw-toothed joint between concrete lane and asphalt | (170..180,440) | se-300 | clean joint | src/ground | h | seen, crop | not seen again: r2/16-mouth looks past it; 6c3a14e (16:02) says solved |
| 54 | 3 | Vehicles in shade have no contact shadow | (125,405) | se-240; r2/09-se-120 | dark soft patch under the tyres | src/core/ao.ts, src/traffic | h | seen, crop | better by day (r2/09-junction-10m); under a tree the patch breaks into light squares; at night none |
| 55 | 2 | Boxy voxel hedges at the gate | (150..175,400) | se-300; r2/16-datacentre |  | src/towers site | min | seen | better: small and low in r2, not seen from near |
| 56 | 2 | Same bus shelter with the same advert four times in a row | (150,430) | r2/20-nw-150, r2/16-stall-tea, r2/09-nw-150 |  | src/props | min | seen | same |
| 57 | 2 | Guard cabins pure red | (-40,300) | r2/09-start | terracotta base | src/landmarks/knowledge-city/front.ts | min | code | same |
| 58 | 2 | Tree grows out of the asphalt drive at gate O, no pit | (33,363) | r2/09-portal-10m, r2/20-portal |  | src/landmarks/knowledge-city/front.ts, src/veg | min | seen | same |
| 59 | 2 | Flex banners on bamboo poles in the clean fronts of Sattva and Tech Park | (41,331), (28,378) | r2/20-se-120, r2/20-portal | none in the photos | props bake | min | code | same |
| 60 | 2 | Ramp wall at the start plain concrete with green and white blocks | (-40,262) | r2/09-start | green and white chevrons with yellow-brown pipe rail; dossier | src/ground/deck.ts | min | seen | same |
| 61 | 2 | Skin nearly black in shade, all people in the same stride | (-26,307) | novartis-front; r2/16-person, r2/20-kcr |  | src/people | h | seen | better: faces good at 3 m; in backlight still too dark |
| 62 | 2 | Boom arms cross or stand without a post | (150..170,430), (-190,705) | r2/09-orwell-gate, r2/16-kcr-hedge-2m |  | src/towers site, src/landmarks/knowledge-city-west/ | min | seen | same |
| 63 | 2 | Manhole about 1.1 m wide, tan | (195,472) | r2/16-datacentre | 0.6 to 0.9 m, dark iron | src/props | min | seen | same |
| 64 | 2 | Sky: broad streaks that converge like searchlights | sky | r2/16-bridge, r2/16-datacentre, r2/09-kcr-median | #8abfe7 to #bbe3fe; photos | src/sky | h | seen | better near the sun, streaks still there |
| 65 | 2 | Street too tidy: no autos two deep at gate 3 and gate O, no chained cones, few white vans | (30,340) | r2/09-start, r2/16-tp-gate3-2m | dossier | src/traffic, src/props | h | dossier | better: chained cones are in front.ts:215; autos not in rows |
| 66 | 2 | A column of about 13 open vents on the front of JPMorgan | (55,400) | ref-footbridge, r2/09-start | 2023 photo shows none from there; code cites photo 154 | src/landmarks/knowledge-city/towers.ts | min | seen, photo | same |
| 67 | 2 | Transformer: the three high-voltage leads rise 0.6 m and end in the air; fence mesh becomes noise at 25 m | (108,383) | r2/16-junction (crop 1020..1330, 440..670) | leads go to the pole | src/props/kinds/utility.ts:42 | min | seen, crop | new |
| 68 | 2 | Plain blue box and plain green box on the footpath, nothing on them | (105,385), (-190,700) | r2/16-junction, r2/20-kcr |  | src/props | min | seen | new |
| 69 | 2 | Drain grate lies over the edge line, frame and grate do not fit | (-25,538), (-225,745) | r2/16-elixir-bikes, r2/20-kcr |  | src/props, ground bake | min | seen | new |
| 70 | 2 | Pan shop paint: raised blotches like islands on a map | (93,390), (200,455) | r2/16-datacentre, r2/09-junction-10m | painted sheet metal, scratches at the edges | src/props | min | seen | new |
| 71 | 2 | Umbrella: gap between canopy and valance | (41,348) | r2/16-stall-coco |  | src/props | min | seen | new |
| 72 | 2 | Living-wall panels on Tech Park: large flat square leaves, bare rectangular edge | (20,312) | r2/16-tp-facade-10m | no near photo | src/landmarks/tech-park/ | h | seen | new |
| 73 | 2 | Two poles on the same spot | (172,436) | r2/16-mouth |  | props bake | min | seen | new |
| 74 | 2 | Campus lamps bend in four straight pieces | (15,390) | r2/16-jpm-foot |  | src/props/kinds/lights.ts | min | seen | new |

## Numbers

`npm run accuracy -- tech-park knowledge-city knowledge-city-west`, run by me at 12:30 and again at 16:04. All three pass.

| Model | Footprint IoU | Heights, model against source | Triangles far / near / close |
|---|---|---|---|
| tech-park | 0.958 | Block A 60.0 against 61.4 m | 843 / 23561 / 22826 |
| knowledge-city | 0.931 | JPMorgan 74.9 against 76 m, Octave 74.9 against 76 m | 2928 / 38638 / 42899 |
| knowledge-city-west | 0.927 | Novartis 45.9/47, Orwell 55.7/57 (estimated), twin block 78.9/80, new block 70.9/72, Orwell canopy 62/62 m | 2982 / 42834 / 23073 |

One thing in that output costs smoothness: by the tool's own timing **knowledge-city-west is built in a single piece, 17.9 ms near and 12.6 ms close**, which would be two dropped frames at 120 Hz on arrival (not measured in the game). The other two come in 28 to 38 pieces of at most 2.1 ms.

Counted in photo and render, foot bridge photo of July 2023 against `ref-footbridge`:

| What | Photo | Render |
|---|---|---|
| Louvre bands on the south-east face of Tech Park | 2 | 2 |
| Flush boxes left of the shaft | 2 | 2 |
| Bays left / right of the shaft (dossier 16 / 17) | not countable to the last bay | not counted; layout looks equal |
| Bars in the SATTVA mark | 4 | 4 |
| Open vents in a column on JPMorgan's north-east face | 0 from this side | about 13 |

Rows of storeys were laid side by side by eye and agree; I did not get a storey count from the photo that I would swear to.

## What nobody has evidence for

- These fronts at night. The two night photos in `data/raw/photos/knowledge-city` show Raidurg further west (hour unknown); what I say about homes, trees and road light is taken from there, not from this road.
- Rear and courtyard fronts of Octave, JPMorgan and Tech Park; the entrance hall behind the glass.
- Road side of Orion near the ground, and the outline of the second data centre.
- Floors of the new block (height +-3 m from a flyover).
- Exact place of booms, bowls and parasol; the red hut at gate 3; the yellow lower floors of My Home Abhra.
- Height of Orwell's roof is estimated.

## What is good

- Pavers and worn kerbs of the road hold at 2 m. Oleander, bougainvillea and hedge leaves too.
- Tenant boards, OCTAVE pavilion, letters at the wall and rubble wall match April 2026.
- Terracotta of Tech Park, its steps, tents and lobby with people behind the glass.
- Faces, glasses, lanyards and backpacks at 3 m. The auto stands right on its wheels and its shadow fits.
- Traffic keeps left, parked two-wheelers stand in believable rows, skyline and masses are right in the views I took.

## Notes for whoever repeats this

- Every picture of round 2 reports the people system as failed 7 times: `TypeError: Cannot read properties of undefined (reading 's0')`, `src/people/net.ts:222`, called from `spots.ts:203`. People are still drawn. Files were being edited then; look whether it still comes.
- The page log also has `[landmark knowledge-city] close ReferenceError: textWidth is not defined` (`towers.ts:1809`). The import is there now. For that time the close model may have been missing in some pictures.
- `gpu` times in the picture log (9 to 18 ms) are from a shared slot and are not frame times. I measured none.
- One suspicion turned out wrong and is not in the list: the auto at gate O does not hover, its front wheel sits in the middle and therefore higher in the picture.
