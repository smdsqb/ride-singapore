# Wishes between materials

## Lamp light on the ground, walls and everything else (from props)
`src/props/lightgrid.ts` keeps one 256 x 256 map (2 m a texel) of the light that street lamps, stall bulbs, shelters and lit signs throw on the ground round the rider. It is redrawn on the CPU only when the rider has gone 60 m or lamps change. Reading it costs one texture sample; there are no lights and no extra draws.

| Who | What to add | State |
|---|---|---|
| props, plants, people, vehicles, bike | `lampLight(positionWorld, normalWorld, env.u.night)` times the surface colour, added to `emissiveNode` | done |
| ground (road, kerb, footpath, decks) | the same | done |
| build, landmarks, towers (lowest 12 m only) | `lampLight(...)` times `smoothstep(13, 4, height above the street)` | missing |

- The result is linear light in picture units: about 1.6 straight under a lane lamp, 0.3 between two lamps.
- On wet roads the lamps should also streak: `lampLight` at a point 3 to 6 m further along the view ray, times wetness, is a cheap stand-in.
