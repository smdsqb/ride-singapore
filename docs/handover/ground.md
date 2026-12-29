# Ground: the last bake (hand-over, 25 December)

**Start:** `tools/bake-next.sh` in the background, after the last landmark is in. Log `.run/bake-next/log.txt`. Way back: `tools/bake-next.sh back`. After a repair: `tools/bake-next.sh from <step>`. Never with heavy.mjs in front.
What is in it: `docs/research/ground.md`, "Next bake", first paragraph. Nothing of it is live yet.
The ground baked aside at 12:03 passed. Two small changes came after it and are **not baked**: the strip before 12A held at 23.5 m (tried in the relaxation step alone: right) and no zebras at gate 8 (not tried).
So the script bakes once more (about 8 min on battery) and checks again before it publishes. Tests that failed on the old world already: `.run/bake-next/known-failures.txt` (two, about things in clear rings).

## To do in the landmarks when the new ground is live
| Module | What |
|---|---|
| knowledge-city-west | **Must be switched:** `BAKED_WIDE = true` in `road.ts`, in the same commit as the ground. `node src/landmarks/knowledge-city-west/check-road.mjs` must say "fits". Without it terraces, gates, median walls and hoarding stand on the carriageway. |
| mindspace-south | **Must be changed:** `MEDIAN` in `site.ts`: the opening is now at x -41 to -32 (walls end at (-38,47) and (-29,48)), the old one at x -66 to -56 is closed. The strip before 12A holds 23.5 m at the wall (up to 2.3 m higher than now): steps, wall foot and paving there, `lifts.ts`. The ground now has plaza in the rings of its `paved`: its own sheets there may go. |
| nexity | Road and footpath in front are the wide ones, ground between (-230,700) and (-100,820) up to 7.2 m lower: look at the feet of the towers, the steps and the side wall at Palladium. |
| t-hub | Ground up to 1.3 m higher at (-524,324), wide road in front: look at the front beds and the foot of the frame. |
| orbit, galaxy | Ground up to 3 m higher along the main road at (-656,348) and (-680,280) (laser points): entrances, ramps, Niloufer's beds. |
| bhooja | Up to 1.4 m higher at (-544,740), the KC Road side: foot of the wall and gate. |
| deloitte | Up to 0.8 m higher at (-1456,-540). |
| metro-stations | Follows by itself (viaduct 9 m longer, stair 1095373410 drawn by the station alone). Look once at the end frame at (-616,-356). |
| tube-bridge | Follows by itself: stairs 17 m long. Look once at the foot of both. |
| knowledge-city | Follows by itself (bed left of the mouth). |
| durgam-lake, cable-bridge | The lane beside the west walk is gone, ground there up to 1.5 m higher at (584,512): `lifts.ts` was measured on the old ground. |

Test for all: `node tests/landmark-floors.ts <id>` and `node --test tests/landmark-walls.test.ts`. On the ground baked aside at 12:03 the floors of twelve landmarks (all above but durgam-lake and cable-bridge, and spire-abhra) lay as on the old one.

## Compared with the owner's aerial pictures 26, 24 and 09 (looked at only)
Knowledge City Road: same width all along, one median, open only at the side road by gate 8 (s 259 to 275), not at the campus gates. T Square: the median of Dallas Centre Road runs on through the junction, Knowledge City Road
meets only its east carriageway: so it is in the bake. Not settled: picture 09 shows the nose of the median nearer to Dallas Centre Road than s -163, where the street views put it.
