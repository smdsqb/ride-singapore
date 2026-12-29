# North and west of Raidurg station (raidurg-north)

What a rider on Hitech City Main Road and under the metro sees between the TCS drum and the lane at the station. World metres: x east, z south, y 0 = 560 m above the sea.
Pictures: the owner's aerial views `data/raw/apple/19` and `21` (looked at and measured, nothing copied). Cameras solved on mapped corners: 19 stands at (-1110, 570, y 507), heading 29.3, pitch -28.1, fov 35.8;
21 at (-1906, 589, y 690), heading 32.4, pitch -28.0, fov 32.9. Rest errors 1 to 5 px, about 1.5 m on the ground. Points on roofs come out 3 to 6 m too far SW and about 2 to 5 m too high; heights from the pictures are therefore +-3 m.

## Which outline is which

| id | building | roof: data | what the pictures say | used |
|---|---|---|---|---|
| w68883415 | TCS Deccan Park, the round red building | h 32.3 | ring roof y 62.3, block over the front y 67.3 | y 62.3 / 67.3 |
| w342043941 | Lemon Tree Premier, the white hotel | laser y 82.2, top 50.8 above ground | 84 before correction | y 82.2 |
| w89914112 | Cyber Pearl I | laser y 72.6 | 72.0 to 72.4 | y 72.6 |
| w89914725 | Cyber Pearl II | h 35.7 (raster) | 73.4 before correction | y 73 |
| w309855359 | Cyber Pearl car park (OSM amenity=parking), 5 open decks | h 23 | 19.6 to 22 | y 63 |
| w89914109 | HSBC, white with square dark windows and a red foot | h 36.3 | not measured | left to the general tower recipe |
| w416924285 | DivyaSree Trinity, high part (two wings, pink ends) | laser y 87.2 | 86.2 | y 87.2 |
| w357979394 | DivyaSree Trinity, lower part (white louvre bands) | h 32.4 | y 67.9 | y 69 |
| no outline | the unfinished frame between Trinity and the hotel | - | see below | y 82 |
| w1066029454, w1066029455 | PAGE school, front and rear | laser y 59.2 and 58 to 59.7 | 13 to 14 above ground | y 58 |
| w1066029457 | dark green glass, red edge | h 14.1 | 17.3 | y 58 |
| w1066029456 | grey fins, white front with four tall windows | h 14.1 | 12 | y 54 |
| w356541019 | small one behind, blue roof | h 13.2 | - | y 53 |
| w356541051 | dark glass in a white frame, light blue roof | h 15.7 | 13 to 17 | y 55.5 |
| w356541049 | blue roof, red stripe | h 15.6 | 13 | y 53 |
| M1 to M4 | four offices with no outline | - | see below | see below |
| w356540988 | tall white slab, few windows | h 27.7 | 19.6 to 24 | y 60 |
| w356541045 | white roof strips, slot windows | h 19.4 | 12.3 | y 54 |
| v1d0e5875a4 | dark blue glass with pale boxes | h 20.2 | 13 to 17 | y 54 |
| w1152313456 | white with black windows, red roof shed | h 22.7 | 17 | y 57 |
| w1152313457 | grey, holes in rows, solar roof | h 16.9 | 18 | y 56.5 |
| w1066029453 | "LNB Group" in the picture: dark glass, green plant wall | h 20.4 | 13.5 to 18 | y 54 |
| vb1b9ab8ea2 | dark green glass slab, white roof | h 15.9 | 23.5 to 25.3 | y 61: the raster is too low here |
| w1066028218 | grey white, blank W wall with a pink sign, blue tanks | h 25.8 | 20.9 | y 57.5 |
| w356541021 | Techno Residency (name in OSM), white, 6 storeys | h 21 | 17.7 to 20 | y 55.5 |
| v9a5e4d36e0 | grey office with a dark glass E corner | h 18.7 | 13.9 to 18.8 | y 50 |
| w1066029460 | restaurant building, green roof on top | h 22.6 | 19.8 | y 55.5 |
| w1066029458 | restaurants (Paradise in OSM), white stair block | h 14.9 | stair 22 | y 50 / 57.5 |
| w1066029459 | Mouri Tech / Unitan building at the station | h 23.8 | 14.3 to 17.4 | y 50.5 |
| M5 | open steel roof on a deck between it and the pump | - | roof y about 46, x -686..-664, z -374..-335 | not built, see below |
| g-662_-339 | canopy of the HP petrol pump | h 5.7 | 6 | y 40.3 |
| v6eedd118e0, v78889c3b5e, v7086eba9db, v0ab75fe638 | one long dark glass row N of the lane; the picture's label "V3Tech Enclave" stands on it | h 19.8, 18.8, 15.8, 10.4 | 22 at the W end, 14.5 at the E end | y 56, 54, 50, 46.5 |
| g-670_-668 | wide blue sheet roof with a slanting orange edge | h 6.8 | 9 | y 44 to 45 |
| v5ca30016d8 | TCS gate house | h 5.4 | - | y 40.6 |
| w1152313418, w1152313417, w416944951 | Cyber Crown (glass box) and two buildings N of it | h 32.8, 13.8, 18.2 | - | general recipe |
| w36776806 | Tata Communications, S of the lane | h 37.7 | - | general recipe |

Not placed: a red granite building of three storeys with a curved canopy that an old photo shows near the N end of Cyber Pearl; it cannot be found in the two aerial pictures.

## Picture 45 (view to the north, camera solved on the hotel, Mouri Tech, Trinity and LNB, up to 18 px off, about 4 m)
- Unfinished block beside Trinity (label "HSBC Hexagon Building"): wide pale deck at y 82, reddish on the west wing; under it the storeys stand back in shadow; closed lower part dark, single pale panels. guess: 5.5 m of setback.
- Y AXIS is v9a5e4d36e0: seven rows of small windows, black glass corner with the name, white pavilion, two blue courts (each about 6 x 5.6 m).
- The Medical Centre is on no map and not in the 2023 height raster: 16 x 35 m at x -692 to -676, z -354 to -319, +-4 m; glass front runs on as an open frame about 4.5 m above the roof.
- Dark slab with a pale roof (vb1b9ab8ea2): raster and picture put it 9 m west of the outline in our data. The model covers x -725 to -706, 66 % of the old outline, so the generic house goes. Its lettering is not legible.
- Little Italy is the house with black and white bands (w1066029458), not the beige one north of it.
