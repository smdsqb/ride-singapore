# Surface textures, leaf cards, decals and skies

What is in `public/assets/tex` and `public/assets/sky`, where it comes from, and what is a guess. The typed index is
`src/core/texindex.ts`; the recipes are in `tools/assets-tex/`. Every scan is CC0, from Poly Haven or ambientCG; authors and
links are in `credits/textures.json`.

## Why these

The city's surfaces are not the European ones most scan libraries lead with. What the choices aim for:

- Roads: bleached, brownish-grey asphalt with coarse stone showing, dust at the edges. Fresh black asphalt only on new work.
- Ground: red-brown laterite soil and pale dusty shoulders; dry straw-coloured grass outside watered verges.
- Rock: grey to pink Deccan granite, weathered in sheets. No limestone, no slate.
- Walls: painted cement plaster with rain streaks under every ledge, bare concrete, wire-cut red brick only where unplastered.
- Footpaths: interlocking cement pavers in grey and red, 300 mm chequered cement tiles, yellow guide and stud tiles.

These statements are from general knowledge of the city, not from a survey. No photo of a named place was matched tile by tile.

## Rules for using them

- `uv` is in metres divided by the layer's `m`. v grows upwards. Normals: +x along u, +y along v.
- Solid layers: colour = `a.rgb * mul`. Grey ones are stored as pure grey with a linear mean of 0.5, so `a.rgb * 2 * paint`
  gives a wall exactly the paint colour on average. Storing them grey also saves about a quarter of the bytes and avoids the
  pink and green blocks that this compression makes in near-greys.
- `alpha` of a solid layer is height over `depth` metres, or cover for `kerb_paint` (1 = paint left), or unused.
- Decals: mix colour, normal, roughness by alpha. `wrap` names the axis that repeats.
- Leaf cards: alpha test near 0.4 to 0.5; the mips keep their cover, so far trees do not thin out.
- Skies: the sun is at +x (u = 0.5) in all of them. Turn the map by the sun bearing you want.

## Layers

<!-- table -->
### solid

| id | name | metres | source | in code |
|---|---|---|---|---|
| 0 | none | 2 | - | flat |
| 1 | asphalt_fresh | 2.1 | [clean_asphalt](https://polyhaven.com/a/clean_asphalt) |  |
| 2 | asphalt_worn | 4 | [asphalt_04](https://polyhaven.com/a/asphalt_04) |  |
| 3 | asphalt_cracked | 2.6 | [Asphalt027C](https://ambientcg.com/a/Asphalt027C) |  |
| 4 | concrete_road | 3 | [concrete_floor_worn_001](https://polyhaven.com/a/concrete_floor_worn_001) |  |
| 5 | paver_zigzag | 1.9 | [concrete_pavers](https://polyhaven.com/a/concrete_pavers) |  |
| 6 | footpath_tile | 1.8 | [square_concrete_pavers](https://polyhaven.com/a/square_concrete_pavers) |  |
| 7 | tactile_yellow | 1.2 | [brushed_concrete](https://polyhaven.com/a/brushed_concrete) | bars, studs and joints drawn in code |
| 8 | kerb_granite | 1 | [Granite005A](https://ambientcg.com/a/Granite005A), [rock_surface](https://polyhaven.com/a/rock_surface) | joint and chisel marks drawn in code |
| 9 | kerb_paint | 2 | [painted_concrete](https://polyhaven.com/a/painted_concrete) | paint cover taken from the scan colour |
| 10 | soil_red | 2 | [red_laterite_soil_stones](https://polyhaven.com/a/red_laterite_soil_stones) |  |
| 11 | dust_gravel | 2.5 | [gravelly_sand](https://polyhaven.com/a/gravelly_sand) |  |
| 12 | grass_dry | 2 | [withered_grass](https://polyhaven.com/a/withered_grass) |  |
| 13 | lawn | 1.4 | [Grass004](https://ambientcg.com/a/Grass004) |  |
| 14 | leaf_litter | 2 | [dry_decay_leaves](https://polyhaven.com/a/dry_decay_leaves) |  |
| 15 | granite_rock | 3 | [rock_boulder_dry](https://polyhaven.com/a/rock_boulder_dry), [Granite005A](https://ambientcg.com/a/Granite005A) |  |
| 16 | stone_rubble | 2 | [rock_wall_13](https://polyhaven.com/a/rock_wall_13) |  |
| 17 | plaster_clean | 2 | [plastered_wall](https://polyhaven.com/a/plastered_wall) |  |
| 18 | plaster_stained | 3 | [painted_plaster_wall](https://polyhaven.com/a/painted_plaster_wall), [Leaking004](https://ambientcg.com/a/Leaking004) |  |
| 19 | plaster_old | 3 | [white_plaster_02](https://polyhaven.com/a/white_plaster_02), [Leaking001](https://ambientcg.com/a/Leaking001) |  |
| 20 | concrete | 2.7 | [concrete_wall_008](https://polyhaven.com/a/concrete_wall_008) |  |
| 21 | brick | 1.4 | [red_brick](https://polyhaven.com/a/red_brick) |  |
| 22 | granite_clad | 1.8 | [granite_tile_03](https://polyhaven.com/a/granite_tile_03) |  |
| 23 | acp_panel | 2.4 | [Metal032](https://ambientcg.com/a/Metal032) | panel joints, dust and rain marks drawn in code |
| 24 | ceramic_tile | 1.6 | [Tiles107](https://ambientcg.com/a/Tiles107) |  |
| 25 | corrugated | 2 | [corrugated_iron_02](https://polyhaven.com/a/corrugated_iron_02), [CorrugatedSteel005](https://ambientcg.com/a/CorrugatedSteel005) |  |
| 26 | shutter | 2 | [painted_metal_shutter](https://polyhaven.com/a/painted_metal_shutter) |  |
| 27 | rust | 2.4 | [rusty_metal_04](https://polyhaven.com/a/rusty_metal_04) |  |
| 28 | galvanised | 1 | [Metal038](https://ambientcg.com/a/Metal038) | zinc spangle drawn in code |
| 29 | plywood | 1 | [plywood](https://polyhaven.com/a/plywood) |  |
| 30 | tarpaulin | 2 | [rough_linen](https://polyhaven.com/a/rough_linen) | folds and creases drawn in code over the weave scan |
| 31 | fabric | 0.6 | [rough_linen](https://polyhaven.com/a/rough_linen) |  |
| 32 | bark_neem | 1.6 | [japanese_camphor_bark](https://polyhaven.com/a/japanese_camphor_bark) |  |
| 33 | bark_peepal | 1.8 | [chinese_hackberry_bark](https://polyhaven.com/a/chinese_hackberry_bark) |  |
| 34 | bark_palm | 1.3 | [palm_tree_bark](https://polyhaven.com/a/palm_tree_bark) |  |

### leaf

| id | name | metres | source | in code |
|---|---|---|---|---|
| 0 | neem | 0.82 x 0.82 | [LeafSet005](https://ambientcg.com/a/LeafSet005) | compound leaves of serrated leaflets set in pairs, 12 to 14 a side |
| 1 | gulmohar | 0.91 x 0.91 | [LeafSet022](https://ambientcg.com/a/LeafSet022) | twice-pinnate feathers, 15 pairs of pinnae with about 22 pairs of 1 cm leaflets |
| 2 | raintree | 0.83 x 0.83 | [LeafSet022](https://ambientcg.com/a/LeafSet022) | twice-pinnate, 5 pairs of pinnae, leaflets growing towards the tip |
| 3 | peepal | 0.87 x 0.87 | [LeafSet004](https://ambientcg.com/a/LeafSet004) | heart leaves with the tip drawn out into a drip tail, on long stalks |
| 4 | ashoka | 0.64 x 0.64 | [LeafSet022](https://ambientcg.com/a/LeafSet022) | leaves narrowed to lances with wavy edges; hang the card downwards |
| 5 | palm | 1.65 x 3.52 | [Foliage001](https://ambientcg.com/a/Foliage001) | one royal palm frond from grass blades on a midrib |
| 6 | bougain_pink | 0.5 x 0.5 | [LeafSet015](https://ambientcg.com/a/LeafSet015), [LeafSet024](https://ambientcg.com/a/LeafSet024) | bracts in threes, recoloured magenta from red leaves |
| 7 | bougain_white | 0.5 x 0.5 | [LeafSet015](https://ambientcg.com/a/LeafSet015), [LeafSet024](https://ambientcg.com/a/LeafSet024) | bracts in threes, recoloured white |
| 8 | shrub | 0.71 x 0.71 | [LeafSet002](https://ambientcg.com/a/LeafSet002) | hedge sprigs fanned from one root |
| 9 | grass_green | 0.66 x 0.66 | [Foliage001](https://ambientcg.com/a/Foliage001), [Foliage006](https://ambientcg.com/a/Foliage006) | blades fanned from one tuft |
| 10 | grass_straw | 0.8 x 0.8 | [Foliage001](https://ambientcg.com/a/Foliage001), [Foliage004](https://ambientcg.com/a/Foliage004), [Foliage006](https://ambientcg.com/a/Foliage006) | blades recoloured dry, with seed heads |

### decal

| id | name | metres | source | in code |
|---|---|---|---|---|
| 0 | crack_long | 1 x 4 | - | random walk with branches, lengthwise |
| 1 | crack_web | 2 x 2 | - | alligator cracking from warped cells |
| 2 | oil_spot | 1.2 x 1.2 | - | drips under a parked vehicle |
| 3 | oil_lane | 0.8 x 3.2 | - | drip band along the middle of a lane, or a bus stop |
| 4 | patch_cut | 1.6 x 2.4 | [clean_asphalt](https://polyhaven.com/a/clean_asphalt) | square-cut repair with a sealed edge |
| 5 | patch_rough | 2 x 2 | [asphalt_04](https://polyhaven.com/a/asphalt_04) | hand-laid repair with a ragged edge |
| 6 | trench | 0.9 x 3.6 | [asphalt_04](https://polyhaven.com/a/asphalt_04) | refilled cable or water trench, repeats along the road |
| 7 | manhole_round | 0.7 x 0.7 | [ManholeCover003](https://ambientcg.com/a/ManholeCover003) | scanned concrete in a drawn steel ring, no lettering |
| 8 | manhole_square | 0.75 x 0.75 | [ManholeCover011](https://ambientcg.com/a/ManholeCover011) | scanned concrete in a drawn steel frame, no lettering |
| 9 | drain_grate | 0.6 x 0.45 | - | cast-iron bars |
| 10 | skid | 0.24 x 5 | - | rubber left by braking |
| 11 | tyre_print | 0.3 x 1.2 | [TireTracks001](https://ambientcg.com/a/TireTracks001) | mud print |
| 12 | wet_patch | 2 x 2 | - | dark damp with shallow puddles (low roughness) |
| 13 | pothole | 1.1 x 1.1 | [AsphaltDamageSet002](https://ambientcg.com/a/AsphaltDamageSet002) | scan |
| 14 | edge_break | 2.4 x 0.6 | [AsphaltDamageSet001](https://ambientcg.com/a/AsphaltDamageSet001) | ravelled strip |
| 15 | dust_film | 3 x 3 | - | thin red-brown dust |
| 16 | paan | 0.5 x 0.5 | - | faded betel stain, low contrast |
| 17 | leak_streaks | 3 x 1.5 | [Leaking003](https://ambientcg.com/a/Leaking003) | rain streaks from a parapet or sill, top edge up |
| 18 | leak_pipe | 0.4 x 1.6 | [Leaking006](https://ambientcg.com/a/Leaking006) | stain below a leaking pipe joint |
| 19 | grime_base | 3 x 0.75 | [Leaking007](https://ambientcg.com/a/Leaking007) | soil splashed up at the foot of a wall |
| 20 | poster_blank | 0.6 x 0.9 | - | torn bill, washed blank |
| 21 | poster_ink | 0.6 x 0.9 | - | torn bill with invented blocks of colour |

### skies

| name | source | sun height | sun colour (linear) | sun : sky | horizon | zenith | note |
|---|---|---|---|---|---|---|---|
| haze | [qwantani_mid_morning_puresky](https://polyhaven.com/a/qwantani_mid_morning_puresky) | 40.1° | 1, 0.932, 0.843 | 9.49 | 1.716, 1.804, 1.89 | 0.515, 0.696, 1.032 | horizon haze added in code |
| cloudy | [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | 47.9° | 0.991, 1, 0.912 | 3.29 | 1.075, 1.134, 1.309 | 1.585, 1.665, 1.997 | light horizon haze added in code |
| warm | [quarry_01_puresky](https://polyhaven.com/a/quarry_01_puresky) | 10.1° | 1, 0.695, 0.272 | 3.99 | 2.98, 2.647, 2.033 | 0.323, 0.494, 0.696 | warm horizon haze added in code |
| monsoon | [overcast_soil_puresky](https://polyhaven.com/a/overcast_soil_puresky) | no sun | - | - | 0.528, 0.5, 0.471 | 1.262, 1.254, 1.262 | as scanned, slight horizon haze |
| night | [kloppenheim_07_puresky](https://polyhaven.com/a/kloppenheim_07_puresky) | no sun | - | - | 8.749, 6.64, 4.807 | 0.476, 0.533, 0.78 | daylight cloud scan regraded to a night sky lit from below by the city; stars placed at random |

Sun : sky is sunlight on a plane facing the sun over skylight on level ground. Horizon and zenith are radiance where the mean sky is 1.
<!-- /table -->

## Guesses and liberties

- Poly Haven publishes the real width of its scans; those widths are used. ambientCG often does not. Estimated by eye from stone, blade
  or joint size: asphalt_cracked, lawn, ceramic_tile, corrugated, galvanised, acp_panel, kerb_granite.
- plywood and fabric are shown at twice their scanned size so that they repeat less; grain and weave are therefore coarse.
- Pattern colours made in code: red rows in the zigzag pavers, yellow guide and stud tiles, panel joints, zinc spangle, tarpaulin
  folds, kerb joints.
- Barks: Japanese camphor for neem, Chinese hackberry for peepal, a palm scan for royal palm. Alike in structure, not the species.
- No CC0 scan was found for any of the nine plants. Each card is assembled in code from other leaves in the branching pattern of the species:
  neem, gulmohar, rain tree, peepal, false ashoka, royal palm, bougainvillea, shrub, grass. Leaflet counts and sizes are from memory of the species.
- `patch_cut`, `trench`, `manhole_*`, `drain_grate`: usual sizes, not measured on site. Covers carry no lettering.
- Skies were photographed elsewhere: three of the five carry coordinates in South Africa, the other two give none. Horizon haze is added in code. The night sky is a regraded
  daylight cloud scan; its stars are placed at random and are not real constellations.

## Encoding: what was compared

Eight noisy layers, bytes per layer:

| option | colour + height 1024 px | normal + roughness + AO 512 px | GPU bytes per texel |
|---|---|---|---|
| KTX2, ETC1S (chosen) | 311 KB at q128, 394 KB at q200 | 96 KB | 1 |
| KTX2, UASTC + RDO | not tried | 218 to 279 KB | 1 |
| WebP | 364 KB | 58 KB, without AO | 4 |
| AVIF | 247 KB | 106 KB | 4 |

In raking light the ETC1S normals could not be told from the source at the distances a rider sees, so UASTC did not earn its
bytes. WebP or AVIF would download in about the same size but take four times the GPU memory, past the limit.

<!-- sizes -->
Shipped sizes, and GPU memory with all mips (computed from the formats: ETC2 RGBA and BC7 both take 1 byte a texel):

| set | download | phone set | GPU | phone GPU | GPU if WebP or AVIF |
|---|---|---|---|---|---|
| solid | 8.9 MB | 2.3 MB | 61.2 MB | 15.3 MB | 244.7 MB |
| leaf | 2.0 MB | 0.7 MB | 19.2 MB | 4.8 MB | 76.9 MB |
| decal | 1.4 MB | 0.4 MB | 15.4 MB | 3.8 MB | 61.5 MB |
| skies, all 5 | 1.2 MB | 1.0 MB | 33.6 MB for one background | 8.4 MB | same |
<!-- /sizes -->

The encoder is the Khronos `ktx` 4.4.2 tool, unpacked into `data/raw/tex/_ktx` and not installed. The transcoder that ships with
three.js is served from `public/assets/tex/basis`.

## Rebuilding

```
node tools/assets-tex/fetch.mjs all                                   # raw scans into data/raw/tex
node tools/heavy.mjs cpu -- node tools/assets-tex/build.mjs solid road   # also ground wall misc; leaf trees plants; decal all
node tools/heavy.mjs cpu -- node tools/assets-tex/encode.mjs solid/road
node tools/heavy.mjs cpu -- node tools/assets-tex/sheet.mjs solid data/raw/tex/_sheets/solid_road.jpg road --from ktx
node tools/heavy.mjs cpu -- node tools/assets-tex/sky.mjs
node tools/assets-tex/index.mjs                                       # texindex.ts, credits, the tables above
node tools/heavy.mjs gpu -- node tools/assets-tex/view.mjs "set=solid"   # loads them in Chromium
```
Never renumber a layer: ids are baked into geometry. Add new ones at the end.
