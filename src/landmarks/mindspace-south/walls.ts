// Collision walls, in world metres: what you can see is what you hit. Gate openings, forecourts and the open ground floor of 12D stay open.
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { sides, spot, type P } from '../mindspace/kit'
import { foot12D } from './b12d'
import { RING14 } from './b14'
import { BENCH, BIN, BURST, GATES, HALT, HOTEL, JALI, TENTS, cabinAt, right, walk } from './yard'
import { B10, B11, B12A, B12B, B12C, B12D, B14, B20, B22, B22W, G, MEDIAN, STEP } from './site'
/** Height of the granite wall on the medians above the ground beside it. */
export const HIGH = 0.6
export function solids(s: Solids, ctx: Ctx) {
  const g = G(ctx), run = (p: readonly P[], hi: number) => p.forEach((a, i) => { const b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], Math.min(g(...a), g(...b)) - 1.5, hi) })
  for (const [r, hi] of [[B10, 72], [B11, 84.6], [B12A, 85], [B12B, 80.4], [RING14, 62], [B20, 81], [B22, 56.1], [B22W, 38]] as const) run(r, hi)
  const line = (p: readonly P[], hi: number) => { for (let i = 0; i + 1 < p.length; i++) s.addWall(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], Math.min(g(...p[i]), g(...p[i + 1])) - 1.5, hi) }, pillar = (q: { A: P; B: P }, x: number, z: number, r: number, hi: number) => { const p = spot(q.A, q.B, x, z); s.addCircle(p[0], p[1], r, g(...p) - 1, hi) }
  // 12C: between its slab towers the ground floor stands back behind square pillars (family.ts, beigeBase). 12A and 12B: the pillars before it.
  const [c0, , c2] = sides(B12C), cx = c0.L - STEP, ce = c2.L - 12.8; line([B12C[0], spot(c0.A, c0.B, 13.2, 0), spot(c0.A, c0.B, 13.2, -0.66), spot(c0.A, c0.B, cx, -0.66), spot(c2.A, c2.B, -STEP, -1.6), spot(c2.A, c2.B, ce, -1.6), spot(c2.A, c2.B, ce, 0), ...B12C.slice(3), B12C[0]], 80)
  for (const x of [13.8, cx - 0.6]) pillar(c0, x, 0.3, 0.6, 30); for (const x of [0.6 - STEP, ce - 0.6]) pillar(c2, x, 0.3, 0.6, 30)
  const a0 = sides(B12A)[0], b0 = sides(B12B)[0]; for (const x of [14.6, a0.L - 21.8]) pillar(a0, x, 1.3, 0.6, 30); for (const x of [1.1, 26.4, 56, b0.L - 1.1]) pillar(b0, x, 0.7, 0.6, 27)
  // 12D: what is drawn under the soffit. 11: posts of the two vaults. 20: the proud piers of the parking floors.
  { const f = foot12D(g); for (const w of f.walls) line(w, 93); for (const [x, z] of f.posts) s.addCircle(x, z, 0.8, g(x, z) - 1, 27) } for (const x of [1.6, 9.4, 10.1, 17.9]) pillar(sides(B11)[5], x, 3.1, 0.2, 26)
  { const N = sides(B20)[7]; for (let i = 0; i <= 6; i++) { const x = Math.min(N.L - 0.9, Math.max(0.9, i * N.L / 6)), q = (a: number, z: number) => spot(N.A, N.B, x + a, z); line([q(-0.95, 0), q(-0.95, 1.2), q(0.95, 1.2), q(0.95, 0)], 51) } }
  for (const p of MEDIAN) p.forEach((a, i) => { const b = p[(i + 1) % p.length], ya = g(...a), yb = g(...b); s.addWall(a[0], a[1], b[0], b[1], Math.min(ya, yb) - 0.5, Math.max(ya, yb) + HIGH) })
  // Yard: gate piers and open leaves, cabins, totems, the hotel's gate house and fence, barriers, tent masts, jali wall, bench.
  const post = (x: number, z: number, r: number, h: number) => { const y = g(x, z); s.addCircle(x, z, r, y - 0.5, y + h) }, bar = (a: P, b: P, h: number) => { const ya = g(...a), yb = g(...b); s.addWall(a[0], a[1], b[0], b[1], Math.min(ya, yb) - 0.5, Math.max(ya, yb) + h) }
  const room = (c: readonly [number, number], h: number, w: number, d: number, tall: number) => { const r = h * Math.PI / 180, u: P = [Math.cos(r) * w / 2, Math.sin(r) * w / 2], v: P = [-Math.sin(r) * d / 2, Math.cos(r) * d / 2], q = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, k]): P => [c[0] + u[0] * i + v[0] * k, c[1] + u[1] * i + v[1] * k]); q.forEach((p, i) => bar(p, q[(i + 1) % 4], tall)) }
  for (const q of GATES) { for (const e of [-1, 1]) { const p = right(q.h, e * (q.w / 2 + 0.45)), a = right(q.h, e * (q.w / 2 - 0.04)), r = q.h * Math.PI / 180, W = q.w / 2 - 0.06; post(q.x + p[0], q.z + p[1], 0.5, 2.1); bar([q.x + a[0], q.z + a[1]], [q.x + a[0] - Math.sin(r) * W, q.z + a[1] + Math.cos(r) * W], 1.9) } if (q.cabin) room(cabinAt(q), q.h, 2.4, 2, 2.6); if (q.totem) post(q.totem[0], q.totem[1], 0.42, 2.6) }
  room(HOTEL.house, 8, 4, 5.6, 3.7); HOTEL.fence.forEach((a, i, l) => { if (i) bar(l[i - 1], a, 3.1) }); bar([-34.2, 59.1], [-30.9, 59.8], 2.15); bar([-30.9, 59.8], [-28.4, 60.3], 1.1); bar([-26.8, 60.6], [-22.4, 61.5], 0.8); room([-7.4, 64.2], 10, 2.8, 2.4, 3); post(-9.6, 60.8, 0.42, 2.6); for (const [x, z] of [[-16.9, 61.6], [-11.6, 62.4], [-17.7, 64.6]] as const) post(x, z, 0.2, 1.05)
  for (const t of TENTS) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) { const r = 17 * Math.PI / 180, x = a * t.w / 2, z = b * t.d / 2; post(t.at[0] + x * Math.cos(r) - z * Math.sin(r), t.at[1] + x * Math.sin(r) + z * Math.cos(r), 0.12, 3.5) }
  // Before 14: two pillars, the planters and the foot of the steps. Before 12D: clipped hedge and jali by the ramp (close.ts).
  { const F = sides(B14)[6], b = F.L, a = b - 23.4, c = (a + b) / 2, box = (q: { A: P; B: P }, x0: number, x1: number, z0: number, z1: number, h: number) => { const r = [spot(q.A, q.B, x0, z0), spot(q.A, q.B, x0, z1), spot(q.A, q.B, x1, z1), spot(q.A, q.B, x1, z0)]; r.forEach((p, i) => bar(p, r[(i + 1) % 4], h)) }
    for (const t of [4.2, 19]) pillar(F, b - t, 1, 0.55, 49); box(F, a - 9, c - 7.6, 3.55, 4.85, 0.7); box(F, c + 7.6, b + 4, 3.55, 4.85, 0.7); box(F, c - 6.5, c + 6.5, 0, 3.9, 0.7); box(F, b, b + 5.5, -9, 0, 40) /* dark tower W of the lobby, proud of the W wing */; box(sides(B12D)[0], 0.6, 14, 3.75, 4.65, 1); box(sides(B14)[2], 0.8, 8.4, 0, 1.2, 30) /* stair block on the S side of 14 */ }
  bar(JALI[0], JALI[1], 2.6); post(...BURST, 0.6, 2.4); for (const [t, d, r] of [[...BIN, 0.4], [...HALT, 0.18]] as const) post(...walk.at(t, d), r, 1.1); BENCH.forEach((a, i, l) => { if (i) bar(l[i - 1], a, 0.5) })
}
