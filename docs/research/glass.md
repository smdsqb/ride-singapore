# Office glass: values for builders

Written 25 December 2026 on battery: worked out on the CPU (`.run/glass/colour*.mjs`: the game's sky, film and glass formula), **not yet seen in the game**.

## Use this
```ts
import { PANE } from '../../core/glass'          // [tint, mirror]
m.glass(...PANE.petrol, lit, seed, { spandrel: 0.26, joints: 1, rooms: ROOMS.office })
```
| `PANE.` | tint, mirror | For | Seen in the owner's pictures (sRGB, median) |
|---|---|---|---|
| `petrol` | `0x1b3c50`, 0.50 | Octave, JPMorgan, Orwell, Argus; blue-looking glass in general | 01, 02: Octave 33/51/57 and 38/54/59, JPMorgan 36/53/59 and 37/57/63; ends in the shade 24/36/40 |
| `darkGreen` | `0x1c3733`, 0.46 | Gowra Palladium, Nexity, Arete Hospitals | 02: Palladium 44/70/79 and 40/61/66, Nexity 78/96/98 with its light dashes; 15: hospital 20/33/38 |
| `nearBlack` | `0x161d22`, 0.50 | Sattva Knowledge Park, Commerzone | 13: 36/45/47 and 21/32/35; 14: 15/26/31; 15: 24/34/40, Commerzone's court 12/16/19 to 51/58/59 |
| `ribbon` | `0x2c5a5e`, 0.42 | window bands between light bands: ends of Orwell and Argus, EPAM, iLabs, podium of Knowledge Park | 13: EPAM, dark quarter 65/81/85 |
| `greyGreen` | `0x3a423e`, 0.46 | Twitza, Galaxy, ends of The Skyview | 20: Galaxy 58/61/57, Twitza 90/100/97 with its light lines, Skyview 75/82/78 |

- **Do not copy a colour out of a picture into `tint`.** Tint is the colour of the coating. The picture also holds mirrored sky or ground, haze and film.
- **Reflectance** follows from `mirror`: 3.5 % + 11.5 % x mirror², seen straight on; more at a slant. 0.42 to 0.5 is right for all five. Above 0.6 the wall turns into a sky-blue mirror. Below 0.45 rooms show by day.
- **Roughness, unevenness:** nothing to set. The shader gives every pane its own tilt (up to 0.2 degrees), a slight bulge and 8 % more or less mirror. Vary `seed` per wall. Give real `uv`: one unit is one pane across and one storey up, otherwise panes and rooms have the wrong size.
- **Blinds:** nothing to set. `ROOMS.office` and `ROOMS.flat` have them in groups of one or three panes: 42 % up, 26 % a little down, 20 % half, 12 % closed (guess). `ROOMS.dark` has no room and no blinds: plant floors, blind glass.
- **Rows:** `spandrel` is the opaque share of a storey, 0 to 0.5 (Octave and JPMorgan 1.0 of 3.9 m: 0.26). Behind it there is a dark box; the glass stays the same, as in the photos.
- **Joints:** 1 = dark, 22 mm; 2 = light caps, 65 mm; 3 = horizontal ones only; 0 = none.
- **Light bands, fins, frames, dashes** are geometry, `m.look({ col: 0xc9d3d6, rough: 0.5 })` (Orwell's bands, from a street photo), standing 0.1 to 0.3 m proud. Never paint them with a lighter tint.
- `GLASS` in `mesh.ts` stays for what it is used for now. `GLASS.darkBlue` and `GLASS.black` (mirror 0.85 and 0.7) are too bright and too blue for these buildings.

## Where the blue came from
Start view, 16.4 h, JPMorgan's upper floors, pixel 71/90/115. Light before the film, red/green/blue:

| Part | Light | Remark |
|---|---|---|
| sky mirrored by the coating | 0.021 / 0.036 / 0.072 | three quarters of all the blue. The sky there is 0.62 / 0.78 / 0.97; the coating gives back 3.7 / 5.0 / 8.2 % of it |
| haze over 179 m | 0.009 / 0.012 / 0.017 | |
| dust on the panes, in the sun | 0.008 / 0.007 / 0.005 | |
| room behind | under 0.001 | too little: real glass lets a quarter to a half of the light in, and some comes back |
| not separated | 0.014 / 0.012 / 0.002 | clouds in the glass, lamps, joints |

The film then deepens it: plain sRGB of the same light would be 78/88/105. So: the tint first (navy `0x1f3757`), then the pale sky, then the film. Exposure is not the cause; the white wall beside it is right.

From above there is a second fault. Beyond 150 m a ray that goes **down** met pale haze (0.22/0.26/0.32) instead of ground (about 0.08/0.09/0.08), so glass seen from a height mirrored a sky that is not there.

## Road and air do not agree, and why
Both open photos from the road show the same glass navy: 55/89/135 (phone, overcast, SE front) and 59/73/96, 51/63/88 (dash cam, 7:58). From above it is petrol. From the road it mirrors the sky; from above it mirrors trees and streets, and light that went in and came back
through green-blue glass shows. One set of values has to give both. `petrol` lies between: greener than the road photos, bluer than the map. That is a choice, not a measurement.

| Calculated, sRGB | road, sun, 16.4 h | road, shade | road, 7:58 | above, sun | above, shade |
|---|---|---|---|---|---|
| aim | darker, less blue than 71/90/115 | same, 64/80/101 | 59/73/96 | 37/57/63 | 24/38/43 |
| JPMorgan as it is now | 66/87/118 | 45/72/108 | 52/76/111 | 22/35/55 | 5/26/50 |
| `petrol`, today's shader | 62/86/109 | 40/70/99 | 48/75/101 | 19/34/49 | 2/25/43 |
| `petrol`, `?glass=deep` | 72/95/111 | 43/71/96 | 55/81/103 | 32/52/58 | 2/19/29 |
| `darkGreen`, `?glass=deep` | 74/100/103 | 46/77/87 | 57/86/94 | 31/52/51 | 2/20/24 |
| `nearBlack`, `?glass=deep` | 71/87/99 | 48/68/85 | 56/75/90 | 22/34/36 | 2/11/17 |
| `ribbon`, `?glass=deep` | 80/105/111 | 45/78/93 | 61/90/102 | 45/69/71 | 3/28/36 |
| `greyGreen`, `?glass=deep` | 89/104/106 | 59/79/89 | 71/90/97 | 46/61/60 | 8/24/29 |

The calculation misses the picture it was checked on by up to 5 steps per colour in the sun and by up to 20 in red (too little) in the shade and at 7:58: read the table for differences between rows, not for exact pixels.

## What the shader changes (`src/core/mats.ts`, trial `?glass=deep`, off by default)
1. Light that enters, meets blinds and floor and comes back: a petrol-grey 2 to 5 % of the light on the wall, by the brightness of the tint. In the shade it all but vanishes, so shaded glass goes nearly black. Nothing at night.
2. Rays going down meet ground (mean of asphalt, paving and trees, guess: albedo 0.13/0.135/0.10), not haze.
3. Mirror a little weaker (3 % + 8.5 % x mirror²) and a little greyer.

The values above suit both shaders; nobody has to wait.

## What makers say
Gujarat Guardian, SunGuard Solar Plus, made in India, 6 mm with the coating inside / as double glazing (NFRC 2010):

| | lets through | gives back outside |
|---|---|---|
| Blue 27 | 27 / 24 % | 12 / 13 % |
| Tru Blue 40 | 44 / 39 % | 10 / 12 % |
| Green 27 | 27 / 24 % | 13 / 14 % |
| Grey 27 | 27 / 24 % | 11 / 11 % |
| Sea Green 35 | 38 / 34 % | 19 / 20 % |
| Silver Grey 35 | 39 / 34 % | 24 / 25 % |

Source: [Guardian SunGuard Solar Plus, India](https://www.guardianglass.com/content/dam/guardianindustriesholdings/collateral/india/188006%20GGL%20Solar%20Plus.pdf), page 3.
The American range has 6 to 14 % for tinted panes and up to 36 % for silver ones: [SunGuard summary 2022](https://glass.org/sites/default/files/2022-03/Guardian_SunGuard%20Product%20Summary%204_2022.pdf).

**Our panes give back 5 to 6 %, half of what the sheets say.** That was fitted to the two dash-cam photos on 24 December; with 12 % the walls came out twice too bright. Why, is open: a dash cam crushes dark tones, and the photos may mirror less sky than assumed.
Which maker and type these buildings have is **not known**; no source names it.

## To run when mains is back
Nothing of `?glass=deep` and of the landmark walls in `?glass=map` has been seen in the game. Lists (each one picture job, at most ten views; pictures land in `shots/glass/e/`):
1. `npm run shot -- --list shots/glass-1-now.json`, then `shots/glass-2-deep.json`: start view, both dash-cam frames, two views from 230 m like the owner's 02 and 14 (camera places are guesses), Argus, Elixir, start at 20 h. Look for: petrol instead of navy, shade nearly black, rooms at night unchanged.
2. `shots/glass-3-map.json`: ten views, among them two a metre apart (`p37`, `p37b`) for things that jump. Compare with `shots/glass/s1-*.png` and `r0-*.png` of 24 December. Look for: whole towers at Argus instead of torn ones, no salt, traffic low in the glass.
3. `shots/glass-4-both.json`: both trials together.
4. `shots/glass-5-panels.json`: four places without and with `?glass=panels` (clad walls differ a little from panel to panel; seen on 24 December in a side copy, not since).
5. Frame times, alone on the machine: `npm run perf -- --route start --ab glass=map`, then `--route knowledge`, then both with `--ab glass=deep`. Limit for the map: +0.3 ms. Measured so far, standing still under load: +1.2 to 1.5 ms at Elixir, +0.45 to 0.6 ms at the junction, without counting what the small cube costs while riding.
6. `node tools/heavy.mjs gpu -- node tests/light-sums.mjs glass=map`; `node tests/mats-hitch.mjs` with the flag; one start with `?gl=1&glass=map,deep`.
