# Survey data: laser scans, heights and terrain that really exist

Area: 17.416..17.460 N, 78.362..78.404 E. Checked 2026-12-24.
**Vertical datum: metres above sea level on the EGM2008 geoid. Game y = level - 560.** At the centre the WGS84 ellipsoid lies 76.59 m above the geoid
(corners 76.49 to 76.70), so sea-level height = ellipsoid height + 76.59. EGM96 heights: subtract 0.22 m.

## Short answer
- **No open airborne, drone or street laser scan of Hyderabad was found.** OpenTopography holds no point cloud here (its catalogue returns 0).
  Telangana announced a LiDAR survey of 2,050 km2 ("One Map Hyderabad", February 2025). We found no sign that it is finished or public.
- **Laser data from space does exist and is open**: NASA ICESat-2. 35 passes, single lines of 11 m spots every 0.7 m, not an area scan. It is the best evidence we have:
  335 roofs, 2,809 ground points, 23 readings of raised decks and the lake on five dates.
- Everywhere else the best open height source is Google Open Buildings 2.5D (2023), corrected on those laser roofs.

## Files (`data/survey/`)
| File | What |
|---|---|
| `building_heights.json` | 17,327 outlines: each estimate, `best`, `sd` (one sigma), `src`. The header `_` explains the fields. `best: null` (1,784) = nothing there in mid 2023 |
| `roofs_unmapped.json` | 20 flat roofs the laser saw where no map has an outline |
| `ground_points.csv` | laser ground points and lake levels |
| `deck_levels.csv` | flyovers, cable bridge, metro: measured level where a track crosses |
| `bare_earth.npz` | 16 m grid: the ground pipeline's sheet pulled to the laser within about 40 m of its tracks |

Make: `pipeline/survey_icesat2.py fetch`, then `make`, then `pipeline/survey_make.py buildings ground`. Test: `pipeline/survey_check.py buildings|ground`.
Two inputs in `data/raw/survey/` were cut out by one-off commands and have no script: `grids.npz` (terrain and coarse height windows) and `rasters/*.npz` (UT-GLOBUS, 3D-GloBFP). The addresses are in the table below.

## How good is the laser?
- Roof level of the same building on different dates: median difference 0.1 m, 94 % within 1 m (31 pairs). Two pairs differ by 45 and 81 m, because the lines hit different parts.
- Ground where passes of different dates cross: median difference 0.25 m, one in ten over 1.6 m (228 crossings).
- Position is good to about 5 m, so a roof edge or a narrow deck can be missed. The base of a height is weaker than the roof: on sloping plots use `roof_asl`.

## Error of each building source against the laser
Passes since 2021, plans over 120 m2, at least 12 photons. Mean error in metres (rms).
| Source | under 12 m (34) | 12-30 m (67) | 30-60 m (30) | over 60 m (11) |
|---|---|---|---|---|
| Open Buildings 2.5D, 75th percentile, raw | +3.6 (12.8) | +0.7 (4.6) | +3.7 (7.8) | **-13.0 (17.4)** |
| same, 90th percentile, raw | +4.7 (14.4) | +2.2 (5.5) | +8.1 (10.8) | -6.3 (12.8) |
| UT-GLOBUS | +3.4 (4.9) | -5.7 (8.9) | -23.8 (27.4) | **-60.2 (64.7)** |
| 3D-GloBFP | +9.6 (14.1) | +0.4 (11.1) | -18.2 (21.9) | **-57.9 (60.4)** |
| WSF 3D (90 m cells, laser mean -> cell mean) | 6.5 -> 9.7 | 18.8 -> 11.9 | 44.9 -> 17.8 | 80.3 -> 13.9 |

- Open Buildings saturates near 95 m and rounds off towers. It also reads 30-60 m buildings several metres high.
- **Correction** (v = 90th percentile): `0.66 + 0.84 v - 0.129 max(v-30,0) + 1.773 max(v-68,0)`, fitted on 147 roofs. Cross-validated rms: 2.8 m (0-8), 4.1 (8-15), 4.7 (15-30), 6.5 (30-60), 11.7 (over 60).
  The top band rests on about 11 buildings.
- Game before this work (bake of 03:28, 197 roofs): MAE 4.2 m, rms 6.2; 30-60 m buildings +4.4 m, over 60 m -4.7 m.

### Known towers
| Building | Published | Laser | Raster corrected |
|---|---|---|---|
| Aurobindo Galaxy | 105 (builder: about 100) | 100.9 | in the fit |
| My Home Bhooja (w820206332) | 116.7 | 123.7 above nearby street ground | in the fit (123.7); a sister tower with no laser 117.4 |
| Commerzone | 100 | no track | 106.3 |
| Wells Fargo Tower 4 | 107.9 if it is DivyaSree Orion B8 (not confirmed) | 110.9 | 102.5 |
| Skyview | none found | no track | 121 (sd about 10) |
| Westin | none found | no track | 75 (sd about 12) |
| Cyber Towers | none found | no usable reading | not used as a test |

The published figures come from Wikipedia's list of tall buildings, which the building dossier also uses. Their agreement is not a second proof.
Storey height with roof, from the laser: 4.4 m for large office plans (9), 3.3 m for small ones (5).

## Terrain models against the laser
2,176 land points without doubt / all 2,359, rms in metres. "Doubtful" = more than 6 m from Copernicus on one pass only, so the first column flatters Copernicus.
| Model | rms | median error |
|---|---|---|
| Copernicus GLO-30 | **2.1 / 3.7** | -0.0 |
| GEDTM30 v1.2 | 2.1 / 3.6 | -0.7 |
| AW3D30 | 2.5 / 4.0 | +0.6 |
| NASADEM (2000) | 3.0 / 4.2 | -0.4 |
| our sheet (`dem.pkl`) | 2.3 / 4.0 | -0.2 |
| game `height.bin` | 2.4 / 4.0 | -0.3; on roads -0.03, MAE 1.6 (206 points) |

- No open model beats the Copernicus sheet, and mixing all four did not either.
- Adding the laser helps only near its tracks. With whole passes held out: 1.75 -> 1.07 m within 25 m, 2.19 -> 2.09 at 25-60 m, nothing beyond.
- Durgam Cheruvu: 558.05 (Mar 2020), 558.18 (Nov 2021), 558.36 (Mar 2024), 558.60 (Oct 2024), 559.10 (Aug 2026). Copernicus says about 555.5.

## Decks: laser against the game (decks.json of 03:01)
| Where (game x) | Laser | Game |
|---|---|---|
| **Cable bridge** 538 / 603 / 829 / 886 | 581.3 / 581.9 / 582.5 / 582.75 | 579.8 / 576.6 / 573-575 / 576-578 |
| Road east of it 1054 / 1144 | 578.1 / 574.9 (weak) | about 583-585 / 582.5 |
| Metro 192 / 275 / 627 / 707 / 974 / 1935 | 589.4 / 585.6 / 583.3 / 580.4 / 573.3 / 587.2 | 587.4 / 585.5 / 578.4 / 577.8 / 576.7 / 590.3 |
| Mindspace flyover -629 / -717 | 602.65 / 601.1 | 604.7 / 602.2 |
| Shaikpet flyover 724 / 1009 | 552.8 / 561.5 | 554 / 561.4 |

The bridge road is about **24 m above the water**, read in the same passes. `landmarks/cable-bridge.md` estimates 18-20 m from photos: the laser should win.
Metro readings are the highest solid surface, possibly a parapet or station roof.

## Every source checked
| Source | What, resolution, date | Licence | Used? |
|---|---|---|---|
| ICESat-2 ATL03, ATL08, ATL13 v7 ([OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/)) | photons, 0.7 m along lines, 2018-2026 | public domain | **yes**, no account needed |
| [Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) | height raster, 0.5 m pixels, about 4 m real, 2016-2023 | CC BY 4.0 | **yes**, 2023 only |
| Open Buildings v3 outlines | outlines, no heights | CC BY 4.0 / ODbL | through Overture, not fetched again |
| Microsoft footprints (tile 123301331) | outlines | ODbL | through Overture; file not opened. Overture carries only 20 heights here |
| [UT-GLOBUS](https://zenodo.org/records/11156602) | height per outline | CC BY 4.0 | compared, rejected |
| [3D-GloBFP](https://zenodo.org/records/15487037), grid 1744 | height per outline, 2020 | CC BY 4.0 on Zenodo; the Figshare file page names none | compared, rejected |
| [GlobalBuildingAtlas](https://doi.org/10.14459/2025mp1782307) | 3 m heights, 2019 | a mirror states CC BY-NC 4.0; the original page blocks automated reading | **no**: NC |
| [WSF 3D v2](https://download.geoservice.dlr.de/WSF3D/files/) | 90 m cells | CC BY 4.0 from memory, not re-checked | compared only |
| [TEMPO, Microsoft](https://github.com/microsoft/buildings) | about 100 m cells, 2020 and 2023 | repository MIT | too coarse; unit of the height band not clear |
| GHSL building height | 100 m, 2018 | CC BY 4.0 from memory, not re-checked | server down on the day; too coarse anyway |
| [Copernicus GLO-30](https://registry.opendata.aws/copernicus-dem/) | surface, 30 m, 2011-2015 | free with attribution | **yes**, by the ground pipeline |
| [GEDTM30 v1.2](https://zenodo.org/records/18887460) | bare earth, 30 m | CC BY 4.0 | compared, no gain |
| NASADEM, AW3D30 (Planetary Computer) | surface, 30 m, 2000 / 2006-2011 | public domain / JAXA terms, free with attribution | compared only |
| FABDEM | bare earth, 30 m | non-commercial | **no** |
| GEDI | laser spots of 25 m; 15 granules cross | public domain | no: download needs an Earthdata account |
| SlideRule Earth | laser processing service | open | no: answers 403 without an account |
| Meta/WRI canopy height v2 | trees, about 1.1 m | CC BY 4.0 | checked for the plants agent, see below |
| CartoDEM, NRSC/Bhuvan | surface, 30 m | own terms, login | no: account |
| Survey of India terrain and LiDAR | not established | own terms | no: **terms not read** (lookup failed) |
| [IDD-3D](https://idd3d.github.io), IIIT Hyderabad | car LiDAR on Hyderabad streets | **not found** | no: its toolkit page says "dataset coming soon" |

**Canopy height map:** position is right (0.1 % of the lake is over 2 m; canopy on roofs is least within one 4 m step of no shift) and heights agree where laser and map both see a tree (7.5 and 7.2 m).
It is not reliable tree by tree: of 111 laser spots with canopy it shows 28 (correlation 0.15). Use it for how green a place is, not for single trees.

## What no open source can tell us
- Height of a tower finished after mid 2023, unless a laser line or a published figure covers it. Raghava Iris (184, 183 and 183 m, topped out) rests on published figures alone.
- Roof shapes, setbacks, crowns, facades; kerbs, walls and steps; ground better than about 2 m away from the laser lines.
- Drawn road levels of any flyover, the cable bridge or the metro: no longitudinal section, tender drawing or clearance document with levels was found. The search was short; metro and clearance documents deserve another try.
