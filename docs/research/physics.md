# Two-wheeler physics: numbers, sources, results

Code: `src/bike/physics.ts`, `src/bike/params.ts`, `src/bike/camera-model.ts`. Tests: `tests/bike-*.test.ts`.
Measured on 2026-12-24 with Node 24 on the M4 laptop. "Guess" marks what no source backs.

## Target against measured
| | Published | Model | Accepted in tests |
|---|---|---|---|
| **Bicycle** sprint from rest | at most 50 km/h (the owner's wish, 25 December 2026; that is a trained sprinter, an ordinary rider reaches about 35) | 49.5 km/h, held about 35 s; never more than 50, downhill either | 49.8 ± 0.6 |
| Bicycle steady at 250 W | none found | 30.3 km/h | not tested |
| Bicycle dry stop from 25 km/h, both brakes | 0.40 to 0.71 g [1] | 0.47 g, 5.1 m | the whole range |
| **Scooter** top speed | 85 km/h [2] | 84.7 | ± 3 |
| 0-40 / 0-60 / 0-80 km/h | 3.64 / 8.13 / 18.12 s [2] | 3.97 / 8.09 / 19.57 s | ± 0.5 / ± 0.9 / not tested |
| 60-0 dry | 18.43 m [2] | 20.0 m (1.6 m longer) | ± 1.6 m |
| **350 cc** top speed | 115 km/h [3], maker 114 | 113.4 | ± 4 |
| 0-40 / 0-60 / 0-80 / 0-100 | 2.45 / 4.73 / 8.20 / 14.68 s [4]; an earlier test had 0-60 in 5.25, 0-100 in 16.23 s [5] | 2.83 / 5.10 / 8.53 / 15.67 s | not tested / ± 0.6 / not tested / ± 1.8 |
| 60-0 dry | 19.87 m [4], 19.73 m (BikeDekho) | 19.1 m | ± 1.6 m |
| Wet stops, 60 km/h | riders reach at least 2.75 m/s² [6] | scooter 27.0 m (0.52 g), 350 cc 25.9 m (0.54 g) | 0.3 to 0.62 g, not shorter than dry |

Stops start with the lever at rest, so the time to squeeze it is included. The bicycle stops as short in the wet as in the dry:
its limit is tipping over, not grip. Wet rim brakes, which lose bite in reality, are not modelled.

6 % hill, normal throttle: bicycle 15.7, scooter 70.8, 350 cc 99.5 km/h; power in and power used agree within 6 %.

## Steady bends
`tan(lean) = w² rc / g`, `rc` being the radius of the centre of mass, `h sin(lean)` inside the wheel track. Largest difference 2.6 %
over 56 cases (12 to 80 km/h). With the simpler `r = v² / (g tan lean)` wide bends agree within 2.1 %, but a bicycle on a 3 m radius is 11 % off, because
that formula puts the mass above the wheels.

## Feel, keyboard keys
| | km/h | 0 to 20° lean | back below 2° | peak roll rate | 3 m lane change |
|---|---|---|---|---|---|
| Bicycle | 10 / 20 / 30 | 1.09 / 0.44 / 0.42 s | 0.61 s | 41 / 75 / 82 °/s | none found / 2.2 / 1.9 s |
| Scooter | 20 / 40 / 80 | 0.51 / 0.48 / 0.56 s | 0.69 / 0.73 / 0.79 s | 64 / 71 / 66 °/s | 2.0 / 2.1 / 2.1 s |
| 350 cc | 20 / 40 / 80 | 0.61 / 0.54 / 0.62 s | 0.79 / 0.88 / 0.95 s | 53 / 59 / 58 °/s | 2.2 / 2.1 / 2.2 s |

A lane change counts as done when the bike stays within 0.5 m of the new line, 3° of the old heading and 4° of upright. It is the best of a coarse
search over key timings; at 10 km/h that search found none for the bicycle.

Rider data to hold against it: in everyday riding roll rates pass 20 °/s only 0.8 % of the time and peak near 90 °/s [7]. Slalom riders pass 10 m cones at
15 to 35 km/h and 15 m cones at 20 to 45 km/h [8], which works out (our arithmetic) at about 1.0 to 1.2 s from left to right. So a held key makes a brisk rider,
inside what people do but far above their average. No published lane-change time was found that could be read in full (Rice 1978 and Bartlett and Meyers 2014 are
behind paywalls), so the lane-change column has no direct comparison.

Plots of lean, steer, roll rate, yaw rate and grip were looked at for all three: no weave. In a bend at 80 km/h the yaw rate trembles by 2 °/s (rms, 4.5 Hz,
0.1° of heading). On a perfectly smooth road that is exactly zero, so it is the answer to the road surface, not an instability.

## Kerbs, falls, walls
- Kerb of 17 cm, ridden at 5 and 15 km/h with throttle: all three get up (2 to 4.9 g). Rolling into it without throttle, the bicycle falls from 25 km/h, the scooter from
  27.5, the 350 not up to 30 (it does at 0.20 m). The scooter without throttle is stopped by a 15 or 17 cm kerb at 15 and 17.5 km/h. These limits are guesses.
- Kerbs do not launch (0.10 to 0.20 m, 1.5 to 6 m/s, square on): the bicycle rises at most 0.20 m above the kerb and is 0.36 s in the air, the scooter 0.22 m and 0.40 s, the 350
  0.08 m and 0.07 s; all worst cases at 0.20 m. Before December's fix the bicycle flew up to 1 m, because its springs and stops gave the whole blow back. Now a blow is mostly
  swallowed (20 % given back by the cyclist's limbs, 40 % by the motor vehicles' springs), a cyclist's arms fold at 1,800 N and legs at 2,000 N, with 0.22 and 0.20 m of
  travel, and closing the clutch no longer adds energy. All six numbers are guesses, set by the result. Below 3 m/s the rider helps the wheel up.
- Leaning into a bend while hitting a kerb still throws a bicycle over: in 81 km of robot riding on the real map 18 falls to the side (6 before the fix).
  A second run logged 22, each within 0.9 s of a kerb of 0.15 to 0.20 m, met at 6.5 to 7.7 m/s with 14 to 24° of lean.
- Coming down on a wall or rail: the machine slides off by the shortest free way at 2.4 m/s. Before, it was set aside by up to 1 m in one step.
- Shallow water: the rider wades and pushes (1.1 m/s). A cyclist also pushes up banks too steep or soft to start on (0.9 m/s). Speeds are guesses.
- After a fall the bike comes back on the nearest road where 8 m ahead are free; if there is none, where it last rode well, turned until there is a way on.
- Bicycle hop: wheels 0.23 m off flat ground.
- Fall at 34 km/h on asphalt: the machine slides 8.6 m on the flat, 9.5 m down 4 %, 11.7 m down 14 % (theory `v² / 2g(mu - slope)`: 8.6, 9.3, 11.8); the 350's rider
  comes to rest after 7.3, 7.7 and 8.7 m. Friction 0.52 (machine) and 0.68 (body) are guesses.
- Random keys for 12 minutes per case, help on, no obstacles: no falls on asphalt, dirt or footpath, dry or wet. Grass: bicycle 1 dry, 1 wet. Scrub: bicycle 6 dry, 4 wet (keys) and
  1 (stick), scooter 1.
- 20,000 random rides (4 s each, 9.6 million steps; walls, posts, moving boxes, cliffs, decks, up to 120 km/h): no NaN, tunnelling, sinking or climbing. Deepest overlap with a
  wall 12 mm. Deepest tyre squash 64 mm, on rough scrub, bumps included. Two alarms on the way were looked into: one was a bicycle hopping onto a 0.60 m ledge, so the check now
  starts at 0.9 m for the bicycle; the other forgot the bumps of the surface.
- Real map (heights, decks, surface raster; no buildings or traffic): a scooter ridden along 3,488 road edges, 393 km, 3,482 without trouble.

## Cost
Per 1/120 s step with 40 walls, 80 posts and 300 movers: bicycle 3.1, scooter 1.9, 350 cc 2.6 µs, measured alone on the machine (up to 34 µs seen with the laptop overloaded). Budget 0.15 ms a frame. Camera about 1 µs a frame.

## Model
Single-track vehicle, 11 degrees of freedom, 4 substeps per 1/120 s. Tyres: carcass spring (relaxation length), combined slip curve, load from tyre and suspension springs. Wheels are
round: a kerb meets them before their lowest point does. Gyroscopic terms are included. The rider: below about 10 km/h body weight and direct steering, above 14 km/h a linear-quadratic
regulator on lean, solved once per vehicle. `assist` 1 keeps 25 % of the grip in reserve and prevents locked wheels and tipping over; 0 leaves the limits to the player.

## Guesses
Gear ratios of the 350 (set to meet the measured times), variator and clutch speeds, all inertias and centre-of-mass heights, suspension and tyre stiffness, tyre curve,
the bicycle rider's sprint (1,120 W, 110 N m, reserve 55 kJ, set for the owner's 50 km/h), speeds at which kerbs, walls and landings throw the rider.
Bicycle drag area 0.56 m² [9]; the drag areas of the other two are set to meet their top speeds.

## Sources
1. SAE 2020-01-0876, https://saemobilus.sae.org/content/2020-01-0876 (rear brake alone 0.25 to 0.37 g)
2. Autocar India, Activa 110, 2025, https://www.autocarindia.com/bike-reviews/2025-honda-activa-review-indias-ubiquitous-scooter-439019
3. Autocar India long-term test; maker's figure via https://www.bajajfinserv.in/royal-enfield-350-classic-top-speed
4. Autocar India, Classic 350, https://www.autocarindia.com/auto-features/royal-enfield-classic-350-performance-tested-and-explained-441369
5. Autocar India, Classic 350 road test 2021
6. TRID 1252491: 90 % of riders reach 3.3 m/s² dry, 2.75 wet. Best trained rider 7.71 m/s²: https://pubmed.ncbi.nlm.nih.gov/37348453/
7. Naude, IFZ 2022, https://www.ifz.de/wordpress/wp-content/uploads/2022/10/IFZ_fullpaper_naude.pdf
8. Machines 13(3) 198, MDPI
9. UBC thesis, https://open.library.ubc.ca/collections/24/items/1.0343575 (CdA 0.559 ± 0.170 m²)

## Owner's changes, 25 December 2026: play before realism

Asked for after test rides: falling has to be rare, steering and brakes sharper, reverse a little faster, up again sooner. Measured with the
same rides before and after (speed at which the rider is thrown, motorbike):

| | before | after |
|---|---|---|
| straight into a wall | 15 km/h | 50 km/h |
| into a standing car | 20 km/h | 60 km/h |
| over a 17 cm kerb | 30 km/h | 80 km/h |
| 20 degrees of lean at 30 km/h | 0.53 s | 0.34 s |
| 50 to 0 km/h | 13.6 m | 11.7 m |
| backwards | 3.2 km/h | 6.7 km/h |

- A real rider goes over the bars at 3 to 4 m/s into a wall. `hitCrash`, `kerbCrash` and `landCrash` in `params.ts` are therefore wishes, not facts.
- `grip` raises the tyres to a peak of 0.9 to 1.0 on dry asphalt, less in the wet. That is what good tyres do; the brakes stop shorter than the road tests (Autocar India: 19.87 m from 60, here 16.6 m).
- Knee, foot and body weight catch the machine at the lean limit, 14 degrees past the wanted lean, and at 23 degrees of pitch with one wheel up (`save` and `over` in `physics.ts`). Off with `assist = 0`.
- `agile` and `bite` (0.5 to 2) come from the two sliders under Controls. The tyres stay the limit at every setting.
- After a fall he stays down 2 to 4 s (was 6 to 8), a key gets him up after 0.9 s (was 1.2).
