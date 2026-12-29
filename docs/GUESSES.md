# What is guessed

Everything else comes from a map, a measurement, a published figure or a photo; the source stands in the dossier named here.
A guess in the code is marked `// guess:` (or `# guess:`); `grep -rnE "guess" src pipeline` finds them all. State: 24 December 2026.

## What a local would notice first
| What | What is known | What is guessed | Where |
|---|---|---|---|
| Fronts of ordinary buildings (16,783) | outline, place; height for 97 % of the built area (81 % satellite raster set right on laser roofs, 11 % laser, 5 % published or tagged) | colour, style, windows, balconies: a draw that fits the use; 570 heights | `research/buildings.md`, `research/buildings-render.md` |
| Place of some tall buildings | the map's outline | 39 of 360 may stand 3 to 13 m beside the real building (satellite raster only, no second witness); 104 could not be judged | `research/building-shift.md` |
| Fronts of towers without photos | outline, height, name where mapped | the front. Of 113 towers at Raidurg 38 have facts about that very building, 22 follow a sister building, 53 are filled in | `research/towers-render.md`, `ev.sides = "g"` |
| Shops | the trade, where a place is mapped | names, until the real ones from the map (about 1,110) are in; unmapped shops keep invented names and follow a typical mix | `research/buildings.md` |
| Trees and hedges | which kinds grow where in general; every plant in front of Sattva Knowledge City from photos | the single tree elsewhere, and which stretch has which planting | `research/street/plants.md` |
| Speed breakers | none is mapped here | all of them: 11 m before lanes meet a main road | `research/ground.md` |
| Zebras, yellow boxes, rumble strips | signals and crossings that are mapped | the other places | `research/ground.md` |
| Footpaths | that they are broken and often missing | where the gaps are, width 1.8 to 2.4 m | `research/ground.md` |
| Lane widths off the main roads | centre line | most widths | `research/ground.md` |
| Compound walls, gates, cabins | that nearly every plot has them | where they stand | `research/towers-render.md`, `src/build/street.ts` |

## Landmarks
- **Sattva Knowledge City**: number of floors of the rear block w1496345306; the slim roof in the lane between Octave and JPMorgan; place of the fountain and the
  screen; booms at the gate; which windows are lit at night. Checked against street views of April 2026: Orwell, Argus, gates 7 to 11. Being rebuilt after them: Sattva Elixir
  (drawn until now as blue glass, really a gold mirror-glass box with bronze ribs) and JPMorgan's side towards the lane.
- **International Tech Park, Block A** (left of the start): its outline on the map lies 11 m too close to the road; ours is corrected after three independent sources.
- **Inorbit Mall**: the south wall is shown as in November 2025. In August 2026 it stood behind scaffolding; what it looks like now is not known. Two photos
  contradict each other about the west lane; the way into the basement is not built.
- **Cable bridge**: warning lamps on the pylon tips, the west face of the west pylon, hidden faces of two lists, rock anchors' pots. The map's outline does not match the published
  length of the back span; the model follows the published figures.
- **Mindspace**: height of Building 1 (100 m, may be 92 to 108), Building 11 (roof +-3 m) and the Westin (+-2 m); three walls of Building 8, never seen in a photo, repeat the fourth.
- **Cyber Towers**: tanks and rooms in the middle of the roof; ground level round it +-1 m.
- **Durgam Cheruvu**: depth (3 m at most in the game), wild rocks on the shore, kind of birds.
- **Metro**: the track lies 11.5 m up where nothing is published.
- **IKEA, T-Hub, Skyview, Westin**: facts are collected; night lighting of T-Hub and Westin was never seen in a photo. IKEA is being modelled, the others still stand as ordinary towers.
- **Commerzone, Knowledge Park**: not modelled as landmarks yet; night colours of the signs.

## Life
- Traffic: counts by kind of vehicle are sourced (`research/street/traffic.md`); headways of the metro, parked vehicles at the kerb, share of women riders, company
  bus colours, city bus colours and bus numbers are guesses.
- People: speeds and shares are mostly sourced (`research/street/people.md`); the hours between the known ones, clothes colours, dogs' habits are guesses.
- Sound: loudness and mix by ear; nobody has published recordings with levels for these streets (`research/street/sound.md`).
- Light: haze, glow of the night sky and share of broken lamps are set by eye against photos (`research/street/light-weather.md`).

## Physics
Masses, wheelbases and engine figures follow data sheets or typical values given in `research/physics.md`. Guessed: tyre and body friction when sliding, which
kerb stops which wheel at which speed, how the rider pushes through water and up steep banks, and the speed at which somebody is knocked over.

## How you can help
If you know the place, these are worth most: the south front of Inorbit as it is today, speed breakers and median gaps on your daily roads, the plaza between Octave
and JPMorgan (fountain, screen), and the ground round Cyber Towers.
