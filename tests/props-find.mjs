// Nearest things of some kinds in the furniture pack, with a view of each for tools/shot.mjs: node tests/props-find.mjs fastfood,idli_bike [x z] [hour] [views.json]
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
await import('./props-loader.mjs'); const { Packed } = await import('../src/props/pack.ts'), { PROPS, PROP0 } = await import('../src/core/kinds.ts')
const [kinds, x0 = -59, z0 = 254, hour = 16.4, out] = process.argv.slice(2), b = gunzipSync(readFileSync((process.env.HYD_PROPS ?? 'public/world/scatter') + '/props.bin')), P = new Packed(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)), all = [...P.tiles.keys()].flatMap(k => P.rows(k)), views = []
for (const k of kinds.split(',')) {
  const l = all.filter(r => PROPS[r[0] - PROP0] === k).sort((a, c) => Math.hypot(a[1] - x0, a[3] - z0) - Math.hypot(c[1] - x0, c[3] - z0)); console.log(k, l.length, JSON.stringify(l.slice(0, 2).map(r => r.slice(1, 5).map(v => +v.toFixed(1)))))
  const r = l[0]; if (!r) continue; const a = (r[4] + 180) * Math.PI / 180, d = k === 'lane_arch' ? 14 : 7, x = r[1] + Math.sin(a) * d, z = r[3] - Math.cos(a) * d; views.push({ ll: `${(17.438 - z / 110668).toFixed(7)},${(78.383 + x / 106212).toFixed(7)},${Math.round(r[4]) % 360}`, hour: +hour, alt: 1.7, pitch: -3, out: `shots/props/${k}.png` })
}
if (out) { writeFileSync(out, JSON.stringify(views, null, 1)); console.log(views.length, 'views in', out) }
