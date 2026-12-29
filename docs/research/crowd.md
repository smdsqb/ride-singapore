# The crowd: how it works and what it rests on

System `people` (`src/people/`). Facts about the people of this area are in `street/people.md` and `street/chatter.md`; this file says how the
game uses them, which numbers are guesses, and how to connect to it.

## Files
| File | What |
|---|---|
| `sim.ts` | the people: states, groups, crossing, reactions, anchors. Pure, typed arrays, tested in node |
| `net.ts`, `world.ts` | footpath strips and crossings from the surf raster and the road graph; the crowd's view of ground, solids and lights |
| `day.ts` | who is out at which hour (table of `street/people.md`), sizes of groups |
| `spots.ts` | invented gathering places from the map (bus stops, gates, shops, stations, viewpoints, shelter under decks, sweepers) |
| `links.ts` | the real things of other systems: stalls, booms, benches, shelters (`src/props/api`), lights and trains (`src/traffic/api`), marks of landmarks |
| `marks.ts` | the common form of the landmarks' marks for people and vehicles, shared with the traffic |
| `animals.ts`, `beasts.ts`, `standbeasts.ts` | dogs, cows, pigeons, crows, mynas, kites, egrets |
| `pack.ts`, `extra.ts`, `gear.ts`, `bag.ts`, `looks.ts` | bodies and clips from `public/assets/people`, clips made from them, carried things, backpack and lanyard laid on the body, clothes and their patterns |
| `render.ts`, `index.ts`, `riders.ts` | GPU skinning, level of detail, shadows; the System; bodies for the riders of the traffic |
| `talk.ts`, `lines.json` | what they say (120 lines of `chatter.md`, made by `bake/lines.mjs`) |
| `standin.ts` | plain figures, only when the pack cannot be read |

## Where things are
- **Footpaths** are cells 6, 7, 10 and 12 of the surf raster (0.25 m), followed along the road edges. Where there is none, people walk on the
  shoulder or the outermost 0.6 m of the road: on the left, or facing the traffic.
- **Places that draw people** (`places.json`): bus stops, stations, gates, cafes, shops from OpenStreetMap (ODbL) and Overture Places
  (CDLA-Permissive-2.0), snapshot of December 2026. Weight of each kind: guess.
- **The walk round Durgam Cheruvu** is not in the game's road graph. `bake/paths.mjs` takes it from OpenStreetMap (ODbL): one mapped track of 2,050 m. It
  comes from the south-west (its first part is up to 760 m away from the water) and then follows the southern and eastern shore at 8 to 20 m. It is in
  `places.json` as `paths`. Its width (2.6 m) is a guess. No other walk within 90 m of the shore is mapped, private and
  bridge ways left aside, so people are only there and on the cable bridge walkways.
- **Stalls, benches, booms, shelters** come from the street furniture. An invented tea circle or bus queue keeps 24 to 34 m away from a real one,
  and has no vendor.
- **Landmarks** may bring `src/landmarks/<id>/marks.ts`; the crowd finds every such file by itself. The form is in `src/landmarks/README.md`,
  "Marks". How full a mark is follows the daily curve of the place it stands in (mall, office, station, lake, bridge). Invented viewpoints
  keep 26 m away from a marked one.

## Standing places and what is solid
- A place to stand is checked against the same solids the bicycle hits, when it is given out and again every few seconds while somebody stands there, because landmarks load
  later than the crowd. A place inside something is given up for good. Sellers, sitters and leaners belong to their thing and are exempt.
- Hollow pillars and booths are drawn as thin walls; nobody in the middle touches one. `boxed()` in `world.ts` looks in eight directions: a gap under 1.15 m, or walls within 3 m all round, is an inside.
- **Raised floors** (platforms, plinths): a mark of a landmark with `y` puts people there from the start. They stay; nobody walks up, down or into a train.
- **Bus shelters** come from `world/scatter/props_places.json`, not from the loaded tiles.

## Plants
- Nobody walks where something grows. Taken from the planting itself (`src/veg/shrubs`), not from the kind of ground: every place within reach of a shrub, and the
  grass between shrubs that stand up to about 2 m apart, is a bed. That also holds on paved compounds, where the raster knows no soil.
- Walking lines are laid round shrubs and end where nothing is left beside them; crossings never lead through a planted median. Banks steeper than 0.3 are not walked.
- Potted palms and crotons are solid things and are walked round like a lamp post.
- Counted on the real map at the start and 200 other places (line within 0.5 m of a shrub over 0.3 m high, or inside a bed): 497 m of 352 km before, 12.5 m after,
  none at the start. `tests/people-spots.test.ts` keeps it so. One mapped footway (road edge 5526, near x -525, z -996) is grown over in our planting and not used.

## What goes on
- **Tea stall**: the seller lifts the kettle, pours, and hands the glass over; only then has the buyer one. **Tiffins** are packed and handed over; buyers carry them off.
- **Shutters**: at closing time the seller leaves by the side door and the customers go; in the morning he is inside before it opens. To a cart he comes on foot.
- **2 h**: a tea man with a bicycle and guards round him, near office gates: 39 of the 62 places on the list have room for him. **6 h**: a man carries milk crates from
  the kerb to a shop, at 21 of 50 places (counted with every wall of the map). guess: which gates and shops.
- **Trains and buses**: passengers come down when a train of the traffic has opened its doors, at stairs a landmark has marked (`exit`), else out of view.
  At a bus that dwells (`busesAt` of the traffic) one to four get off first, one after the other from inside the body through the front door; then those who
  wait walk to the door and in, as long as the time until it leaves is enough (guess: 45 % of them a second start to walk). Nobody appears or fades out outside the body
  (test in `people-sim.test.ts`). Up to nine wait at a shelter, under the roof and beside it: 36 of 47 shelters have all nine places, one has none (215, -908: road and bed in
  front), there they stand where `spots.ts` finds a place.
- **After a fall** the two nearest with a free way within 32 m come over, one bends down, both talk, then go on. Vehicles never crash into each other, so there is nothing else to come to.
- **Autos and cabs** that wait at a stand get a passenger: whoever waits for a cab there, else a walker or a pair from at most 16 m. guess: a third of a minute until somebody comes.
  They get in through its rear left door; `boarded(id, n)` tells the traffic.
- **Rain**: umbrellas, the rest hurry; shelter under flyovers. **Splash**: who stands beside the puddle jumps back and complains.

## Numbers
| What | Value | Source |
|---|---|---|
| People in the window (radius 90 to 150 m by quality) | up to 200 | task; day curve by `street/people.md` |
| Walking speed | the ground speed of the clip nearest to the wish of the person (men 0.86, 1.16, 1.66 m/s; women 0.72, 0.94, 1.46 at mean height) | CMU recordings behind the clips |
| Speed with the phone in hand | at most 1.4 times the speed of that clip (about 0.7 to 0.95 m/s) | guess |
| Groups | 1 to 5 | `street/people.md` |
| Gap accepted by someone who crosses | time to cross + 1 s, less for the bold | guess |
| Umbrellas in rain | 32 % | `street/people.md`: 30 %, itself an estimate |
| Women | 34 % of office workers, 50 % of families, 70 % of sweepers | `street/people.md`; sweepers guess |
| Room between bodies | 0.62 m, friends 0.54 m, at a stall 0.42 m; groups walk in file where there is no room for two | lead asked for 0.6 m; the rest choice |
| People per metre of footpath | `RATE` in `day.ts`, by kind of place | guess, tuned to the totals of `street/people.md` |
| Patterned tops | about half of the office shirts (checks, stripes), a third of T-shirts (hoops, a band), a third of plain kurtas (prints) | guess; `street/people.md` names them without shares |
| Backpack | 45 x 30 x 14 cm | guess, a usual laptop backpack |
| Dogs near by | up to 7, chase only two-wheelers, for some metres | guess |
| Neighbours and friends | never in the same top, and in another body where one is left | choice |
| Delivery men on foot | 15 % keep the helmet on, 60 % carry a bag | guess |
| Road helmets of the traffic's riders (`helmet.ts`) | half with a dark visor; black 45 %, then grey, white, red, blue, few loud ones | guess |
| Turning the clock by more than 0.5 h | all people are placed anew at once | choice |
| Helpers after a fall | the two nearest with a free way within 32 m of where the bike will come to rest; run at up to 4.2 m/s, bend down 2.2 to 3.2 s, talk 1.8 to 3 s | choice; speeds guess |
| Who complains about a stall | only its vendor, within reach | choice |
| On a bridge | people stay 0.5 m either side of the footpath's middle line and only visit places on their own side | walkway 1.8 m wide with rails on both edges (`decks.json`, `cable-bridge/frame.ts`) |
| Knocked down above | 3.6 m/s relative speed, else a stumble | guess |

## Feet
A walk clip is moved on by the distance walked, not by time: `phase += metres / (clip speed x size x length)`. Falls and trips move the hips by up to
2.9 m; `extra.ts` takes that way out of the frames and the simulation moves the person along it, so walls count and nobody snaps back.
The recorded jog is corrected when it is loaded (`calm()`): the women's standing foot hung about 5 cm over the ground, one hand rose above the shoulder, and
the ground speed is now that of the planted foot (men 2.57, women 2.34 m/s). One frame of the push-off still dips 2.6 cm into the ground.

## Drawing
- One data row per person (8 texels), one animation texture, one atlas. Near people: one instanced draw per body and level. Far people, carried
  things and shadows: one shared draw each that pulls triangles in packets of the index buffer, so the number of draws does not grow with the number
  of bodies.
- There are no picture impostors: the coarsest body has about 470 triangles, still walks, and costs less than the switch to a card would show.
- Patterns on cloth are computed in the shader from the place on the body in its rest pose (`WEAVES`, `cover()` in `looks.ts`), averaged over the pixel, so stripes
  do not shimmer. One shader text
  (`render-next.ts`) draws people, riders and animals; on WebGL2 the older one (`render.ts`) stays until the new one has been looked at there (`?cloth=0`, `?cloth=1` choose by hand).
- The baked occlusion in the pack is 0 on the throat under every collar. The shader lifts it to at least 0.45 on skin and 0.2 elsewhere, or there is a black hole in the shade.
- Carried things (`gear.ts`) are laid out in the pose of the clip they belong to and taken back to the rest pose, so phone, cup and umbrella sit in the hand.
  The shopping bag hangs plumb from the grip whatever the arm does (`plumb()`, a bit in the zone byte of its vertices).
- A sleeping dog that hears something lifts its head (`wake()` in `extra.ts`, 13 cm) before it turns it, so the head does not go through the body.

## Debug
`?people=lineup` puts bodies and clips in rows. `?beasts=0` leaves the animals out. `?skip=people` turns the system off.
In the console: `(await import('/src/people/index.ts')).crowd`, `.animals`, `.spots`.

## Measured (24 December 2026, `npm run perf -- --ab skip=people`, exclusive slot, other agents' work on the machine)
| Route | | p50 / p95 / p99 ms | GPU ms | draws | triangles | main thread of people |
|---|---|---|---|---|---|---|
| hitec | with | 6.5 / 16.3 / 24.1 | 8.33 | 198 | 2.416 M | 0.16 ms |
| hitec | without | 6.3 / 16.2 / 23.8 | 9.18 | 186 | 2.325 M | |
| mindspace | with | 6.1 / 14.3 / 17.6 | 7.17 | 238 | 2.360 M | 0.13 ms |
| mindspace | without | 5.2 / 14.1 / 21.6 | 7.43 | 227 | 2.202 M | |

Main thread, draws (+11 to +18) and triangles (+91k to +158k) are inside the budget. The GPU numbers are lower with people than without in both
pairs above and were 1.1 ms higher in an earlier one: the noise is larger than the cost, so the 0.5 ms GPU budget is neither proven nor broken.

### The shared shader, compiled one by one (`coldt.mjs --each 120`, both runs with `beside=1`)
| | people | people-far | sum | programs |
|---|---|---|---|---|
| before | 450, 446 ms | 541, 504, 499 ms | 2,440 ms | 5 |
| shared | 478 ms | 574 ms | 1,052 ms | 2 |

Frame time at the start, one pair, before and shared: p50 6.7 and 7.2, p95 17.1 and 17.0, p99 25.3 and 26.5, GPU 8.70 and 8.95 ms. Seven other runs of this route without it on the same evening
lay between 5.5 and 6.7 (p50) and 7.8 and 8.7 ms (GPU). One pair does not rule out a small cost.

### Long frames on a ride (node, real map, 60 s at 14 m/s, smallest of three runs)
Working out the footpaths of streets that come near: 7.1 ms at worst with up to three streets at once, 2.4 ms after the first few frames with one side of one street every other frame.
