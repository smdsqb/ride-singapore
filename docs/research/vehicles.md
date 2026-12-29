# Vehicles: models, sizes, format

Files: `public/assets/vehicles/*.glb`, manifest `public/assets/vehicles/vehicles.json`, credits `credits/vehicles.json`.
Made by `node tools/heavy.mjs cpu -- node tools/assets-vehicles.mjs [id ...]` from raw models in `data/raw/vehicles/` (git-ignored; fetch with
`tools/assets-vehicles-fetch.py <uid8>`). Specs per vehicle: `tools/assets-vehicles-specs-*.mjs`. Quick picture without browser or GPU:
`node tools/assets-vehicles-draw.mjs public/assets/vehicles/auto.glb --node lod0,lod1,lod2 --out x.png` (`--night` lamps only, `--solid`
glass opaque as in the game, `--paint 8a1518`).
Bake beside the game with `--stage` (to `data/raw/vehicles/stage/`), look at it, then `node tools/assets-vehicles.mjs --publish id ...` copies it
into the game and rebuilds manifest and credits. `--near` adds the finest level, `--inside` cabin and driver of the cars (needs `--near`).
The stage also keeps `one/<id>.glb` with all levels in one file, for pictures only.

## Format
- Metres, forward -z, up +y, wheels on y = 0, origin in the middle of the box on the ground. Right-hand drive: the driver sits at +x.
- Traffic files have three root nodes `lod0`, `lod1`, `lod2`. The finest level, for the last 8 m, lies in a file of its own, `near/<id>.glb`, to be
  fetched after the start: root node `near` (about 20,000 triangles, same attributes and wheel order) and, for cars baked with `--inside`, a root node
  `driver` (kind 8 = shirt, white, to be tinted). Manifest: `near` triangles, `nearFile`, `nearBytes`, `driver`. Glass is only ever a window.
  Shapes: `tools/assets-vehicles-near.mjs`, per car `tools/assets-vehicles-near-cars.mjs`. Player files have named moving nodes instead; `nodes` in the manifest gives
  name, parent, pivot and, where it turns, the axis. The needle stands at 0 km/h; `dial` holds centre, radius, km/h range and the angles
  `a0`..`a1` in degrees, clockwise from the top as the rider sees it.
- `KHR_mesh_quantization` and `EXT_meshopt_compression` are required, so the loader needs `MeshoptDecoder`. No picture textures.
- Materials: `paint` (base colour = default paint, tint it), `trim`, `glass` (blended), `headlight`, `taillight`, `indicator`.
- `COLOR_0` is linear colour times baked ambient occlusion.
- `_PART` (four normalised bytes): x·255 = wheel number (0 = body, n = entry n of `wheels` counted from 1), y·255 = 0 trim, 1 paint, 2 glass,
  3 headlight, 4 taillight, 5 indicator, 8 shirt, z = roughness (0..1 in 16 steps), w = ambient occlusion alone.
  On `bus_city` x·255 = 9 and 10 are the leaves of the front door, modelled shut in `lod0` and `near`; `doors` in the manifest gives for each the
  foot of its hinge (x, y, z) and `open`, the angle in radians about +y. The rear door does not move.
- Normals are 8 bit, in `near/*.glb` 16 bit filled with 12: with 8 a calm bonnet shows ripples under strong contrast.

## Lamps and shading
- Glass is opaque in the game, so a cover glass would hide the lamp behind it. The cover itself therefore carries the lamp kind and what lies
  behind it is dropped. A whole housing is one kind; in `near` clear reversing and amber sections are cut in with clean edges.
- Reflectors in the bumper, third brake lamps and fog lamps are trim: they do not glow.
- `lights` in the manifest: one point per side in the middle of the outward lamp face, on the lens. The bicycle has only a rear reflector and so no `head`.
- `node tools/assets-vehicles-check.mjs` proves it for every file: each point within 6 cm of a surface of its own kind, left and right in pairs, on
  two-wheelers in the middle, no glowing patch without a point, nothing glowing on glass or roof. Run it after every publish.
- Paint edges bent by less than 40 degrees are shaded smooth, in every level; sharper ones and borders between materials stay creases.
- // guess: the amber and reversing sections in `near` follow common practice for the class, not a photo of each car.

## The finest level of the cars
- Rubber round windows and lamps is dark grey, 6 to 8 mm; shut lines are 3.5 mm dark with a soft shadow of 6.5 mm on each side (paint only).
- Headlamps are sunk housings 35 mm deep with chrome ring, reflector and lens, without cover glass, because glass there could not be told from windows.
- // guess: two pressed channels in the roof (depth 4.5 mm), extra crown of 20 mm (suv_ladder) and 14 mm (mpv), grille bars, chrome strips, dark
  lower lip of sedan_mid, wipers, cabin trim, seats and driver. None of it follows one particular model.

## The finest level of the rickshaw
- All of it is modelled in code. Body: `tools/assets-vehicles-three.mjs`, a nose made of outlines seen from above, one for every height, with the windscreen cut out of it, and an open tub
  behind. Hood: cloth over bows with a lining, a sewn roll and a hem in front. // guess: the curves between the outer measures, everything inside and underneath, number of bows, stitching, the exact fall of the cloth.
- Read off photographs from this area (`data/raw/photos/street/kv_2556495001`, `kv_846825186`, `data/raw/vehicles/photos/auto_1`): faded grey-green
  top piece with a light piping along the seam, wide pane of dark film at the back, stud row, louvres, FOR HIRE at both ends, O and K, KEEP DISTANCE,
  tall lamps of red, flasher, red, plate under the right lamp, red and white strip, mudflaps, bars on the rear guards, lozenges on the front hem.
  // guess: exact sizes (scaled from the photos), green seats for all, lemon and chillies on every one. The maker's badge is a blank plate.
- `tools/assets-vehicles-decals.mjs` lays letters, slots and stripes on the sheet metal as triangles; no texture is needed.
- `bus_city`, face after `data/raw/photos/street/wc_Hitec_City__Hyderabad__82499_` (white diesel bus of this area): T.G.S.R.T.C in white capitals on the dark
  top of the windscreen, two round lamps a side in a grey panel, pressed grille wider at the top, depot code in a navy box, route cards behind the glass at the
  kerb side, painted bumper, orange line under the windows (seen on all three photographed bus types). The amber board above comes from the electric bus.
  // guess: everything at the back (no photograph found): emergency exit, red and white tape, depot code; which depot runs which route.
- `sedan_cab`, after `wc_Near_Hitec_City_Road__70522_` and `wc_Bicycle_lane_in_Hyderabad_Hitec_City`: short yellow tape under the front window, white tape on the
  front bumper, toll tag and label on the windscreen, bare steel wheels, mudflaps; phone and towel from `street/traffic.md`.
  // guess: tape on the rear doors, red tape at the back, one towel on the driver's seat.
- `parts/delivery_box.glb` (`tools/assets-vehicles-parts.mjs`, own work): insulated box of a food rider, about 0.42 m cube, red or orange after `street/people.md`; key `parts` in
  the manifest says where it stands on scooter, bike_commuter and bike_classic. // guess: zip, piping, foot, reflecting band, words (plain "HOT FOOD", no firm is meant).
- Pictures in the game: `tools/assets-vehicles-shots.mjs`, list of views in `shots/vehicles.json`.

## Two-wheelers modelled here
- `bike_commuter` and `scooter` are own models (`tools/assets-vehicles-moto.mjs`), shape after photographs of the class, a guess. The downloaded
  models used before fell into loose pieces from close by; no part of them is left.
- Looked up in listings, not makers' sheets: Hero Splendor Plus 2000 mm long, 720 wide, wheelbase 1236, seat 785, tyres 80/100-18; Honda Shine 125
  2046 long, wheelbase 1285, seat 791; Honda Activa 6G 1833 long, wheelbase 1260, seat 764 to 765 (one listing says 692), rear tyre 90/100-10
  (https://www.autocarindia.com/compare-bikes/honda-bikes-activa-6g-vs-hero-motocorp-splendor-plus,
  https://www.autocarindia.com/bikes/honda-bikes/shine/specifications). Ours: wheelbase 1.25 and 1.255 m.
- Leg guard and the guard for a sari on the left are usual on Indian commuters. // guess: their exact shape.

## One draw per vehicle and level
All primitives of a level share the same attributes, so they can be merged and drawn instanced with one TSL material. Sketch, not tested in the game:

```ts
const part = attribute('_part', 'vec4'), wheel = part.x.mul(255).round(), kind = part.y.mul(255).round()   // three.js lowercases the name
// position: for wheel > 0 turn about x by distance / r around wheels[wheel - 1], front ones also about y by the steering angle
const base = select(kind.equal(1), paint.mul(part.w), vertexColor().rgb)
const glow = select(kind.equal(3), head, select(kind.equal(4), tail, select(kind.equal(5), blink, 0)))
```
Glass can stay opaque and dark in that material; from outside at street distance the difference is small.

## Sizes
Lengths follow the class of vehicle named in each spec. They are typical values from general knowledge, not measured and not looked up one by one.
// guess: every length, width and tyre radius below unless the lead finds a data sheet.
| id | meant as | length m |
|---|---|---|
| auto | three-seat passenger auto, yellow body, black hood; modelled in code (`tools/assets-vehicles-three.mjs`) | 2.70 |
| auto_cargo | goods three-wheeler with open bed; modelled in code, shape of cab and tray is a guess | 3.16 |
| scooter, bike_commuter, bike_classic | 110 cc scooter, 110 to 125 cc commuter, 350 cc single | 1.82, 1.92, 2.14 |
| bicycle | 28 inch roadster | 2.0 |
| hatch_micro, hatch_modern | very small and small hatchback | 3.1, 3.96 |
| sedan_city, sedan_mid, sedan_cab, saloon_old | saloons; cab = sedan_city with yellow plates, steel wheels, tape and tags; saloon_old rare | 4.3 to 4.4 |
| suv_box, suv_soft, suv_ladder, mpv | compact SUVs, ladder-frame SUV, three-row people carrier | 4.3 to 4.5 |
| van_staff, bus_staff, bus_city | office shuttle van, company bus, 12 m city bus | 5.9, 8.7, 12.0 |
| mini_truck, truck, tanker | one-tonne pickup, goods lorry, water tanker | 4.05, 7.2, 7.5 |
| tractor, loader | farm tractor (sand and water trailers), backhoe loader | 3.4, 6.2 |

## Clearance between road and lowest part
Agreed with the lead on 2026-12-24; figures of the nearest real cars from listing sites, not makers' sheets
(https://gaadiwaadi.com/ground-clearance-of-cars-in-india-complete-list/, https://www.bajajfinserv.in/maruti-suzuki-baleno-ground-clearance,
https://www.bajajfinserv.in/maruti-suzuki-ertiga-ground-clearance): Verna 165 mm, Baleno and Ciaz 170, Alto 160, Ertiga 180 to 185, Creta 190, Scorpio 180.
| sedan_mid, sedan_city, sedan_cab | hatch_modern | hatch_micro | saloon_old | suv_box, suv_soft | mpv | suv_ladder |
|---|---|---|---|---|---|---|
| 16.5 cm | 17 | 16 | 16 (// guess) | 19 | 18.5 | 20 (// guess, the list says 18) |

The lowest part is the silencer; sump guard, front arms, floor, rear axle and exhaust are added where the sources have nothing.

## Guesses and gaps
- City bus: the model is painted in one colour, the livery is laid on by height in `src/traffic/looks.ts`. A search on 2026-12-24 found TGSRTC's
  service classes but no source that fixes a colour per class. No operator name or logo is on the model. // guess: route "216 HITEC CITY" on its board.
- // guess: paint choices and their order in `paints` (white first because it is the most common).
- Plates are blank: white for private, yellow for commercial vehicles; `plate` gives position and size for lettering.
- The city bus is modelled here (`tools/assets-vehicles-bus.mjs`): 12.0 x 2.5 x 3.1 m, two doors on the left, sliding windows with guard rails, slatted
  steel grille, round lamps, route board. Sizes and marks from `docs/research/street/traffic.md`; // guess: the shape in between, no make is copied.
  The staff bus copies a round-nosed foreign type.
- Wheel-house linings, sump guard, floor and exhaust of the cars, the sewn front edge and the hem of the rickshaw's hood are made here. // guess: shape.
- No riders in the traffic files, a driver only in the finest level of the cars: use `seats` and `rider` anchors.

## Rights
`bike_commuter`, `scooter` and `bus_city` are this project's own work. Every downloaded source is CC BY 4.0 by the licence field of its Objaverse 1.0 entry; author and page are in `credits/vehicles.json`. Badges,
plates and maker names were removed. Left out because the file looked taken from a commercial game or the uploader's claim was doubtful:
3b872d0c, 20235fc4, 004bef02, 1e3be91c, 26b14a10, be4e08a6 and one uploader's whole set. The licence fields of the models that are in use
were not checked against the live source pages.
