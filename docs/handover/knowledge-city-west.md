# Knowledge City, west part: hand-over, 25 December

## State
- `src/landmarks/knowledge-city-west/`: Argus (Microsoft, ServiceNow), Orwell (State Street, EPAM), Nova (Goldman Sachs), the new block (Citco), the front on Knowledge City Road, shell canopies, gates, median, rock.
- Done on 25 December from the owner's pictures 25 and 26: roofs (`roofs.ts`), Orwell's north-west wall and ground floor, slab ledges and upright bars on Argus, bands 24 cm proud on Orwell, SATTVA under the canopy edge, tenant names, raised garden between Argus and Orwell with its plants, two blue-roofed sheds, seams under the shells.
- Triangles, narrow and wide road: near 42,824 and 44,839 of 45,000, close 21,664 and 24,002 of 25,000; far 2,868 of 3,000. Longest piece under 3 ms. **The wide road has no room left near by: whoever adds must take away.**
- **Nothing built on 25 December has been seen in the game**, only in CPU stills beside picture 26. Views: `knowledge-city-west.views.json` (names with `old-` are the older places, some stand in the old road).

## The wide road
Live since the bake of 25 December, 12:23. `BAKED_WIDE = true` in `road.ts`; `check-road.mjs` says "fits". Terraces, gates, median, hoarding, walls, lamps, marks and plants follow this one word. To look at the other one: `?kcr=old`, or `KCW_ROAD=old` in node.
- **Open:** `data/dossier/clear/knowledge-city-west.json` was written anew for the wide road (2,184 plants) after that bake. The plants in the world are still those of the old list until `pipeline/scatter_plants.py --patch` or the next plants bake.
- After any later bake of this road: `node src/landmarks/knowledge-city-west/check-road.mjs`, `node tests/landmark-floors.ts knowledge-city-west`, `node src/landmarks/knowledge-city-west/clear.mjs`, then the patch.

## To do, most visible first
1. Look at the views in the game: tone of the glass, ledges on Argus, garden plants, seams under the shells, night.
2. Court sides of Argus and Orwell and the new block are plain glass with bands; no picture shows them from near.
3. Two tenant boards on Argus cannot be read in the pictures: plain plates.
4. Overlaps left: 26 kinds, 15.1 m2, none of them in the open (`tests/landmark-overlaps.ts`).

## Guesses
Openings' bars on Orwell's ground floor; louvres, circles and what lies under the raised garden (height +-1.5 m); walls and height of the blue-roofed sheds; kinds and spacing of all plants in the courts and on the garden; roof plant heights; everything about the courts' paving.

## Traps
- The blob `vea9fb66a72` and `g-274_576` in the height raster are trees of the raised garden, not buildings (facts file, `notBuilt`).
- `text()` has no "&": use `letters()` for names with it.
- The last band of `storeys()` is 2 cm higher than the slab, so that it does not lie in one plane with the roof. Keep it.
- Blue tint of the glass in CPU stills comes from that renderer's sky.
- Aerial pictures: facts only, no pixels, no tracing.
