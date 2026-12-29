# Blue tube foot bridge over Inorbit Mall Road

The first landmark of the ride, about 200 m from the start: a tube of blue-grey steel lattice across both carriageways between Sattva Knowledge City and the Inorbit
junction, two long billboards on its back, and at each end a stair in a tube of its own that comes down 20 m along the footpath. No outline on any open map, no name on
it, builder and year unknown (it stands on photos of May 2019). Model: `src/landmarks/tube-bridge/`. Facts with grades: `tube-bridge.json`.

## 1. Sources
| Source | Used for | Licence |
|---|---|---|
| KartaView, 80 frames of seven drives, May 2019 to December 2020, `data/raw/photos/tube-bridge/` with `sources.json` | everything below | CC BY-SA 4.0: looked at and measured, nothing of them is in the game |
| OpenStreetMap: way 759754728 (deck), 852980148 (south stair), 852980149 (north stair) | place and direction | ODbL |
| The owner's aerial views 07 (from the south) and 16 (from the east), index `docs/research/apple-views.md` | looked at for facts in words: both stairs run south-east, three hoops on the south tube, two boards, no hoarding behind the footpath | no pixel, no tracing |
| `public/world/decks.json`: foot-bridge-6, -12, -13 | the surfaces the crowd walks on; floor and steps lie on them | own work |
| `docs/research/corridor-knowledge.md`, 50 to 150 m, October 2026 | still there, two billboards, tea stall, people waiting | own work |

Two web searches for the bridge brought nothing: no drawing, no tender, no builder. No photo at night, none from inside.

**How it was measured.** Frames 143 to 147 of sequence 3277305 (one drive, 11 m apart, one lens) were solved as one set of cameras with 20-odd points on rings, boards and
kerbs, and scaled on the map. Residual 2 to 3 pixels of 3264. Sizes are good to 3 or 4 %, places to about 1 m (frame 147, the nearest, fits worst: its camera is 2 m off, so it
is used for counting only); most of that metre is common to all of them, so the model
is laid on the mapped line and not on the solved one (1.2 m south-east of it).
On 25 December 2026 lattice, piers and colours were measured again on frames 145 and 146 at full size, side by side with a CPU preview of the model from the same cameras, and the piers
checked on a third photo of another drive (kv2070394_7). What was wrong before is named below.

Frame of all numbers: `a` = metres along the deck from its south end (173.78, 481.46) towards (196.14, 452.58); `s` = metres to the south-east; levels are world heights.
The road lies at 30.3.

## 2. The deck
| What | Value | Grade |
|---|---|---|
| Length of the mapped line | 36.5 m, floor at 36.70 to 36.73 | measured |
| Ring ribs | at a = 2.4, 19.1 (in the median), 34.1; outer radius 2.11 m. The outer two and the radius are measured; the middle one comes from the count of the lattice, the camera solve puts it 0.7 m further north | measured, middle one estimated |
| Tube | round, radius 1.88 m to the outside of the lattice, axis at 37.75: top 39.6, belly 35.9. From both outlines of the tube in frames 143 to 146 (1.84 to 1.91). A first reading of 2.25 had taken the ring rib for the tube | measured |
| Clearance | 5.6 m | measured |
| Lattice | straight pipes of about 60 mm (51 to 55 mm read over the blue sheets in frames 146 and 147; a line of shade under each on the sheets), 14 nodes round (fitted in three columns of frame 145: 14.0, 13.8, 14.3); 10 rings of nodes on the south span, 9 on the north one, 1.67 m apart, half a step free at each ring rib, so that the last pipes meet the rib singly. The net does not go round the bottom: it turns back in points on the belly, 3.3 m apart (146, 147, kv1453318_428) | counted |
| Upper sheets | see-through, over the top and down to 72 degrees on both sides (level 38.35); ribs every 0.93 m, thick and thin in turn inside, pale outside; a pale worn rail along their edge; the lattice of the far side shows through as a dark net | counted |
| Open band | five flat level rails, thin uprights every 1.9 m | counted |
| Floor | 2.95 m between the sides of the tube at that level; the ground data has 3.0 m | estimated |
| Floor edge | pale channel 0.2 m high with stains (35 pixels at 177 to the metre, frame 145; 0.3 before was too much) | measured |
| Belly | dark sheet round the bottom, lattice outside it | counted |
| Ring | flat band 0.32 m wide standing 0.25 m out of the sheets; over it a capped pipe of 0.34 m across the tube that carries the boards; in the median the band ends on two round-topped lugs of the pier | estimated |
| Between tube and boards | sky shows in a gap of 0.5 m: rusty rail, planks, two pipes along the crown, posts | measured |

**Colour.** Paint of the steel: grey-blue, `#a9afac` on a ring in the sun, `#4c6870` in shade; in May 2019 a deeper blue. The pipes of the lattice are the lightest thing on the tube, about four times
as bright as the sheets behind them. Sheets from outside: dusty neutral grey (`#73777d` on the deck, `#656565` on the stairs, some panels lilac, some greenish), from below against the light blue
(`#2c4666` to `#4a8be0`, by the hour). Belly `#383b3b`. The colours of the model are set so that they stand to road, paving and pier as in frame 145: compared with the game's own picture of 24 December, where
the sheets had come out 2.5 times and the belly 0.33 times as bright as they should. Not seen again in the game since.

## 3. Landings
The tube goes round a corner at each end: sheets on top, corner rounded, no lattice on the outer side but plain hoops (three show on the north-west side), a round pipe of about
0.26 m along the floor edge, brackets below. It reaches about 2.1 m past the end of the deck line. Ring of the deck and head ring of the stair nearly touch at the inner corner;
over that corner five single pipes run from ring to ring, sloping down to the stair (frames 145, 146).

## 4. Stair tubes
Both run south-east, parallel to the road. Oval, higher than wide; three ring ribs each. Half axes to the outer edge of the rib; its plate stands 0.34 m (head), 0.37 m (middle)
and 0.14 m (mouth) out of the sheets:

| Ring | from the deck line | middle | half width x half height | leans |
|---|---|---|---|---|
| head | 3.55 m | 36.65 | 2.46 x 3.1 | 18 degrees |
| middle | 11.2 m | 32.8 | 2.48 x 2.87 | 14 degrees |
| mouth | 19.1 m | 30.6 | 2.1 x 2.75 | 11 degrees |

- Upper part: long diamonds of thicker pipe (0.09 m), 18 nodes round the tube (pipe ends of both families fitted on both rings in frame 145: 18.4, 18.2, 18.0, 17.9; an earlier 14 was carried over from
  the deck), 4 rings of nodes from head to middle: every pipe crosses four others; sheets above, flat grey panels below them down to a line that follows the stair; under that open, dark.
- Lower part, flatter: triangles instead of diamonds, three hoops between middle ring and mouth. Below its widest place the side goes straight down: the hoops end as uprights on a
  low plinth. Sheets down to the plinth, dark blue against the light, the lowest metre next to the middle ring flat grey.
- Mouth 4.2 m wide, nearly 3 m high, open to the south-east.
- Steps of pale stone, dark blue rails with three bars. Beside them on the road side a round black end with a bright rim shows in frame 145: perhaps the foot of an **escalator**.
  Nothing else speaks for one, so the model leaves it out: a first try hung as a black slab under the tube, which no photo has.
- Foot: plinth in white and dark green blocks (18 counted), two courses of blocks before the mouth, a switch box about 0.65 m wide and 1.5 m high at the middle ring, dirty white with a broad black band on the road half of its front and a narrow black panel in the side to the road, a blue
  no-parking board on a black and white post, 2.5 m to its top. At the north stair neither paint nor box shows; its plinth is left grey.

**The stairs in the ground data are shorter than the real ones.** foot-bridge-12 and -13 are straight 30 degree flights of 11 m, a guess of `add_stairs` in `pipeline/roads_profile.py`.
The real way is mapped: 852980148 from (173.8, 481.5) to (189.9, 493.2), 852980149 from (196.1, 452.6) to (211.5, 464.9), 19.8 m each. The tube falls 27 degrees to the middle
ring and 16 degrees after it. Most likely: level to 1.5 m, down to about 32.0 at 10.5 m, level to 12 m, down to the ground at 18.5 m (estimated from the slopes of the tube and the
steps at the mouth). The model has the real tube, and in it the steps where the ground data has them, then 6.5 m of level paving to the mouth. It reads the surfaces from the
ground data, landings included, so it follows a new bake by itself.

## 5. Piers
Five. At each end two, one behind the other, 2.6 m apart along the deck; one in the median. Each is a hollow steel wall 0.45 m thick across the deck line with half-round ends (the "pipe" one sees from the
road). Measured on both edges in frames 145 and 146, checked in kv2070394_7:

- **The outer pairs lean towards the road**: their feet stand 0.4 m further out than their heads (0.36, 0.35 and 0.43 m, roll of the camera taken off). The median pier stands upright.
- **Waist**: half length of the wall without its round ends about 0.95 m at the foot, 0.6 m three metres up, 1.0 m at the top. In kv2070394_7 the lowest metre looks slimmer still (0.55 m).
- **Bracing** between the two of a pair, in two planes: three level pipes of 0.27 m at 0.42, 2.9 and 4.8 m, and one cross of 0.15 m pipe over the whole height with its middle on the middle pipe.
- A triangular hole 0.6 m wide, point down, 3.7 to 4.3 m up, and a wide arch at the foot (1.2 m, half a metre high), so that the wall stands on its two ends. Weld seams every 0.9 m.
- The top is hollowed out like a saddle; a dark round bearing lies in it under the ring rib. Broken cones of concrete round the feet, about 1.3 m wide. Torn bills at eye level.
- The far end is hidden in all photos: taken as the mirror of the near one (estimated). The median pier has the same waist by analogy (estimated).

## 6. Billboards
Two, back to back, 0.9 m apart (estimated), 32 x 4.3 m, lower edge at 40.4, upper edge at 44.7. Twelve lamps on bent arms along the upper edge (counted on the south-east side), often
with crows on them. A black fold of 0.25 m along the lower edge, rusty rail and planks under it, posts every 2.45 m (7 bays on the south span, 6 on the north one). At both ends two pipes with one rung slope down to the landing roof.
The photos show telephone adverts. In the game both advertisers are invented and are those of the smaller boards in the streets.

## 7. What stands there
- **Tea kiosk** under the north stair between piers and middle ring, about (201.4, 457.2), 5 to 6 m long, 2.5 m deep, front to the road (south-west). 2019 and 2020: red-brown walls, teal
  board with coloured stripes, teal awning, steel bins, plants in pots, red crates as seats. October 2026: green board, food cart, barrels as tables, one scooter. Its name is on no open map.
- **South stair**: a seller with a sun umbrella near the kerb by the mouth, motorbikes and a bench between the piers, people waiting for cabs.
- **Blue corrugated hoarding** along the plot behind the footpath in November 2020 (frames 144 and 146, it looks like a grille under the south stair). It belonged to a building site; on the owner's
  aerial views a laid-out garden lies there. Left out.
- Hedge, a Bismarck palm and the two-armed lamps in the median beside the pier. People climb over the median here in spite of the bridge (December 2020).

## 8. Differences to the ground of the game
The real carriageways are 13.5 and 8.6 m with a median of 3.3 m; under the bridge the game has 7.4, 7.4 and a median of 6.9 m. The piers stand in the median and behind both kerbs all the same.
Two foot edges of `roads.json` (5215 and 5216 in the bake of 24 December 21:55) are the mapped stairs drawn once more on the ground: they run lengthwise through the south and
the north stair tube, under the steps and between the piers. They should start at the mouths, (189.0, 492.5) and (211.5, 464.9).
