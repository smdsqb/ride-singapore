# Traffic: how it works, what it is tuned to, what is guessed

Code: `src/traffic/`. Facts about the real traffic: `docs/research/street/traffic.md`. Tests: `tests/traffic-*`.

## Files
| File | What it does |
|---|---|
| `net.ts` | roads.json as chains between junctions, trimmed to stop lines; junctions are grouped, their connectors and conflicts are made when the player comes near |
| `signals.ts`, `places.ts` | controllers, phases, countdown; positions of the lights at the approaches (OpenStreetMap, ODbL) |
| `sim.ts` | the simulation, without three.js: following, lateral choice, junctions, stops, tempers, spawning |
| `types.ts` | the kinds of vehicle: sizes from vehicles.json, accelerations, shares by hour |
| `mark.ts` | bus stops, breakers, shelters under flyovers, office gates, laid on the links |
| `stands.ts` | where autos, cabs and drop-offs wait: the marks of `src/people/marks.ts` laid on the links |
| `parked.ts`, `metro.ts` | parked rows by tile; the timetable of the Blue Line |
| `api.ts` | for the others: `signalState`, `walkState`, `trains`, `METRO`, `busesAt`, `cabsAt` |
| `library.ts`, `glb.ts`, `draw.ts`, `pal.ts`, `looks.ts`, `riders.ts` | one packet draw for all bodies, one for shadows, one for light and contact shade |
| `near.ts`, `near.worker.ts` | finest level of a vehicle (`near/<id>.glb`), fetched after the start, unpacked in a worker, copied into the textures |
| `index.ts` | the System: puts it together, movers, horns, lamps |

## Rules of the simulation
- A vehicle has a place along its link and a continuous offset across it, metres to the right of the middle. No lanes; cars prefer lane middles, autos the left, two-wheelers anything.
- Following is the Intelligent Driver Model against everything whose body, swept over the next seconds, reaches into the way.
- Every think it weighs eleven lateral places: speed there, less a price for moving and for being away from the preferred place.
- Junctions: a vehicle asks for leave a braking distance before the line. It gets it if its path is free of others in time, if there is room to leave (roundabouts must be kept clear), and if nobody who has the better right or has waited much longer is due.
- Links shorter than 4 m after trimming are swallowed by their junction (Mindspace). A left and a right stream into one road get half of it each.
- Two streams that run side by side into one road zip together; nobody stops at a line for that. (As a stop line it jammed Mindspace for 165 s.)
- At red, cars stop 1.7 to 2.6 m short and keep lanes; two-wheelers go up between standing cars with 0.1 m to spare on each side, below 7 m/s, and gather in front.
- Wheels stand on the ground that is drawn: height and tilt come from the terrain under the wheels, not from the middle line of the road. Braking dips the nose by 1.7 degrees at most.
- Wedged vehicles shuffle sideways or back, whichever eases the pressure; an overlap may shrink but never grow.
- Behind a rider who stands in the way a car waits, honks, then works its way round after 9 to 16 s.
- Beside the player cars keep 1 m or fall back behind; nobody rides level for long.
- After a start or a jump the traffic settles for 5 s with the player already standing there, and the 42 m behind them in their lane are free.
- A fallen rider: machine and body both count. Everybody within 8 to 10 m slows down, somebody horns, one or two pull over 4 to 7 m before the place and wait until the rider is up (bus events `fall`, `up`).
- City buses keep to roads with stops, call for 15 to 25 s and stand in the lane.
- Horns: `places.ts` gives a wanted number a minute by place, scaled by the hour (docs/research/street/sound.md). A governor lets as many tempers speak as that needs. Only horns within earshot are sent.
- Office gates: ways in at the gates of `props_places.json`; a vehicle waits for the arm (up > 0.9) and leaves the simulation inside, out of sight. Without that file there are none.
- The arms themselves are moved by `src/props/town.ts` and only within 120 m of the player; beyond 110 m an arm counts as open. A vehicle looks two pieces of its route ahead, so an arm right behind a bend is seen in time: of 40 gate roads one still has a vehicle passing a closed arm in ten minutes (near -1185, -2338).
- Somebody who gets into a waiting auto (`boarded(id, n)` in `api.ts`) is shown on its back seat, and it leaves within 2 to 4 s; the front one of a queue goes first.
- A long vehicle is given the width it sweeps in a turn. A rider wedged for 5 s walks the machine aside. A two-wheeler pushed off its way in a junction pauses and falls back into line.
- Far vehicles think every second or fourth step.

## Tests that take less than a minute each
- `traffic-start`: 20 starts of 60 s without touching a key, no contact.
- `traffic-street`: buses call, four falls, horns by place.
- `traffic-models`: per file, wheels on the road within 1 cm, ground clearance within its class.

## Horns heard within 90 m, a minute (simulation, 18 h)
Cyber Towers 51, Madhapur road 35, metro foot 18, Mindspace 21, Inorbit 11, bridge 4. sound.md wants 30 to 50, -, -, 10 to 20, 5 to 10, 3 to 6. The aim for Cyber Towers and Inorbit was lowered after this count.

## Soak (tests/traffic-soak-*.test.ts, ten simulated minutes, 18 h, 150 vehicles)
| | Mindspace | Cyber Towers | wanted |
|---|---|---|---|
| overlaps over 0.3 m for 0.5 s | 0 | 0 | 0 |
| longest stand not caused by a red light | 40 s | 36 s | under 90 s |
| farthest off the road | 0.8 m | 0.8 m | none |
| mean speed, all / moving | 20 / 25 km/h | 16 / 27 km/h | 15 to 25 at peak |
| two-wheelers among the first at red | no lights there | about 55 % | 60 to 80 % |

"Off the road" is measured against the width in roads.json, which leaves out the open paving inside junctions; the cases lie there.

## Guessed (also marked `// guess:` in the code)
- Women ride one scooter in six and one motorbike in fifty; three in ten two-wheelers carry a pillion; autos are empty in one case of three.
- Kinds, number and places of parked vehicles. The rule is only: beside the road, not on it, not in a wall.
- Metro: 25 s in a station (Raidurg 110 s), 60 km/h. The timetable is a fact of the stations' dossier: a train every 3 min 40 s from 7:30 to 11 and 16:30 to 21 h, every 5 min 20 s otherwise, 6 to 23 h; the bounds of the peak are guessed. Deck and stations are data; the top of the rails, 0.34 m above the deck, is what `src/ground/deck.ts` draws.
- Street lamps reach vehicles at 0.4 of their strength on the road.
- Food riders: 2 to 11 in a hundred scooters and motorbikes, by the hour. The street dossiers have no share for the traffic; `foodShare` (looks.ts) takes numbers and course of the day from people.md, "Delivery on foot", which counts people on foot. Helmet always on, no pillion, no women yet. Box and shirt red #d4232f or orange #f2701d (people.md); the crowd's real body has one orange-red shirt for both.
- Paint: cars 0.09 to 0.22 rough, two-wheelers 0.13 to 0.28, buses 0.24, lorries and rickshaws 0.30, before dust. At night nothing on a vehicle is smoother than 0.2: the moon is two points wide in the 256-point map of the sky and stood as a white square in the panes (worked out from the numbers, not yet compared in a picture).
- Bus at night: panes 0.17 at the top, 0.02 at the bottom, doors 0.4 of that.
- Bus stops without a stop in the data are not invented; only marked ones are served.

## Signal posts
A post shows the light its own drivers obey (`approach` in api.ts; `node tests/traffic-lamps.ts` lists them): the arm of the crossing near by that comes the same way within 20 degrees, else the light its drivers passed last, up to 45 m back. Drivers without a stop line are not held by the simulation, so their posts blink amber: four posts at Cyber Towers, on the straight lanes at (-157,-1502), (-163,-1503), (-249,-1496) and (-242,-1495). OpenStreetMap has signals on both lanes, so in reality they are probably held too.

## Known faults
See the end of the last report; the ones that matter are: people react to vehicles on a flyover above them (their list has no height), and a vehicle may stand up to 1.5 m into a verge inside big junctions.
