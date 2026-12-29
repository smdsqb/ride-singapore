# Critic: Inorbit Mall, the cable bridge, its approaches and the lake

24 December 2026. Written by somebody who built none of it. Faults stand in the order in which a local would notice them.

- Pictures: `shots/critic-bridge/<name>.png`, 2268 x 1339, quality 2, WebGPU, opened at full size. Round 1 (a, b, c, d, e) is of 12:45, round 2 (f, g, h, i, j) was finished before 16:00. Commits after that are not in the pictures: see "Mended since" at the end.
- Place: x, z in world metres; on the bridge also s = metres east of the west pylon, t = metres south of the axis.
- **code** = proven in code or data. **seen** = seen in a picture, cause not looked up.
- Size: minutes, or hours. How bad: 1 (a connoisseur) to 5 (everybody, at once).
- Photo names are files in `data/raw/photos/`.

## 1. Inorbit Mall

| # | Bad | Place | Picture | What is wrong | What is right, and the source | Owner | Size | Proof |
|---|---|---|---|---|---|---|---|---|
| I1 | 5 | forecourt, x 332 to 412, z 484 to 520 | a03, a02, a05, e02 | The forecourt is a paved hill. A table at 29.4 m (x 332 to 372) breaks off to 23.5 m within 8 m at (365,508), slope 1.5 to 1 (57 degrees). Pavers are stretched and folded over the edge. The table lies 1.4 to 2.3 m **above** the ramp deck beside it (28.0 to 27.1 m, `ramp-4`). | A level drive with hedges, people walking to the doors: `inorbit/inorbit_mall_hyderabad_55908.jpg` | ground pipeline, `src/ground` | hours | code |
| I2 | 5 | doors (386,485) seen from (373,512) and the road | a03, a01, e02 | The entrance cannot be seen or understood from the road: the hill and a bare concrete ramp wall stand before it. For a mall this is the picture. | Doors, queue and glass front face the drive (55908) | ground pipeline with `landmarks/inorbit/court.ts` | hours, with I1 | seen |
| I3 | 5 | south front (384 to 424, 336 to 344) | a01, e02 | The mall's anchors carry invented names: NEELAM STORES, NEST HOME, CORSO. OpenStreetMap has Shoppers Stop (424,336) and HomeTown (384,344) in this mall, also PVR, McDonald's, KFC, Titan. House rule: real name where OSM has it. | OSM; raised SHOPPERS STOP letters with Telugu: `inorbit_mall_hyderabad.jpg`, 54057 | `landmarks/inorbit/south.ts`, `art.ts` | minutes | code |
| I4 | 4 | pick-up line (330 to 350, 522 to 527) | e02, a01 | About ten waiting people stand in the soil bank, sunk to the ankles, shins or knees; trouser legs end in the ground. They wait on a slope because there is no footpath. | Mark says "main road footpath" (`marks.ts`, wait at (352,519.8)) | `src/people` for the height, ground pipeline for the path | hours | seen |
| I5 | 4 | main road, north kerb from (345,527) west | a01, e02 | Kerb and footpath stop dead and turn into bare soil in front of the area's best-known mall. | Paved footpath and kerb along the whole front (55908); kerb green and white in kv_3322917_133 (2020) | ground pipeline | hours | seen |
| I6 | 4 | (325.7,520.4) | a02 | A hoarding CHIRUNAVVU DENTAL covers the right third of the classic view of the mall. A guard cabin, a lamp post and a chevron ramp stand in the same view, a tree hides half the name pylon. There is a clear zone for Knowledge City, Mindspace, Tech Park and IKEA, none for Inorbit. | Nothing there but hedge, blue pylon and mall (55908) | `pipeline/scatter_props.py`, `data/dossier/clear/` | minutes | code |
| I7 | 4 | hedges round the forecourt | a05, a01, e02 | Hedges are smooth extruded tubes in green and dark red with a lawn texture, running up the slope at 40 degrees. The ball shrubs are faceted lumps. | Loose clipped hedges with leaves and gaps, ball shrubs (55908) | `landmarks/inorbit/green.ts` | hours | seen |
| I8 | 3 | palms (342,510), (351.5,511), (364.5,511), planter by the bench (367,494) | a01, a05, e02, f03 | Bare poles with about eight flat strips on top; the plant system has good palms already (`areca`, `coconut`). | Full crowns | `green.ts` | minutes: use the shared palm | seen |
| I9 | 3 | brand boards on the south wall | a01, e02 | Letters touch and overlap (STORES, NEST HOME, LIVEWELL); at night the glow glues them together. | Clean raised letters with air between (54057) | `art.ts`, `south.ts` | minutes | seen |
| I10 | 3 | posters on the south wall | a01, e02 | People on the posters have no faces: flat brown ovals. On a 9 m poster it looks unfinished, not stylised. | Photo posters; draw them from behind, cropped at the neck, or show goods | `art.ts` | hours | seen |
| I11 | 3 | gate piers (344 to 372, 516 to 520) | a02, e02 | Brick-red gate piers stand alone on the paving, no gate, no fence. The left one hangs with its foot above the soil bank. | Gate with fence, 16513 | `court.ts` | hours, with I1 | seen |
| I12 | 3 | granite wall and fence on the edge | a05, e02 | Wall blocks step down as tilted parallelograms with gaps, the fence floats over the slope. | A straight low wall on level ground (55908) | `court.ts`, cured by I1 | hours | seen |
| I13 | 3 | west lane (332,405), heading 30 | a06 | Lawn and pavers in a service lane, some 40 people in it. | Asphalt from wall to wall, vans, a three-bay dock, parked bikes, a red hose box, a column of small windows, hardly anybody: `inorbit_mall_hyderabad_38445.jpg` | `landmarks/inorbit/west.ts`, ground surfaces, `src/people` | hours | seen |
| I14 | 3 | west lane, beyond the low wall | a06 | The pavers roll in waves. | Flat (38445) | ground pipeline | hours, with I1 | seen |
| I15 | 2 | west wall | a06 | The grey wall is too violet and has stretched vertical streaks. | Warm light grey with cracks and stains (38445) | `west.ts` | minutes | seen |
| I16 | 1 | mall block | plan `shots/accuracy/inorbit.png` | Block 28.9 m against 25 m in the dossier. Not proven wrong: the 25 m is itself an estimate (+-3.7 m), the tool allows 4 m, so it passes at the very edge. The same holds for the footprint: 0.891 against a gate lowered to 0.89, with the reason written down (closed bay in the east, 500 m2 of overhangs). | A better solve of the roof level | `docs/research/landmarks/inorbit.json` | hours | code |
| I17 | 2 | lamp (345,520) by the guard | a02 | The post passes through the guard's side; its base stands proud of the paving with a weed growing out of it. | Post in paving | `scatter_props.py` | minutes | seen |
| I18 | 2 | Sanali Spazio (448,512) | a01, e02 | Its roof name runs into the first tenant board; tenant names are cut at the board's edge. The screen shows an unreadable blob at night. | Name free above, tenants in full | `src/towers` | minutes | seen |
| I19 | 4 | doors at 2 m, (387.5,487.6) | f02 | The three doors stand at three heights, more than a metre from first to last, and the pavers rise against the left one. The queue rails go down in steps. | One level threshold | ground pipeline, cured by I1 | hours, with I1 | seen |
| I20 | 3 | ramp wall before the doors, (391,498) and (396,500) | f01, f08 | A raw wall of 4 to 5 m, right before the entrance. Its joints jump at every piece, a second row of joints lies beside the first, the grey changes in steps, pavers climb up its face. | I know of no photo with a wall here (16513, 55908) | `src/ground/deck.ts` (`ramp-2`, `ramp-3`) | hours | seen |
| I21 | 3 | copper screen, seen from the lake | j02, h06 | Too dark and too little copper: on average (133,118,119), the photo (176,145,132). The lower half of each fin is nearly black, so one sees dark triangles on white instead of a copper cloth with white diamonds. | `inorbit_mall_from_other_side_of_durgam_cheruvu.jpg` | `landmarks/inorbit/east.ts` | minutes | seen, measured |
| I22 | 3 | behind the doors | f02 | People behind the glass are flat green and white ovals with a head; one is a raster of dots. Two metres before them stands a woman with a plait and a dupatta. | Dark glass with dim shapes would be better than this | `landmarks/inorbit/court.ts`, `src/people` | hours | seen |
| I23 | 3 | way into the two-wheeler park, (352,366) | f06 | Not one parked bike, no delivery rider. The marks speak of 40 and 12. | Rows of bikes (38445) | `landmarks/inorbit/marks.ts`, `src/traffic` | minutes | seen |
| I24 | 2 | office block on the roof, seen from the lake | j02 | A smooth blue box; no floor can be counted at 400 m. | Seven floors with pale floor lines, a grid of panes, a band of lit panes | `landmarks/inorbit/north.ts` | hours | seen |
| I25 | 2 | doors, bench, west lane | f02, f03, f06 | Three plain red cubes, one of them hanging at head height; security arches as white frames without lamps; the bag scanner is a white box with a black square; name plates over the doors are blank. | Hose box with glass and lettering, arch with a light bar, scanner with belt and rollers | `court.ts`, `west.ts` | hours | seen |
| I26 | 2 | name pylon (322,516) at 10 m | f04 | Letters and rings are polygons with visible corners; pavers roll round the foot and bury the plinth on one side. | Round letters, level foot | `court.ts` | minutes, foot with I1 | seen |
| I27 | 2 | main road at 9 h | f05, f09 | One minibus in one picture, one car in the other. 9 h is the fullest hour in `street/traffic.md` (Inorbit itself fills at weekends). Two pictures prove no density: count it. | Queues | `src/traffic` | count first | seen |
| I28 | 1 | dossier view of photo 16513 (349.9,430.4) | f07 | The camera stands **inside** the mall. The position in `inorbit.json` is wrong, not the model. | A place outside the footprint | `docs/research/landmarks/inorbit.json` | minutes | seen |

## 2. Approaches

The deck stretches from the footbridge west of the junction to the west pylon, and from the east pylon to Road 45.

| # | Bad | Place | Picture | What is wrong | What is right, and the source | Owner | Size | Proof |
|---|---|---|---|---|---|---|---|---|
| A1 | 5 | east approach, left lane at (1028,546) | b13 | A rain tree lies across the lane, a car drives through it. It is rooted 4 m below the deck, 2.6 m from its edge; its crown reaches 3.8 m into the road. By crown radius 13 trees reach into three of the four approaches and one into the bridge: neem (431,644) 3.9 m, copper pod (1024,597), pongamia (1027,593), gulmohar (1102,449), neem (1115,444), peepal (440,650) and others. The same test finds 80 on all raised roads and footbridges, 19 of them on Road 45. | Cut back to the parapet (kv_3322917_140, _147) | `pipeline/scatter_plants.py`: test the crown against the decks, not the trunk | minutes and a bake | code |
| A2 | 4 | both approaches | a08, b13 | No lamp on the raised road over 160 to 194 m in the west and 275 to 288 m in the east. | Tall double-arm lamps with a crossbar in the median: kv_3322917_140, _147 (exact spacing unknown, says the dossier) | `src/ground/deck.ts` or props | hours | code |
| A3 | 4 | west side, (400,650) to (500,768) | a08, a09 | The long painted rock wall beside the ramp is missing. It is the first thing everybody photographs there after the pylons. In its place stands a hoarding for an invented firm (DUM DUNIYA) at the end of the view. | Mural in blue, white and yellow on the cut rock: `cable-bridge/durgam_cheruvu_cable_bridge_hyderabad.jpg` (own motif, not a copy) | nobody yet, `landmarks/durgam-lake` | hours | code |
| A4 | 4 | rock under the west ramp (497,738) | a09 | Where rock meets soil the edge is a row of hard triangles and little squares, one metre across. | Soil lies over the rock in a soft, ragged line | `src/ground` | hours | seen |
| A5 | 4 | the same slope | a09, c01, e03 | Boulders are smooth beige eggs, brighter than the rock they lie on. Three stand on top of each other like a snowman, one lies flush in the slope like a coin. They do not sink into the ground. | Grey-brown granite, cracked, dark streaks, half buried: `durgam-lake/boats_at_durgam_cheruvu_hyderabad_telangana.jpg` | `src/props/kinds/street.ts` (boulder) | hours | seen |
| A6 | 3 | both approaches | a08, b13 | Road surface is black asphalt without joints. | Pale concrete slabs with long joints between stations 230 and 430: kv_3322917_140, _147 | `public/world/decks.json` (`surf`), `src/ground/deck.ts` | minutes and a bake | code |
| A7 | 3 | parapets | a08, b13, g01, i01 | A thin, bright galvanised pipe on the barrier. | A thick black pipe on short posts: kv_3322917_140, _176 | `src/ground/deck.ts` | minutes | seen |
| A8 | 3 | trees within 20 to 60 m of the road | a08, b13, c02 | The middle level of the feathery trees (gulmohar, copper pod, rain tree) is made of leaf plates 1 to 2 m long, like cut paper. This is the level a rider sees most. | Fine, airy crowns | `src/veg` | hours | seen |
| A9 | 2 | the same trees | c01, b13, a08 | Where one tree level fades into the next a raster of dots is left standing. | No visible change | `src/veg` | hours | seen |
| A10 | 2 | main road before iLabs (356,602) | a07 | At the gap in the median the yellow and black kerb runs on as flat blocks painted on the soil and through the zebra crossing. A tuft of grass grows out of the bare strip. | Kerb ends in a rounded nose | ground pipeline | hours | seen |
| A11 | 2 | road before iLabs (320 to 350, 590) | a07 | Ten people stand in two rows with their backs to the road, hands behind them, same distance. | Loose groups | `src/people` | hours | seen |
| A12 | 2 | under the west ramp | a09 | Piers and wall meet the rock in a clean, sharp line; nothing gathers there. | Dust, leaves, rubbish, water stains | `src/ground` (contact dirt) | hours | seen |
| A13 | 4 | east end of the bridge, s 326, (950,650) | h05 | The bridge's median ends as a sawn-off block, and the parapet of the approach begins behind it, one to two metres to the side. The two never meet; the white edge line stops short of both. | One line of barrier: kv_3322917_176 | `src/ground/deck.ts` with `cable-bridge/model.ts` | hours | seen |
| A14 | 3 | median, east approach | i01, i02 | The row of tall, slim, brown cypresses is missing, about 14 in one view, and the double-arm lamps between them (A2). | kv_3322917_176 | `pipeline/scatter_plants.py`, props | hours | seen |
| A15 | 3 | cars and scooters at 20 h, whole road | i02, h11 | The headlight is a milky grey wedge lying on the asphalt like fog. It does not make the lane paint or the kerb brighter. | Light that brings out the grain and the paint of the road | `src/traffic` | hours | seen |
| A16 | 2 | SUV at 3 m, (1008,585) | i02 | Door gaps are broken black hairlines, handles are flat brown splinters, the glass is black without a cabin. | Continuous gaps, round handles | `src/traffic` | hours | seen |
| A17 | 2 | frangipani, east approach (1050,545) | i01 | Eight fans of leaves on a bare pole; the leaves look about twice too long. | Leaves of 20 to 40 cm, many twigs | `src/veg` | hours | seen |

## 3. The bridge

| # | Bad | Place | Picture | What is wrong | What is right, and the source | Owner | Size | Proof |
|---|---|---|---|---|---|---|---|---|
| B1 | 5 | deck, s -13 to 60 | b02, b03, b04 | Shadows of the stays are saw-toothed lines with steps of 5 to 20 cm. They break off at a straight line before the pylon's own shadow and leave a lit strip between. | Broad, soft bands right across all lanes; for a rider the finest thing on the bridge: kv_3322917_164 | shadows (`src/sky`) or a drawn shadow in `cable-bridge/shade.ts` | hours | seen |
| B2 | 4 | every scooter | a07, b05 | Riders hold a glass of tea instead of wearing a helmet: 14 of 22 things in `THING` point at the wrong piece. | Helmets | `src/people/gear.ts` | minutes, in work | code |
| B3 | 4 | (573,656), left of the west pylon | b01, b05, d01 | The great green glass dome (iLabs) is a beige round block of five storeys. It stands in every view of the bridge from the east. | Dome of blue-green glass with a white grid crown and a base ring: `durgam_cheruvu_cable_bridge_hyderabad.jpg` | `src/towers` | hours | code |
| B4 | 4 | rails, whole bridge | b02 to b06, h07 | Both rails are flat, matt, dark grey (nearly black brown in the shade); part of it is B17. Edges are sharp; base plates without bolts, no joints, no wear, no reflection. In kv_3277305_100 every plate has four bolts and every rail joint a pale smear. | Bright metal: the round ripple tube shines like steel, the box rail is light grey-green: kv_3322917_164, kv_3277305_100 | `cable-bridge/model.ts` | hours | seen |
| B5 | 3 | no-parking signs, 40 on the bridge | b01, b04, b06 | The red bar through the P is missing. Its quad in `signs()` runs clockwise, (-0.14,0.1), (-0.1,0.14), (0.14,-0.1), (0.1,-0.14), and is culled from the front. | Red bar over the P | `cable-bridge/model.ts` | one minute | code |
| B6 | 3 | kerb on the bridge | b03, b05 | Clean flat paint, blocks as if printed. (Corrected: I first wrote "dark orange". Measured, the render is (183,142,8) and the photo (192,130,42): ours is not too orange but too pure, without dust.) The approach has flaking paint and dirt, the bridge none: the change is visible at s -96. | Yellow, scuffed, dusty at the foot: kv_3322917_164 | `cable-bridge/shade.ts`: use the kerb paint of the ground | hours | seen |
| B7 | 3 | pylon foot (632,724) | b03 | The white shaft stands on the asphalt with a razor-sharp edge: no plinth, no tar joint, no splashed dirt, no tyre marks. The face is one even plaster. | Concrete with formwork joints, water streaks, cables and a cabinet: kv_3322917_164 | `cable-bridge/model.ts`, `shade.ts` | hours | seen |
| B8 | 3 | cables and clutter behind the kerb | b01, b05 | The strip between kerb and rail is empty. | Black hoses lie all along it, sagging, tied to the posts: kv_3322917_164 left | `cable-bridge/model.ts` | hours | seen |
| B9 | 3 | median, s -10 | b02, b03 | The clipped bushes are smooth cones with a needle tip and a lawn texture. | Leaves at the edge, uneven | `cable-bridge/model.ts` (`median`) | hours | seen |
| B10 | 3 | deck at 20 h | e01 | The road is evenly bright and brown from edge to edge, 130 m far, though there is no lamp on the bridge, only small light strips in the rail. | Two bright edges, dark in the middle, light from the cars: `durgam_cheruvu_bridge_at_night.png` (the deck is black from outside) | `cable-bridge/lamps.ts`, exposure in `src/sky` | hours | seen |
| B11 | 2 | outer edge at 20 h | e03 | The rainbow on the edge beam stands in blocks of 6 m with hard borders. | Colours flow into each other: `long_exposure_of_cable_bridge_on_durgam_cheruvu.jpg` | `cable-bridge/shade.ts` (`rail`, `floor(...)` per lens) | minutes | seen |
| B12 | 2 | soffit at 20 h | e03 | Floodlight on the girder is brick red and pink. | Orange at the piers, fading out in mid-span: `durgam_cheruvu_bridge_at_night.png` | `cable-bridge/shade.ts` (`under`) | minutes | seen |
| B13 | 2 | footpath s 84 | b06 | The tile grid is hard and dark over the whole width, every tile the same, and swims in the distance. | Paler tiles, worn in the middle | `cable-bridge/shade.ts` | hours | seen |
| B14 | 2 | footpath, woman at s 88 | b06 | She takes a picture of herself with an empty hand; the strap of her bag is a dotted hairline in the air; the rucksack is a smooth capsule without straps. | Phone in the hand | `src/people` (gear, clip selfie) | minutes | seen |
| B15 | 2 | cameras on the pylon arm | b02 | Three blank boxes without lens or bracket, with a dotted outline round the corners. | Cameras with hood and lens | `cable-bridge/model.ts` | minutes | seen |
| B16 | 2 | east hill behind the bridge | b01, b04 | The building on the hill is a plain pink-beige block. | Brick-red and orange blocks round a grey cylinder: kv_3322917_164, `durgam_cheruvu_76782.jpg` | `src/world` or `src/towers` | hours | seen |
| B17 | 4 | rails, posts and kerbs near the rider, both sides | h01, h02, h04, g02 | **The sun never reaches them.** At 9 h it stands at 129 degrees, 27 degrees high. The bridge kerb that faces it has (180,139,17), the one that faces away (162,122,1): the same. On the approach the same paint goes from (125,97,27) to (198,160,78). Along the sunny foot of each kerb runs a strip of road, about as wide as the kerb is high, without sun: (29,41,58) beside (100,101,103). It is why the bridge looks dead by day. | Rails that shine: kv_3322917_164, _168 | shadows or `cable-bridge/shade.ts` (`structure`); cause not looked up | hours | measured |
| B18 | 4 | stay sleeves, worst on the west back span | g02, h07, h03 | The dark cap of each steel sleeve does not sit on it. On the back span it hangs beside the stay like a lollipop, up to 0.47 m too high; elsewhere it is off by 0 to 0.26 m, up or down, and cuts through the tube in a zigzag. `feet()` adds `lift` to the ends A and B of the tube, but not to B0 and B1 of the cap. | Cap round the end of the sleeve: kv_3277305_100 | `cable-bridge/model.ts` | one minute | code |
| B19 | 4 | ripple rail, about 30 m ahead | g02 | The rail changes from dark grey (80,83,88) to cream (170,164,157) from one lens to the next, and this border rides along with the player. Near lenses are a mesh, far ones a card (`NEAR = 30`). The far tone is the better one. | One tone | `cable-bridge/live.ts`, `shade.ts` (`railCard`), with B17 | hours | measured |
| B20 | 4 | stays above and beside the rider | h03, h08, h10 | Every stay that passes close has a notch: the grey lamp groove and its studs jump to the upper rim, and the stay looks as if it had been spliced from two pipes. At night the line of light breaks there and starts again higher up. | One straight groove: kv_3277305_100 | `cable-bridge/shade.ts` (`stay`). Likely cause, not proven: `side` is interpolated over pieces of up to 17 m (`SEG = 6`) and `sgn` flips | hours | seen |
| B21 | 3 | right edge of both carriageways | h03, h04, h08 | The white line along the median is missing. `deck.ts` draws it 0.64 m from the axis, under the median, which reaches to 1.35 m. In g02 one sees it run into the kerb and vanish. | A line on both sides: kv_3322917_164, _168; dossier | `src/ground/deck.ts` | minutes | code |
| B22 | 3 | lane dashes on the bridge | h03, h04, h08 | Half of them are missing: 3 m long every 9 m (`s += 9`). | 3 m and 3 m gap: dossier, and I measured dash = gap in kv_3277305_100 | `src/ground/deck.ts` | minutes | code |
| B23 | 3 | pylon shaft at 20 h | h11 | Evenly cream from the road to the top, the brightest thing in the picture, without a hot spot, a falloff or a lamp. | Dim grey, one side nearly black: `durgam_cheruvu_bridge_at_night.png` | `cable-bridge/lamps.ts` | minutes | seen |
| B24 | 3 | no-parking boards | h04, h09 | The foot of the post stands on the road before the kerb. The code sets it at t 11.02, inside the kerb (10.75 to 11.1); perhaps a second set comes from the props. | Behind the kerb: kv_3277305_100 | `cable-bridge/model.ts` or props | minutes | seen |
| B25 | 2 | lamps in the guard rail | h03, h11 | Every group is cut differently: two whole lamps and two halves, or three. The lamp pitch (0.37 m) does not divide the bay (2 m). | Always three whole lamps: kv_3322917_164, _168 | `cable-bridge/shade.ts` (`lamp`) | one minute | code |
| B26 | 2 | lane lines | h03, h08 | The white reflectors between the dashes are missing. | kv_3322917_164, _168, _176 | `src/ground/deck.ts` or `model.ts` (`bars`) | minutes | seen |
| B27 | 2 | outer footpath rail at 20 h | h10 | At 2 m the glowing tube is so bright that it loses its shape, bars and boards glow as if made of plastic, yet the paving one metre beside is hardly tinted. | Thin line of light, colour on the floor: `long_exposure_of_cable_bridge_on_durgam_cheruvu.jpg` | `cable-bridge/shade.ts`, `lamps.ts` | minutes | seen |
| B28 | 2 | small clouds, everywhere | g01, h05, h09 | The edges of small clouds break up into rows of level dashes, like a comb. | Soft, torn edges | `src/sky/clouds.ts` | hours | seen |

## 4. The lake

| # | Bad | Place | Picture | What is wrong | What is right, and the source | Owner | Size | Proof |
|---|---|---|---|---|---|---|---|---|
| L1 | 4 | mirror of the east hill, seen from (613,773) | c02, c01 | The wooded hill is mirrored as a bare, beige hill. `NOT` in `mirror.ts` leaves out everything called plant or tree. | Dark green to the water's edge: `durgam_cheruvu_76782.jpg` | `src/water/mirror.ts`: put the far trees in, or tint wooded ground green in the mirror | hours | code |
| L2 | 4 | whole shore | c01, c02, d01 | Reeds stand in equal boxes with gaps between, all of one height, on the dry bank: their feet are at -1.0 to -1.5 m, the water at -1.6 m (code). The water ends in a clean line. No mud, no foam, no plastic. | Churned red mud (`durgam_cheruvu_57285.jpg`), woods and boulders down to the water (`boats_at_...`), a belt of rubbish | `pipeline/scatter_plants.py`, `src/water`, `src/ground` | hours | seen |
| L3 | 4 | all round | d01 | What a local calls "the lake" is missing: gazebo with red roof (654,734), blue boat shed (850,678), jetties, houseboat (918,482), fountain. | `durgam_cheruvu_cable_bridge_hyderabad.jpg`, `a_jetty_in_...`, `durgam_cheruvu_76782.jpg` | nobody yet: landmark `durgam-lake` | hours | code |
| L4 | 4 | Durgam Cheruvu Road, 17.432371,78.388630 | c03 | The barrier between road and lake is missing. A planted median with hedge cubes stands there. | Concrete barrier with yellow and black **arrows**, tan dusty road, slim cypresses, white lamps: `durgam_cheruvu_76782.jpg`, 69819 | ground pipeline (kerb class) and props | hours | seen |
| L5 | 3 | lake from the air | d01 | Water is olive-black. | Blue-green: `durgam_cheruvu_cable_bridge_hyderabad.jpg`; dark green in 76782 | `src/water` | minutes | seen |
| L6 | 3 | east and south shore | d01 | Bald pale ground shines through trees that stand in even distances, as in an orchard. A bright beige belt runs all along the water. | Closed scrub and wood, orange earth path (`durgam_cheruvu_34728.jpg`) | `pipeline/scatter_plants.py`, ground surface | hours, in work | seen |
| L7 | 4 | hill seen from the bridge, 250 to 500 m | h08, h03, j01, b04, b06, c02 | Far trees are cubes with sharp vertical edges. At 16.4 h each crown is split down the middle by a ruler-straight line, left half dark, right half light; across the lake at 9 h the line runs diagonally. This makes the whole hill look built of boxes. | Round crowns | `src/veg` (far pictures), in work | hours | seen |
| L8 | 3 | east shore (800 to 960, 560 to 640) and (880 to 960, 320 to 400) | b11 | Violet carpets of water hyacinth on the wrong shores: 191 and 267 plants in those two places, 374 more on the south-east shore (800 to 960, 1040 to 1120). All in full flower. | Only on the west shore north of the bridge (dossier); mostly leaves | `pipeline/scatter_plants.py` | minutes and a bake | code |
| L9 | 3 | planting strip, Durgam Cheruvu Road | c03 | A pink toilet with a blank board, the same big stain three times on one wall, no step and no path to its door. A yellow barrier runs through the fence of the transformer. The fence is made of thick lozenge bars. | Lettering, a slab before the door, thin wire mesh | `src/props`, `pipeline/scatter_props.py` | hours | seen |
| L10 | 2 | looking 40 degrees from (613,773), picture x 545, y 380 | c02 | A square patch of leaves hangs in the air without a trunk. | - | `src/veg` | minutes | seen |
| L11 | 2 | lawn at (613,775) | c02 | Shadows of grass tufts are broken black dashes without connection to the tuft. | Soft, attached | shadows | hours | seen |
| L12 | 2 | lakeside at 20 h, (605,786) | e03 | Trunk, crown and slope are bright beige and green though no lamp stands near. The bus on the road above has black windows and no lights. | Nearly black, only what the bridge throws | light level in `src/sky`, `src/traffic` | hours | seen |
| L13 | 3 | between the mall and the lake road, seen from the bridge | j02, h06, j01 | Pink, cream and yellow blocks of flats with small windows. | Dark glass and grey office houses, one behind green netting, blue tin fences: `inorbit_mall_from_other_side_of_durgam_cheruvu.jpg` (January 2025) | `src/world`, `src/towers` | hours | seen |
| L14 | 3 | Durgam Cheruvu Road before the mall | j02, h06 | The three lattice power towers are missing. OpenStreetMap has none here either, the place must be read off the photo. | The same photo | `data/dossier`, `pipeline/scatter_props.py` | hours | seen |
| L15 | 3 | east shore below the pylon (872,640) | j01 | A bald dome of orange soil. Tufts stand on it one by one in even distances, single spikes without a base. | Scrub and trampled paths, rubbish at the water | `pipeline/scatter_plants.py`, `src/veg/grass.ts` | hours | seen |
| L16 | 2 | trunk at 1 m, (612,776) | j06 | Bark is a smear of black streaks a hand long, without relief, and two thin red rings run round the trunk. | Cracked bark, no ring | `src/veg` | minutes for the ring | seen |
| L17 | 2 | trees at 5 to 15 m, (640,694) and (470,762) | j03, j05 | Leaf pictures are drawn out along the twig like brush strokes (see A8). | Small leaves with light between them | `src/veg` | hours | seen |

## 5. Counted and measured

`node tools/accuracy.mjs <id>`, 24 December, about 15:50.

| What | Photo or dossier | Model | |
|---|---|---|---|
| Bridge: stays a side of a pylon | 13 (two aerials) | 13, counted at the anchors in h08 | right |
| Bridge: bars in a set | 6 (kv_3322917_164; the dossier says about 7) | 6 (h08) | right, correct the dossier |
| Bridge: kerb blocks from post to post | 4 (kv_3277305_100) | 4 (h03, h04) | right |
| Bridge: lamps in a group | 3 | 3 or 2 and two halves | wrong, B25 |
| Bridge: dash and gap | 3 m and 3 m | 3 m and 6 m | wrong, B22 |
| Inorbit: rows of the copper screen | 4 | 4 (j02) | right |
| Inorbit: modules along the screen | 68 (dossier) | 68 in `east.ts`; not to be counted in my pictures | as the dossier |
| Inorbit: window groups A and B | 3 storeys, 2 bays each | the same (j02) | right |
| Inorbit: roof garden and restaurant | 5 and 3 bays | 5 and 3 (j02) | right |
| Inorbit: office block | 7 floors | 7 in `north.ts`; not to be counted from the lake, I24 | right, but not seen |
| `cable-bridge` | | passes; 55,696 triangles near, 1,730 far; evidence 9 measured, 2 counted, 17 estimated | |
| `inorbit` | | passes with 0.891 against a gate of 0.89 (I16); 31,954 near, 2,464 far; evidence 6 measured, 2 counted, 9 estimated | |
| `durgam-lake` | | there is no model | L3 |

Between h01 and h02 (one metre apart) I found no flicker. That is two still pictures, not a ride: shimmer in motion is not tested. I took no frame times.

## 6. Likeness

| Place | Of 10 | Why |
|---|---|---|
| Inorbit from the lake | 7.5 | Counts, sign and outline are right; colour of the screen and the houses below it are not |
| Inorbit from the road | 4 | The paved hill hides the doors, the brands are invented |
| Approaches | 5 | Good asphalt and barrier paint; no lamps, no mural, trees in the lane, median that does not meet |
| Bridge | 7 | Shape, counts and evening light are very good; by day the rails are dead, sleeves and stays are broken close by |
| Lake and shore | 4 | Good water and reeds; none of the things that make it this lake |

All are below 9: back to the builders with this list. For the bridge, B17 to B22 together would bring the most for the least work.

## 7. Good, keep it

- Bridge: outline of the pylons, ring joints of the stays, conduit and white box on the shaft, camera arm, bars and red studs, the tricolour show, the view west at 17.5 h (h09), which is the best picture of all.
- Approaches: asphalt close by, flaking paint on the barriers, water stains on the concrete.
- Inorbit: gold drum, court netting, louvres, perforated bench, name pylon, lettering of the big sign.
- Lake: reeds and water at 2 to 10 m (j06), neem and peepal leaves close by.
- People and bikes: helmets are back, shirts and saris at 2 to 5 m, number plates.

## 8. Nobody has evidence for

- Inorbit: south wall after the works of 2026, the doors close up, the level of the forecourt, height of the roof, north third of the west side.
- Bridge: true widths of carriageway and median, depth of the girder, order of the light programme, anything at street level after 2020 (signs, rails and paint are six years old in our photos), spacing of the lamps on the approaches.
- Lake: place of the fountain, the amphitheatre, the power towers (L14).

## 9. Mended since, and limits of this list

- Commits that touch rows above and are **not** looked at again: 684f660 (B2; helmets do show in round 2), 4267db8 (I4; in f09 all feet stand on the ground), d90fa16 and 914bb18 (I6 to I8), 6c3a14e (A4, A13).
- In round 2 the crowd system threw once in every picture (`reading 's0'` in `Spots.make`, `src/people/spots.ts`). People were drawn, but may have stood still: nothing here about the crowd's behaviour rests on round 2. Not checked whether 4267db8 cured it.
- b07 to b12 were taken from the lake bed by a mistake of mine, j02 and j04 from under the water level. Used only for what stands above the shore.
