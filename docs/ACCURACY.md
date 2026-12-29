# Accuracy: measured, not claimed
Accurate buildings are the top priority of this project, before looks, speed of work and new features. "Looks right" is not evidence. A landmark is accepted when it passes all of this.

`npm run accuracy` needs the mapped outlines once: `node tools/fetch-osm.mjs buildings` (about 8 MB). It measures outline and height; everything marked "critic" is compared with photos by a person who did not build it.

## Gates
| What | Gate | How |
|---|---|---|
| Footprint | overlap with the mapped outline (IoU) at least 0.90, no wall more than 1.5 m out | `npm run accuracy -- <id>` |
| Height | roof within 5 % of the sourced height, or within one storey if only floors are known | same |
| Floors and bays | the count on every facade facing a road equals the count in the photos | critic, by counting |
| Colour | main facade colours within a visible hair of daylight photos (delta E under 10 where a photo allows it) | critic |
| Signs, gates, entrances | right words, right place, right side of the building | critic |
| Likeness | 9 of 10 from a critic who did not build it, from the photo's own viewpoint | place-critic |
| Surroundings | road width, median, footpath, trees, walls as in the corridor survey | critic |

## Evidence ladder
Each fact carries one of: `measured` (map, plan, tender or published figure), `counted` (seen and counted in a photo), `estimated`
(scaled from a photo), `guess`. The report for the user lists every remaining guess. Nothing moves up the ladder without a source.
If two sources disagree, note both and say which was used and why.

## Facts file
Beside each dossier: `docs/research/landmarks/<id>.json`
```
{ "id": "inorbit", "osm": ["way/123"], "parts": [{ "name": "main block", "osm": "way/123", "height": 24.0, "floors": 5,
  "bays": { "north": 12 }, "evidence": "counted", "source": "photo inorbit/03.jpg" }],
  "facts": [{ "what": "deck width", "value": 25.8, "unit": "m", "evidence": "measured", "source": "https://..." }],
  "viewpoints": [{ "photo": "data/raw/photos/inorbit/03.jpg", "ll": "17.4341,78.3862,75", "alt": 1.7, "fov": 55 }],
  "unknown": ["rear facade"] }
```
`viewpoints` let builder and critic put the render beside the photo from the same spot.

## Loop
Build, check, critic, fix, and again until it passes. A landmark that cannot pass for lack of evidence is listed with what is missing.

## Buildings with a block on their roof
`npm run accuracy` takes the 80th percentile of the heights inside a part's mapped outline. Where a second block stands on the roof, give that
block its own entry in the facts file with `"roof": true`, `local` (its ring in world metres) and `height` above the ground: it is then measured
inside its own ring and left out of the part below. There is no way to choose another percentile, so nobody grades their own work.

## Campuses on a slope, or shared by several models
- `by`: the landmark that models this part, if not the one the file is named after (`"by": "mindspace-south"`). Each model is judged by its own parts only.
- Height: against `roofY` (world height of the roof) where given; else above the ground at the landmark's centre; for a block more than 150 m from there
  above the mean ground inside its own outline.
- `osm` may be a list. `"outline": false` says that the map still shows a building that is gone: height is measured inside it, the overlap is not judged.
- `ring` with `ringWhy`: a corrected outline in world metres, where at least two independent sources prove the map wrong (roofs of tall buildings traced from slanted pictures lie
  beside the foot). Same gates; the tool always prints how far it departs from the map. Leave `osm` in place, and do not use `outline: false` for this.
- `"iouGate": false`: no gate on the whole; every other block must then fill nine tenths of its own outline.
- `solidAbove`: only what is higher than this many metres counts as footprint. Give the reason beside it.
