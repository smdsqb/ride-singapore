# Is the street alive? Every line of ALIVE.md tested in the running game

24 December 2026, 10:10 to 12:05, on the shared dev server while thirty agents were working in the same tree. Tester: the critic, who built none of it.
Each line was made to happen by a script (`tests/alive/*.mjs`), read from the game's state and photographed (strips in `shots/alive/`, git-ignored;
run a script again to get them back). A verdict counts only when state and picture agree. Times are given where a system changed during the day.
**Nobody has listened to anything.** Sound was judged from the audio system's own numbers only.

Run again: `node tests/alive/<file>.mjs` (takes the gpu lock itself; `ONLY=part` for one part).

## Verdicts

| Line | Verdict | What was seen | Test |
|---|---|---|---|
| Horn: heads turn, some step aside | works | 20 of 52 people within 28 m turn; in a second run 4 to 9 people step aside after ten hoots; short remarks | react1 horn, `horn.jpg` |
| Horn: a dog looks up, an auto answers | works | sitting dog turns its head, vehicles hoot back. Lying dog: the head folds under the body (`dog.jpg`) | react1 dog |
| Bicycle bell | not tested apart | same event as the horn in the code; nobody rang it here | |
| Close pass: flinch, say something | works | jump back at 1.9 m, "Good grief, that nearly finished me!" | react4 closepass |
| On the footpath: people scatter | works well | 9 people ahead, 6 dodge, one is hit and falls, two crouch and help | react4 footpath |
| A guard whistles | works very well | waves, whistles, arm out, "there's no way through here" | react2 guard |
| Block a car: waits, honks, goes round | works, slow | bike in the middle of three lanes: 16 vehicles get past in 40 s against 24 with a free road, horns, a queue of 10 to 19. The first car behind me may stand 25 to 45 s beside a free gap (`place-market-6.4.jpg`); no horn on the flyover | react2 block, jam |
| Fall: two people come to help | works since 11:36 | Inorbit: two of 39 people run 7 m, crouch, speak. Before c6161e3 and 7f972ea they never arrived. Where nobody walks (HITEC main road) nobody comes; no rider stops either | react1 fall, `fall-inorbit.jpg` |
| Fall: traffic stops | weak | what comes up behind me in my own lane slows down; next to it two-wheelers and cars pass at 49 to 62 km/h, 3.5 to 6 m from a man on the ground, without a horn | `fall-hitec.jpg` |
| Hit a stall: things fall, vendor complains | works | goods roll, vendor scolds | react3 stall |
| Cone, barricade, crate | works | moved 6.6, 9.3 and 6.8 m, with the right sounds | react4 props |
| Puddles splash whoever stands there | weak | cars: 0 to 2 splashes a minute, nobody reacted in four runs. My own wheels: nothing before 11:49, now one event and a few white specks | react3 splash |
| Dust off the soil shoulder | works | `dust.jpg` | react3 dust |
| Birds burst up | works | 11 pigeons to 6.8 m | react2 birds |
| Signals change, queues build and clear | works | all 28 approaches change, 43 vehicles stand at most, 0 to 3 at least | live1 signals |
| Two-wheelers filter to the front | weak | half of the first four at red are two-wheelers, no more than their share of the traffic | live1 signals |
| Buses stop, people get on and off | **does not happen** | no bus at three stops in 110 s each, none in 200 s each at Cyber Towers and V IT Park; 4 to 9 people wait for ever | live1 bus |
| Metro crosses, sound from the right place | works | the sound sits on the train to the metre, gain 0 to 1.02 as it comes | live1 metro |
| Passengers come down the stairs | **does not happen** | there are no stairs and no station: the train stops on bare viaduct at HITEC City and Raidurg. People (1 to 7) appear on the ground between two pillars | `s-hitec-station.png` |
| Chai is poured, tiffins are packed | weak / no | vendor swings between "serve" and "idle" behind his menu board; no cup in any hand, no pouring, no steam. No packing exists | live2 chai |
| Shutters up and down | works, with faults | they move with sound; goods poke through the closed shutter, the vendor is locked in, only pan shops have one | live2 shutters |
| Guards lift booms for cars | **does not happen** | 0 lifts in 40 s at each of eight places with 10 gates. For me it works well: arm up in 1.7 s, the guard waves (`boom.jpg`) | live3 booms |
| One shared wind | works, slight | leaves, banners, cloth, cables use `env.wind`; 3 % of the picture moves | live2 wind |
| 6 h: joggers, sweepers | works | 10 joggers at the lake, 4 sweepers and 6 joggers at Cyber Towers, a cow | day, places 6.4 |
| 6 h: mist on the lake | **does not happen** | the bridge 1.1 km off is as sharp as at noon (`s-mist.png`, 6.1 h) | shot |
| 6 h: milk vans | **does not happen** | empty white pick-ups; nothing says milk | |
| 6 h: koel | works in numbers | one call in 13 s at the lake at 6.2 h | sound |
| 9 h: office rush | works, thin on HITEC main road | 97 vehicles and 72 people at the start, 47 of them office; the footpath on HITEC main road stays empty for the whole minute (`place-hitec-9.jpg`) | places 9 |
| 13 h: lunch crowds at the stalls | works | 31 of 31 places taken at seven stalls. Best picture of the day (`lunch.jpg`). Stalls on medians have no guests | live3 lunch |
| 18 h: golden light | weak | the sun is down at 17:46; at 17.2 h the sky glows but walls stay white and the road grey; against the sun the foreground is nearly black | `s-gold-*.png` |
| 18 h: rush home, families | works at Inorbit, weak at the bridge | Inorbit 29 family members of 117; bridge approach 2 of 113, 8 at 20 h | day |
| 20 h: bridge lights, lit towers, food carts | works | bridge changes colour, 41 of 54 places at the carts taken (`stalls-20.jpg`) | live3, places 21 |
| 2 h: thin traffic, sleeping dogs | works after a start at 2 h | 12 to 22 vehicles; one sleeping dog. If the clock is moved from evening to 2 h, 65 vehicles stay on the road | places 2 |
| 2 h: chai for guards | not seen | 1 to 8 people, no open stall with a guard | places 2 |
| 2 h: one lit floor | **does not happen** | the towers show the same lit floors at 2 h as at 21 h (`place-hitec-2.jpg`, `place-hitec-21.jpg`) | places |
| Rain: umbrellas, running for shelter | works | 8 to 10 umbrellas, 16 run, 15 stand under cover | day rain |
| Rain: two-wheelers under the flyover | works, thin | 3 to 7 of them, in the lane beside the kerb, not up against the pillars | live3 wetbikes |
| Rain: roads shine, traffic slows | works | 24 to 12 km/h | day rain |
| Places can be told apart by ear | in numbers, partly | see below | sound |
| Sounds move past you | works in numbers | 8 to 18 voices change side while I stand at a road | sound |
| Nothing loops audibly | could not be tested | needs ears. The beds cross-fade every 11 to 23 s | |
| Bike: weight, grip, engine, brakes | works in numbers | scooter 0 to 50 in 5 s, 51 to 0 in 2.25 s with 5 degrees of dive, leans 17 degrees in a swerve; engine note follows the throttle on scooter and Bullet (which shifts gear) | bike |
| Bike: bumps | works | a speed breaker swings it by 5 to 6 degrees | bike |
| Bike: wobble when too slow | weak | 0.7 degrees at 5 to 8 km/h: one cannot see it | bike |

How a bar feels in the hand could not be tested by a script.

## The ten worst faults

1. **Cars hover a hand's breadth or two above the road, 18 m from where the player starts.** At 388.6, 639.0 (17.43223, 78.38666) every vehicle
   stands 0.31 to 0.48 m above the asphalt, shadow detached (`float.jpg`). In a minute 12 to 71 vehicles are more than 15 cm off at each of the
   six places. Cause: traffic takes its height from the centre line of its own road (`src/traffic/net.ts:240`), the ground where two roads
   merge is a blend of both (here 26.52 m against 26.18 m). Owner: traffic. Take the height under the wheels from `ctx.ground.at`, as the headlamp pool
   already does.
2. **Daylight through every flyover.** From below there is no slab: the parapet hangs 1 m over the outer girder with sky between, and riders show in the gap
   (`s-deck2.png`, 17.437734,78.3799005,315); the sun draws stripes on the grass under the deck (same picture). Cause: the underside in
   `src/ground/deck.ts:209` is wound the wrong way round (checked in node: all 14 triangles face up), so it is culled from below and throws no shadow. Owner: ground.
3. **No metro station anywhere.** The train stops on bare track, people appear between pillars, and near Raidurg the viaduct ends as a cut-off hollow box in the air
   (17.440801,78.376974,0). Owner: nobody has HITEC City and Raidurg stations yet. `src/people/links.ts:41` already sends the passengers. Because there is no building, they step out of the air: at Cyber Towers at 2 h twelve
   people appeared 21 m in front of me within 4 s. No train runs then: `src/people/spots.ts:35` invents a trainload every 5 to 8 minutes at any hour until a real train was seen.
4. **Buses never call.** City buses are 1.2 % of the traffic at rush hour (`src/traffic/types.ts:63` and `:71`, bus 2 % times 0.6) and nothing ever sends one to a stop;
   the stopping itself exists (`src/traffic/sim.ts:155`). Owner: traffic.
5. **Stalls in flower beds.** 122 of 575 stalls stand on planted medians (e.g. -544,-158; -540,500; -628,-153), with a vendor and no guests. The rule in
   `pipeline/scatter_props.py:699` is new, the world has not been baked since. Owner: props, then a bake.
6. **Office gates are for the player only.** `src/props/town.ts:86` lifts the boom for a vehicle within 7 m, but no vehicle ever drives in: the traffic net has no way
   through a gate. Owner: traffic, with props.
7. **A fallen man stops only one lane.** Owner: traffic: slow everybody within about 8 m, a horn or two, one rider who pulls over.
8. **Towers at 2 h are lit as at 21 h.** Window light knows only `night`, not the hour (`src/core/mats.ts:271`). Owner: core and towers.
9. **Low sun turns the street black.** Facing the sun between 16.5 and 18 h, and at 6 to 6.6 h, ground and people are dark shapes. `src/core/env.ts:105` closes the lens
   by up to 0.42 for glare. No warm light on walls to make up for it. Owner: sky.
10. **Splashes nobody notices.** `src/ground/spray.ts:43` puts `p.heading` (degrees) into `Math.sin`: mist and fans of the player's wheels leave at a random angle.
    What comes out is a few white specks, and in four runs no bystander was hit. Owner: ground.

## Beyond the list: a minute at each of six places, at 9, 18 and 21 h

Measured there: nobody vanishes, jumps or pops up in view and no vehicle disappears in view (the one exception is the trainload of fault 3).
Worst first:

- Hovering vehicles (fault 1) and people 13 to 20 cm above or below the kerb for a few steps: 3 to 46 a minute, mostly at kerbs. Owner: people; cause not traced.
- A third headlamp glows on the windscreen of the small hatchback: `public/assets/vehicles/vehicles.json`, `hatch_micro`, head lamp at 0.01, 1.11, -1.39. The high stop lamp
  of `suv_soft` glows as large as the main ones and also without braking. Owner: vehicles.
- Horns: 34 to 84 a minute at 18 h, 38 to 79 at 9 h, 18 to 32 at 21 h, at every place. `sound.md` asks for 30 to 50 at a big junction, 5 to 10 at Inorbit, 3 to 6 on the bridge. The city sounds the
  same everywhere because of it. Owner: traffic (`src/traffic/sim.ts:343`).
- Clouds by day are hard white shapes with rings and holes, like cut paper, and hardly move in 50 s (`place-gate-9.jpg`, `place-lake-6.6.jpg`). Owner: sky.
- HITEC City Main Road has no lit lamp in view at 21 h; only headlamps light it (`place-hitec-21.jpg`). Owner: props.
- One hair model, a round afro, sits on many heads, most visibly on riders without helmets (`place-gate-18.jpg`). It is rare in Hyderabad. Owner: people assets.
- Side bags and laptop bags stay stiff, and hang above the hand when it moves. Owner: people.
- One peeling-paint pattern repeats on poles, carts and hoardings like leopard skin; the lamp post at 17.44030, 78.37923 shows it at arm's length. Owner: props.
- The paving on the bank beside Inorbit's entrance is stretched to several times its size (356, 519). Owner: ground or Inorbit.
- A minute at HITEC main road at 9 or 21 h shows no one on the near footpath. Owner: people.
- Up to nine people a minute slide a step while standing, or walk on the spot. Short, but close by it shows.

What is good: the guard, the crowd on the footpath, the lunch and evening crowds at the carts, the queue at Cyber Towers at dusk, helpers who crouch, the bridge changing colour
behind the evening jam, people crossing in groups by way of the median.

## Sound, from the numbers of the audio system (nobody has listened)

| Place | Level against the junction, dB | `sound.md` | Voices | What plays |
|---|---|---|---|---|
| Cyber Towers junction, 18 h | 0 | 0 | 22 | junction bed, engines, car and bike horns, whistle. No echo |
| Mindspace inner road, 18 h | -4 | -3 (Mindspace), -8 (gate) | 22 | far and road bed, campus bed at a third, autos, scooters, a kite |
| Inside the campus (-75, -243), 18 h | -8 | -8 | 4 | the far bed alone; the campus bed is silent there: hole in `public/assets/audio/places.bin.gz` |
| Lakeside path, 18 h | -7 | -14 | 2 | lake bed, insects, call to prayer, crow. Right in kind, too loud |
| Under the Mindspace flyover, 18 h | -4 | +2 | 22 | road bed with a long echo (0.85). Right in kind, too quiet |
| Junction, 2.5 h | -3 | -2 | 21 | no junction bed, fewer engines, insects |
| Lakeside, 6.2 h | -7 | | 2 | myna, crow, one koel |

## Not tested

Anything that needs ears; how the bars feel; the bicycle bell; whether night cabs are cabs; a full day in one go with the clock running (all hours were set by hand);
phones and the lowest quality level; the look of splashes on people (nobody was hit).
