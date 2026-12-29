// Collision walls, in world metres: what you can see is what you hit. Gate openings, plazas and the ground floor of Building 9's arcade stay open.
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { COLUMNS, HALL1, HOARD1, shut1, WALL1 } from './b1'
import { CORE8, POSTS8, WALL8 } from './b8'
import { POSTS9, STEP9, WALL9 } from './b9'
import { NOSE } from './b6'
import { BLOCKS, CLUB, LAWN, POSTS, YARDS } from './club'
import { MEDIANS } from './medians'
import { HIGH, out } from './median'
import { grow, sides, spot, type P } from './kit'
import { B2A, B2B, B3A, B3B, B4, B5A, B5B, B6, B8, G, GATE, PORTAL6 } from './site'
import { at, BACK, BOULDER, floorOf, GABLES, LESS, LIFT, LOWER, onWall, ROCKS, TERRACE, WALL } from './social'
import { BED } from './gate'
import { PLANTERS, TENTPOSTS } from './street'
import { FENCE, FRAME, GATES, GOOGLE, right, SEVEN } from './yard'
export function solids(s: Solids, ctx: Ctx) {
  const g = G(ctx), run = (p: readonly P[], hi: number, closed = true) => { for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], Math.min(g(...a), g(...b)) - 1.5, hi) } }, low = (p: readonly P[], h: number, closed = false) => { for (let i = 0; i < p.length - (closed ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % p.length], y0 = g(...a), y1 = g(...b); s.addWall(a[0], a[1], b[0], b[1], Math.min(y0, y1) - 1.5, Math.max(y0, y1) + h) } }
  for (const [r, hi] of [[WALL1, 112], [grow(B2A, -0.47), 57], [grow(B2B, -0.47), 66], [B3A, 50], [B3B, 61], [B4, 69], [B5A, 43], [B5B, 57], [[...NOSE, ...B6.slice(6)], 76], [WALL8, 109], [CORE8, 109]] as const) run(r, hi); for (let i = 0; i < WALL9.length; i++) { const a = WALL9[i], b = WALL9[(i + 1) % WALL9.length], i0 = WALL9.indexOf(STEP9.path[0]); s.addWall(a[0], a[1], b[0], b[1], i > i0 && i < i0 + 5 ? STEP9.top - 0.75 : Math.min(g(...a), g(...b)) - 1.5, 81) } /* behind the colonnade from its floor up: under it the plinth is what you hit */ run(CLUB, 30); for (const [x, z, r] of POSTS) s.addCircle(x, z, r, g(x, z) - 1, g(x, z) + 2.6, 0); low(LAWN, 0.4); for (const [x, z] of COLUMNS) s.addCircle(x, z, 0.5, g(x, z) - 1, 18, 0); for (const [x, z] of POSTS8) s.addCircle(x, z, 0.5, g(x, z) - 1, 31.5, 0); for (const [x, z] of POSTS9) s.addCircle(x, z, 0.4, g(x, z) - 1, 25, 0); run(STEP9.path, STEP9.top, false)
  for (const [i, f] of GATE.feet.entries()) { const x0 = GATE.x0 + 3.4, x1 = GATE.x1 - 3.4; run([[x0, f[0]], [x0, f[1]], [x1, f[1]], [x1, f[0]]], GATE.top); if (i === 1) { const z = (f[0] + f[1]) / 2; run([...BED.filter((_, k) => k < 13 && k % 2 === 0), [x0, z - 3], [x0, z + 3]], 34) } }
  const arc = Array.from({ length: 9 }, (_, i) => onWall(WALL.a0 + (WALL.a1 - WALL.a0) * i / 8)); run([...arc, LIFT[0]], WALL.top, false); run(LIFT, 34.9); run([LIFT[1], at(GABLES[4][4], 0.8)], 45, false); run([at(GABLES[4][4], 0.8), at(GABLES[4][4], BACK), at(GABLES[0][0], BACK), at(GABLES[0][0], 0.8), arc[0]], 45, false)
  // Lower wall, boulders and the raised terrace of Social Rocks: its fence is the edge you hit from the road.
  run([arc[0], ...[...LOWER].reverse()], WALL.top - LESS, false); s.addCircle(BOULDER[0], BOULDER[1], 2.6, 26, 33.2, 0); run([TERRACE[1], TERRACE[0], ROCKS[0], ROCKS[1]], 29.3, false); run(ROCKS, 30.8, false); run([TERRACE[1], LOWER[0]], floorOf(g), false)
  for (const [w, a, b, o] of PLANTERS) low([spot(...w, a, o - 0.42), spot(...w, a, o + 0.42), spot(...w, b, o + 0.42), spot(...w, b, o - 0.42)], 1, true); for (const [x, z] of TENTPOSTS) s.addCircle(x, z, 0.06, g(x, z) - 0.5, g(x, z) + 2.6, 0)
  // Building 2B, W end: the ground there lies higher than its set-back foot (26.3), so one stops at the wall over it.
  for (const q of sides(B2B).slice(2, 4)) { let from = -1; for (let x = 0; ; x = Math.min(q.L, x + 1)) { const on = g(...spot(q.A, q.B, x, 0.3)) > 25.9, end = x >= q.L; if (on && from < 0) from = x; if (from >= 0 && (!on || end)) { if (x > from) run([spot(q.A, q.B, from, 0), spot(q.A, q.B, x, 0)], 66, false); from = -1 } if (end) break } }
  low(FENCE, 3.2, true); for (const p of YARDS) low(p, 3.4, true)
  for (const q of GATES) { const y = g(q.x, q.z); for (const e of [-1, 1]) { const [a, b] = right(q.h, e * (q.w / 2 + 0.45)); s.addCircle(q.x + a, q.z + b, 0.55, y - 1, y + 2.3, 0) } if (q.cabin) { const [a, b] = right(q.h, q.cabin + Math.sign(q.cabin) * 0.4), r = q.h * Math.PI / 180; s.addCircle(q.x + a - Math.sin(r) * 2.4, q.z + b + Math.cos(r) * 2.4, 1.35, y - 1, y + 2.8, 0) } if (q.totem) s.addCircle(q.totem[0], q.totem[1], 0.35, y - 1, y + 2.6, 0) }
  for (const p of MEDIANS) low(out(p), HIGH, true)
  s.addCircle(SEVEN[0], SEVEN[1], 0.35, 24, 30, 0); s.addCircle(FRAME[0], FRAME[1], 1.3, 25, 29.6, 0); { const [a, b] = right(GOOGLE.h, 2.3), [x, z] = GOOGLE.at; s.addWall(x - a, z - b, x + a, z + b, g(x, z) - 1, g(x, z) + 2) }
  // Red granite piers of the porches of 2A and 2B.
  for (const [B, x, f] of [[B2A, 38.4, 14.2], [B2B, 41.7, 15]] as const) for (const e of [-1, 1]) run([spot(B[3], B[4], x + e * 5.6 - 1.4, f), spot(B[3], B[4], x + e * 5.6 + 1.4, f), spot(B[3], B[4], x + e * 5.6 + 1.4, f - 5.6), spot(B[3], B[4], x + e * 5.6 - 1.4, f - 5.6)], 34)
  // Canopy posts of the same porches, stone piers of the portal of 6, service blocks of the club, crane mast of 8, barriers beside Social.
  for (const [B, x, o] of [[B2A, 38.4, 14], [B2B, 41.7, 9.4]] as const) for (const e of [-1, 1]) { const p = spot(B[3], B[4], x + e * 13.6, o); s.addCircle(p[0], p[1], 0.42, g(...p) - 1, 36, 0) }
  for (const e of [-1, 1]) { const c = PORTAL6.x + e * (PORTAL6.half - PORTAL6.pier / 2), h = PORTAL6.pier / 2; run([spot(B6[5], B6[6], c - h, -0.4), spot(B6[5], B6[6], c - h, 1.5), spot(B6[5], B6[6], c + h, 1.5), spot(B6[5], B6[6], c + h, -0.4)], 53, false) }
  for (const p of BLOCKS) run(p, 38); { const c = spot(B8[3], B8[0], 6, 5.5); s.addCircle(c[0], c[1], 1.15, g(...c) - 1, 128, 0) } for (const [x, z] of [[-422.6, -239], [-424.2, -241.2]] as const) s.addCircle(x, z, 0.45, g(x, z) - 1, g(x, z) + 0.95, 0)
  // Building 1: hoarding on the road side, columns of the hall, and the edge of the first deck where the slope leaves less than 1.9 m under it.
  low(HOARD1, 2.6); for (const [x, z] of HALL1) s.addCircle(x, z, 0.75, g(x, z) - 1, 40, 0)
  for (const { q, a, b } of shut1(g)) run([spot(q.A, q.B, a, 0), spot(q.A, q.B, b, 0)], 40, false)
  low([spot(B8[0], B8[1], 40, 6.5), spot(B8[0], B8[1], 88, 6.5), spot(B8[1], B8[2], -4, 9), spot(B8[1], B8[2], 90, 9)], 3)
}
