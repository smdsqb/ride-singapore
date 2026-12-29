import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, dist, fine, ground, on, type P, parapet, q, slab } from './frame'
import { ac, punched, room, rows, tank } from './kit'
/**
 * Aditya Eternia: cream-brown flats, fourteen storeys over an open car floor; tall ribs between stacks of curved balconies, white gable caps along the edge of the roof, three white domes, glazed barrel roofs.
 * Plan: the west line through the corners of the raster outlines g-1957_-1924 and g-1937_-1960, which lie in one line and meet the foot of the house in picture 38 (camera solved to +-2 m); pulled in where the mapped lane passes.
 * Heights from picture 38: eaves 85 to 92 above datum (+-4 m), storey count read off the south front. North and east side are not seen: guess, like the two that are.
 */
const W0: P = [-1945.5, -1970.1], W1: P = [-1979.1, -1911.9]
export const RING: readonly P[] = [along(W0, W1, 5, -1.9), along(W0, W1, 67.2, -1.9), along(W0, W1, 67.2, -26), along(W0, W1, 5, -26)]
export const F0 = 43.7, FH = 3.1, N = 14, EAVE = F0 + N * FH
const WALL = 0xc9b89c, TRIM = 0xdccdb3, WHITE = 0xe9e5da
const wall = (m: Mesher, c = WALL, age = 0.6) => m.look({ tex: 18, col: c, rough: 0.88, age })
/** One curved balcony: slab with a visible underside, solid rail with an inner face and a coping. */
function balcony(m: Mesher, x: number, y: number, w: number, d: number) {
  const n = 6, at = (r: number): P[] => Array.from({ length: n + 1 }, (_, i) => [x - w / 2 + r + (w - 2 * r) * i / n, (d - r) * (0.5 + 0.5 * Math.sin(Math.PI * i / n))] as P), o = at(0), k = at(0.13), a: P[] = [[x - w / 2, 0], ...o, [x + w / 2, 0]], b: P[] = [[x - w / 2 + 0.13, 0], ...k, [x + w / 2 - 0.13, 0]]
  wall(m, TRIM, 0.7).wall(a, y - 0.22, y + 0.85); m.wall([...b].reverse(), y, y + 0.85); for (let i = 0; i + 1 < a.length; i++) m.quad([a[i][0], y + 0.85, a[i][1]], [a[i + 1][0], y + 0.85, a[i + 1][1]], [b[i + 1][0], y + 0.85, b[i + 1][1]], [b[i][0], y + 0.85, b[i][1]])
  m.look({ tex: 20, col: 0xa99c88, rough: 0.9, age: 0.8 }).cap(a, y); m.cap(a, y - 0.22, false)
}
/** A front of the house: `units` bays, each with a rib, a stack of balconies, a rib and a strip of windows. */
function front(m: Mesher, L: number, units: number, seed: number, part: number) {
  const U = L / units, bw = U * 0.52, xs: P[] = [], mid: number[] = []
  for (let i = 0; i < units; i++) { const x = i * U; mid.push(x + 1.1 + bw / 2); xs.push([x + 1.5, x + 1.1 + bw / 2 - 0.4], [x + 1.1 + bw / 2 + 0.5, x + bw + 0.6]); const s = x + bw + 2.1, e = x + U - 0.2, c = (s + e) / 2; if (e - s > 3.4) xs.push([c - 1.5, c - 0.35], [c + 0.35, c + 1.5]); else xs.push([c - 0.65, c + 0.65]) }
  if (part === 0) {
    punched(m, 0, L, F0, EAVE, xs, rows(F0, FH, N, 0.35, 2), () => wall(m), { seed, d: 0.22, rooms: ROOMS.flat, flat: true, frame: 0x6b5a48 })
    // the open car floor: dark back wall, piers under the ribs
    m.look({ tex: 18, col: 0x5c554b, rough: 0.95, age: 0.9 }); q(m, 0, L, 37, F0, -3); m.look({ tex: 20, col: 0x8f8472, rough: 0.9, age: 0.7 }).quad([0, F0, -3], [L, F0, -3], [L, F0, 0], [0, F0, 0]); wall(m); slab(m, 0, L, F0 - 0.7, F0 - 0.03, -0.4, 0.12, 'n')
    return
  }
  if (part === 1) {
    for (let i = 0; i <= units * 2; i++) { const u = i >> 1, x = i === units * 2 ? L - 0.55 : i % 2 ? u * U + bw + 1.65 : u * U + 0.55
      wall(m, TRIM); slab(m, x - 0.55, x + 0.55, 37, EAVE - 0.6, 0, 1.75, 'nbt'); if (!fine()) continue
      wall(m, WHITE); for (const y of [F0 + 2 * FH, F0 + 9 * FH, EAVE - 1.5]) slab(m, x - 0.72, x + 0.72, y, y + 0.35, 0, 1.95, 'n'); slab(m, x - 0.7, x + 0.7, 37, 42.1, 0, 1.9, 'nb') }
    // eaves on brackets
    wall(m, WHITE); slab(m, -1.9, L + 1.9, EAVE - 0.6, EAVE - 0.1, 0, 2.5, 'n'); slab(m, -1.6, L + 1.6, EAVE - 0.1, EAVE + 0.9, 0, 1.9, 'nb'); if (fine()) { wall(m, TRIM); const n = Math.round(L / 1.1); for (let i = 0; i <= n; i++) slab(m, L * i / n - 0.14, L * i / n + 0.14, EAVE - 1.15, EAVE - 0.6, 0, 2.2, 'nt') }
    // gable caps over the stacks
    for (const x of mid) { const w = 2.9, y = EAVE + 0.9, h = 2.4; wall(m, WHITE, 0.4); m.tri(m.v(x - w, y, 1.9, 0, 0, 1, 0, 0), m.v(x + w, y, 1.9, 0, 0, 1, w * 2, 0), m.v(x, y + h, 1.9, 0, 0, 1, w, h)); m.tri(m.v(x + w, y, -3.2, 0, 0, -1, 0, 0), m.v(x - w, y, -3.2, 0, 0, -1, w * 2, 0), m.v(x, y + h, -3.2, 0, 0, -1, w, h)); m.quad([x - w - 0.2, y - 0.1, 2.2], [x, y + h, 2.2], [x, y + h, -3.4], [x - w - 0.2, y - 0.1, -3.4]); m.quad([x, y + h, 2.2], [x + w + 0.2, y - 0.1, 2.2], [x + w + 0.2, y - 0.1, -3.4], [x, y + h, -3.4]) }
    return
  }
  const lo = part === 2 ? 0 : 7, hi = part === 2 ? 7 : N
  mid.forEach((x, i) => { for (let k = lo; k < hi; k++) { const y = F0 + k * FH, big = k === 2 || k === 9; if (fine()) balcony(m, x, y, bw, big ? 2.5 : 1.7); else { wall(m, TRIM); slab(m, x - bw / 2, x + bw / 2, y - 0.2, y + 0.85, 0, 1.5, 'n') } if (fine() && (k * 5 + i * 3 + seed) % 4 === 0) ac(m, x + bw / 2 + 2.6, y + 0.1) } })
}
const SIDES: readonly (readonly [number, number])[] = [[0, 4], [1, 2], [2, 4], [3, 2]]
export const PIECES = SIDES.flatMap(([i, n]) => [0, 1, 2, 3].map(part => (m: Mesher) => on(m, RING[i], RING[(i + 1) % 4], L => front(m, L, n, 81 + i * 7, part))))
export function top(m: Mesher) {
  parapet(m, RING, EAVE, EAVE + 0.9, 0.3, WHITE, 0x9a9184, WHITE)
  on(m, RING[0], RING[1], L => {
    const dome = (x: number, z: number, r: number, h: number) => { wall(m, TRIM); m.box(x, EAVE, z, r * 2.5, h, r * 2.5, 'b'); wall(m, WHITE, 0.4); m.box(x, EAVE + h, z, r * 2.7, 0.3, r * 2.7, ''); m.lathe(x, EAVE + h + 0.3, z, [[r, 0], [r, r * 0.35], [r * 0.93, r * 0.75], [r * 0.7, r * 1.12], [r * 0.36, r * 1.33], [0.1, r * 1.42], [0.06, r * 1.8], [0, r * 1.82]], fine() ? 20 : 8) }
    dome(9, -13, 1.9, 3.2); dome(31, -14, 3.4, 4.6); dome(50, -11, 1.9, 3.2)
    // glazed barrel roofs between them
    for (const x of [20, 41]) { const r = 2.6, n = 6; m.glass(0x2b3436, 0.4, 0.2, 5, { spandrel: 0, joints: 2, rooms: ROOMS.dark }); for (let k = 0; k < n; k++) { const a = Math.PI * k / n, b = Math.PI * (k + 1) / n; m.quad([x + r * Math.cos(a), EAVE + 0.3 + r * Math.sin(a), -5], [x + r * Math.cos(a), EAVE + 0.3 + r * Math.sin(a), -15], [x + r * Math.cos(b), EAVE + 0.3 + r * Math.sin(b), -15], [x + r * Math.cos(b), EAVE + 0.3 + r * Math.sin(b), -5], 0, k, 8, k + 1) } wall(m, WHITE); m.box(x, EAVE, -5.2, 5.6, 1.9, 0.3, 'b'); m.box(x, EAVE, -15.2, 5.6, 2.9, 0.3, 'b') }
    room(m, 24, EAVE, -20, 5, 3.2, 4, WALL); room(m, 46, EAVE, -19.5, 5, 3.2, 4, WALL); if (fine()) for (const x of [12, 14, 38, 55, 57]) tank(m, x, EAVE, -20.5)
  })
}
/** The two arched gates, the garden wall between them and the blue bus shelter on the pavement (picture 38). */
export const GATES: readonly P[] = [[-1956.5, -1969.5], [-1990.17, -1911.64]]
export const shelterAt = along(W0, W1, 38, 12.4)
export function gates(m: Mesher, ctx: Ctx) {
  for (const [x, z] of GATES) { const g = ground(ctx, [x, z]); m.push().move(x, g, z).turn(120 - 180 + 0)
    // opening 6.6 m: the mapped lane is 6 m wide and runs through the middle of the northern one; faces the road
    m.pop(); on(m, along([x, z], [x - 0.5, z + 0.866], -5.25), along([x, z], [x - 0.5, z + 0.866], 5.25), L => { wall(m, TRIM); for (const c of [0.9, L - 0.9]) { slab(m, c - 0.9, c + 0.9, g - 0.8, g + 5.4, -0.8, 0.8, 'b'); if (fine()) { wall(m, WHITE); slab(m, c - 1.05, c + 1.05, g + 3.4, g + 3.7, -0.95, 0.95, ''); slab(m, c - 1.05, c + 1.05, g - 0.6, g + 0.6, -0.95, 0.95, 'b'); wall(m, TRIM) } }
      const n = fine() ? 10 : 4, r = (L - 3.6) / 2, c = L / 2, y = g + 3.4, h = 1.7; for (let i = 0; i < n; i++) { const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, X0 = c - r * Math.cos(a), X1 = c - r * Math.cos(b), Y0 = y + h * Math.sin(a), Y1 = y + h * Math.sin(b); wall(m, TRIM); m.quad([X0, Y0, 0.6], [X1, Y1, 0.6], [X1, g + 5.4, 0.6], [X0, g + 5.4, 0.6], X0, Y0, X1, g + 5.4); m.quad([X1, Y1, -0.6], [X0, Y0, -0.6], [X0, g + 5.4, -0.6], [X1, g + 5.4, -0.6], X1, Y1, X0, g + 5.4); m.quad([X0, Y0, -0.6], [X1, Y1, -0.6], [X1, Y1, 0.6], [X0, Y0, 0.6]) }
      wall(m, WHITE); slab(m, -0.3, L + 0.3, g + 5.4, g + 5.9, -1.1, 1.1, ''); slab(m, 0.2, L - 0.2, g + 5.9, g + 6.3, -0.8, 0.8, 'b') }) }
  // garden wall with a pale coping and bars on top; it stops at the gates
  const a = 10, b = 52, n = fine() ? 14 : 4; for (let i = 0; i < n; i++) { const s = a + (b - a) * i / n, t = a + (b - a) * (i + 1) / n, p = along(W0, W1, s, 9.8), r = along(W0, W1, t, 9.8), g = Math.max(ground(ctx, p), ground(ctx, r)); on(m, p, r, L => { m.look({ tex: 18, col: 0xb9a98f, rough: 0.9, age: 0.8 }); slab(m, 0, L, g - 0.9, g + 0.9, -0.12, 0.12, 'b'); if (!fine()) return; wall(m, WHITE); slab(m, 0, L, g + 0.9, g + 1, -0.17, 0.17, ''); slab(m, 0, 0.4, g - 0.5, g + 2, -0.2, 0.2, 'b'); m.look({ tex: PATTERN.bars, pitch: 0.13, fill: 0.18, col: 0x33373a }, BUCKET.CUT); q(m, 0.4, L, g + 1, g + 1.85, 0) }) }
  const g = ground(ctx, shelterAt), d = along(shelterAt, [shelterAt[0] - 0.5, shelterAt[1] + 0.866], 8); on(m, shelterAt, d, L => { m.look({ tex: 25, col: 0x3f86b8, rough: 0.5, metal: 0.3, age: 0.6 }); slab(m, 0, L, g + 2.55, g + 2.68, -1, 1.1, ''); m.look({ tex: 28, col: 0x9aa3a8, rough: 0.5, metal: 0.6 }); for (const x of [0.3, L / 2, L - 0.3]) slab(m, x - 0.05, x + 0.05, g - 0.4, g + 2.55, -0.85, -0.75, 'bt'); slab(m, 0.4, L - 0.4, g + 0.42, g + 0.5, -0.7, -0.25, ''); for (const x of [1, L / 2, L - 1]) slab(m, x - 0.04, x + 0.04, g - 0.3, g + 0.42, -0.6, -0.4, 'bt'); m.look({ col: 0x9fc0cf, rough: 0.3 }); slab(m, 0.3, L - 0.3, g + 0.7, g + 2.1, -0.84, -0.8, '') })
}
