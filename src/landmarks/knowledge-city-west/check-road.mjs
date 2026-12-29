// Does the front of Knowledge City west fit the baked ground?  node src/landmarks/knowledge-city-west/check-road.mjs   (ends with 1 if not)
import { existsSync, readFileSync } from 'node:fs'
import { SURFACES } from '../../core/surfaces.ts'
import { WIDE } from './road.ts'
const W = new URL('../../../public/world/surf/', import.meta.url).pathname, tiles = new Map(), ROAD = new Set(SURFACES.filter(s => /^(asphalt|concrete)/.test(s.key)).map(s => s.id))
const at = (s, c) => { const x = -389 + 0.77019 * s + 0.63781 * c, z = 556 + 0.63781 * s - 0.77019 * c, i = Math.floor(x / 256), j = Math.floor(z / 256), k = `t_${i}_${j}.bin`; if (!tiles.has(k)) tiles.set(k, existsSync(W + k) ? readFileSync(W + k) : null); return tiles.get(k)?.[(((z - j * 256) * 4) | 0) * 1024 + (((x - i * 256) * 4) | 0)] ?? 0 }
let on = 0, n = 0; for (let s = 10; s <= 240; s += 5) for (const c of [7, 9, 11]) { n++; if (ROAD.has(at(s, c))) on++ }
const wide = on / n > 0.5; console.log(`campus carriageway at c 7 to 11: road on ${on} of ${n} points, so the baked road is the ${wide ? 'wide' : 'old'} one; the front is built for the ${WIDE ? 'wide' : 'old'} one: ${wide === WIDE ? 'fits' : `DOES NOT FIT, set BAKED_WIDE = ${wide} in road.ts`}`)
process.exitCode = wide === WIDE ? 0 : 1
