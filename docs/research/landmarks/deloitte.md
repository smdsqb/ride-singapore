# Deloitte towers, Meenakshi Tech Park, Phenom, bare concrete frame (`deloitte`)
Sources are looked at for facts only; no picture is copied. Numbers for the checks: `deloitte.json`. World metres, y = height above sea level - 560.

| Building | In our data | What it is |
|---|---|---|
| Tower 1 | w416916164; g-1430_-505 and v6a026b9ecc are the same tower seen again by the height raster | dark box in the north, rounded glass block in the south, G + 17 |
| Tower 2 | w122795103; g-1367_-484 likewise | the same design turned by half a turn |
| Skywalk | w416916428, v4da95c5a3f, vf506874110 | OSM has it about 10 m too far north |
| Tower 3, Pride Rock phase III | g-1543_-225; slivers g-1543_-225.b, vc05cb86152 | white-framed block, G + 14, skewed plan 120 x 69 m, sides parallel to the towers |
| Phenom | w1496345304 | Blueprint 23 Nordwest, G + 10 |
| Bare frame | not mapped (Sy. No. 47) | L-shaped plan, 20 slabs over an open ground storey |

## Not there: g-1430_-505 and g-1367_-484 (each about 41 m high)
The outlines were projected into the owner's picture 21 with a camera solved on 15 points of the model (errors up to 10 px, about 2 to 3 m). Where they would rise beside the towers the picture shows Mindspace Road, trees and
the low curved foot of tower 1. Most of both boxes would be hidden behind the 84 m towers, so the picture proves it only for the strip that would stick out (about 5 m of the first; 3 to 5 m of the second, close to the error of the camera).
The forecourt is open in the model. `ids.ts` names both, but `src/towers/claims.ts` and `src/build/claims.ts` keep a building until 60 % of its plan is covered, so **they still stand in the game**.
`ids.ts` exports `open`, the list of buildings that are to go although nothing covers them; the two claims files do not read it yet.

## Sources
- Laser (ICESat-2, 2018 and 2026): terrace of tower 1 y 111.7, slab y 117.4. Storeys counted: 16 glazed over a foot of two; 3.9 m each (meenakshigroup.com). RERA P02400003329 for tower 3.
- mgsarchitecture.in: twin towers with a bridge, court with lawns, brick paths in triangles, zigzag benches, dark sloped triangles, tents.
- Height raster 2023 and four aerial pictures (cameras solved on each other) for the plan; owner's picture 21 for roofs, tents, canopies, gate beam, lodges.
- Commons photo by iMahesh, 24 June 2021 (CC BY-SA 4.0): west side of tower 1 at night.

## Guesses
Course of the single path, bench and wedge in the court; lettering on the gate beam; figure on the island before the gate; heights of everything in the court; single trees; lamps; place of each small window in the dark walls;
south-west side, ground floor and entrance of Phenom; ground floor of tower 3; lower half of the back of the bare frame.

## Still wrong
- Our ground falls 8 to 13 m from the north gate to the south and west; the laser says the campus is one deck at y 40.5. The towers run down to our ground, so there are more low rows of windows than in reality.
