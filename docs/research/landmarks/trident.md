# Trident Hyderabad, the unfinished building south of it, Hotel Maritan opposite, and Medicover Cancer Institute

Model: `src/landmarks/trident/`. Numbers for the checks: `trident.json`. Nothing was copied from a picture; pictures were looked at and measured only.
World metres: x east, z south, y up (0 = 560 m above the sea).

## What stands there
- **Trident** (OSM way/416945180): hotel with 323 rooms, guest floors 10 to 21 (Business Traveller). Two slabs of mirror glass in a stepped row on a slate podium, planted ledges, blind panel walls at the ends.
- **South building** (OSM way/416945202): same family, glazed but bare on top, with a ramp along the metro line. The aerial view labels it "Trident Banquet"; whether it is in use is not known.
- **Medicover Cancer Institute** (OSM way/1091525774) 330 m further south on HITEC City Main Road. Medicover's main block `w626551304` in the lanes behind stays a plain building: no picture of it was found.
- Medicover's "tallest tower" in the press stands in the Financial District, not here.

## Hotel frame
Origin H0 = (-415.0, -1336.8), u along the road front to the south = (-0.4167, 0.909), o towards the road = (0.909, 0.4167).
Outline (u, o): (0,0) (51.6,0) (51.6,9.1) (102,9.1) (102,-8.6) (76.8,-8.7) (76.8,-20.5) (0,-20.5).

**The map has the hotel 14 m too far west.** H0 is the map's north-east corner moved by (13.1, -4.9):
1. best place of the height raster: (13.1, -4.9) +-5.8 (`data/dossier/building_shift.json`);
2. five KartaView street frames (sequence 3058882) solved together put the walls 10 to 19 m nearer the road;
3. the metro track in the owner's aerial 28 comes out 2.5 m from `decks.json` with the shift, 12 m without;
4. without it the mapped lanes touch the west and the south wall, with it the gatehouse falls between the two mapped gate lanes.

The south building is moved by (-0.9, -6.0), the raster's best place (+-5 m); aerial 28 agrees within 2 m. The institute stands where the map has it.
The plain building of the map (`w416945180`) therefore overlaps the model by half only, see "Open".

## Levels (y)
| what | y | from |
|---|---|---|
| ground at the road front / garden side | 32 to 33 / 36 to 37 | height grid |
| glass boxes to the road, bottom / top | 35.5 / 49.6 | aerial 28, +-1 |
| slate podium top | 50.6 | aerial 28 |
| lower edge of the guest floors | 47.8 | street frames 48.6, aerials 47.3 |
| guest floors | 12 x 2.9 m | ledges three floors apart, 8.7 m |
| roof deck under the frame | 82.6 | the corrected height raster has 79.6 |
| top of the white frame and end walls | 87.1 | street frames 86.5, aerials 87.8, raw raster 86.5 |
| south building: glass, roof, steel beams | 50.2 to 76.3, 82.6, 86 | aerial 28, +-2 |
| institute roof | 47.7 | height raster |

## Hotel, piece by piece (u, o)
- North wall: two blind walls of light grey level panels, 0.6 m courses, with a 1.4 m blue glass slit between them at o -11.4 to -10; they stand 2 m proud of the glass and hang 4.5 m over the slate foot. TRIDENT 6.7 m wide at the top of the road half, brownish red.
- Road side, ledges 1.65 m deep in grey concrete with grass: long ones u 0.6 to 32 at guest floors 10, 7, 4; short ones u 20.8 to 51.6 at 9, 6, 3. South wing: from the panel wall in the step round the corner to u 84.4 at 11, 8, 5, 2; u 78.2 to 100.5 at 10, 7, 4.
- Garden side, hedges that hide the concrete: u 0.6 to 27.5 at 11, 8, 5, 2; 18.3 to 55.8 at 12, 9, 6, 3; 47.5 to 68.6 at 10, 7, 4; 61.5 to 74.2 at 11, 8, 5. Two white joints at u 48.3 and 52.6, a thin panel wall at u 74.6, plain glass 10 m further back behind it.
- Roof: open well under a white panelled frame 2.6 m wide, steel beams every 4.4 m, planked walkway, air handlers, ducts.
- Podium to the road: north box u 15.7 to 44.4 with 12 bays, ribbed pale wall below its south part and the glass doors below its north part; slate block with four slits (u 51.2 to 55); dark glass bay with a white sill; south box u 62 to 105 with 19 bays (17 seen), a planted bed on a low wall before it.
- Garden podium: slate parapet, box u 4 to 51.8 with 20 bays (16 seen before the trees), pool u 54 to 81.6 (the blue strip of aerial 29), white canopies, yellow parasols.
- Pavilion between hotel and south building: u 121 to 138, o -21 to -2.6, roof 49.4, lattice of crossing bars.
- Forecourt: gatehouse u -16.6 to -11.6, o 3 to 7, white flat roof at 36; white steel switch frame about 7.5 m high north of it; pale stone sign and maroon board with a white head (seen from the street, place a guess); hedge on a low wall along the drive; grey stone wall with louvred gates and a clipped hedge along the footpath; date palms.

## Medicover Cancer Institute
Road front D(-506.1,-984.7) to A(-524.3,-952.3), 37.2 m, facing west-north-west. Off-white panel piers, four bays, gridded glass 8 panes by 5 rows, blue sign band before the attic (MEDICOVER HOSPITALS, CANCER INSTITUTE), a second blue band between the glass storeys, ground floor set back with steps and maroon shop signs. In September 2020 the attic was open with rails and the bands were not up yet; the listing photo is later.

## Hotel Maritan
Named on aerial 28, on the far side of the main road; the map has no outline of it and the height raster no block. Corners (-353,-1222.4) (-370.5,-1225.9) (-373.5,-1211.4) (-356,-1207.9), roof 43.7, solved in picture 28: foot and roof of two corners fall within 1 px of each other, +-1.5 m on the ground. 17.8 x 14.8 m, base wall, dark slot, four guest storeys of 3.3 m. East side: four windows on top, wide four-pane windows in the middle below, walled-up ones beside them. North side: five columns of windows with small vents between, stair shaft at 9 to 11 m. White roof with a sheet roof over its west half. The road front is on no picture.

## Guesses (marked `// guess:` in the code)
Pane width 1.45 m; four storeys in the podium; kinds and heights of the roof plant; ties between hotel and south building at four levels; which panels of the stone wall are gates and how wide the steps are; number of insulators; steps and doors; height of the canopies; sides, back and roof of the institute except its plain north wall; wording over its door; road and south side of Hotel Maritan with its name board; all lamps, people and vehicles; kind and height of every plant.

## Open
- `node tests/build-claims.ts trident` keeps the plain building `w416945180` standing: the model covers 48 % of the map's outline (needed 60 %) because that outline is 14 m off. It has to go through the list `SETTLED` in `src/build/claims.ts` (its `lm` is `trident`) or a corrected outline in the bake.
- The other houses across the road are plain ones; `w356283169` beside Hotel Maritan is a building site under black nets in picture 28.
- Seen so far on calculated stills only, not in the game.

## Sources
- Owner's aerial views `data/raw/apple/27, 28, 29` (facts only; cameras solved, +-1 to 2 m near the hotel).
- KartaView sequences 3058882 (frames 385 to 400 and 411 to 414) and 2080238 (232 to 240), looked at only.
- https://www.businesstraveller.com/tried-and-tested/hotel-check-trident-hyderabad/ ; https://www.oyster.com/india/hotels/trident-hyderabad/
- https://www.practo.com/secunderabad/hospital/medicover-cancer-hospital-hitech-city/ ; https://www.hexahealth.com/hyderabad/hospital/medicover-hospital-hitech-city
- Outlines OpenStreetMap (ODbL); heights `public/world/buildings/all.json`, `public/world/height.bin`.
