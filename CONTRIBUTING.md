# Contributing

Thank you for helping. The goal is the whole of Hyderabad, built by the people who know it, area by area.

## The top priority: accurate buildings

**The accuracy of the buildings comes before everything else in this project. Please take it very seriously.** Somebody who passes a building every day must recognise it at once and find nothing wrong with it. A beautiful building that is wrong does not go in, whoever made it.

| What must be right | How exact |
|---|---|
| Place and outline | at least 90 % overlap with the mapped outline, no wall more than 1.5 m out |
| Height | within 5 % of a sourced height, or within one floor if only the floors are known |
| Floors and window bays | the same number as in reality, counted on every side that faces a road |
| Colours and materials | as in photos taken by daylight |
| Name, signs, gates, entrances | the right words, on the right side of the building |

If you add or change a building:

1. **Collect the facts first, then build.** Write each fact and its source into `docs/research/landmarks/<id>.json`, and say whether it was measured, counted, estimated or guessed. [docs/ACCURACY.md](docs/ACCURACY.md) explains the file.
2. **Never fill a gap with something that merely looks good.** If you do not know the back of a building, keep it plain, mark it `guess:` and list it under `unknown`. An honest gap can be closed later. An invented front looks like a fact, and nobody checks it again.
3. **Measure it:** `npm run accuracy -- <id>`. The first time, fetch the mapped outlines with `node tools/fetch-osm.mjs buildings` (about 8 MB). The tool checks outline and height. Floors, bays, colours and signs you have to compare with photos yourself.
4. **Show it.** Put a photo and a picture from the game, taken from the same spot, side by side into the pull request. The photo must be your own or openly licensed ([what you may bring in](#what-you-may-bring-in)).

If a building is too heavy for the time budget, leave out small detail. Never change its place, outline, height or number of floors for speed or looks.

**Not everything is right yet.** The outlines come from maps, but the fronts of most ordinary buildings are still invented: [what is guessed](docs/GUESSES.md). Correcting a building that is there is worth as much as adding a new one.

## Most wanted

1. **More of Hyderabad.** The game covers 4.5 by 4.9 km around HITEC City so far. Next could come Gachibowli, the Financial District, Kondapur, Jubilee Hills, Charminar, Tank Bund, or the part of the city you know best.
2. **A faster game.** Smoother frames, a shorter wait before the ride begins, less memory, above all on phones.
3. **More side quests and fun things to do.** New jobs, races, challenges, surprises and silly things to try on a bike.

[Open work](docs/OPEN-WORK.md) says where to start with each. There are two ways to help.

## You know the place

Open a **"Something is wrong at a place"** issue. Say where it is and what is really there. A photo you took yourself is worth more than anything else.

This counts for places the game does not have yet as well: tell us which part of the city should come next, and what nobody may leave out there.

## You write code or make models

1. **Ask first if it is large.** Open an issue, or comment on one, before you spend a weekend on it. Small fixes need no issue.
2. **Fork** the repository and make a branch.
3. **Make one change.** A pull request that does one thing is reviewed quickly.
4. **Check it:** `npm run types` and `npm test`. Two tests are known to fail ([open work](docs/OPEN-WORK.md)); yours must not add a third.
5. **Look at it.** For anything visible, put a picture from before and one from after into the pull request. For a building, add the real photo from the same spot.
6. **Open the pull request.** The checks run by themselves. For your first one the maintainer has to start them.

The maintainer reviews, asks for changes or merges. A "no" is about the fit with the game, not about you.

## Rules that matter here

- **True to the place.** [Accurate buildings](#the-top-priority-accurate-buildings) first of all, and the same goes for roads, signs and names: they come from a source, and the source is written down in `docs/research/` or `data/`. If you must guess, mark it: `// guess:`.
- **Fast.** Every system has a time budget in [docs/CONTRACTS.md](docs/CONTRACTS.md). If your change can cost time, run `npm run perf` before and after, and put both results in the pull request.
- **Real physics.** SI units, fixed step, nobody rides through walls.
- **`public/world` is baked.** Change `pipeline/` or `data/`, not the files in `public/world`. Say so in the pull request if a new bake is needed; the maintainer runs it.
- **Two kinds of graphics.** It must run on WebGPU and on WebGL 2 (`?gl=1`). Write shaders in TSL, not in raw WGSL or GLSL.
- **Left-hand traffic,** km/h, and TG on number plates.

## What you may bring in

| Yes | No |
|---|---|
| photos you took yourself | Google Maps, Google Earth, Street View, Apple Maps, Bing, Esri: no pictures, no tracing, **no measuring or counting from them either** |
| OpenStreetMap, Wikimedia Commons, KartaView, Mapillary, within their licences | anything with NC or ND in its licence, or with no licence |
| CC0, CC BY, OFL, MIT, Apache, public domain | models or textures ripped from other games |
| models, sounds and code you made | copied company logos (plain lettering is fine) |

Every third-party file needs an entry in `credits/<topic>.json`: title, author, source, licence, licence URL, changes. The game shows these on its Credits page.

Do not photograph security posts, police or military sites, or people's faces close up for this project.

## Licence of what you give

What you contribute is under the licence of the part it goes into ([LICENSING.md](LICENSING.md)): code under the AGPL (version 3 or later), city data under ODbL, art and writing under CC BY 4.0. You keep your copyright. By opening a pull request you say that you have the right to give it.

## Baking the city

You only need this to change the ground, roads, buildings or plants. It takes over an hour, and several gigabytes of downloads.

```sh
python3 -m venv data/.venv
data/.venv/bin/pip install -r pipeline/requirements.txt
node tools/fetch-osm.mjs          # OpenStreetMap
data/.venv/bin/python tools/fetch-overture.py building
data/.venv/bin/python tools/fetch-dem.py
npm run bake
```

**This list is not complete.** The bake was only ever run on one computer, and some inputs in `data/raw` (satellite scenes, canopy heights, laser tracks) have their own scripts in `pipeline/`. Writing down the whole way from nothing to a finished bake is open work.

## Behaviour

Be kind. The [code of conduct](CODE_OF_CONDUCT.md) applies everywhere in this project. How decisions are made is in [GOVERNANCE.md](GOVERNANCE.md).
