# Dallas Centre Road, the cutting at Prof CR Rao Road

Code: `src/landmarks/dallas-cut/`. World metres. Forecourt and gates of DivyaSree Orion opposite: `src/landmarks/orion/forecourt.ts`.

## Sources
- Owner's aerials of 25 December 2026, `data/raw/apple/33.png` (to the north) and `34.png` (to the south): looked at and measured, nothing copied. Cameras solved on six to eight corners of Orion's gates: most within 10 px; 34 is good to about 4 m at the mouth of the road, 33 to about 12 m there and useless further up the cutting.
- Centre lines, widths: `public/world/roads.json` (OpenStreetMap contributors). Ground: `public/world/height.bin`, read when the model is built.

## What stands there
| piece | numbers | how sure |
|---|---|---|
| rock face west and north side | z 1355 to 1036, 8 to 11 m from the middle of the carriageway; 6 m high behind the corner wall, 9 at z 1303, 14 at 1235, 15.6 at 1190, falling to 1 at 1036 | height by eye +-3 m |
| rock face east side | z 1358 to 1048; 11 to 12.6 m high from z 1340 to 1245, then a broken step of 5 to 6.5 m | the same |
| corner wall, booth | 36 m long, 2.5 m high; booth uphill of it | place +-4 m |
| foot bridge | towers at (-430, 1449) and (-405, 1423), deck 6.1 m over the road | measured at (-421, 1458) and (-397, 1441): moved 12 m to the north-west and made 7 m longer, since a lane of the map runs through the western place |
| sign gantry | posts at (-437, 1415) and (-445, 1425) | measured from both pictures, +-4 m |
| boulders | nine from aerial 33 | +-10 m |

The top runs level from the crest back to where the hill is as high, half a metre into it, or 28 m at most; so it covers today's slope and a steeper one. After a new bake of the ground run `node src/landmarks/dallas-cut/clear.mjs` again (bushes stand on the rock, `lift` counts from the ground).

## Guesses
- Joints, drill marks, colours from block to block; which parts are rust-brown. The far part above z 1100 cannot be measured.
- Words on the gantry (Gachibowli, Financial District, Kothaguda, Miyapur): the boards cannot be read; these are places the roads lead to. The advertiser on the bridge is invented.
- Heaps, track and stones on the cleared plot: seen, but number, size and place by eye (+-20 m). Three boulders above z 1340. The low wall along the green strip: seen, height guessed.
- Guard rooms, temple and lamps of Orion's forecourt: places +-4 m, heights guessed.

## Still wrong
- Cones, hatched tip and signs at the mouth are not built. The ring road's retaining wall at Orion is not built: road and ground are too low there (see `orion.md`).
- The median of the map is wider at the mouth than the real one.
- Seen only as pictures drawn by the processor, not yet in the game.
