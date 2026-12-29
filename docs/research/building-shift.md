# Do tall OSM outlines stand beside their buildings?
24 December 2026. Data: `data/dossier/building_shift.json` (360 OSM outlines of 25 m or more), made by `pipeline/buildings_shift.py`. No bake reads it; no building was moved because of it.

## Answer
Some do, by up to 20 m. There is **no common rule** that could be applied to all: the shifts have no common direction and in most mapping periods do not grow with height.
The height raster cannot correct them alone, because it leans itself. An outline should move only where a second, independent witness agrees.

## Method
Each ring is slid over the raster of mid 2023 (Open Buildings 2.5D, 1 m grid) within 30 m; the raster is cut softly at half the height of the building.
Fit = share of high ground inside the ring minus the share in a band of 1 to 7 m around it. 2,102 low houses give the general offset, 0.1 m west and 1.6 m north, which is taken off in the file. Single low houses scatter by 6 to 7 m.
A second program, written by the Knowledge City builder (overlap of areas), gives the same shifts within about 1.5 m for Orwell, Octave, Argus and Block A.

## What the witnesses say
**Towers as a whole.** Grouped by way id, a stand-in for the mapping period (we have neither the date nor the background picture of a way), the median raster shift is 1 to 5 m west and between 1 m south and 2 m north, 8 m north for the My Home Bhooja group. The scatter is 2 to 5 m.
Correlation with height is clear only for ways below 350 M (0.5 to 0.7), else between -0.7 and +0.3 without a pattern.

**Photo-solved corners** show the raster too far west in three of six cases (metres east, south; general offset not taken off):
| Building | Height | Photos against OSM | Raster against OSM | Raster minus photos |
|---|---|---|---|---|
| ITPH Block A w1496345307 | 63 | +10, -5 | +9, -6 | -1, -1 |
| Skyview S w793742592 | 98 | +14, +4 (the raster was used for this too) | +14, +4 | 0, 0 |
| Skyview N w793742591 | 98 | 0, within 5 m | -5, -6 | -5, -6 |
| T-Hub w1122214529 | 47 | +4, -17 | -4, -21 | -8, -4 |
| Argus w793742588 | 78 | about +4, -4 | -6, -6 | -10, -2 |
| Orwell w558276571 | 62 | about +13, -13 at the S corner | +2, -13 | -10, 0 |

So the raster is good to a few metres north-south, and 0 to 0.17 m per metre of height too far west.

**Laser** (ICESat-2, 82 crossings of 63 buildings that show both roof and ground): the raster position is no better than the OSM one, gain -0.004, 95 % range -0.023 to +0.015; for 40 m and more -0.007 (-0.028 to +0.011).
The lean of the raster that fits best is 0.06 m per metre to the west (0.02 to 0.14).

**Lanes** are no witness. In raw OSM one of 344 outlines of 25 m or more has a road or lane inside (Gowra Palladium, 79 m), because mappers draw lanes around the outline they have drawn. The OSM position therefore always wins this test, right or wrong.

## Grades
| Grade | Number | Meaning |
|---|---|---|
| stay | 214 | within 4 m, if the raster leans by anything from 0 to 0.17 |
| candidate | 39 | more than 4 m off whatever the lean, clear fit, new place free; raster only |
| unsure | 104 | weak fit, built after 2023, or the new place touches a road or a neighbour |
| done | 3 | the dossier already has its own outline |

`best` in the file is the raster shift plus half the possible lean; `pm` is the uncertainty east-west.

## Worth a second look, in this order
1. **ITPH Block A** w1496345307: raster and street bearings agree, 10 m east and 5 m north. The only new case with two witnesses. Its file grade is `unsure` because `best` touches a road; the position from the bearings has not been checked against the roads.
2. **My Home Bhooja**, w820206332 and w820206334 to 339: six of seven towers want 5 to 10 m north, the seventh 3 m. Same height, same mapping session, so this is one observation and not six. East-west unknown.
3. **Gowra Palladium** w1586368262: 12 to 30 m east and 6 m south. The lane through it comes free only about 21 m east; the building is tagged `layer=1`, so the lane may really pass under it.
4. **AIG Hospitals** w558355092 (9 m north), **w297099095** (6 m or more east), **Orbit** w940530591 (5 m north).

Two street photos with bearings to a corner would settle each of them.
