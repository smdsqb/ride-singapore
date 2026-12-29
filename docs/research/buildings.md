# Buildings data: sources, method, what is guessed
Output `public/world/buildings/t_<i>_<j>.json`, made by `pipeline/bake_buildings.py`, checked by `pipeline/verify_buildings.py`.
Hand-checked facts per building with their sources: `data/dossier/buildings.json`. Counts below: bake of 24 December 2026.

## Sources
| What | Source | Licence |
|---|---|---|
| Footprints, names, storeys, use | OpenStreetMap (`data/raw/osm_*.json`) | ODbL 1.0 |
| Footprints OSM lacks | Overture 2026-12-16.0: Google Open Buildings v3, Microsoft ML footprints | CC BY 4.0 / ODbL 1.0 |
| Shop positions and trades (never names) | OSM nodes, Overture places | ODbL 1.0, CDLA Permissive 2.0 |
| Heights, all buildings | Google Research Open Buildings 2.5D Temporal v1, 30 June 2023, 0.5 m grid, about 4 m real detail | CC BY 4.0 |
| Heights, roofs under a laser track | NASA ICESat-2 ATL03, worked out in `docs/research/survey-data.md` | public domain |
| Published heights and floors | pages named entry by entry in the dossier | facts only |

The 2.5D raster is map data derived from Sentinel-2, not Google imagery or 3D tiles.

## Outlines
1. OSM first. Overture's machine-made outlines fill the gaps. An outline that overlaps a better one is cut, or dropped if more than about a quarter (machine-made) or half (OSM) of it is covered.
2. A machine-made outline goes when the 2023 raster shows nothing on it, or when it fits an unmapped tower badly.
3. Buildings that the raster shows and no map has get an outline traced from it. These are frozen in `pipeline/buildings_outlines.json`, so their ids (`g<x>_<z>`) never change. Position about 3 m, shape approximate: a box where the region is nearly one.
4. No outline stands in a road: it is cut back to the edge of the mapped width in `public/world/roads.json` plus 0.3 m. An outline that would lose nearly half goes.
   A raster outline with a road through it is several buildings: every side of 100 m2 or more stays, as `<id>.b`, `.c` and so on.
   Large OSM blocks and buildings of the dossier stay whole where a service lane runs into or through them (ramps, porches), unless it only clips a corner.
   Mapped outlines more than 1.5 m deep in a road, or with the centre line of a road through them, are listed in `data/build/buildings_on_roads.json`: there the road's line or width is probably wrong.
5. A tower and a low wing in one outline are cut apart where the raster steps, only for the buildings listed with `split` in the dossier, each looked at. The second part has the id `<id>.b`. `cut` in the dossier slices an outline at given shares of its length instead, `outline` replaces it.
6. Small OSM outlines (under 60 m2) mapped before mid 2023 with nothing on them in the raster are dropped.
7. Large OSM outlines that are empty in the 2023 raster stay, with a guessed height, unless the dossier drops them (`w761604458`, `w759754734` beside the Inorbit junction).

## Heights
`h` is ground to parapet top: roof height + 0.9 m (0.3 m under 5 m). `src` says what it rests on, in this order:
`dossier` (published or laser value checked by hand), `tag` (OSM height), `laser`, `raster` (corrected on laser roofs, see `raster_fix` in `data/survey/building_heights.json`; OSM storeys decide `lv`, and the height if the two disagree badly), `tag` (OSM storeys only), `guess`.
Error of the corrected raster against laser roofs (rms, cross-validated by the survey agent): 0-8 m 2.8, 8-15 m 4.1, 15-30 m 4.7, 30-60 m 6.5, above 60 m 11.7.
Raster, laser and published heights count from the middle of a slope; the bake adds the mean rise of the ground, so that `h` counts from `y`. On 200 laser roofs this takes 1 to 2 m of bias off buildings on slopes.
A `roof` in the dossier is a level in game metres from a landmark facts file, a laser roof or a solved photo, and wins over everything.
`y` is the lowest ground along the outline, `dy` how far the ground rises from there: draw a plinth.

## Use, style, shops: mostly inferred
- `use` comes from OSM tags where they exist, then from the campus or land use around it, places nearby, size and storeys. Most small buildings carry only `building=yes`, so house or flats is decided by storeys and area. // guess
- `style` and `col` are a weighted draw within the use, stable per id. Nobody surveyed the facades. // guess
- `shop` spans marked by a mapped place have the right trade at about the right spot; the others are filled in on main roads and in lanes from a typical mix. // guess
- Real shop names come from OpenStreetMap nodes only, exactly as mapped: `name`, and `te` where `name:te` exists. Nothing is translated or corrected. The rules are in `pipeline/buildings_trades.py` and in `named_places()`, `attach_names()` and `shops()` of the bake:
  one node, one front, on the wall nearest to the node that looks onto a road. Offices and hostels not mapped on level 0, nodes on other levels or more than 9 m behind that wall (guess: depth of a shop), and shops for which the wall has no room left go on one tenant board (`boards`, up to 8 names; where the entrance is, is a guess).
  Left out: typing errors, search-engine slogans, banks merged between 2017 and 2020, names of persons only, childcare centres mapped under the name of their quarter, and doubles within 30 m. What became of each of the 1,111 nodes: `data/build/shop_names.json`.
  OSM names can be years old: a node without a `closed` tag may still be a shop that has moved.
- All other shop names are invented (`src/build/shopnames.ts`, 393, 361 with Telugu, checked by `pipeline/buildings_names.mjs`). Overture places give a trade, never a name.

## Changed since the raster of mid 2023
Heights of these come from photos (`h` or `roof` in the dossier, graded there). No laser track saw any of these new roofs.
| Building | What is known | In the data |
|---|---|---|
| Mindspace 7 and 8 | imploded 23 Sept 2023; new Building 8 at full height, south-west wall and roof levels measured | `w89898428`, roof at y 108.7; depth of 90 m a guess |
| Mindspace 1A and 1B | gone; the new Building 1 has its occupancy certificate | `w122449734`, roof at y 112, 100 m above ground (range 92 to 108), outline 100 x 85 m, estimated |
| Mindspace 18 | open pit south of the entry road, about (-565,-274) | nothing drawn |
| The Pearl Club | finished; `w1496345303` is its plot in OSM | crescent of 55 x 20 m from an aerial, height a guess |
| RMZ Nexity | three towers of 22 storeys | 91 to 95 m, estimated. Tower 20 was at 34 m in the raster, Tower 10 read 112 m |
| RMZ Spire | two towers on one podium | `w1273264874` (podium between them, 20 m), `.b` 111 m, `.c` 93 m |
| Glass slab at Gachibowli junction | 21 floors counted, June 2025 | `g-2166_-78`, 90 m, 62 x 35 m, estimated |
| Orion (ITPH) | closed panel block with roof plant in August 2026 | 65 m estimated from two camera solves of one aerial; the raster read 36 m |
| Raghava Iris | three towers of 47 floors, 183-184 m, topped out, handover 2028 | drawn; outline of tower 3 is a copy of tower 1 |
| Mariner Building, The V | demolished | dropped |
| Sattva Image Tower | ground and 20 floors, about 104 m when finished. A bare frame with yellow cranes stands on plot w1496345308 in August 2026 | `g-402_197`, 75 m. That this frame is the Image Tower is likely, not proven, so it carries no name |
| Prestige Oberoi hotel | low frame with a red crane on plot w1496345297 in August 2026 | `g-482_43`, 30 m, outline a guess |

How the two frames were placed: camera of the aerial `Panorama_of_Hitech_city_Aerial_view.jpg` (iMahesh, 21 Aug 2026) solved from 17 mapped points and the two bridge pylons (own work, 24 December 2026).
13 of the 19 points fit within 3.5 px, the worst is 16 px off. It puts RMZ Spire at 108 to 116 and 92 to 97 m and Nexity at 90 and 94 m. The frame's south-east side runs from about (-415,254) to (-348,173), within 15 m, and its top is 70 to 79 m above ground.

Outlines and heights corrected by street photos (dossiers in `docs/research/landmarks/`): T-Hub moved 15 to 20 m, Skyview's south tower moved 14 m east, both Skyview towers 98 m,
the Westin's tower 62 m with its low east wing as `w89897992.b`, IKEA's front wall straight. The laser level of Seec Towers (`w68876742`, roof at y 27.9) replaces a wrong 31 m.

## Open questions
- Where a laser roof is more than 8 m off the level that height and ground give, the bake falls back to the height alone. Seec was wrong for that reason; `w356507198` and `vcc0e4b4a08` have the same pattern and are not checked.
- Inorbit Mall: no published height; `w68871414` and `w68871414.b` follow the landmark dossier.
- Arete Hospitals (`g-871_1154`): 58 m from counted floors, but the raster reads 65 to 79 m before correction.
- Shilpakala Vedika: the round outline in OSM is empty in the raster; the hall seen there is `g-374_-1494`.
- Towers above 60 m without a laser reading or a counted floor number are uncertain by about 12 m.
- High roofs lean in the raster, up to about 15 m to the west or north-west: outlines traced from it (`g...`) can be off by that much, and Vasavi Sky City had two false neighbours for that reason.
- The raster has seams between its image tiles: one half of a building can read higher than the other (g-1015_150).

## Checks
`pipeline/verify_buildings.py`, bake of 24 December 2026, 10:42: all hard checks pass. The road rule and the corrections of T-Hub, Skyview, Westin, IKEA, Orion, Seec, Sanali and Mindspace 1 came later and are not in these numbers.
- 16,764 buildings in 349 tiles, 0.91 MB gzip; packed into `all.json`, the file the game reads. 11 overlapping pairs, 26 m2 in total.
- Height sources by footprint area: raster 79.9 %, laser 10.7 %, published, photo or hand-checked 6.1 %, guess 2.8 %, OSM tag 0.5 %.
  Of the 197 buildings of 40 m or more, 120 rest on the raster (error about 6.5 m up to 60 m, 11.7 m above).
- One building stands on a through road (`w751806015`, a canopy, 19 m2 of overlap); 75 stand over service lanes, mostly porches and ramps of large blocks.
- Walls at least 0.25 m into a road (`node tests/ride-solids.ts`): 71 buildings before the road rule.
- Against 199 good laser roofs (`pipeline/survey_check.py buildings`): roof level MAE 1.3 m, rms 2.2 m; height MAE 1.9 m, rms 2.6 m. First bake: height MAE 4.2 m, rms 6.2 m. The new figures are no independent test, because these laser roofs are now an input. For all other buildings the errors under Heights hold.
- After a new ground bake, bake the buildings again: `verify_buildings.py` fails when `y` or `all.json` is stale.

## Buildings over roads: who is wrong (24 December 2026)
`verify_buildings.py` listed 6 buildings over a through road and 11 over service lanes; two of the stations are in both numbers, so these are 15 buildings.

| building | wrong is | why | what was done |
|---|---|---|---|
| metro stations w854204711, w744820508, w754218436, w750404647, w754214103 | the test | OSM: station or roof on `layer=1`; they stand on pillars over the road | left out of the test |
| w751806015, w754168731, canopies | the test | the lanes below are tagged `covered=yes` | covered stretches left out |
| w416916428, skywalk at Deloitte | the test | both lanes are tagged `tunnel=building_passage` | passages left out |
| vf45166d93e, w744820574 (Rent A Desk) | the test, and the road on the ground | the lanes are on `layer=-1`, below the building | test skips that level, lanes listed in `data/dossier/roads.json` |
| w122449734, Mindspace Building 1 | the road | lane round 1A and 1B, which are gone | `data/dossier/roads.json` |
| w1122214529, T-Hub | the road | it runs under the overhang, where a picture of May 2025 shows slabs, planters and palms | moved with the building in `data/dossier/roads.json`; the size of the move is a guess |
| g-17_763, RMZ Nexity Tower 20 | the road | the north-east end of the tower stands where the outline has it in the drone picture of 21 August 2026 | lane ended by `pipeline/roads_local.py` |
| w1586368262, Gowra Palladium | open | the raster puts the tower 12 to 21 m further east; from 21 m on the lane passes outside it. No second sure witness | lane ended by `pipeline/roads_local.py`, outline stays |
| v6832878938, Sattva campus | the building | footprint of unknown origin; never drawn, the landmark models the ground | left, 8 m2 over a lane |

Two raster strips beside T-Hub (g-403_385, g-437_423) were T-Hub itself, seen 6 to 9 m too far west: dropped.

**w356202015, beside the PJR Flyover** (2 storeys, 8.8 m, 1.8 m inside the main road of the bake): stays. In KartaView frames 11587193/60 to 64 of 27 August 2025, two months after the flyover opened, it stands at the kerb: white, two storeys, a Philips board, the Kaff store next to it.
Matched by three signs: place points of both shops lie within 6 m of it, it covers 13 degrees from frame 11401561/17 (14 expected), and the tall block with the Arcus board stands on its north side as mapped. Open: the service roads beside the flyover were only finished in October 2026, after land had been bought
([Telangana Today](https://telanganatoday.com/shilpa-layout-flyover-service-roads-at-gachibowli-ready-to-open), no parcels named), so it may have gone since. The frames are kept in `data/raw/photos/pjr-house/`, looked at only (CC BY-SA 4.0).
