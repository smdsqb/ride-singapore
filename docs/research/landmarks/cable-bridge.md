# Durgam Cheruvu cable bridge (`cable-bridge`)

Dr APJ Abdul Kalam bridge, L&T, opened 25 Sep 2020. OSM ways 852586032 (eastbound, north side) and 852586035 (westbound, south
side), deck outline 761604461. Facts with grades: `cable-bridge.json`. Photos: `data/raw/photos/cable-bridge/` (28) and three in `durgam-lake/`.

Grades: **M** measured (map, published) · **C** counted · **E** estimated from photos · **G** guess.
"Solve" = my own resection of two drone photos (aer1 `aerial_view_of_durgam_cheruvu_cable_bridge.jpg`, aer2 `aerial_view_of_durgam_cheruvu_and_hitech_city.jpg`,
both 2026-08-21), scaled by the published 233.85 m span and tied to OSM building outlines.

## 1. Frame
Bridge axis heads **75.7°** (W to E). `s` = metres east from the W pylon, `t` = metres south of the axis, `u` = metres above the road.

| Point | local x, z | lat, lon | grade |
|---|---|---|---|
| W pylon | 632.3, 724.1 | 17.431457, 78.388953 | E, ±1.5 m |
| E pylon | 858.9, 666.4 | 17.431978, 78.391086 | E, ±1.5 m |
| Deck outline corners (OSM 761604461) | (922,638) (928,662) (573,745) (554,755) (543,759) (540,760) (534,736) | | M |
| Water under the deck | from about x 663 to x 814 along the axis (~155 m) | | M (lake 28131043) |

## 2. Sizes
| What | Value | Grade | Source |
|---|---|---|---|
| Main span | 233.85 m | M | Wikipedia; infra.global |
| Back spans | 96 m each | M | infra.global. 96+233.85+96 = 425.85 |
| Cable-stayed length | 426 m (News Minute: 435 m) | M | Wikipedia; 426 used, it equals the spans |
| Total with ramps | 764 m (OSM ways run on into the Road 45 flyover, 2,413 m) | M | Wikipedia; OSM |
| Deck width | 25.8 m (OSM outline 24.7 m; my solve gives 24.5-24.9 ±1) | M | Wikipedia, News Minute; 25.8 used |
| Lanes | 3 + 3 | C | frame kv 3277305/102, aerials |
| Pylon top above road | **37.9 m** ±0.4 | E | solve. Published "50 m" (Wikipedia), "53 m above deck", "104 m" (travel sites) do not fit the photos; ~56 m from pier foot to tip does |
| Road above water / pier foot | 18-20 m | E | solve |
| Girder depth | ~5-5.5 m typical, ~7.5-8 m at the pier, haunch spread over ~10-12 m each side | E ±1 m | `durgam-lake/durgam_cheruvu_10764.jpg`, `durgam_cheruvu_97127.jpg` |
| Deck profile | nearly level, crest ~0.8 m at midspan | E, weak | solve |
| Plan | straight between s -80 and s 330; W end bends right (westbound) by ~55° toward the Inorbit road, E end bends left (eastbound) and climbs to Road 45 | M | OSM |

### Cross-section (sums to 25.8 m)
| Strip, from the axis outward (each side) | Width | Grade |
|---|---|---|
| Half median (pylon fills it: its side face is flush with the kerb) | 1.35 | E: column 2.6-2.8 m thick |
| Edge strip + white line | 0.2 | E |
| 3 equal lanes | 3 x 3.0 (reads 3.07 with the dash pitch at 6 m; aerials give 2.5-2.9) | E ±0.2 |
| Edge strip + white line | 0.2 | E |
| Kerb 0.33 high, guard rail, inner ripple rail | 0.35 | E |
| Footpath, outer ripple rail on its edge | 1.8 | M (Wikipedia, Hyderabad Tourism; a 2019 plan said 2.5) |

Lane lines: white dashes 3 m, gaps 3 m (E). Solid white edge lines both sides. Sets of 6 white rumble bars across a carriageway, 0.93 m pitch,
first bar at s (drone photographs, 0.3 m): westbound -88.1, -73.1, -58.4, -7.9, 26.0, 65.7; eastbound -90.7, -75.4, 160.0, 200.8, 230.2, 286.9, 301.3, 315.9.

## 3. Pylons (two, identical)
Single slender column on the median. It widens into a **Y in the plane of the road axis**, and the Y holds a pointed bud ("leaf").
From the lake side you see the full leaf; **riders see it edge-on as a slim slab 2.7-3 m wide.**

```
 side view (from N or S)          u (m)      end view (what a rider sees)
        /\                        37.9            ||     thin rod on top
       /  \                                       ||
      /    \   leaf, 11-13        ~30             ||     leaf 3.0-3.2 thick
   __ \    / __  panel rows       ~28            [||]    arm tops, rounded
   \ \ \  / / /                                  [::]    two rows of anchor boxes
    \ \ \/ / /   leaf bottom      19.2           [::]
     \ \  / /                                    [::]
      \    /     waist            16-17          [||]
       |  |      column 4.3-4.5                  |  |    column 2.6-2.8
       |  |                       0 road         |  |    face runs into the kerb
      =====      haunched girder
       |  |      pier 4.6 top, 5.8 foot  -18..-20
```
| Part | Size | Grade |
|---|---|---|
| Column along the road | 4.3-4.5 m, shallow V-groove down the middle of the broad face | E |
| Column across | 2.6-2.8 m; end face has a recessed centre strip with a dark conduit | E |
| Y arms | outer edge from s ±2.2 (u 17) to ±6.1-6.4 (u 26); end at u 28; arm top ~2 m wide, rounded | E |
| Leaf | u 19.4 to 37.9; widest ±3.9-4.2 at u 29-30.4; faces are flat facets meeting at a centre seam | E |
| Leaf cladding | light grey sheet panels, 11-13 horizontal joints; its narrow edge is a ladder of translucent panels that light up | C / E |
| Pier under the deck | about 1.3 x the column width, flares downward | E |

## 4. Cables: 52 (C, matches published 52 and "13 pairs")
One plane, on the median. 13 per side per pylon. Light sheath ~0.25-0.3 m (E) with visible ring joints every metre or so and an LED strip;
dark grey steel tube for the last ~1 m at the deck.
- Read again from the two drone photographs of 21 August 2026 at full size (both cameras solved on the pylons, 2.4 and 2.7 px; every stay as a line). These numbers stand in `frame.ts` and replace the older ones:
- Pylon anchors, height above the road, lowest first: 11.8, 13.15, 14.3, 15.4, 16.45, 17.5, 18.5, 19.5, 20.4, 21.35, 22.25, 23.2, 24.1. Square boxes stand proud of the face. The first 5.4 m of a stay at the pylon are a smooth thicker collar.
- Deck anchors, main span, distance from either pylon: 18.1, then every 6.70 m up to 98.6.
- Both back spans alike: 18.1, every 6.70 m up to 64.9, then every 3.35 m: 68.2, 71.6, 74.9, 78.2, 81.5. The four fans agree to 0.4 m; the nearest stay of the W back span is hidden and follows the others.
- The outermost back-span cables bunch up. The highest pylon anchor goes to the farthest deck anchor. The middle ~36 m of the main span has none.

## 5. Girder and underside
Single-cell concrete box with the deck slab cantilevered far out on **curved ribs** (thin fins sweeping from the deck edge in and down to the web foot),
two ribs per cable bay, ~3.4 m apart (E). Deck edge is a smooth band ~0.6 m deep. Bottom is a shallow curve. 53 cast segments (Hans India).

## 6. Rails, kerbs, street furniture (frames kv 3277305/98-124, 2020-11-23)
| Item | Description | Grade |
|---|---|---|
| Kerb | 0.33 m high, blocks 0.5 m long, yellow and black, on both sides of each carriageway | E |
| Guard rail | two horizontal box rails ~0.13 m tall, top at 1.0 m, black LED strip between them, posts every ~2 m, dull galvanised | E |
| Ripple rail | two steel sine waves crossing to form lenses 4.95 m long (47.35 counted between the pylons), crest 1.5 m above the road, upright bars every ~0.12 m, a flat plate cap standing over every trough | E |
| Where | inner ripple rail both on the median and at the footpath, outer ripple rail on the footpath's lake edge | C |
| Ramps | the wave rail stops; W ramp has an egg-crate panel, then dark flat posts with angled slats and a round steel handrail | C |
| Median | low conifers in pots near the pylons (few), cable anchor tubes, no lamp posts between the pylons | C |
| Signs | no-stopping boards on orange/white posts on the footpath edge about every 40 m, curve warning triangle and yellow chevrons before the W bend | C / E |
| Camera arm | thin white portal pole at each pylon | C |

## 7. Colours (sRGB, sampled from photos)
| Part | Hex | From |
|---|---|---|
| Leaf in sun | `#ecf0f5` (base paint about `#d9dbdc`) | 97127 |
| Column in low sun / in shade | `#c4bbac` / `#50627b` (base about `#b9bbb8`) | kv 102 / 97127 |
| Girder in shade | `#3d4248`; edge band `#4c5b72` | 10764 |
| Asphalt | `#3e3c3c` | kv 102 |
| Kerb yellow / black | `#d59b30` / `#332c27` | kv 102 |
| Rails | `#6f685c` | kv 102 |
| Cable sheath | `#e8e4da` in sun | E by eye |

## 8. Night lighting
40,000 LEDs, about 25 stored themes run by software (Hans India). Deck has no lamp posts between the pylons (Deccan Chronicle: "lighting without poles").
Four layers can change separately: **leaf** (front panels and edge ladder), **cables** (pixel strips, so pictures and waves run across the fan),
**ripple rails**, **girder underside**. Carriageway is lit warm yellow-white from rail height.

| Theme | Leaf | Cables | Rails | Underside | Evidence |
|---|---|---|---|---|---|
| Tricolour (15 Aug, 26 Jan, 2 Jun) | saffron top, white middle with blue wheel, green tip at the bottom | bands: saffron `#ff5a2a` top, white, green `#3fbf3a` at the deck, blue wheel in the middle | rainbow | dark red | `long_exposure_...jpg`, 2020-12-19 |
| Blue wave (common evening) | violet-white `#d8d8ff` | cyan-blue `#2aa8ff` with white pieces travelling along | rainbow, moving | orange-red `#d0502a` | `durgam_cheruvu_rope_bridge.jpg`, 2021-01-26 |
| Blue with shapes | white | blue `#3050ff`, red and white shapes | blue `#2030ff` | amber at the piers | `durgam_cheruvu_bridge_at_night.png`, 2020-09-25 |
| Opening show | white, saffron edge | saffron, white, green | magenta `#e040e0` along the edge | magenta; blue-white sky beams; green and amber tree lights on both banks | `raidurgam_bridge_after_construction.jpg`, 2020-10-06 |
| Dusk 2026 | blue-violet | white-violet | amber | red-orange near the W pier | `durgam_cheruvu_cable_bridge.jpg`, 2026-01-26 |

Published colours also include purple, green, white (Hans India), red, green, blue, yellow (Deccan Chronicle); themes for festivals such as Eid and Diwali. Order and timing: not known.

## 9. What you see riding it
- **Eastbound:** you leave the bend with the painted rock wall behind you and the leaf slab dead ahead on your right. Wooded hill fills the view,
  pink-red BRAOU blocks (sign "Dr. BRAOU OPEN UNIVERSITY", red) on its crest. Lake left and right through the wave rail. After the E pylon the road bends left and climbs beside trees.
- **Westbound:** W pylon on your right, ITC Kohenur's sandstone-coloured grid, white banded iLabs, glass dome lower right, Sattva and Knowledge City towers behind; rocky scrub hill ahead.
- **Below, west:** orange earth promenade, stone-pitched bank, tree island with a red-tiled gazebo at the W pier. **Below, east:** jetty and long blue-roofed shed by the E pier.

## Top 8 things that make it recognisable
1. Two pale leaf-shaped pylon heads held in a Y.
2. One central fan of 26 pale cables per pylon, straight down the median.
3. The wave-shaped steel rails.
4. Colour-changing cables, leaf and rails at night, mirrored in the lake.
5. Curved ribs under a very wide, thin-edged deck.
6. The big bend at the west end, with the painted rock wall.
7. Lake on both sides, wooded rocky hill at the east end.
8. Yellow and black kerbs with low box guard rails.

## Not known
- True carriageway, median and rail-zone widths (no drawing found; section above is fitted to the published 25.8 m).
- Leaf thickness at its widest (3.0-3.2 m from kv 102; aerials allow up to 4).
- Box girder depth from a drawing; number of approach spans and pier positions beyond s -96 and s 330.
- Whether the footpaths are open to walkers all day, and today's rail condition (street frames are from 2020; aerials from 2026 show the same layout).
- Exact light programme.

## Compared with the owner's aerials 03, 04 (25 December 2026, facts only)
- Camera gantry in front of the pylon face, and the ripple rail's cap plates behind and above the guard rail, are right as built: street frames kv_3277305_100, _116 and kv_3322917_156, _164 show both.
- Pylon: outline, leaf and pier agree. The aerials' own model is 1 to 2 m lower at the tip than the drone photographs, which are sharper and were kept.
- The pier of the W pylon stands on a low mound of red earth with a rubble rim, 1.6 to 2 m above the water: now built with the lake (`durgam-lake/bank.ts`, `pierMound`).
