# Performance log

What was tried, what it gave, what did not help. Newest part last. Mac M4, 1512x893 at pixel ratio 1.5 (2268x1339), quality 2, in a perf slot unless a line says otherwise.
Many agents change the city at the same time, so numbers from different hours do not compare. A/B runs here use a frozen copy of the sources and alternate A, B, B, A.

## 24 December 2026: where the frame goes

**The "5.7 ms of render" was mostly waiting for the GPU.** Chrome trace, route knowledge, flat out: 6.5 ms a frame on the main thread, of which 4.1 ms is
`CommandBufferProxyImpl::WaitForToken`. A CPU profile books that wait under `writeBuffer` (45 %) and `writeTexture` (32 %), because those calls need transfer memory first.
(That route turned out to stand still, see below; the finding is about waiting and does not depend on it.)
Capped (the runs were set to 100 and 60 frames a second, but the clock gave about 47 to 55, see below) the wait is 0 and `render` costs 2.0 ms for 190 draws: about 10 microseconds a draw, not 20 to 25.
My first reading ("uploads cost 77 %") was wrong; the uploads themselves cost about 0.1 ms. `npm run perf` now measures the main thread in a capped stretch and prints the wait apart.

**GPU time of each pass** (timestamps in every pass; passes overlap on this GPU, so the cost of one is its end minus the end of the one before). Plants were missing in this run.

| ms a frame | start | bridge | knowledge |
|---|---|---|---|
| main pass, 4 samples | 3.73 | 4.17 | 4.42 |
| near shadow map, every frame | 0.91 | 0.76 | 3.31 |
| lake mirror, 907x536 | 1.48 | 1.60 | 0 |
| glow (9 passes) and film curve | 0.52 | 0.52 | 0.58 |
| middle shadow map, averaged | 0.00 | 0.01 | 0.15 |

**Switching parts off** (flat-out frame time, one or two rounds each; differences under 0.3 ms are noise):

| | start | bridge | knowledge |
|---|---|---|---|
| all | 6.72 | 5.88 | 6.43 |
| no sun shadows at all | 5.45 | 4.85 | 4.71 |
| no soft edge in the near map | 6.58 | 5.75 | 5.83 |
| no haze | 6.50 | 5.59 | 6.11 |

On knowledge, standing: ground 2.2 ms, towers 1.6 ms, 2 samples instead of 4 1.5 ms, pixel ratio 1.0 instead of 1.5 1.4 ms, glow 0.5 ms.

**Heap**: 533 MB after a collection (630 before), 436 MB of it typed arrays. Nearly all are copies of data that is already on the GPU: plants 131 MB of texture
sources (`Veg.d.col`, `impCol`, `dat`, `impDat`, `verts`), mesh geometry about 100 MB that has been drawn, ground lookup texture 17 to 34 MB, surface tiles 12.6 MB (needed by physics).

## Tried

| change | result | kept |
|---|---|---|
| Let go of the main-memory copy of static geometry 4 s after its upload (`Engine.lean`) | 87 and 113 MB let go during the proof pictures; start, air and bridge, day and night, equal within a control pair. A geometry that is disposed and drawn again gets no draw call and is named in `engine.lost`; tested by force, 0 GPU errors. | yes, d84c169 |
| Keep the still casters of the near shadow map in a map of their own, redrawn every 1.5 m | The pass fell from 3.12 to 1.02 ms at Knowledge City and from 1.23 to 1.06 at the start, pictures equal, but the frame did not get faster. Two runs by turns, mean ms: 7.06/7.10, 8.10/8.21, 6.93/7.07, then 6.96/6.96, 7.13/7.14, 8.18/8.20. Probably the pass overlaps the pixel work of the frame before; not tested. | no |
| Discard the 4-sample colour and depth after the resolve (`storeMultisampledColorBuffer`, `...DepthBuffer: false`; three.js stores them by default) | Two runs of A/B/B/A: 7.36/7.38, 6.92/6.69, 7.72/7.57 and 5.75/5.70, 6.04/6.08, 6.65/6.58 ms. The gain of the first run did not repeat. | no |

## Three faults in the measuring itself

1. **Route knowledge stood still** until 24 December 2026, 04:38 UTC: no road within 120 m of its start, and the tool said nothing. Every "ride" there before that is a standing view.
   The tool now stops with an error, prints the metres ridden, and starts on Knowledge City Road.
2. **Frames cannot be paced by skipping callbacks.** A flat-out headless Chrome that skips a frame falls back to 16.7 ms callbacks, so "at most 120" gave about 55 a second, and
   "missed 61 %" on every route was the clock. The browser's own display clock is 60 Hz. A timer on a fixed grid does reach 120 (empty page: median 8.3 ms, p99 10.0).
3. **The heap reading includes garbage.** At the start view 521 MB fell to 303 after a forced collection. The game makes about 0.5 MB of garbage a frame, most of it in `traffic/sim.ts` `think` (83 KB).

## Hitches: every frame over 33 ms, one 9 s ride per route (profiler on, machine load 37)

First use of a material is the cause of most, and most come in the first 1.2 s: bridge 94, 40 and 168 ms, hitec 54, 46 and 39, mindspace eleven, among them 501 ms (27 new materials in one
frame) and 314 ms right after it, outside JavaScript. No landmark was built and no reflection face drawn in any of them.
The plain `renderer.compileAsync(scene, camera)` prepared for the canvas and not for the 4-sample target of the scene pass; `src/core/warm.ts` replaced it.

## Far shadow map out of date after a jump (332343a)

The far map was drawn on arrival, before the plants' shadow list was filled, and then kept until the rider had gone 45 m. At the bridge 2,857 and 4,176 pixels were too bright against a
forced redraw. It is now drawn again when its casters change, looked at every 30 frames. Five stops: 0 pixels. A 12 s ride draws it as often as before (7 times in 83 m, 7 in 84 m).
The first version only counted the children of the scene and missed the trees, which are one mesh whose number of instances changes. Pictures taken right after a jump before this commit can
lack distant shade.

## Landmarks in pieces, and `Engine.prepare`

What is proven by counting (no timing): every mesh of near() and close() of all landmarks has the same hash with the old loader, the new one, and with the cable bridge, Cyber Towers,
knowledge-city-west and mindspace-south cut into pieces. After a landmark has come in, nothing is compiled for the picture any more; before, the rails of the bridge and the pictures of
Inorbit stopped a frame. The glass can show an old reflection after a jump while the rider stands still: the reflection cube is renewed after 12 m or 900 frames (`mats.ts`, mirrorStep).

## The "before" of 24 December, 15:44 to 15:53 (mains, machine load 2, 8, 19; three runs, medians; world of 12:12, loader c0527ce)

| flat out, 1512x893 at 1.5 | p50 | p95 | p99 | longest of each run | GPU | main thread | draws | triangles | heap kept / highest |
|---|---|---|---|---|---|---|---|---|---|
| start | 5.8 | 16.5 | 24.7 | 46, 69, **579** | 7.9 | 3.2 | 256 | 2.90 M | 368 / 704 MB |
| bridge | 5.0 | 14.3 | 21.8 | 26, **889**, 47 | 7.2 | 2.4 | 263 | 2.76 M | 384 / 680 MB |
| lake | 5.0 | 16.4 | 23.3 | 32, 40, 29 | 8.0 | 2.7 | 176 | 2.33 M | 394 / 935 MB |

Paced at 120 Hz the share of missed ticks was 3.9, 1.3 and 1.2 %; the clock alone misses 0 to 1.7. The two giant frames came in runs where "ready" took 6.9 s instead of 5.3 to 5.7 s: see "Cold start".
Battery and mains do not compare: the 7.3 ms (battery, load 28) and the 5.9 ms (mains, load 7) of noon are the same game.

## Flat-out p95 and p99 are not what a player sees

Flat out, the browser sends off two or three frames and then waits for the GPU, so the callbacks of the main thread come in bursts. Time stamps at the end of the pass that fills the canvas, on the
same ride from the start: callbacks p50 5.6, p95 16.6, p99 22.1 ms; finished pictures p50 7.3, p95 10.3, p99 11.6, one of 1,058 over 16.7 ms. An earlier claim of mine, p99 "18.9 to 21.1 before,
13.9 after", compared two tools and two power sources and proves nothing.

## The ten longest frames of the ride start, Inorbit, bridge (mains, load 4, flat out)

0 to 600 m: 35, 26, 26, 25 ms and six of 24; 560 to 1,200 m: 36, 30, 29, 29 and six of 27 to 28. In every one the main thread waited for the GPU, inside `writeBuffer`, `setPipeline` or the draw of a shadow map. No new material,
one ground tile (1 MB) in one of them, one block of buildings in another, no garbage collection. So with warm shaders there is no hitch left to remove on this ride; what is left is GPU load. A profile cannot say more
than that the wait was for the GPU.

## Cold start: what a first visitor meets

No shader is compiled yet, neither by the browser nor by macOS. Tested with a fresh profile and one number in every shader changed by a millionth; no cache was deleted.

| start, mains, one ride each | ready | longest frames after it |
|---|---|---|
| warm | 6.8, 6.4 s | 55, 53 ms |
| cold | 26.9, 26.3 s | 1505, 714, 514 and 1484, 839, 682 ms |
| cold, the finished build of 15:47 | 26.7 s, 21.4 of it one frozen first frame | not measured |
| cold, all pipelines beside each other | 15.9, 17.6 s | 62, 62 ms |
| cold, first view first, the rest after ready (load 58) | 12.6, 14.9 s | 63, 63 ms |

- 113 pipelines, 95 of them made at once in the first frame, one after another. Such a call returns immediately, but the GPU process does nothing else until it is done, and the picture stops a little later.
- Each costs 0.06 to 0.82 s by itself, 36.6 s in sequence, 6.8 s side by side, 10.0 s four at a time (load 34). Picture 63 pipelines and 23.6 s, lake mirror 21 and 8.5 s, sun shadows 14 and 2.7 s, the rest sky and screen.
- The main thread idles 2.0 to 2.3 s while the systems load and 0.6 to 0.8 s during the tiles, and nothing is compiled in the first 6 s.
- The frame of 53 to 63 ms at 0.78 s after ready, warm or cold, was the end of the loading screen's map worker: with `terminate()` made to do nothing it was gone, with the cover left in the page it was not.
- What is put off shows: grass and overhead cables came 4 to 5 s after ready, and at 5.5 s two building blocks were missing for 0.3 to 0.4 s, because their fading material was first made when the fade began.
- Dropped: one material for the far buildings and their fading twins. It would save about 0.3 s once and put a discard into every far building for good.

## Tried since noon and dropped

| change | result |
|---|---|
| Keep pipelines of a landmark that has gone | Mindspace, mains: 102 and 140 ms without, 136 and 139 with |
| Shadow and mirror pipelines beside the ride, with a warm cache | no gain; with a cold one it is the remedy above |
| Shadow maps turn with the sun in steps of an angle | trades crawling edges for flicker |
| Far shadow map redrawn faster while the clock is skipped | no gain, 4.5 times the redraws |

## Cold start, second round (24 December, 20:42 to 21:40, mains, machine load 4 to 24)

What it does now: all pipelines are asked for together, and the loading screen waits for everything solid and its shadow; grass, cables and what is only in the lake's mirror follow in the ride.
`?beside=0` is the old way.

| "ready" in s, by turns in both orders | old way | beside |
|---|---|---|
| start | 25.7, 25.2, 25.0 | 13.4, 12.9, 13.7 |
| bridge | 27.6, 26.0, 24.8 | 13.3, 13.3, 15.2 |

The last of each is with the picture boards of landmarks behind the loading screen too. Longest frame after "ready": beside 32 ms at the start and 43 ms on the bridge in that state;
old way 480 to 744 ms and more: until 21:45 the tool ended a ride in the middle of a stop and did not count it, and at load 45 one callback of the old way took 3.5 s right after "ready".

- **The cold test itself was wrong until 20:52.** It changed one number in every shader by 1 to 10 millionths. A shader counts with 32-bit numbers, which have only about a hundred values in that
  range, so after two dozen runs some "cold" starts met shaders of an earlier one: the bridge read 9.3 s where 25 to 28 is right. Now three numbers change, each by its own amount.
- **Shadows were late in every trial before 17:00**, up to 9.7 s, and I had not reported it: a shadow map has an empty list of colour textures, not none, and my rule took that for "not in the picture".
- Small shadow casters were never compiled ahead: the key for "one of every kind" left out where an attribute lies in a shared buffer. Riders first appear in the last frame before "ready".
- The stop of 70 to 80 ms at the first picture on the bridge was **not** the put-off pipelines (beginning them one by one changed nothing: 78 and 76 ms). A profile showed work done once: where people walk
  (28 to 37 ms) and the picture boards of a landmark (16 ms and 10 ms of upload). Behind the loading screen it is gone: 39 and 36 ms.
- That waiting cost 0.7 s on a warm start, where nothing needs it. So a browser that knows the shaders gets 0.4 s of play without drawing instead. Warm, two rides each: share of missed ticks start 8.0 and 7.5 %
  the old way, 7.3 and 9.0 beside; bridge 7.2 and 7.4 against 6.4 and 6.5; longest frame 45, 37 against 34, 43 and 91, 108 against 43, 52 ms.
- "systems" took 20 s in the afternoon only because the machine was busy (load 42 to 145); at load 4 to 16 it is 3.4 to 4.0 s either way.
- No list of missing shaders shows what has not been *built* yet. Pictures held exactly at "ready" did: a sign, a wall and a railing within 60 m came in during the next 5 s, the old way also the hedges and
  the real trees. Landmarks within 60 m are now built first and waited for.
- That change made the glass beside the bridge black at "ready" for one version: what glass mirrors is drawn once behind the loading screen, before its own shader was there. It now waits. And a name pattern
  with "cable" in it, meant for the overhead wires, let parts of the cable bridge come late; now a list of whole names. Bridge, "ready" against 5 s later: 35.9 % of the picture the old way, then 3.7, 1.2 and
  0.0 % (largest difference 6 of 255). At the start 6.5 %, looked at: people changing places (the old way too), grass, a facade far away.
- **The tool had a second hole until 22:10**: time stamps give the time between pictures, so the stop between "ready" and the first finished picture was in no number. It showed because rides the old way were
  56 to 73 m long instead of 84. "Longest" now counts from "ready"; every value for it above this line is a lower limit, for both ways. What it is on a cold start beside is not measured yet with this tool.
- Warm, bridge, two pairs by turns (beside, old, old, beside), 22:12, load 14 to 19, one state of the world, `beside=1` on by default since: missed ticks 5.9, 6.0 against 12.2, 9.7 %; longest 33, 57 against
  281, 275 ms, both at the first picture; p99 21.8, 18.2 against 27.8, 30.7; "ready" 7.8, 11.5 against 6.9, 5.9 s (the last ride beside had to make 24 shaders anew). One pair at the start, 21:59: missed 5.0 and 5.0 %.
- A single bridge ride beside at 22:00 missed 16.4 % (old way 9.4 %); not seen again in the two pairs above. Cause unknown; buildings were being baked at that time.
- **The cold run with the corrected tool** (24 December, 22:30, load 16 and 17): "ready" 17.4 s at the start and 16.2 s on the bridge; first finished picture 57 and 40 ms after "ready", nothing later than that,
  85 and 84 m ridden of 84, nothing missing in the list. So the goal of 50 ms is missed by 7 ms at the start, once, at the first picture. 102 and 104 pipelines.
- **A second visit is fast as long as no shader has changed.** The same visitor three times (bridge, 24 December, late evening): from "asked" to "compiled" 21.9 s, then 1.0 and 1.1 s. All other times of that run
  are worthless, the machine was slow ("asked" after 12 to 15 s instead of 7). It fits the warm start of 11.5 s at 22:13: src/sky/dome.ts, whose fog is in every shader of the picture, had been saved 16 s before.
- **Dropped:** the ride by stretches of 25 m and the start picture of the same evening (38 % missed, GPU 16 to 24 ms, 7.6 % of the picture different). A facade shader was broken in the tree at that time
  (`dFdx is not defined`, src/build/facade.ts), so they say nothing. To be repeated.
- My slip: for about a minute at 22:24 src/core/main.ts had a name twice and no page could start. Since then changes to shared files are written into a copy, checked, and moved in.

## Without a browser (25 December, on battery)

**Sixteen new landmarks.** Counted offline: every place built in node by its own code, every street walked in steps of 15 m (37,050 points). The new ones are guessed as the buildings in the owner's pictures, each at the
ceilings of src/landmarks/README.md (45k near, 25k close, 3 and 3 draws).

| landmarks alone, triangles / draws / buffers in detail | today | 16 more | 16 more with `?lmplan=1` |
|---|---|---|---|
| start | 399k / 53 / 22 MB | 699k / 81 / 38 MB | 433k / 70 / 21 MB |
| Main Road at Mindspace | 256k / 50 / 13 MB | 388k / 70 / 18 MB | 388k / 70 / 18 MB |
| worst point of all streets with 16 more, (-274, 473) | 301k / 47 / 16 MB | 878k / 90 / 49 MB | 422k / 69 / 21 MB |

- The budget is 400k and 60 draws. It is used up at the start today. With sixteen more it would be broken at 9.6 % of all points and everywhere on the first 1.2 km from the start.
- Building a place for the first time takes 3 to 4 times as long as when the code is warm: 20 to 82 ms for the large ones. Today each place that comes in works 2 ms a frame **of its own**, so several at once add up;
  after a jump that would be up to 14. One single piece is too long: the first of Mindspace south's close parts ("12A path 0"), 10 to 13 ms; the next longest are at 5 ms.
- `?lmplan=1` (src/landmarks/plan.ts, off until it has been looked at): one place at a time, what the rider sees best first, a limit on all triangles together, each mesh uploaded in a frame of its own. For today's 29 places
  the limit changes nothing at any point. With 16 more it holds something back at 8.3 % of the points: in half of them the nearest is over 318 m away, in one of ten under 186 m, never under 60 m.
  tests/landmark-plan.test.ts rides 260 km at 14 and 25 m/s: at most 470k triangles, nothing comes back within 5 s of having gone.
- Tried and dropped: always in detail within 130 m (591k round RMZ Spire, at 90 m still 483k); ranking by size over distance squared alone (large towers at 100 m pushed out a foot bridge at 70 m); without a rest
  after giving way, places at the limit came and went 27 times in 74 rides.
- Not known: what 300k triangles cost the GPU here, and how a place looks when it changes from massing to detail at 200 m instead of 450. Draws are not limited: the massings of 40 places are 40 draws. One mesh for all
  massings would make about 3 of them (they share material and layout); not begun.

**The most expensive pipelines**, each built by itself, ms (24 December, 21:58, before `cloth=1` became the default; 36.2 s in all for 108): facade 814, facade-fade 756, ground 676, ground-deck 639, props 606 and 603,
people-far 574, cable-bridge paint 568, props-cut 562 and 560. By kind: picture 23.6 s, lake mirror 9.3, shadows 2.3, screen 1.1.
- Made twice for no reason of the picture: props and props-cut (each draw reads another column of one shared buffer, and every offset is a pipeline of its own), five transparent two-sided materials (three.js draws back
  faces first, with two draws as well), city-solid (the cranes on the towers are the only instanced mesh with it; again in the mirror).
- Seven materials are only for cross-fades, 3.6 s: nothing fades behind the loading screen.
- `?few=1` (off until it has been looked at) takes on the first two and lets the cross-fades come after "ready". Expected from the list: 7 to 8 pipelines fewer, and about 5.5 s of building less before "ready", which at the
  3.7 at a time seen until now would be about 1.5 s of waiting. Expected, not measured.
- Left alone: ground and ground-deck are two shaders on purpose (what one never shows is left out of it, for the GPU).

**Landmarks: 400k kept, with two rules above the limit** (25 December, counted in node, not in the game; not in src yet). 51 places: the 31 that have a model today, and 20 of the owner's places still without one, at the
ceilings (45k near, 25k close), centres and radii from the outlines (guess: which buildings each takes over). The rules: no plain massing within 120 m; none turns from massing to detail or back in the picture within 150 m.
- Rides through all streets (74 rides, 93 km at 14 m/s and 167 km at 25 m/s, one place built at a time, a machine twice as slow): both rules hold, but for one place in 260 km that comes at 138 m (iLabs, at 25 m/s).
- What cannot be kept under 400k is one area, the crossing beside RMZ Spire (17.4330 to 17.4340, 78.3845 to 78.3855): up to 517k at 14 m/s and 539k at 25; over 400k in 0.8 and 0.7 % of the time. The 120 m rule alone makes 455k
  at (177, 449): Mindspace south 70k, Vega 45k, ITC Kohenur 45k, Knowledge City west 44k and east 43k, Inorbit 39k, Spire and Abhra 31k, tube bridge 24k, Tech Park 23k and its data centre 14k.
- With 470k the peaks are the same (the rules make them), but the rides are over 400k for 20 % of the time.
- Close parts still come in the picture at the distance their builder chose, 100 to 163 times in those rides. The rule is read as massing against detail; close parts are not held to it.
- First try, dropped: a place that had just been built had a narrower right to stay than the one that called for it, and up to 175 places came and went within 5 s. Now 13 and 38, still to be looked at.
- Trial and scripts: .run/perf-lm/ (plan2.ts, ride2.ts, floor.ts; git-ignored). src/landmarks/plan.ts is still the older plan with 470k and without the rules.

**Landmarks: the plan is in the game, 400k, on by default** (25 December, 12:35, counted in node on battery: no frame time and no picture yet). `?lmplan=0` is the way back, `?lmplan=470` another limit. 70 places.

| rides, 93 km at 14 m/s | triangles p50 / p95 / most | over 400k | draws p50 / p95 / most | builds a second |
|---|---|---|---|---|
| without a plan (`lmplan=0`) | 150k / 714k / 976k | 26.9 % of the time | 122 / 138 / 149 | 0.06, up to 3 places at once |
| new, 400k | 150k / 391k / 459k | 0.8 % | 8 / 30 / 38 | 0.06, one at a time |

- At noon, with 46 places: without 123k / 586k / 788k; the plan of the morning (470k, no rules) 434k / 469k, a massing in the picture as near as 67 m; new 375k / 418k; new with 470k 432k / 473k and over 400k for 14 % of the time.
- At the start 762k and 141 draws become 369k and 27; Knowledge City Road 763k / 142 and 367k / 28; beside RMZ Spire 843k / 145 and 370k / 32. All draws are counted, also those behind the camera, which `lmplan=0` does not send.
- What made 400k possible: the rules count metres from the 16 m squares that a massing covers, no longer from the circle round the site. The circles of large sites lie over each other and over the roads; counted from them
  the rules alone needed 516k beside RMZ Spire, counted from the buildings 395k at most (46 places).
- Both rules hold in 260 km at 14 and 25 m/s: nothing turns from massing to detail or back in the picture within 150 m, and what is within 20 m is complete. The rule goes above a place's own shorter `reach`.
- **Not kept:** 400k at a few crossings, where the rules alone ask for more (0.28 % of all points, 0.7 % of the riding time): 456k on Knowledge City Road beside the start, 443k between Vega and the tube bridge, 434k on Mindspace's
  main road, 415k beside Inorbit; 471k at most while riding at 25 m/s. Mindspace south (69k), Mindspace (59k) and Knowledge City (56k) are over their own 45k; Bhooja has 91k.
- The price: at 10.4 % of all points something in the picture stays a massing although it is within its reach, the nearest at 170 m, in half of those points over 301 m. Places that go and come back within 5 s: 16 in 93 km, 39 in
  167 km, all beyond 150 m or outside the picture; each is a build of 2 ms a frame. Outside the picture counts half: at 0.3 it was 46, and one place came in late.
- `massing.ts`: the massings of all places in one mesh per material, 3 draws (the cable bridge paints its own and stays apart). A place in detail has its triangles there folded to nothing, some 36 KB sent when it changes.
  The price: all 109k triangles of the massings go through the vertex stage in every pass, also those behind the camera. To be timed.
- Behind the loading screen the landmarks' own work fell from 1.4 s to 0.4 s in node (47 places), and the screen now waits for everything within 150 m, not only 60.
- Dropped: seconds in hand counted from the speed alone (585k at 25 m/s; now from how fast the rider nears the place); keeping by rule for 6 s what has left the picture; margins only for what is in the picture (a gate came at 149 m
  after a turn).
- Caught while reading three.js: an index marked DynamicDrawUsage is sent again whole in every pass, 0.9 MB each time. It is a plain one with a version instead; the test holds that now.
- On phones (quality 0 and 1) the rules need up to about 450k against limits of 150k and 260k, which are guesses.

## 25 December 2026, light and surfaces (start, 1512x893 at pixel ratio 1.5, quality 2, on battery, one ride each way, new look first)
Old look: `?ao=0&soft=0&shade=0&cut=fabric`. New parts: light from around by direction (`core/around.ts`), soft shadow edges, matt cloth and hair (`people/fabric.ts`), patch under the bike, contact shading (`core/ao.ts`).

| all new parts, with contact shading | gpu ms new / old | flat ms new / old | p50 ms new / old |
|---|---|---|---|
| full form, six steps | 11.85 / 9.31 | 8.61 / 8.37 | 9.27 / 8.69 |
| cheaper form | 16.67 / 8.75 | 9.83 / 9.21 | 15.11 / 8.54 |
| cheaper form, same build again | 9.06 / 9.52 | 8.42 / 7.89 | 9.12 / 8.67 |

- The second ride is doubtful: its main thread was slower too (traffic 0.59 against 0.40 ms). In the third the old look had the slower main thread. The runs scatter more than the 0.6 ms allowed.
- Contact shading was not shown to fit, so it is off at quality 1 and 2 (`?ao=1`), on at 3, which nobody gets by itself and whose frame time was not measured.
- **Not measured: the default as committed (all parts without contact shading).** The third run was meant for it, but the build before it had failed and the server still showed the older copy.
- Look at the build's answer before a run: a failed build leaves the old copy in place without a word.

## 25 December 2026, 12:47 to 13:07: where triangles and uploads go (quality 2, on battery, builders at work); nothing on by default
Counted in the page (`.run/perf-final/who.mjs`, `up.mjs`, git-ignored; counts hold, their times do not, they ran in a gpu slot):
- A picture at the start: main 1156k triangles, near shadow map 395k in every frame, middle map 159k on average (every third frame), glass reflection 25k. At hitec 982k, 413k, 197k. Largest: massings of all places 115k in the
  main pass, plants in the near map 79k at the start and 234k at hitec, whole landmark sites in the near map (Mindspace south 66k, Knowledge City 51k and west 39k, Tech Park 33k).
- Uploads: 2.4 MB of buffers in every frame (budget 2 MB): props 1.0, props' shadow list 0.38, grass 0.25, plants 0.22, far plants 0.19, plants' shadow list 0.17, cables 0.15. three.js sends a buffer marked DynamicDrawUsage whole
  in every pass, changed or not. Long frames often stand in `writeBuffer` (up to 15 ms), which is also where waiting for the GPU shows, so that alone proves nothing.
- Trials: `?once=1` (core/engine.ts) sends such a buffer only when its version has risen; `?veg=cull` leaves plants out of the near map that it cannot see (node count: 90k to 44k at the start, 240k to 96k at the bridge).

| start, 5 s, one ride each, both trials together | p50 | p95 | p99 | longest | flat | gpu | triangles, most |
|---|---|---|---|---|---|---|---|
| with | 8.15 | 9.48 | 23.7 | 37.9 | 7.79 | 7.60 | 2.95 M |
| without | 8.35 | 10.0 | 20.9 | 31.3 | 7.55 | 7.59 | 2.99 M |

- So no gain beyond the noise, p99 rather worse, and no pictures were taken: both stay off. Not measured: hitec (234k plants in the near map, where `cull` should count most), knowledge, bridge, and each trial by itself.
- Measured again 25 December, 13:17; **both stay off**, as lit spots at dusk differ and the cause is not found. One ride of 4 s each, battery, machine load 17:

| both trials together | p50 | p95 | p99 | longest | missed % | gpu | render on the main thread |
|---|---|---|---|---|---|---|---|
| start, without | 8.37 | 10.41 | 17.1 | 31.8 | 3.29 | 8.43 | 2.74 |
| start, with | 8.40 | 11.01 | 15.1 | 24.7 | 2.52 | 7.85 | 2.11 |
| hitec, without | 8.93 | 12.21 | 17.7 | 40.1 | 5.42 | 8.09 | 2.04 |
| hitec, with | 8.94 | 10.43 | 14.3 | 36.7 | 1.68 | 8.29 | 1.52 |

- One ride each, and the earlier run at the start had p99 the other way round, so the gain in p99 is not proven; the time in render is lower both times. The goal, p99 below 12, is not reached.
- Pictures (start, hitec, Bhooja at 16:24, hitec 17:30, Bhooja 18:36, one page without reload, traffic and people off), mean difference of 255 with both flags, in brackets between two pictures without: 0.01 (0.07), 3.9 (5.9), 0.2 (2.1),
  6.0 (3.0), 1.7 (0.5). So at 17:30 and at dusk it is more than between the two without. The difference pictures of these two show it on leaves and grass (wind), none on the shaded ground, and at dusk on a few small lit spots: the mean of
  seven such spots lies at most 8.8 outside the two without flags (4 allowed). Looked at side by side: Bhooja 16:24 and hitec 17:30, nothing missing; the others by numbers only.
- Not pictured: things knocked over, grass at a rolling wheel, plants coming in during a ride. For them only the code was read: the writers found set `needsUpdate`.
- A box test instead of three.js' sphere for casters: 240k to 227k in the near map at the start, 156k to 103k at hitec. Not built.
- **Open: tests/landmark-plan.test.ts fails** (489k standing at 17.4349,78.3834, 505k riding, allowed 480k). Tried in a copy: shorter head start, none for what is out of the picture, giving way above 470k. All reach 466k standing and
  most 466k at 14 m/s, but at 25 m/s places then turn to detail in the picture at 125 to 149 m, against the 150 m rule. plan.ts is unchanged. The cause is there: Mindspace south has 69k and Knowledge City 56k against a share of 45k.

## 28 December 2026, 18:50 to 19:50: players with weak computers (on battery, other programs of the owner and six other builders at work)
**Read this first.** Other programs used 0.1 to 8 cores while this ran, written down beside every run. Thrown away as frame times: all 7 of the first baseline (1.5 to 6 cores), the 4 bridge rides (6 to 8 cores), 7 rides of the
slow-machine stand-in whose load was wrong, 5 rides under 20 % battery (below): 23 of 51 rides. The rides kept had 0.1 to 2 cores beside them, some 3 to 5 while the page loaded, so they are not from a quiet machine either. Counts, bytes and the clocks of the chip hold. **No real integrated graphics, no Windows, no phone was measured.** "Slower chip" below is a stand-in on this M4: extra work on the chip, set to what
a chip 5 or 10 times slower would need for as many triangles and pixels. It says how the choice behaves, not how many pictures a real laptop shows.

What a picture costs (start and hitec, 1512x893 at 1.5; chip in ms by its own clock, at 0.9 / 1.5 / 2.5 pixels to a CSS pixel):

| | chip | at 0.9 / 1.5 / 2.5 | main pass, thousand triangles | near map, every frame | middle map, mean | buffers sent |
|---|---|---|---|---|---|---|
| start, quality 2 | 9.8 | 6.2 / 9.9 / 16.3 | 1152 in 119 draws | 369 | 141 | 2475 kB, 354 calls |
| start, 1 | 7.2 | 5.9 / 8.6 / 15.5 | 993 | 366 | 142 | 2149 kB |
| start, 0 | 4.4 | 4.1 / 5.6 / 10.2 | 899 | 346 | 135 | 1913 kB |
| hitec, 2 | 10.2 | 7.7 / 10.2 / 18.3 | 1001 | 418 | 186 | 2503 kB, 319 calls |
| hitec, 1 | 8.0 | 6.2 / 7.6 / 10.4 | 786 | 335 | 121 | 2162 kB |
| hitec, 0 | 4.8 | 3.7 / 5.6 / 11.0 | 629 | 231 | 85 | 1919 kB |
| bridge, 2, with the changes below, quiet | 6.8 | - | 1074 in 137 draws | 280 | 151 | 43 kB, 249 calls |
| knowledge, 2, with the changes below, quiet | 7.5 | - | 1040 in 113 draws | 277 | 119 | 33 kB, 256 calls |

- About half of the chip's time does not depend on the pixels. The old automatic choice could only take pixels (down to 0.6), which saves a quarter to a third; the level saves as much again.
- The main thread needs 2.6 to 4.3 ms, 70 % of it in three.js' render; traffic 0.25 to 0.6, people 0.1 to 0.27. New garbage 270 to 680 kB a frame.

**Kept, 1: buffers are sent only when something in them has changed** (`once()` in core/engine.ts; `?once=0` is the way before). three.js sent every changing buffer whole in every pass, and every array of numbers of a shader for every draw.
**Kept, 2: the near shadow map gets only the plants it can see** (`?veg=whole` is the way before).

| both, hitec, quality 2, main thread made 4 times slower, 3 pairs in turn, other programs 1.1 to 2 cores | before | after |
|---|---|---|
| frame, no waiting for the screen, median of three | 15.16 (15.10 to 16.00) | 12.40 (12.34 to 12.84) |
| p95 / p99 / longest | 17.8 / 21.0 / 23.1 | 15.2 / 17.2 / 19.1 |
| render on the main thread | 9.28 | 7.30 |
| sent to the chip in a frame | 2299 kB in 307 calls | 51 kB in 233 calls |
| triangles in the near map | 402k | 268k (bridge 372k to 285k) |

- At full speed of the main thread it is 0.3 to 0.4 ms less in render (bridge, 2 pairs, noisy) and no gain in the frame that could be told from noise: this helps slow processors, not slow chips. The chip's time for the near map did not fall
  measurably (1.6 to 1.9 ms both ways) with a third fewer triangles.
- Why these are on now, after "both stay off" on 25 December: checked instead of guessed. For every draw of rides at start, hitec, bridge and knowledge (16:24, 17:30, 18:36, 21:00; 6500 to 8300 draws each) the buffer was compared with what was
  last sent: no difference. Buffers read back from the chip: no difference. Near and middle shadow map read back with and without the cull: no texel of 4 million differs, standing. In the ride no caster is missing; the list is renewed after
  5 m (before: 8 m), so small shrubs and the finer form of a tree arrive a little earlier than before. The same frozen moment old, new, old again, at start, hitec, bridge and Bhooja, 16:24, 17:30, 18:36 and 21:00: 0 pixels differ by more
  than 4 of 255, the largest difference is 1, as between the two old ones. The lit spots of 25 December were most likely lamps that change with time (not proven): then the pages were not frozen.

**Kept, 3: the automatic quality** (core/quality.ts, core/main.ts). Before, every computer with 8 threads began at High with 1.5 times its screen's pixels, and only pixels gave way, 8 % at a time, never the level. Frames over 250 ms were not counted.

| stand-in, 1920x950 at 1 | before | after |
|---|---|---|
| chip 5 times slower | 60 ms at first, 32 to 34 after 10 s and for good | 17 after 3.3 s (level 0, the screen's own pixels) |
| chip 10 times slower | 80 to 110 ms for all 12 s | 17 after 5 s (level 0, 0.74 pixels to one of the screen) |
| 5 times slower, says "Iris Xe" | as above | starts at Medium with the screen's own pixels: 30 in the first second, 17 after 2 s |
| 5 times slower, says "UHD 620" | as above | starts at Low: 16.7 from the first second |
| main thread 6 times slower | 23 to 25 after 3 s, 36 at the end, level 2, pixels gone to 0.6 for nothing | 17 to 19 after 5 s (level 0, 0.87) |
| this M4, 1512x893 at 2 | level 2, 1.5 | level 2, 1.5, unchanged |

- These times are from the build before the last rule (bursts of long frames, below). The last build was run only with the battery under 20 %, when every page on this Mac went to an even 33.3 ms, most likely the browser's energy saver. Its
  frame times say nothing, its choices do: this M4 stayed at level 2 and 1.5 for all 6 s at 33 ms; the chip 5 times slower was at level 0 after 3.2 s; the main thread 6 times slower was at level 0 after 3.1 s but stayed at 35 to 40 ms.
- Not proven: that a second visit begins at the level the first one ended with (the entry is written, the start from it is only tested in node). And a slow machine whose load our clocks do not see (the browser's own drawing, another program on
  the chip) can look like a browser held at 30 and would then be left alone. Better: try the lightest picture once and see whether the beat changes. Not built.
- WebGL2 (`?gl=1`), start and bridge, 16:24 and 18:36: no pixel differs by more than 1 between new and old (the first picture of the run was still settling, against the second old one). Its frame times were not measured.
- How it goes down: the pixels beyond the screen's own first (a screen of 1 pixel to a CSS pixel was drawn 2.25 times over), then the level (reach, people, vehicles, middle and far shadow map half as often, no mirror in the lake, at level
  0 no glow; nothing that needs a new shader), then more pixels. Both at once above 45 ms. A slow main thread: only the level. Up again after 20 calm seconds, each time that fails three times later. Settles, no swinging (tests/quality-chip.test.ts).
- A browser that shows 30 a second by itself (energy saver) is told from a slow machine by the clocks of chip and processor and the even beat; without these clocks everything is tried once and given back.
- A burst of long frames while streets arrive does not count (a test found that the first version put a fast machine to level 0 that way).
- The start: the name of the chip (integrated: Medium; old or tiny: Low; unknown, strong, Apple: as before). **Which chip belongs where is a judgement by class, not measured.** What the ride found out is kept for 3 days in the browser.
- A level picked in the menu stays, only the pixels give way; it now counts from the start, so Low also has no smoothing of edges and two small shadow maps, which it never had on a computer. The menu has Auto there too.
- Without a graphics chip (SwiftShader, llvmpipe, Microsoft Basic Render) a line says that hardware acceleration has to be switched on.
- The price: at Low the edges are not smoothed; far glass towers show dotted lines where there are thin bars (looked at at the start, 17:36). Stepping down in the ride keeps the smoothing. Looked at in the ride at 2, 1, 0 and back at 2 at the start (17:36), at 2 and 0 at hitec (18:36): no holes, no errors in the page.

**Tried and dropped**
- Shorter reach of plants at level 0 (`veg=cut`): 3.59 to 3.45 ms at the start, 3.18 to 3.09 at hitec on the chip: within the noise, and it shows.
- Leaving out pieces of landmarks and towers that the near shadow map cannot see: possible are 294k to 48k triangles at the start, 177k to 29k at hitec (pieces of 512; as one run 121k and 54k). Not built: a third fewer triangles there did not
  shorten the chip's time measurably, see above, and three.js needs several draws for it.
- Render bundles, a depth pass first, another order of drawing: not tried. There are 120 main draws, the order is by hand already, and the main thread's time is now in small pieces (largest: writeTexture 0.6 of 11 ms at 4 times slower).

**For the owner to decide**
- Two or no samples a pixel (edges rougher) for integrated chips at Medium; a new shader for every material, so only from the start of a visit.
- The middle shadow map every sixth frame for everybody: up to 90k fewer triangles a frame at hitec; shadows of moving things beyond 26 m then jump more.
- "Very high" picked in the menu still has the small shadow map and no contact shading until the next start.
- The name of the chip and the level in the counter's reports: only that would show what real players have.


## 28 December 2026: the start, downloads, shaders, second visits and memory (finished builds, on battery 75 to 25 %, other work on the machine)
Players say it runs badly. This part is about everything but the steady frame time. Every visit is a new browser with an empty shader cache against a server that holds the line to a speed (HTTP/2, `_headers` and ETag obeyed).
Profiles, all of them imitations on the M4 (**no real phone and no real weak computer was measured**; the GPU is the M4's in all of them): strong 50 Mbit/s, 30 ms; weak 1366x768, 4 cores, processor slowed 6 times, 20 Mbit/s, 60 ms;
phone 412x915, processor slowed 4 times, 12 Mbit/s, 80 ms; "gl" is WebGL 2. Counts and sizes hold on a busy machine, times do not.

| before (db04809), one visit each | requests / MB until ready | after 60 s | shaders until ready / in all | textures + buffers + renderbuffers, MB | heap + arrays after GC, MB |
|---|---|---|---|---|---|
| strong, WebGPU, quality 2 | 409 / 40.1 | 429 / 42.6 (after 8 s) | 90 / 110 | 872 + 107 + 0 | 109 + 292 |
| weak, WebGPU, quality 1 | 361 / 38.2 | 439 / 41.4 | 85 / 90 | 634 + 107 + 0 | 110 + 240 |
| weak, WebGL 2, quality 1 | 319 / 36.3 | 439 / 41.4 | 80 / 84 | 608 + 110 + 263 | 110 + 340 |
| phone, WebGPU, quality 0 | 315 / 27.0 | 343 / 30.0 | 79 / 84 | 246 + 87 + 0 | 106 + 237 |
| phone, WebGL 2, quality 0 | 313 / 27.0 | 334 / 30.2 | 75 / 78 | 244 + 87 + 28 | 108 + 311 |

### Kept
- **Large tables travel sorted by column** (`core/pack.ts`, `tools/pack-codec.mjs`, in `pack-dist`): neighbours in a column resemble each other, so the same gzip finds more. roads.json 983 to 330 kB, height 2105 to 704, buildings/all 810 to 410,
  people-mesh 1881 to 1500, people-anim 1597 to 1062, ground tiles 19.1 to 13.2 MB for the whole city, paint 4.6 to 2.6. Each file is unpacked again by the tool and compared. Until ready: strong 39.9 to 34.9 MB, weak WebGL 36.2 to 33.8, phone 27.0 to 23.2.
- **Second visit:** the live site sends `max-age=0, must-revalidate` for everything, so each of some 310 files is asked for again. Now `public/_headers` with a hash in the name or `?v=` in the address (`core/dated.ts`): phone, second visit, 314 requests to 12.
  Whoever fetches from `world/` or the folders of `assets/` named there must use `dated()`; tests/dated.test.ts looks for those who do not. Not proven on the live server: `curl -I` after publishing.
- **Bug found on the way:** citymap.worker.ts read the zipped plants file as if it were plain, so finished builds had no trees in that map (960,953 of 21.7 million numbers differ). It is read only with the trial `?glass=map`, off by default: **players saw no difference**, and the title of commit 57025f0 says too much.
- **WebGL 2 links its shaders beside the game** (`KHR_parallel_shader_compile`, polled). Before, the page stood still in `getProgramParameter`: 12.3 s in one visit, 1.5 to 2.0 s in four with the change.
- **The wait for ten calm pictures** before the ride compared each with 20 ms, which a slow computer never reaches: it ran into the limit of 8 s (8.0 to 8.1 s in both visits of the old build). Now it compares with the machine's own shortest picture: 2.3 to 3.7 s in three visits, WebGPU, processor slowed 6 times. Strong and phone: no change (about 1 s). The title of commit 1231653 (up to 7 s) says too much.
- **Fewer shaders before the ride:** cross-fades, blood, fire, splinters and the bridge's lamps are made after it begins; street furniture has a buffer for each draw instead of offsets into one, which was a pipeline for each. 79 to 68 (phone), 90 to 79 (strong), 85 to 70 (weak). WebGPU only: on WebGL 2 the start was no shorter and the first three seconds had some 730 ms of long pictures instead of 350 (one and two visits), so there they are made before the ride.
  `?few=0` is the old way. `onePass` (transparent and two-sided drawn once) stays a trial behind `?few=1`: it can change the picture. The goal of 70 is reached on phones only.
- **`claims()` once** instead of once for the towers and once for the buildings, cells numbered instead of named: 190 to 80 ms in node, same result for all 35 + 44 landmarks.
- **`Net.trim`**: a junction whose roads have not changed is not measured a second time, and `Math.hypot` only where it can matter: whole network 295 to 190 ms in node, all 46 fields the same.
- **Copies let go on WebGL 2 and on computers too** (`lean`, `shed`): arrays after GC, weak WebGL 2 318 to 241 MB, strong 294 to 277.

Pictures (start, hitec, bridge at 16:24 and 20:30, traffic and people off, 1512x893, base against new, WebGPU and WebGL 2 each): largest difference in any of the twelve 1 of 255, the same as between two runs of the base. Looked at in full size: start 16:24 and hitec
20:30 (new), and the start with traffic on WebGL 2 after four changes of quality; the others by numbers only. The build pictured (d3) is older than the last commits: `claims`, `Net.trim` and the return on WebGL 2 were not pictured; the first two give equal numbers in node.
**The last change on WebGL 2 (58cb674) has never run in a browser**, only types and build were checked; its parts ran in earlier builds, not together. After jumps and four changes of quality nothing was missing (`engine.lost` empty), both backends.

### Tried and dropped
- Brotli instead of gzip: Cloudflare does not compress .bin, .glb or .gz, and its own brotli on JSON is no smaller than gzip (roads 1025 kB against 984). Brotli 11 made beforehand: roads 656 kB, still twice the column form.
- meshopt for the ground: 1.03 against 1.13 MB on a sample, not worth a decoder in each worker. props.bin, plants_all.bin, models.bin and small JSON files gain nothing by columns.
- Not done: sky/noise.bin travels unpacked (524 kB, about 430 possible); blocks.bin.

### Where the start still goes (trace, readable build, processor slowed)
- Weak WebGPU: ready at 20.7 s, main thread busy 16.7 s. The largest piece is one task of 3.7 s, the first picture (three.js builds and analyses the node materials). Phone: 10.4 of 17.7 s, first picture 1.9 s. After that nothing is above 5 %.
- **WebGL 2 still waits 5 to 8 s after its shaders are "ready".** One shader is asked for only by the first picture behind the loading screen, and the others wait 4.6 to 4.9 s for it. Which one was not found out (the run was cancelled for the battery). Asked for with the others it would link beside them: the best next step.

### Times: what is and what is not proven
Wanted were three alternating pairs; the battery and the queue did not allow it. 20 visits were made, 16 of them with more than one core busy with other programs; their times do not count.
| ready, s | old | new | |
|---|---|---|---|
| weak, WebGL 2 | 37.1 | 31.7, 30.2 (stage d2, before the later commits) | quiet, but one old visit only, at load 16 against 5 and 7 |
| weak, WebGPU | 35.9 | 39.5 | **no gain shown.** Old with 2.1 foreign cores, new on a quiet machine but at 18 % battery, where macOS was found in low power mode; since when is not known. To be repeated on mains |
| phone, first visit | 43.1 | 33.8 | one pair, about two foreign cores |
| phone, second visit | 22.0 | 19.1 | the same |
| strong | 17.1 | 17.8 | one pair, two to three foreign cores: no gain shown |

Not done: a longer ride to look for leaks, causes of the long tasks during the ride, whether the picture's targets are let go when the resolution changes, real phones and weak computers.
