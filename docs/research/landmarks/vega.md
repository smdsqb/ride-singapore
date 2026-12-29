# Vega: International Tech Park Hyderabad (Vega, Atria, Capella), NCC House, Sumukhi Orbit, the empty plot of Orion
Model: `src/landmarks/vega/`. Facts: `vega.json`. World metres, x east, z south, y 0 = 560 m above sea. Nobody has seen it in the game yet.

## 1. Sources
- Owner's aerial views 07, 16, 03, 04 (`data/raw/apple/`): looked at and measured only, nothing copied.
- Aerial of 21 Aug 2026, iMahesh, Wikimedia Commons, "Aerial view of Durgam cheruvu and Hitech CIty", CC BY-SA 4.0: looked at only.
- Storeys and names: CapitaLand, https://www.capitaland.com/en/find-a-property/global-property-listing/businesspark-industrial-logistics/international-techparkhyderabad.html (Vega ground, 6 parking, 7 office floors; Atria 12 office floors; Capella 7).
- Orion pulled down: CapitaLand India Trust, slides on the first half of 2025, https://links.sgx.com/FileOpen/3.%20CLINT%201H%20FY%202025%20Financial%20Results%20Slides.ashx?App=Announcement&FileID=853600 ; https://daftar.com/property/orion-hyderabad-2ce83491 (a new Block C planned for late 2028).
- Way in of Vega, still in its old orange paint: listing photos at https://daftar.com/property/vega-hyderabad-c332a6b8, looked at only.
- Outlines: OpenStreetMap (ODbL). Heights besides: ICESat-2 laser and the open height raster of 2023, as in `public/world/buildings/all.json`.

## 2. Which outline is which
| id | building | treatment |
|---|---|---|
| w68875336 | Vega Block | here |
| w747200716 | Atria (no name on the map) | here |
| w68875332 | Capella; the owner's aerial map labels it "Mindspace Building No 20" | here |
| w68907601 | NCC House, E of Inorbit | here |
| w356201447 | Sumukhi Orbit, flats | here |
| w68879527 | Orion, pulled down in 2025: empty plot | plot here; the old tower is still in `towers.json` and `all.json` |
| w68871414 | Inorbit and the glass block with Planful's name | inorbit |
| w1496345307 and the data centre | Tech Park Block A, B | tech-park, tech-park-dc |
| w292755261, w502048933, w754163951, w292750667, w116078979, w292748904, w625040462, w625040466 | Mindspace S row | mindspace-south |
| w747981456, w754163949, w754163948, w747519475 to 478, w747200715 | low grey houses and ruins between plot, Vega and Inorbit | generic |

"Orion, 65 m" in `docs/research/towers-render.md` is the data centre one plot further NW, not this plot.

## 3. Cameras and outlines
Four pictures solved together with one focal length, no roll, feet on the height grid: 1 to 5 px in 07 (21 points, two outliers of 8 and 17 px), 2 to 4 px in 16 (outliers 17 and 43 px), 5 to 15 px in 03 and 04. That is about 1.5 m.
Camera 07: 343.2, 265.1, 840.6, heading -16.76, pitch -25.2. Camera 16: 1059.7, 793.7, -65.6, heading -117.71, pitch -28.94. Upright angle of view 29.7 degrees.
- Vega: map, the curved E side is the mean of map and pictures (0.5 to 1.5 m apart).
- Atria: corrected. The raster overlaps the map outline by 0.64 and the corrected one by 0.73; the W corner lies 7.8 m further out, the notch in the N side is not there.
- Capella, NCC House, Sumukhi Orbit: map.
- Fence of the plot: from picture 07, about 1.5 m; N and E runs set 1 to 3 m inwards, clear of the lanes.

## 4. Heights (y)
| building | ground | roof | how |
|---|---|---|---|
| Vega | 22.3 | roof 72.9, points of the parapet 76.7 | solved; laser 76.7 |
| Atria | 28.2 | 83.4 | solved 82.8 to 84.6; raster 80.0 |
| Capella | 24.5 | 56.2 | solved 55.8 to 56.5. `all.json` has 50.4 m, that is 19 m too high |
| NCC House | 1.7 | W half 56, terrace 47.3, frame 54.6 to 56 | solved |
| Sumukhi Orbit | 5.0 | 27.3, stair heads 30.7 | raster 23 m and 26 to 28.5 m |

Storeys: Vega 3.97 (parking 2.9), Atria 3.95, Capella 3.6, NCC House 3.87, Sumukhi Orbit 3.15 (guess).

## 5. What is drawn
- Vega: painted stripes, glass box round the kink, dark strip round the tip, six parking levels with creepers, curved bands on the E side, two terraces under a slatted roof, round stair tower, canopy on leaning columns, lobby. Atria: petrol glass with clearer panes, white strip, white foot with car park mouths.
- Capella: small windows, two bays of sunk windows, stilt floor. NCC House: grey panels, sunk glass, white slab with staggered windows, open frame over the terrace, lattice mast. Plot: fences, red-brown earth, heaps, cabin with a blue board, booth.

## 6. Guesses
- NW walls of Vega (S side in a mirror) and Capella, core of Capella, N side and W end of NCC House, W foot of Atria.
- Colour of stair tower and lobby of Vega after the repainting, place of the tower +-2 m, VEGA still on the front, CAPELLA and ATRIA boards.
- The whole facade of Sumukhi Orbit, its stilt floor and shop fronts. Fence height 2.6 m and what lies in the heaps.
