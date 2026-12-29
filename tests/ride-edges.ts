// Can one ride off a bridge, a flyover or into a trench? Every metre of both edges of every deck: goes sideways from the middle until a wall stops it.
//   node tests/ride-edges.ts [cycle|scooter|bullet]    one JSON line: open edges longer than 1.5 m with more than 0.8 m to fall
import { loadWorld } from './ride-world.ts'
import { VEHICLES, type VehicleId } from '../src/bike/params.ts'
const P = VEHICLES[(process.argv[2] ?? 'cycle') as VehicleId], W = await loadWorld(), { ground: G, solids: S } = W, out: any[] = []; let metres = 0
const seg = (px: number, pz: number, ax: number, az: number, bx: number, bz: number) => { const ex = bx - ax, ez = bz - az, L = ex * ex + ez * ez, t = L > 0 ? Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / L)) : 0; return Math.hypot(px - ax - ex * t, pz - az - ez * t) }
const stopped = (x: number, z: number, y: number) => { const q = S.query(x, z, 1), d = S.data; for (let k = 0; k < q.n; k++) { const o = q.idx[k] * 10; if (d[o + 7] < y + P.climb || d[o + 6] > y + P.height) continue; if (seg(x, z, d[o + 1], d[o + 2], d[o + 3], d[o + 4]) - d[o + 5] < P.rc) return true } return false }
W.decks.forEach((k: any, i: number) => {
  if (k.kind === 'metro') return; let L = 0; const at: number[] = [0]; for (let j = 1; j < k.pts.length; j++) at.push(L += Math.hypot(k.pts[j][0] - k.pts[j - 1][0], k.pts[j][2] - k.pts[j - 1][2]))
  for (const side of [-1, 1]) { let run: any = null; const end = (s: number) => { if (run && s - run.s >= 1.5) out.push({ ...run, len: +(s - run.s).toFixed(0) }); run = null }
    for (let s = 0.5, j = 1; s < L; s += 0.5) { while (at[j] < s) j++; const a = k.pts[j - 1], b = k.pts[j], t = (s - at[j - 1]) / (at[j] - at[j - 1] || 1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l * side, nz = (b[0] - a[0]) / l * side; metres += 0.5
      let y = a[1] + (b[1] - a[1]) * t, fall = 0, x = 0, z = 0; for (let o = 0; o < k.w / 2 + 2.5; o += 0.1) { x = a[0] + (b[0] - a[0]) * t + nx * o; z = a[2] + (b[2] - a[2]) * t + nz * o; if (stopped(x, z, y)) break; const g = G.at(x, z, y + 0.1); if (y - g.y > 0.8) { fall = y - g.y; break } y = g.y }
      if (fall) { if (!run) run = { deck: i, id: k.id, name: k.name ?? '', kind: k.kind, side: side < 0 ? 'left' : 'right', s: +s.toFixed(1), of: +L.toFixed(0), x: +x.toFixed(1), z: +z.toFixed(1), y: +y.toFixed(1), h: +Math.atan2(nx, -nz).toFixed(2), fall: 0 }; if (fall > run.fall) run.fall = +fall.toFixed(1) } else end(s) }
    end(L) }
})
// The mouths: from the last 3 m of a deck straight on for 5 m, in strips of a quarter metre. What is the highest step in the lane?
const mouths: any[] = []
W.decks.forEach((k: any, i: number) => {
  if (k.kind === 'metro' || k.kind === 'foot' || k.kind === 'cable') return; const n = k.pts.length
  for (const end of [0, 1]) { const a = end ? k.pts[n - 1] : k.pts[0], b = end ? k.pts[n - 2] : k.pts[1], l = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1, dx = (a[0] - b[0]) / l, dz = (a[2] - b[2]) / l; let bad = 0, all = 0, top = 0, shut = 0, at: number[] | null = null
    if (W.decks.some((q: any, j: number) => j !== i && [q.pts[0], q.pts[q.pts.length - 1]].some((p: any) => Math.hypot(p[0] - a[0], p[2] - a[2]) < 1))) continue // goes on as another deck
    for (let o = -k.w / 2 + 1; o <= k.w / 2 - 1; o += 0.25) { all++; let y = a[1], was = 0, hit = false; for (let s = -3; s < 5; s += 0.1) { const x = a[0] + dx * s - dz * o, z = a[2] + dz * s + dx * o, g = G.at(x, z, y + 0.1); if (s > -2.9 && g.y - y > 0.08 && !hit) { hit = true; was = g.y - y; at ??= [x, y, z] } if (s > -2.9 && !hit && stopped(x, z, g.y)) { shut++; break } if (!hit || g.y - y < 0.3) y = g.y; if (hit) break } if (hit) { bad++; top = Math.max(top, was) } }
    if (bad || shut > 1) mouths.push({ deck: i, id: k.id, name: k.name ?? '', end: end ? 'end' : 'start', w: k.w, x: +a[0].toFixed(1), y: +a[1].toFixed(1), z: +a[2].toFixed(1), h: +Math.atan2(dx, -dz).toFixed(2), stepped: +(bad / all).toFixed(2), step: +top.toFixed(2), walled: +(shut / all).toFixed(2), first: at?.map(v => +v.toFixed(1)) }) }
})
console.log(JSON.stringify({ id: process.argv[2] ?? 'cycle', metres, open: out.reduce((a, q) => a + q.len, 0), places: out.length, spots: out, mouths }))
