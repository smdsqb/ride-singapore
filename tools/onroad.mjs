#!/usr/bin/env node
// Viewpoints on real roads, in the lane a rider would use, so that no camera ends up in a building or in the lake.
//   node tools/onroad.mjs "Inorbit Mall Road" 3                 three spots spread along the road
//   node tools/onroad.mjs near 17.4351,78.3868                   the closest road point, heading along the road
//   ... --list shots/a.json --hour 17 --prefix shots/a           writes a list for `npm run shot -- --list`
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const LAT0 = 17.438, LON0 = 78.383, MX = 106212, MZ = 110668, args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i < 0 ? null : args.splice(i, 2)[1] }
const list = opt('list'), hour = opt('hour'), prefix = opt('prefix') ?? 'shots/road', [what, arg] = args; if (!what) { console.error('usage: see the top of tools/onroad.mjs'); process.exit(2) }
let b = readFileSync('public/world/roads.json'); if (b[0] === 0x1f) b = gunzipSync(b); const { edges } = JSON.parse(b.toString()), out = []
const spot = (e, m) => { // m metres along the edge, in the middle of the left half (or of the whole road if one-way)
  for (let i = 0, s = 0; i + 1 < e.pts.length; i++) { const p = e.pts[i], q = e.pts[i + 1], dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz); if (s + l < m && i + 2 < e.pts.length) { s += l; continue }
    const f = Math.min(1, (m - s) / (l || 1)), off = e.oneway ? 0 : (e.w ?? 7) / 4, x = p[0] + dx * f + dz / (l || 1) * off, z = p[2] + dz * f - dx / (l || 1) * off, y = p[1] + (q[1] - p[1]) * f
    return { ll: `${(LAT0 - z / MZ).toFixed(6)},${(LON0 + x / MX).toFixed(6)},${Math.round((Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360)}`, x: +x.toFixed(1), y: +y.toFixed(1), z: +z.toFixed(1), name: e.name ?? '' } } }
const len = e => e.pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - e.pts[i - 1][0], p[2] - e.pts[i - 1][2]) : 0, 0)
if (what === 'near') { const [la, lo] = arg.split(',').map(Number), X = (lo - LON0) * MX, Z = (LAT0 - la) * MZ; let best = [1e9]; for (const e of edges) { let s = 0; e.pts.forEach((p, i) => { if (i) s += Math.hypot(p[0] - e.pts[i - 1][0], p[2] - e.pts[i - 1][2]); const d = Math.hypot(p[0] - X, p[2] - Z) + (['service', 'footway', 'path', 'track'].includes(e.kind ?? e.cls ?? e.class) ? 15 : 0); if (d < best[0]) best = [d, e, s] }) } out.push(spot(best[1], best[2])) }
else { const E = edges.filter(e => (e.name ?? '').toLowerCase() === what.toLowerCase()).map(e => [e, len(e)]); if (!E.length) { console.error('no road called ' + what); process.exit(1) } const total = E.reduce((s, e) => s + e[1], 0), n = +(arg ?? 3); for (let k = 0; k < n; k++) { let m = (k + .5) / n * total; for (const [e, l] of E) { if (m < l) { out.push(spot(e, Math.min(l - 1, Math.max(1, m)))); break } m -= l } } }
for (const s of out) console.log(JSON.stringify(s)); if (list) writeFileSync(list, JSON.stringify(out.map((s, i) => ({ ll: s.ll, y: s.y, ...(hour ? { hour: +hour } : {}), out: `${prefix}-${i + 1}.png`, settle: 4 })), null, 1))
