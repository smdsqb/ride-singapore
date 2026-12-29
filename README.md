# Ride Singapore

Ride a bicycle, a scooter or a motorbike around Marina Bay and the Downtown Core: the CBD, Gardens by the Bay, Chinatown, Kampong Glam, Little India and over the Singapore River. It runs in your browser, with nothing to install.

**The goal: the whole of Singapore.** Today the game covers about 22 square kilometres in the centre of the city: Marina Bay, the financial district, the historic districts and the park connectors around them.

**The top priority: accurate buildings.** Every building must stand where it really stands, with its real outline, height, number of floors and front. This comes before everything else here.

**[Play it](#run-it)** (best on a computer)

*Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Building footprints and heights © their sources: OpenStreetMap, Google Open Buildings (CC BY 4.0) and Overture Maps.*

- About 4.5 by 4.9 km of the real city: some 4,200 modelled buildings, 316 km of lanes and roads, and the bay, the river and Fort Canning hill.
- Traffic that drives on the left, people, weather, and a day that passes.
- Built with [three.js](https://threejs.org) (WebGPU, with WebGL 2 as the fallback) and TypeScript. No ready-made game engine, and no server behind the game.

This is a fork of [Ride Hyderabad](https://github.com/Saimanish123/ride-hyderabad) by Saimanish and contributors — the engine, the traffic and the idea are theirs; the city here is Singapore's. Under the [GNU AGPL](LICENSE), version 3 or later, like the original.

## Run it

You need [Node.js](https://nodejs.org) 24, Git and about 1 GB of free disk space.

```sh
git clone https://github.com/smdsqb/ride-singapore.git
cd ride-singapore
npm ci
npm run dev
```

Leave the terminal open and visit [http://127.0.0.1:5199](http://127.0.0.1:5199). Once the city loads, hold **W** to ride. Press **Ctrl+C** in the terminal to stop the server.

**Keys:** W, A, S, D ride · V changes the vehicle · F gets off · C camera · M map · T time of day · O photo mode · Esc pause.

**Go anywhere:** add `?ll=1.2868,103.8544,90&hour=18` to the address (latitude, longitude, heading, hour).

## Where things are

| Folder | |
|---|---|
| `src/core` | engine, streaming, ground, shared types |
| `src/bike`, `src/traffic`, `src/people`, … | one folder for each system |
| `public/world` | the baked Singapore city. Made by `pipeline/`, never edited by hand |
| `public/assets` | models, sounds, textures, fonts |
| `data` | facts and raw map extracts that the bake reads |
| `credits` | author, source and licence of every third-party file |

## Rebuilding the city

The Singapore city data is baked from open data by the pipeline in `pipeline/`:

```sh
python3 -m venv data/.venv
data/.venv/bin/pip install -r pipeline/requirements.txt
node tools/fetch-osm.mjs --singapore          # OpenStreetMap extracts (Overpass)
HYD_DISTRICT=singapore data/.venv/bin/python pipeline/terrain_fetch.py      # Copernicus GLO-30 terrain
data/.venv/bin/python pipeline/buildings_fetch_overture.py building place  # Overture footprints (run with the district env)
data/.venv/bin/python pipeline/buildings_fetch_heights.py                  # Google Open Buildings heights
data/.venv/bin/python pipeline/singapore_bake.py              # terrain, roads, ground mesh, buildings, planting
```

The stages are cached in `data/build`. `pipeline/singapore/` holds the Singapore-specific modules: terrain (`terrain.py`), water and bridges (`level.py`), the ground partition (`surfaces.py`), architecture (`buildings.py`), planting and street furniture (`scatter.py`), and the map's places (`places.py`).

Deploying on Vercel works out of the box: `npm run build` produces `dist/`.

## Licence

The code is under the [GNU AGPL](LICENSE), version 3 or later: use it and change it as you like, but whoever puts a changed version online must offer its source code too. The city data is ODbL, and third-party art keeps its own licence. [LICENSING.md](LICENSING.md) says which is which. **Read it before you reuse anything.**

Buildings, shops and offices carry their real names because the game shows a real place. The names and trademarks belong to their owners. None of them made, sponsored or approved this game. What the drivers and people in the game do and say is invented.

Based on [Ride Hyderabad](https://github.com/Saimanish123/ride-hyderabad), which was inspired by [Bike NYC](https://bikenyc.netlify.app).
