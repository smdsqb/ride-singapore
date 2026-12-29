// Writes a list for `npm run shot -- --list` from positions in metres round the proving ground.
//   node tests/mats-shots.mjs <out.json> <tag> "<extra url>" name:x,z,heading,alt,pitch,hour[,fov] ...
import { writeFileSync } from 'node:fs'
const [out, tag, extra, ...v] = process.argv.slice(2)
writeFileSync(out, JSON.stringify(v.map(s => { const [n, r] = s.split(':'), [x, z, h, alt, pitch, hour, fov] = r.split(',').map(Number); return { ll: `${(17.438 - z / 110668).toFixed(7)},${(78.383 + x / 106212).toFixed(7)},${h}`, alt, pitch, hour, ...(fov ? { fov } : {}), extra: `lm=zz-test&only=sky,landmarks&${extra}`, out: `shots/mats-${tag}-${n}.png` } })))
