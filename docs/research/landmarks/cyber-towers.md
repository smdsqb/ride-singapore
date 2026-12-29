# Cyber Towers and its junction

Id `cyber-towers`. Facts file: `cyber-towers.json`. Photos: `data/raw/photos/cyber-towers/` (31 files, `sources.json`). Written 2026-12-24.
Local metres: x east, z south, origin 17.4380, 78.3830. **Heights are above the podium** (the polished floor at the foot of the entrance piers).
Compass angles: 0 = N, 90 = E, measured at the drum centre.

**How the numbers were made.** `measured` = solved from photos: the lattice nodes and the pier corners were read in pixels and camera, focal length and
building sizes were fitted together. The free radius came out at 46.4 ±0.8 m, the mapped outline (OSM) says 46.5 m, so the scale is right.
Six photos fitted with 1 to 4 px error. `counted` = counted in a photo named beside it. Colours are medians of sunlit pixels, camera exposed.

## 1. What it is
A ten-storey round office drum, **cut into two half-drums by a deep slot** that runs from the NE (main door, faces the main road) to the SW. Each slot ends in a
curved glass wall under a flat silver "CYBER TOWERS" beam. A **white concrete diamond lattice** stands 1.5 m in front of the peach stone drum, and a **white
pergola ring** floats around the roof edge. First building of HITEC City, opened 22 Nov 1998 (Wikipedia), L&T Infocity.
OSM way/68883448 (tagged as a tenant, "PeopleLink Unified Communications", 10 levels; Telugu name సైబర్ టవర్స్).

```
                     N (junction, HOPE island, metro viaduct curving round this side)
              . - ~ ~ ~ - .
          .  panel NW | panel N  .        main road to HITEC City metro station runs NW-SE
        /        plain strip       \  pier          past the NE side
  pier |        at -33.5 deg        |----.  NE slot = MAIN DOOR, axis 56.5 deg
   .----|                           |     \  podium, canopies, red pavers
  SW slot                           |-----'
  axis  |        plain strip        | pier
  236.5  \       at 146.5 deg      /
          '  panel S  | panel E  '     SE gate with the domed security cabin
              ' - . _ _ . - '
```

## 2. Plan (OSM corners, checked with photos)
| Thing | Value | Evidence |
|---|---|---|
| Centre | (-200.0, -1381.3) = 17.450481, 78.381117 | measured |
| Lattice centreline radius | 46.4 m | measured |
| Stone drum wall radius | 44.9 m (lattice stands off 1.5 m on stubs) | measured |
| Roof parapet edge | 45.5 to 46 m | estimated |
| Pergola ring, outer edge | 48.0 m | measured |
| NE slot corners | outer S (-154.5,-1392.4), inner S (-170.3,-1388.5), inner N (-181.5,-1405.5), outer N (-171.7,-1418.8) | measured |
| SW slot corners | (-244.7,-1370.2) (-230.1,-1372.9) (-219.0,-1356.2) (-227.8,-1345.0) | measured |
| NE slot | 31.5 m wide at the mouth, 20 m at the glass, glass 17.7 m back along the walls. So the walls splay | measured |
| Glass wall in the slot | bulges **outwards** about 1 m (NE) to 1.5 m (SW) in plan | estimated |

## 3. Heights
| Level | m | Evidence |
|---|---|---|
| Red-paver forecourt | about -0.9 | estimated |
| Main road beside it | **+2.4 (NE) to +4 (SE)**: the building stands lower than the road | measured from 3 camera heights, ±1 |
| Underside of the drum skirt | 4.7 | measured |
| Lattice feet (node row 0) | 6.1 | measured |
| First window sill / head | 7.15 / 8.4 | measured |
| Storey | **3.62** | measured |
| Lattice top nodes (row 10) | 42.3 | measured |
| Drum parapet | 44.0 | measured |
| Tips of the slot walls (they rise above the parapet) | 45.2 | measured |
| Pergola ring | 46.0 centre, band about 1.0 deep | measured / estimated |
| Silver beam over the slot | 40.0 to 45.2, both sides | measured (52853, 34390, aerial 27 agree within 0.4) |
| Satellite dish centre | about 52 (the 2012 lattice mast, top about 58, is gone in the aerial 27) | estimated |

**Ground floor + 10 office floors.** Ten window rows counted from N, E, S and W. (Listings say 10 or 11 floors.)

## 4. The drum facade
Four panels, one per quadrant. Each is **8 diamonds wide (9 nodes) and 5 diamonds high = 16 windows on each of 10 floors**. Counted: N panel (`cyber_towers_77219`),
NW panel (`cyber_tower`, `cybertowers`), E panel (`cybertowers_hyd`). The S panel is seen only in part (`cyber_towers_34390`, same rhythm).

| Panel | Node headings, first to last (step 8.07 deg = 6.5 m) | Then |
|---|---|---|
| N | 33.4 to -31.2 | plain stone strip 4.6 deg (3.7 m) with one grey-white downpipe |
| NW | -35.8 to -100.4 | flush stone end pier 3 to 4 m, then the SW slot |
| S | 213.4 to 148.8 | plain strip as above |
| E | 144.2 to 79.6 | end pier with mosaic letters, then the NE slot |

- **Lattice**: rows of nodes every storey (3.62 m), odd rows shifted half a step. Straight bars between nodes, about 0.45 m wide and 0.5 m deep. Every node is a
  chamfered white block about 0.75 m wide on a stub that ties it back to the drum. Row 10 hangs from a thin white ledge under the parapet, row 0 stands on stubs at the skirt.
  The panel edges are nodes too, so the outline of each panel zigzags.
- **Windows**: a continuous dark band per floor, 1.25 m high, set about 0.4 m back, cut by stone piers. One bay = 4.03 deg = 3.2 m: window 2.7 m, pier 0.5 m, 4 panes each, dark frames, some blinds. A node sits on every second pier.
- **Stone**: 2.37 m high spandrels in small stretcher-bond slabs (about 0.6 x 0.3 m).
- Safety net hangs loose behind the lattice feet (2025).
- **Skirt**: plain stone band down to 4.7, then the ground floor steps back. Fat round-ended columns stand in the shadow on the E and SE side (open undercroft, parking);
  on the N side white walls with shop windows: "Thomas Cook", "ICICI Bank".

## 5. The slot, NE side (SW side is the same without letters on the piers)
| Part | What | Evidence |
|---|---|---|
| Side walls | plain peach stone, no lattice. One column of **10 slit windows** each, 2.1 m tall, 0.45 m wide, 2 m from the outer edge, one per floor | counted |
| End piers facing out | 3 to 4 m wide, flush. Letters "CYBER TOWERS" **run down the pier**, one below the other, dark green mosaic, each about 0.75 m, from about 38 down to 25. On both NE piers, none on the SW piers | seen |
| Glass wall | **18 columns x 22 rows**, 1.08 x 1.81 m, blue-green mirror glass in thin dark joints. The outer columns, which turn away, look dark green to black | counted / measured |
| Top of the glass | a flat arch: the glass ends in a shallow curve under the beam's shadow | seen |
| Beam | 5.2 m high, 3 m deep, front 1.35 m (NE) and 2.35 m (SW) ahead of the glass plane, white sheet lid, spans wall to wall. Silver-grey vertical metal panels, about 1.1 m wide. Rust streaks under the letters on the NE side | measured |
| Sign on the beam | **"CYBER TOWERS"**, black raised serif capitals, first letter of each word larger, about 1.3 m high, 11 m long. NE: centred. SW: centred too | measured |
| Door | 4 bays wide, black portal, dark lobby behind | counted |

## 6. Roof
- **Pergola**: one C-shaped ring per half-drum, open at the slots. A band at 48 m radius on radial beams, one per window bay (4.03 deg), so 32 beams per half. The beams rest on
  two circles of slim square posts with bracket heads. White paint, stained grey and black on the outer band.
- The two inner hoops of the pergola lie at 45.0 and 43.35 m; the beams end at 42.9 m (aerial 27).
- **Middle, from the aerial 27** (`data/raw/apple/27.png`, camera fitted to 20 lattice nodes, about 2 px; +-0.4 m in plan, +-0.5 m in height): a low **ribbed cone**, edge 24.7 m out at 44.5, top about 46.6;
  grey sheet with pale radial ribs, one every 2.9 degrees at the edge, half as many inside the seams at 12 and 7.4 m.
- **Four oval plant decks** on it at headings 11.5, 101.5, 191.5, 281.5 (45 degrees off the slot axis): middle 15.25 m out, 18 x 9.5 m, white wall with its rim at 47, flat grey floor, thin dark stacks.
- **Four curved rooms** behind them (middles at 15, 98, 193, 281, each 28 degrees wide, 20.9 to 26 m out), white sheet roofs falling outwards from 47.1 to 46.2, a small white box on each, a door in the outer wall.
- **Ring roof** (43.2): white insulation sheets with small dark squares about 1.7 m apart, from 27.6 to 42.3 m; dark bare patches at 296 to 308, 80 to 116 and 177 to 214 degrees, two grey sheets at 87 to 98,
  a cable duct at 1.5, a brown-roofed shed at 291 (29 m out), grey boxes at 128 and 164.
- NW half, near the SW slot: **white satellite dish, about 9 m across**, on a drum base (faces up to the S). The square lattice mast of the 2012 photos behind it no longer stands in the aerial.
- S half and N edge: clusters of slim mobile-phone antennas and small white dishes, 3 to 6 m.

## 7. Ground, gates, trees
- **Podium** in the NE slot: white polished granite with a pattern of dark diamonds, potted plants and red cones along both walls, low stone parapet to the forecourt, steps and ramps left and right under
  **two barrel-vault canopies** of translucent sheet on black steel hoops, each about 12 m long.
- **Forecourt**: red hexagonal pavers (NE), grey hexagonal pavers (N). Black cast lamp posts with two white cups. Clipped round shrubs.
- **Fence on the main road**: rough grey stone wall, piers with white caps and white globe lamps, dark blue steel panels with yellow diamonds; the old main gate had blue wheels and a gold lotus
  (2012 photos). In front of it the city's grey tubular pavement rail with bushes and a black and yellow kerb (2020).
- **N floor** (aerial 27): pale polished floor between drum and lane from the door side to heading -54, a brownish stone border 0.8 m wide along the lane, two rows of about ten pots from (-32,-35) to (-40,-39) and from (-28,-38) to (-37,-41)
  (metres from the drum centre) with beige paving between, a planted bed near (-1,-57). In reality a ditch with retaining walls lies between floor and lane; our ground has none.
- **SE gate**: white flat-roofed security cabin with a **shallow dome** (white in 2008, grey today), "SECURITY" twice in blue, globe lamp, yellow steel barrier, sign "ENTRY". At about (-100,-1355).
- SW side: thick trees (copper-pod in yellow flower in November) hide the lowest four floors from the road past Trident.

## 8. Colours (sRGB)
| Part | Sun | Shade |
|---|---|---|
| Stone drum | `#dfb69e` to `#e7c6b5` | `#a08070` to `#6c564d` |
| Stone in older, warmer photos | `#cfa884`, `#be8f62` (2012) | |
| Weathered pier, SW, N side | `#71675c` | |
| Lattice | `#f1e5dd` | `#a89890` |
| Pergola | `#e7e0df` with stains `#6d686a` | |
| Beam panels | `#c4c8d9` | `#7b8ba0` |
| Glass, mirror of the sky | `#658fa6`, `#77a8c5` | `#344755`, edges `#1f2224` |
| Window bands | `#686060` to `#242d34` | |
| Vertical letters | dark green `#33463f` (by eye) | |

Night: lit office windows, white glow in the lobby and through the glass wall; no facade floodlights seen in 2013 dusk and Nov 2025 night photos. Lamp posts warm white.

## 9. The junction (north of the drum)
A big four-way crossing with traffic signals, **under the HITEC City flyover** (see `hitec-flyover`) and beside the metro viaduct, which curves around the N side of the drum on round-cornered piers with advertising boxes.
| Place | What | Where |
|---|---|---|
| Triangular island at the drum | Red block letters **HOPE** (two over two, the O leaning) about 4 m, on a black granite plinth 1.6 m. Around it benches shaped like **USB sticks**, black and grey. Small trees, white picket-like railing, black and grey diagonal paving | (-205,-1474) |
| Island NW of the flyover | **Umbrella sculptures** purple, green and gold; a toy **blue well** on a red round base with a police logo band; steel palm; curved benches in teal, green and yellow; chequered paving | (-184,-1552), (-196,-1535) |
| Same island in 2020 | red, black and white cube-pattern paving, a figure statue, solar lamp | KartaView 3050918 |
| Under the deck | octagonal traffic police booth with an advertising cube above | (-210,-1490) |
| Bus shelter "Cyber Towers" | white sheet roof with a blue advertising edge, steel slat benches, maroon and beige wavy tiles, facing the painted ramp wall | (-279,-1413) |
| Auto stand board | blue and white: "MADHAPUR TRAFFIC P.S / H.Y.C. CYBER TOWER / AUTO STAND" | (-301,-1412) |
| Opposite corner | row of shop buildings with sign walls: training institutes, motorbike showroom, clinic | (-93,-1380) looking E |
| Kerbs | black and white (2020), black and yellow in parts; crossings white on yellow (2025) | |

**What a rider sees.** From the S (metro station side): the drum's E half, the vertical letters and the dome of the gate cabin on the left. Along the road the slot opens and shows glass, beam and sign for about 60 m of riding.
From the flyover southbound: the lattice drum fills the left side above the metro viaduct, Trident straight ahead, Shilpakala Vedika's red roofs on the right.

## 10. Neighbours
Metro viaduct and HITEC City station (SE), Broadridge building (relation/5167105), service building way/361360310 (SW, seen in the aerial 27: long blue shed at (-335,-1329), big blue shed at (-336,-1354), grey vaults at (-347,-1364)), Trident hotel (SW), Shilpakala Vedika (W), flyover (N and W).

## Top 8 things that make it recognisable
1. White diamond lattice standing free of the drum. 2. White pergola ring with open sky between ring and roof. 3. The deep splayed slot that cuts the drum in two.
4. Peach-pink stone. 5. Silver beam with black serif "CYBER TOWERS". 6. Curved blue-green glass wall between bare stone walls. 7. The big white dish. 8. Green letters running down the entrance piers.

## Not known
- Whether the S panel is complete near the plain strip (seen in part only, assumed equal to the others).
- What lies under the ribbed cone in the middle; Wikipedia writes of a fountain between four quadrants.
- Exact ground floor plan and the number of columns in the undercroft. Architect and official height.
- Exact site levels (podium to road: ±1 m).
