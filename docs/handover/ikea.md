# IKEA (`ikea`), handed over 25 December

## 1. State: complete model, all gates pass, **not seen in the game since the rebuild of 25 December**
Frame: s = metres along the front from (-806.7, -39.2) towards compass 48, n = metres out of the front wall.
x = -806.7 + 0.7431 s + 0.6691 n, z = -39.2 - 0.6691 s + 0.7431 n. Compute with a script, never by head.
- `frame.ts` outline, heights, paints, helpers. `front.ts` main front. `block.ts` tall blue block, big name, loading houses, stair tower in the recess.
- `west.ts` SW wall, its stairs, second stair tower, strip of upper deck. `sides.ts` entrance court, NE wall, back wing. `park.ts` car park, canopy, entrance.
- `roofs.ts` roofs, solar rows, machines. `edge.ts` garden wall and fence. `green.ts` creepers and plant places. `site.ts` pylon, gates, board, flags, lamps, yard wall.
- `solids.ts` walls to hit, `marks.ts` people and parked vehicles, `lamps.ts` night light, `clear.mjs` writes `data/dossier/clear/ikea.json`.
Checks at the last commit: types 0, claims ok (far 94 %, near 96 %), walls and floors ok, accuracy passes (IoU 0.936, roofs 15.6 and 19.4 m against 15.9 and 19.5),
far 667, near 24,818, close 18,052 triangles, near() 8 ms, longest piece 1.0 ms. Overlaps: small rests, see To do 5.

## 2. Numbers for what is still to build (aerial 19 and photo 431 agree, about 1 to 2 m)
Real edge of the main road at gate 2, world x,z. The baked ground has the kerb 12 to 14 m too far out from s -110 to 0 (about 3 m from s 20 on) and the median 5 m too far out:
- kerb: (-869.5,51.9) (-855.8,38.8) (-843.8,27.9) (-828.1,12.1) (-814.3,-1.3) (-800.7,-14.6) (-787.1,-27.7) (-775.4,-37.5) (-754.2,-56.8) (-725.1,-82.1) (-696.1,-107.6)
- garden wall = inner edge of the footpath: (-871.4,49.3) (-858.0,36.2) (-845.3,24.1) (-833.9,12.3) (-816.7,-4.1) (-803.4,-17.6) (-789.3,-30.4) (-777.9,-40.6) (-756.4,-59.4) (-734.6,-78.3) (-712.8,-97.1)
- median, IKEA side (-851.5,58.3) to (-822.7,33.2); far side (-848.8,61.3) to (-820.0,36.2). Carriageway on IKEA's side about 16 to 17 m, game 10.8 m.
- gate 2 posts in reality s,n (-67.4, 20.5) and (-53.3, 20.5), 14 m apart; in the game they stand at (-71.4, 26.6) and (-52.2, 25.2) to meet the baked ground.
Ramp to the upper deck, x,z,y: from (-924.1,-17.5,25.1) to (-930.7,-85.6,31.6). It needs the ground bake; the model has only a 7 m strip of deck (`west.ts:42`).
Concrete instead of block paving inside the car park, ring x,z: (-930.0,-90.2) (-877.9,-137.6) (-797.3,-48.1) (-806.9,-39.4) (-828.8,-63.7) (-858.5,-37.0) (-858.8,-37.3) (-870.8,-26.6).

## 3. To do, most visible first
1. Look at `docs/handover/ikea.views.json` (day and 20 h). Paints, blinds, creepers, plants, SW wall and court have never been seen under the game's light. Paints: `frame.ts`; night light: `lamps.ts`.
2. Only if the road is baked to the kerb above: move the garden wall `edge.ts:9`, gate 2 `site.ts:21-22`, guard `site.ts:29`, board `site.ts:50`, lamps `site.ts:62`, then run `clear.mjs`. Otherwise they would stand on the footpath.
3. Only if ramp and deck are baked: remove `DECK` (`west.ts:42`) and the bar over that lane (`park.ts:15`).
4. Check that the frangipani on the garden wall look right at 1.9 to 2.25 m (view p440).
5. Faces in one plane: stair tower rails (`block.ts:26`, 1.8 m2), white box against the first bay in the court (`sides.ts:37-38`, 0.7 m2), upper edge of the pylon box (`site.ts:14`, 0.6 m2).
6. Not modelled: marked parking lot and gardens SW (s -90 to -54, n -91 to -43). The grey plant building behind the back wing is a plain generic block.
7. Done on 25 December after comparing with aerials 08, 19 and 20: twenty machines with bent ducts, trays and the duct to the tall block (`roofs.ts`, close piece `ducts`); banner over the front windows now red with white words (words ours).

## 4. Traps
- The near set is 150 triangles below 25,000. New detail goes into close.
- Photo 431 is rolled by 4.9 degrees and `npm run shot` cannot roll: compare by features, not by laying one over the other.
- Outline and height of "block 1" in `ikea.json` were corrected from the aerial (`estimated`); the old ring is in its note.
- Guesses are marked `// guess:`; the main ones: machines on the roof, deck strip, height bars, guard cabin, booms, car park bays, white boxes in the court, bed depth, stains, lamp brightness.
- Blue container behind the yard wall (`site.ts:36`): seen in photo 431 (January 2022), not in the aerial; its place came from an unrolled camera and is good to about 5 m only.
