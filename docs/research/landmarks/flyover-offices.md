# Offices along the Mindspace flyover (`flyover-offices`)
The row on the north-east side, from Time Square Avenue to CtrlS. Numbers for the checks: `flyover-offices.json`. Working frame along the road: `src/landmarks/flyover-offices/frame.ts`.

| Building | In our data | Evidence |
|---|---|---|
| Intellect Design Arena (Apple: Amphenol) | w356200020 | flyover frames 2020 and April 2026 (state of 2026 is built) |
| Timber-clad office behind it | w356200056 | aerial picture 08 only |
| White Cyient box | va91e35fd50 | not on OSM. Rear moved from 24 to 27 m behind the front on 25 December: picture 08 gives about 27 m, the raster ends still further back |
| Classical house of Cyient | w68907564 | flyover frames; roofs, court, glass roof and umbrellas from picture 08 |
| Cyient Ltd with the round roof | w356200229 | picture 08 |
| N Heights (OSM: Cyient) | w68907571 | flyover frames: ochre to the road and north-west; picture 08: pale beige on the two rear walls |
| Centific (OSM: ICSA) | w68907599 | flyover frames, picture 08 |
| DivyaSree Solitaire | w292769248 | flyover frames, picture 08; tenants read in April 2026 |
| White shed | vc1db16c242 | flyover frames, picture 08 |
| CtrlS (OSM: Pioneer Towers) | w296969037 | flyover frames; front line 5 to 8 m before the mapped one, confirmed in picture 08 |

Flyover frames: KartaView, cameras solved. The camera of picture 08 is solved on roof corners of the row, about 2 to 3 m good. Picture 17 shows none of these buildings.

## Guesses
Lamps and night, guards and hours, use of the shed, exact place of the red letters on Centific, ground floors behind the compound walls, rear of CtrlS, windows of the timber-clad office.

## Open
- In picture 08 the roof sheet of CtrlS ends about 9 m further from Solitaire than the mapped end wall. The camera is extrapolated there, so the mapped end was kept.
- Mullions, joints, fans and flutes come only in the close level (`only()` in frame.ts): the same pieces run a second time and draw nothing else.
