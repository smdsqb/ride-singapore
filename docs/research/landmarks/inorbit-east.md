# Houses between Inorbit Mall and Durgam Cheruvu (inorbit-east)

Software Units Layout, west side of Inorbit Mall Road, and the lane behind it. World metres: x east, z south, y 0 = 560 m. Model: `src/landmarks/inorbit-east/` (world coordinates, `frame.ts` moves it). Facts: `inorbit-east.json`.
The model shows the state of **21 August 2026**. The owner's picture (`data/raw/apple/30.png`) is older: there the glass house is a frame in scaffolding, the pavilion a blue and white hut, Tanvi Towers one storey lower.

## Pictures and cameras (x, y, z, heading, pitch in rad, focal length in px)
All four solved together, tie points: pylons of the bridge, corners of the mall, Seec building, MOURI. Most corners are hit within 1 m, known points of the map within 1 to 2.4 m; together +-2 to 3 m.
- P, the owner's picture 30 (measured, nothing copied): 932.6, 174.2, 732.7, 294.5, -.336, 2976.3 (2026 px wide)
- A, `data/raw/photos/mindspace-south/aerial_2026_08_21_full.jpg`: 993.0, 136.3, 917.8, 319.7, -.168, 4032.8
- B, `data/raw/photos/ilabs-dome/bridge_full.jpg`: 678.6, 170.6, 1056.8, 8.4, -.334, 4110.3
- J, `data/raw/photos/inorbit-east/Inorbit_mall_from_other_side_of_Durgam_Cheruvu.jpg` (6 January 2025): 907.6, 22.5, 608.7, 294.9, .028, 11932
A, B, J: iMahesh, Wikimedia Commons, CC BY-SA 4.0, looked at only.

## Houses
| house | outline | roof y | read from |
|---|---|---|---|
| Akan | 29 m front, faces 111 degrees | eaves 18.9, ridge 21, glass tower 19.4 | A, B, P |
| glass house (Kshana Coffee) | 21 x 29 m | 24, tower 26.6 | A, B; frame in P and J |
| pavilion | 6.6 x 16 m, on posts | 9.9 | A, B, P |
| small grey house, way 746947570 | as mapped | 25.2, north third 22 | A, B, P |
| A&A LakeFront | 33 x 18 m | 26.7, name head 28.7 | A, B, J, P |
| Varma Steels | 35 x 22 m | 27, roof garden 31, letters to 37.7 | A, B, J |
| Tanvi Towers | 30 x 18 m | 21.9 | A, B, J, P |
| Warehouse | 26 x 17 m | 18.4 falling to 17 | A, B, J, P |
| brown glass house, way 754163942 | 29 x 17 m, 8.5 m west of the map's | 19.1, terrace roof 22.6, west part 23.1 | A, B, J, P |
| white flats, way 746947571 | mapped outline moved 4.5 m north | 26.1 | A, J, P |
| La Palazzo, way 746947572 | mapped outline moved 2.6 m north | 24.6 | A, J |
| house with curved balconies | 14 x 13 m | 24.6, sheet roof 26.5 | A, J |

Names: LA PALAZZO from OpenStreetMap; Akan, Kshana Coffee, Warehouse and LakeFront from the owner's picture; A&A, VARMA STEELS and TANVI TOWERS from photo J. Boards that cannot be read stay blank (red board and white board of the brown house, yellow boards of the pavilion). Overture has "Arrival Hotels" at (535, 409); no picture shows it, so it is not lettered.

## Outlines
| id | what is there |
|---|---|
| w754163944 (506, 441) | gone: parking ground |
| w754163950 (478, 390) | gone: Varma Steels and the lane |
| v271a082eb1 (539, 393) | nothing: empty plot of red earth |
| v60055b65e1 (455, 445) | nothing: splinter behind LakeFront |
| w754163942 (537, 372) | brown glass house, drawn 8.5 m too far east |
| v3413c1165e (500, 306) | house with curved balconies, blurred raster outline |
| vf2e0bcd274, v8b6c77134f, v4aab515187 | splinters of the brown house and of Akan |
| v9822d0c753 (551, 574) | only trees in P; not modelled |
| w68876742 (515, 543) | belongs to `ilabs` |

## Not built
- The excavated pit with the pond west of the small grey house: yellow retaining wall along (435, 456.6) to (441.6, 443.5), slots at y 21.3 and 17.6, bougainvillea on top. The game's ground is a slope there and the mapped ramp of the mall runs through it; it needs the ground bake first.
- Akan's court is level at about y 4 in the pictures. The game's ground climbs from 4 to 7 towards its south end and hides the foot of two arches.

## Guesses
North and west sides of all houses, number of doors and shops on the street floors, where the board of Kshana Coffee hangs, exact lines of the white lattice, how far the side walls run back, length of Akan's court walls, tables on its terraces, two of the five trees, the numbers in `marks.ts`.
