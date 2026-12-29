# The look: light, air, clouds, film

What the picture is matched to, where each number comes from, and what is a guess. Code: `src/sky/`, `src/core/env.ts`, `src/core/shadows.ts`.
Photos are the openly licensed ones in `data/raw/photos` (looked at and sampled, no pixels used). Facts about light: `docs/research/street/light-weather.md`.

## Date
30 October. Solar noon 12.00 IST, sun declination -13.85 degrees, sunrise 6.14, sunset 17.46 on bearing 255. The cable bridge bears 256, so the sun
sets at the end of the road for anyone riding west. (Computed with the solar equations, not observed.)

## Targets and what we reach
All values are sRGB. "Ours" is worked out with the film curve in numbers, or sampled from a screenshot where marked S.

| Where | Photo | Ours |
|---|---|---|
| Clear day, sky high up | 104/144/206 (Durgan Cheruvu Road 93320) | 98/149/200 |
| Clear day, sky at 15 degrees | 142/181/235 | 147/180/210 |
| Sunset, high, away from the sun | 113/121/144 (Sunset at Durgam Cheruvu) | 123/121/133 |
| Sunset, above the sun | 202/180/158 | 183/164/163 |
| Sunset, near the sun | 210/171/135 | 223/189/144 |
| Sunset, horizon under the sun | 153/123/103 | 157/119/103 |
| Sunset, horizon away | 97/96/97 | 97/103/110 |

The sunset rows of "ours" are from before 24 December; for today's numbers see "The day in numbers" below. Night: see "Night sky".

Sun against shade on a level road at 15.4 h: 4.3 to 1 (from the air model; wall and road shade differ).

## How it is made
- **Air**: single scattering plus an estimate of many bounces, worked out on the CPU at 645, 545 and 445 nm. Cameras record a deeper blue than that gives,
  so blue air is saturated by up to 0.85 on clear days. That is a match to phone pictures, not physics.
- **Evening smoke**: the physical model alone gave a bright horizon; the photo has a dark, grey-brown band there. Loss, glow and warmth of a smoke layer
  (nine numbers) are fitted to eight points of ONE photo. Other evenings will differ.
- **Afterglow**: colours follow the estimates in light-weather.md, not a photo.
- **Night**: gradient from three photos. City light falls on clouds from below; the moon counts for an eighth, so rims show only close to it. About sixty
  stars in the whole sky, none under 25 degrees.
- **Clouds**: one 64 cubed noise, ray-marched into a panorama, a strip every few frames. The noise repeats every 10.4 km; past 3 km a second, tilted
  reading pushes it about so no rows form.
- **Film**: AgX with gain 1.45, contrast 1.4 and colour 1.15 by day (sun above 9 degrees), 1.15, 1.24 and 1.32 below 1 degree; blended between (`expose` in `tone.ts`).

## Haze over distance (24 Dec 2026)
Measured on dark and pale ends of whole bands of the picture (darkest and palest 2 to 3 %), sRGB, all photos on Wikimedia Commons. Distances from the
solved cameras in `landmarks/cable-bridge.json` and from the map, +-15 %. "Veil" is the light on the darkest things as a share of the sky at the horizon.

| Photo | When | Horizon sky | Dark things | Veil | Loss per km |
|---|---|---|---|---|---|
| `cable-bridge/aerial_view_of_durgam_cheruvu_and_hitech_city.jpg` | 21 Aug 2026, 07:57 | 156/173/191 | 1 km 8/15/25, 2 km 32/37/47, 4 km 53/60/74 | 1, 5, 11 % | 0.03 |
| `cable-bridge/aerial_view_of_durgam_cheruvu_cable_bridge.jpg` | 21 Aug 2026, 07:58 | 175/185/196 | 1 km 19/28/37, 2 km 62/76/90, 4 km 83/102/124 | 2, 15, 28 % | 0.08 to 0.12 |
| `inorbit/inorbit_mall_and_its_urban_neighborhood_from_jubileehills.jpg` | 6 Jan 2025, 09:53 | 130/169/211 | 0.8 km 11/26/41, 1.25 km 33/44/58 | 3, 6 % | 0.03 to 0.05 |
| `inorbit/inorbit_mall_from_other_side_of_durgam_cheruvu.jpg` | 6 Jan 2025, 09:54 | 133/160/194 | 0.76 km 27/29/39, 1.15 km 40/62/84 (glass) | 4, 13 % | 0.05 (glass not counted) |
| `cable-bridge/durgam_cheruvu_cable_bridge_02102020.jpg` | 2 Oct 2020, 15:49 | 176/188/204 | 1 km 27/44/53 | 5 % | 0.05 |
| `knowledge-city/Durgam_Cheruvu_Panorama_V2.jpg` | 5 Jan 2025, 15:56 | 139/158/189 | 0.65 km 12/17/31, 1.7 km 50/47/45 | 2, 9 % | 0.03 to 0.05 |

Contrast left, against 600 m: first photo 100 % at 1 km, 98 % at 2, 93 % at 4; second 96, 87, 66 %. Ours from the same camera: 16.4 h 110, 84, 63 % (before
102, 63, 45 %); 8 h 100, 92, 68 % (before 118, 99, 63 %). Nothing at 0.5 km was measured by itself; the nearest band is 0.6 km.
Morning and afternoon do not differ in these photos, so the hours between 9 and 16 share one value and only dawn and evening add haze.
We use 0.05 to 0.06 per km at 550 nm (`loss()` in `atmo.ts`, from the same dust as the sky), plus a little blue loss from the air itself. That is clearer
than the estimate in `street/light-weather.md` (0.3 per km). Photographers favour clear days and cameras deepen shadows, so the truth may lie between.
Shaded asphalt, share of white: photos 7 % (`cyber-towers/kv3048282_18.jpg`) and 3.8 % (tree shade, `corridor-bridge/kv_1453318_414.jpg`), both with a burnt-out sky.
Correction: KartaView stamps are UTC. These two were first noted here as 06:26 and 07:24; in local time they are 11:56 and 12:53, so they say nothing about mornings.

## Guesses
- Dust: optical depth 0.07 on a clear afternoon fits the photos above, 0.75 in thick mist is a guess. Shaded streets keep the light fitted to street photos (`STREET` in `atmo.ts`). How much haze dawn and evening add by themselves.
- Middle of the lit towers at x -450, z 150, by eye from the map.
- Share of sky a street sees (0.47), and its rise after sunset so roads stay readable.
- Lowest green and blue in the last sunlight (0.42 and 0.14 of red).

## For other systems
- `ripples(xz, rain)` in `src/sky/wet.ts`: slope of a puddle's surface under rain.
- `env.u.ambient`, `hazeAway`, `hazeSun`, `hazeGlow`, `dim`, `sunVis`, `exposure` are shared uniforms; `env.clouds.shadow(pos)` is the shade of passing clouds.
- three.js r188 does not notice when a texture is swapped for another with the same `version`, and skips refreshing meshes whose material has no
  nodes of its own. Update such textures in place.

## Still wrong
- Straight up, the panorama's pole shows as faint spokes when a cloud passes over it.
- No contact shade (ambient occlusion) at any quality level.

## The ordinary day is pale (24 Dec 2026)
Medians of the smooth part of the sky in every dated open photo in `data/raw/photos/` between 7 and 17.2 h, one value per day so that a long trip counts once. 270 photos, 46 days, 2008 to 2026, sRGB:
| Days | Sky high in the frame | Sky low | Blue minus red, high: quartiles | low |
|---|---|---|---|---|
| all 46 | 197/218/230 | 198/214/222 | 12, 31, 59 | 7, 19, 39 |
| 36 days, 8.5 to 16.6 h | **203/221/228** | **203/217/222** | 11, 26, 55 | 7, 16, 38 |
So a deep blue sky (blue minus red above 75) is one day in about five; 8 November 2025, from which most of our solved landmark photos come, is one of those and not the rule.
The six aerial photos of the haze table above are clear days too. They set the distance on a clear day; the street frames of 23 Nov 2020 and 24 Jan 2022 set the ordinary one.
Phones differ in exposure and white balance by more than our tolerance (14), so only medians over several cameras are used to choose light and film. `tools/colour.py` holds the photo patches and compares.

Sun against shade on one surface, seven pairs in open photos of 8 November (clear), shown linear light, red/green/blue: 7.4/5.2/3.4, 6.7/5.8/4.5, 10.8/9.3/6.7, 7.1/6.4/5.0, 9.0/7.3/5.2, 10.9/8.1/5.2, 7.3/5.1/3.4; median **7.4/6.4/5.0**.
The same asphalt reads about 183/175/168 in the sun and 73/73/79 in the shade: shade is grey, not blue. On the hazy morning of 23 Nov 2020 (`kv3277305_0165`, sun about 20 degrees up) the shadow of an auto on the road reads 63/61/59 beside 104/91/81: only 2.8/2.2/1.9 to 1.
A second shadow in the same frame gives 2.2/1.9/1.4. So haze takes more than half of the contrast between sun and shade.

What follows from it in the game (`src/core/env.ts`, `src/sky/atmo.ts`, `src/sky/tone.ts`; `?pale=0` shows the state before, for one day):
- An ordinary day is dusty from about 7 h until the traffic thins; rain washes the air and it takes most of a day to get dusty again; about one day in five is blue, never the first. The share comes from the 46 days above, how long the air stays clean is a guess.
- A thin white sheet very high up, bluer overhead and whiter towards the horizon. It is a stand-in for thin cirrus and high dust, fitted to the sky medians, not measured.
- One film for every day: lightness 1.45, contrast 1.4, colour 1.15; at dusk and at night 1.15, 1.24, 1.32 as before.
- Haze begins to show beyond some 150 m: the first 60 m count only in part (a guess at how much of a thin veil a camera's black swallows).
- Compared by `tools/colour.py` (views and patches in `data/dossier/colour.json`): sky high 206/214/224 against 206/219/231 in the photos, sky low 208/215/221 against 212/218/224 (medians of nine views; before 145/176/210 and 153/185/217). Sun to shade on the road at Mindspace at 11 h 4.4/3.8/3.3 to 1.
- The clear-day photos disagree with each other: one phone shows white wall panels at 219/228/243 beside a sky of 99/131/186, another asphalt at 198/190/180. Our lightness follows the walls; the asphalt then stays darker than in those photos.

Clear days (after rain, or one in five): the shade was still nearly black and blue there (road at Mindspace 38/49/62 beside 134/134/133, 12/8/5 to 1). The sky's own colour now hardly reaches it and it gets more light; the sky's blue is less strong. Now 54/57/59 beside 139/136/132: 7.0/6.0/5.3 to 1, photos 7.4/6.4/5.0.

## Night sky (24 Dec 2026)
Read by height in five open photos taken among or above these towers (Skyline at Night, Urban Landscape, HCLTech T-Works Sattva, Night in Hyderabad 29950 and 81726); heights estimated from the lens of a phone held level, so good to a few degrees:
| Degrees above the horizon | 26 | 17.5 | 13 | 8.6 | 4.2 | 2 |
|---|---|---|---|---|---|---|
| sRGB | 36/36/42 | 39/39/45 | 45/44/51 | 53/52/59 | 66/65/73 | 78/77/84 |
Blue is above red at every height in all five: the white lamps of this district give a violet grey glow, not the brown orange of sodium light. (The older rule of this file, warm near the horizon, came from one spot of one photo.)

## The day in numbers (25 Dec 2026)
All from `node tools/sky-day.mjs sun | stages | photo | day` (the game's own code, no browser).
- **Sun**: within 0.05 degrees in height and 0.13 in bearing of the NOAA equations for 30 October, the game's date. The sun is worked out without refraction, so it touches
  the horizon some 4 minutes early in the evening. A real 25 December differs: sunrise 6.44 instead of 6.14, noon 12.16 at 49 degrees instead of 12.00 at 59, sunset 17.49 on
  bearing 246 instead of 17.46 on 256 (10 degrees left of the bridge). Civil dusk 18.13 against 18.08. The hours of dawn mist and haze are tied to 30 October as well.
- **Night sky**: 1 to 6 off (sRGB) the mean of the five photos at every height.
- **Ordinary day, low sun** (9 December, 17.05 h): horizon 201/201/196, photo 192/201/199. High up phones differ by more than we do: 187/227/254 and 138/191/231 on two December days.
- **Sunset, sun at 3 degrees**: shaped like "Sunset at Durgam Cheruvu" but 1.25 stops lighter; with that taken out 20 off on average. Still wrong: the haze band under
  the sun is 201/156/109 where the photo has 153/123/103, as light as the sky above it instead of darker.
- **Haze**: 0.14 per km from 10 to 16 h on an ordinary day, 0.05 on a clear one, 0.31 at 6.3 h, 0.22 at sunset, 0.16 at 20 h, 0.05 at 23 h. The photos of clear days give 0.03 to 0.12.
  `light-weather.md` guesses 2 to 4 km of sight on a December dawn (1 to 2 per km); ours is 13 km. No photo settles it.

**Twilight, a second photo**: "Sunset over Hyderabad's Thub cranes and high-rises in view" (Mohammad Anees Qamar, CC BY 4.0, Wikimedia Commons; clock unknown, lamps lit, sun about 5 degrees down
by the likeness, guess). Heights from the row of far houses and a 26 mm phone lens (guess), +-1 degree near the horizon.
| Degrees above the horizon | 28 | 24 | 19 | 13 | 8.5 | 5 | 3 | 2 | 1.4 |
|---|---|---|---|---|---|---|---|---|---|
| Photo | 82/81/89 | 99/97/106 | 126/122/135 | 162/156/165 | 187/173/169 | 209/168/142 | 230/145/100 | 227/120/82 | 199/105/81 |
| Ours, sun -5 | 120/122/160 | 131/131/164 | 143/140/167 | 158/151/170 | 172/161/167 | 188/159/142 | 174/128/108 | 153/104/98 | 137/93/98 |
| Trial `?dusk=1` | 96/97/113 | 107/107/123 | 123/122/136 | 144/143/159 | 169/166/176 | 204/173/155 | 208/149/119 | 195/128/119 | 180/117/126 |
Ours is too blue high up and too dim in the band above the horizon. Opposite the sun it also gets darker until the sun is 4 degrees down and then lighter again (50/63/88, then
86/88/111 at 3 degrees up), because the smoke lets go before the city glow has taken over; the trial brings that rise from 26 down to 8. The trial also takes the blue out of walls and shade
after sunset. Its nine numbers (`DUSK` in `atmo.ts`) are fitted to this ONE photo, by numbers only: not seen in the game yet.

**Grey air at sunset, trial `?near=1`**: towers against the sunset turned red (107/66/60 on the bridge at 17.7 h). In "Sunset at Durgam Cheruvu" the block beside the sun is 84/82/81 where the
sky next to it is 144/122/105, and the near hill 42/42/47. With the trial at full strength the tower was 67/80/89, now three quarters of that. Seen at 17.5, 17.7, 17.9 and 6.3 h.
