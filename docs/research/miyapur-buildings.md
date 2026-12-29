# Miyapur: ordinary buildings against pictures

Source: aerial pictures, December 2026. The pictures were looked at; no pixels,
textures, lettering or surface models were taken from them, and nothing in the repository contains any part of them.
Everything below is `estimated` unless it says otherwise. The readings are in `pipeline/miyapur/seen.json`, applied by `seen.py`.
Heights of all other buildings come from the open sources described with `heights.py` and `laser.py`.

## How it was read
1. For eleven pictures the camera (place, direction, field of view) was solved from corners of buildings that OpenStreetMap has,
   and from points that a program recognised in two pictures at once. Those points only tied the cameras together and are deleted.
   The camera serves to tell which outline is which building, and to place single corners read by hand.
2. Storeys were counted by eye, open ground floor and parking decks included. The height is the one our building kit gives
   that many storeys, or in some cases one edge read by hand from foot to roof.
3. New or corrected outlines are three to eight corners read by hand. Good to about 3 m.
4. Dense matching of the pictures into a height model was started, stopped and deleted. None of its output is used.

| Picture | Shows | Fit, px | Fit, m |
|---|---|---|---|
| m1 | Miyapur X Roads, from the south | 2.2 | 0.9 |
| m2 | towers on Bachupally Road | 8.8 | 2.6 |
| m4 | Miyapur Cheruvu | 4.9 | 1.6 |
| m13, m14 | Sai Vanamali, Viraat | 8.1, 9.4 | 1.4, 1.8 |
| m15 | Splashing Meadows | 12.4 (worst 28) | not worked out |
| m16 | Lake Nestars, villas | 18.8 | 2.5 (7 corners only) |
| m25 | Matrusri Park colony | 4.0 | not worked out (corners of one school only) |
| m26, m27 | NH 65 east of X Roads | 7.2, 5.3 (worst 25) | 0.6, 0.7 |
| m28 | Narenn halls, Viraat | 8.4 (worst 20) | not worked out |

Not solved, so nothing was read from them: m3, m5, m6, m17, m18, m19.

## What was changed
157 readings: 116 buildings corrected, 25 added, 16 taken away. For 62 of the 116 a storey count or height was given:

- height before against the reading: median error 2.6 m, mean 6.0 m, 27 of 62 more than 3 m off, 15 more than 6 m, worst 35.6 m;
- by where the old height came from: open height raster 48 buildings, median 2.2 m, worst 15.5 m; guesses 8, median 13.1 m; `building:levels` tags 6, median 22.8 m;
- storeys: 11 were right, 29 one off, 22 more than one off;
- 19 outlines redrawn, 54 buildings given another kind.

These are not a fair sample of the district. Large, tall and visibly wrong buildings were picked on purpose, so the typical error elsewhere should be smaller.
The readings themselves can be off by one storey (3 m).

Largest corrections:
- **Vertex Viraat.** Five of six OSM outlines lie about 20 m too far east and 27 m too far south, where the leaning roofs are on
  aerial pictures. Moved, and checked by drawing them over m1, m2, m14 and m28: feet agree within about 6 m. Two towers widened (39 to 53 m and 42 to 50 m).
  Finished towers have 30 floors on open columns, as tagged. The two western ones are bare concrete at full height. The eastern one has 21 floors, not 30.
- **w1597458063** ("Mandadi Magnus", 17 levels) is a plot on the map. The pictures show two finished white blocks of six storeys. another map names them differently,
  so the name was taken off the two records until somebody knows.
- **w1597431666** is not a block of 9,549 m2 but three bare frames of three to four slabs. **w1597595644/645**: bare frames of eight slabs, not 14 storeys.
- **Sai Vanamali** A and B stand on four parking decks: 19 levels, 63 m, not 48 m.
- **w355685758** is the shopping mall at X Roads: five storeys, was one. **w355958936, w355959006**: six storeys, were one.

## Wall colours
108 ordinary buildings picked at random in m26, m13 and m1 were judged by eye: white 43 (40 %), grey or blue-grey 34 (31 %), cream or beige 31 (29 %),
strong colours 0. Among about 350 buildings in the same views 10 to 12 (3 %) are strongly blue, green, yellow or pink.
Before, the palettes were given out evenly. Now each style gets shares close to these (`colours` in `seen.json`, about 5 % strong), drawn from the id, so the same
building always gets the same colour. It says nothing about a single house. All three views lie near X Roads and the lake; the rest of the district is assumed to be alike.

## Outlines left out by the size rule
1,525 outlines were left out: 909 under 40 m2, 421 from 40 to 100, 195 over 100. 273 fall into a solved picture (three outlines of replaced towers not counted), 171 of them with a free
line of sight past the buildings that are kept. From these, two samples without overlap, 60 and 58 outlines, each judged by eye:

| Size | Sample | Cannot tell (tree, label, edge) | Nothing there | Part of a building that is kept | A building of its own |
|---|---|---|---|---|---|
| under 40 m2 | A 25, B 25 | 8, 6 | 11, 15 | 1, 3 | 5, 1 |
| 40 to 100 m2 | A 25, B 25 | 9, 8 | 10, 11 | 2, 1 | 4, 5 |
| over 100 m2 | A 10, B 8 | 5, 2 | 3, 4 | 0, 0 | 2, 2 |
| together | 118 | 38 | 54 | 7 | 19 |

Of the 80 that can be judged, 54 (68 %) show nothing (road, rubble, excavation, car park, scrub), 7 (9 %) belong to a kept building, 19 (24 %) are something of their own:
17 % under 40 m2, 27 % from 40 to 100, 36 % over 100 (only 11 judged). Nearly all of those are single-storey sheds and huts; one is a narrow block of five storeys, one a gateway.
So the rule is right about three times out of four, and what it loses is low. The ones recognised clearly were added by hand.
For the whole district this would mean some 300 low sheds missing, but the pictures cover only its middle and north, so that is a rough guess.

## What could not be seen
- In no solved picture: w340274278, w356021823, w355678022, w971915555, w356022022, w902974536. They keep their guessed single storey.
- w356204978: foot hidden, about five storeys. w1597595662 (17 storeys by tag) and w1446745396 (15 by raster) look lower in m2; left alone.
- Backs of buildings, ground floors behind trees, hardly anything south of about z = 400 or west of about x = -1000.
- Five towers of about 40 storeys stand just outside the northern edge (x -80 to -305, z -1385 to -1510, from m1). They are not in the district.

## From the street
Shop boards, storeys and wall colours along six roads were read on pictures taken from the street: NH 65 at the X Roads, east and west of it, Bollaram Road, Hafeezpet Road and Gachibowli-Miyapur Road. Nearly all are from April, October or November 2026; every reading carries its month (`seen`).

- `pipeline/miyapur/boards.json`: 266 boards that could be read with certainty, with the wall they hang on, the storey, the width and the two main colours. Lettering is ours and plain; the colours are the nearest pair of the game's sixteen. Boards that were only likely are not in the file.
- `pipeline/miyapur/street.json`: 161 buildings. Heights are storeys counted times the storey height of the style, not measured. Wall colours are the nearest paint of the game.
- Of these, 5 (`sSt...`) stand on no map we have. Their place along the road is good to a few metres, the width is by eye and the depth is a guess.

Not done: two low shops at about (-306, -156) and (-293, -160) and a petrol pump at about (-975, 104) found no room between our outlines and roads. Hafeezpet Road was not read between z 340 and 790. On Gachibowli-Miyapur Road a picture was read only every 80 to 120 m. Between two boards that were read, the game still fills gaps with invented shops.
