import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { along, dist, fine, ground, on, type P, q, rnd, slab } from './frame'
import { tank } from './kit'
/**
 * The excavation between the mall's street and the Kothaguda-Kondapur Flyover (pictures 37 and 38). The ground cannot be cut today, so the pit is told from the road by its fence, the earth thrown up behind it, rock, machines
 * and sheds at ground level. Fence line read off both pictures (+-4 m) and laid clear of the mapped lanes; the gap in it is where the mapped track enters.
 */
export const FENCES: readonly (readonly P[])[] = [[[-2110, -2102], [-2088, -2093], [-2053, -2079], [-2020, -2065.5], [-1990, -2053], [-1990.5, -2038.5]], [[-1995.5, -2027], [-2009, -2006], [-2019, -1991], [-2035, -1985], [-2058, -1987]]]
export function fences(m: Mesher, ctx: Ctx) {
  FENCES.forEach((F, j) => { for (let i = 0; i + 1 < F.length; i++) { const a = F[i], b = F[i + 1], L = dist(a, b), n = Math.max(1, Math.round(L / (fine() ? 2.4 : 17))); on(m, a, b, () => { for (let k = 0; k < n; k++) {
    const x0 = L * k / n, x1 = L * (k + 1) / n, h = [ground(ctx, along(a, b, x0)), ground(ctx, along(a, b, x1))], g = Math.max(...h), lo = Math.min(...h), r = (k * 13 + i * 7 + j) % 11
    m.look({ tex: 25, col: [0x8f989c, 0x9aa2a4, 0x7f8b92, 0xa9adab][r % 4], rough: 0.6, metal: 0.4, age: 0.9 }); slab(m, x0, x1, lo - 0.3, g + 2.7 + (r % 3) * 0.06, -0.03, 0.03, 'b'); if (!fine()) continue
    m.look({ col: 0x6b6256, rough: 0.7, metal: 0.4, age: 0.9 }); slab(m, x0 - 0.05, x0 + 0.05, lo - 0.3, g + 2.8, 0.03, 0.14, 'b'); for (const y of [0.7, 2.1]) slab(m, x0, x1, g + y, g + y + 0.05, 0.03, 0.08, 'n') } }) } })
}
/** Uneven heap: rings of points that sink into the ground. */
function heap(m: Mesher, ctx: Ctx, x: number, z: number, rx: number, rz: number, h: number, turn: number, seed: number, tex = 10, col?: number) {
  const n = fine() ? 14 : 7, R = fine() ? [1, 0.78, 0.5, 0.22] : [1, 0.5], a = turn * Math.PI / 180, ids: number[][] = []
  m.look({ tex, col, rough: 0.95, tri: true, bump: 1 }); R.forEach((r, j) => { const row: number[] = []; for (let i = 0; i < n; i++) { const t = 2 * Math.PI * i / n, k = 1 + 0.32 * (rnd(seed + i * 3.1 + j) - 0.5), px = rx * r * k * Math.cos(t), pz = rz * r * k * Math.sin(t), X = x + px * Math.cos(a) - pz * Math.sin(a), Z = z + px * Math.sin(a) + pz * Math.cos(a), up = h * (1 - r * r) * (0.8 + 0.4 * rnd(seed + i * 1.7 + j * 9)), s = 0.55 + 0.25 * r, l = Math.hypot(px, pz) || 1; row.push(m.v(X, ground(ctx, [X, Z]) + (j ? up : -0.4), Z, (X - x) / l * s, 1 - s * 0.5, (Z - z) / l * s, X, Z)) } ids.push(row) })
  const c = m.v(x, ground(ctx, [x, z]) + h, z, 0, 1, 0, x, z); for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; m.tri(ids[j][i], ids[j + 1][i], ids[j][k]); m.tri(ids[j][k], ids[j + 1][i], ids[j + 1][k]) } const e = ids[R.length - 1]; for (let i = 0; i < n; i++) m.tri(e[i], c, e[(i + 1) % n])
}
/** Earth thrown up behind the fence, and heaps on the plot; all of them keep 5 m off the mapped track. */
export function earth(m: Mesher, ctx: Ctx) {
  const N: readonly P[] = [[-2106, -2096], [-2095, -2091], [-2083, -2086], [-2030, -2064.5], [-2018, -2059], [-2006, -2053], [-1997.5, -2047]]; N.forEach(([x, z], i) => heap(m, ctx, x, z, 7.5, 3, 2 + rnd(i) * 1.1, 22, 11 + i)); const S: readonly P[] = [[-2011, -1998], [-2020, -1997], [-2032, -1991.5], [-2045, -1992], [-2006, -2017]]; S.forEach(([x, z], i) => heap(m, ctx, x, z, 5.5, 3.2, 1.7 + rnd(i + 5), i * 20 - 40, 31 + i))
}
export function rocks(m: Mesher, ctx: Ctx) {
  heap(m, ctx, -2039, -2003, 7, 5, 2.6, 15, 51, 11, 0x8d8b87); heap(m, ctx, -2016, -2013, 4.5, 3.5, 1.9, 60, 53, 15); heap(m, ctx, -2054, -2040, 4, 3, 1.6, 10, 55, 11, 0x9a958b); if (!fine()) return
  for (let i = 0; i < 44; i++) { const k = i % 3, c: P = k === 0 ? [-2028, -2015] : k === 1 ? [-2049, -2030] : [-2012, -2030], x = c[0] + (rnd(i) - 0.5) * 17, z = c[1] + (rnd(i + 90) - 0.5) * 11, s = 0.35 + rnd(i + 40) ** 2 * 1.1; m.push().move(x, ground(ctx, [x, z]) - s * 0.25, z).turn(rnd(i + 7) * 180).tilt(rnd(i + 3) * 24 - 12); m.look({ tex: 15, rough: 0.9, tri: true, col: i % 4 ? undefined : 0x6f6c68 }).box(0, 0, 0, s * 1.5, s, s * 1.1, ''); m.pop() }
}
/** Tracked excavator, about 9.5 m with the arm out: tracks, turned house with cab and counterweight, two-part boom, bucket. */
function digger(m: Mesher, ctx: Ctx, x: number, z: number, turn: number, swing: number, reach: number) {
  m.push().move(x, ground(ctx, [x, z]), z).turn(turn); const Y = { col: 0xd49a23, rough: 0.55, metal: 0.2, age: 0.8 }, D = { col: 0x34332f, rough: 0.8, metal: 0.3, age: 0.8 }
  for (const s of [-1, 1]) { m.look(D).box(s * 1.2, 0.12, 0, 0.6, 0.72, 3.4, ''); if (fine()) { m.box(s * 1.2, 0, 0, 0.6, 0.96, 2.8, 'b'); m.look({ col: 0x5b564e, rough: 0.8 }); for (let i = 0; i < 6; i++) m.bar([s * 1.52, 0.42, -1.4 + i * 0.56], [s * 1.56, 0.42, -1.4 + i * 0.56], 0.2, 0.2, 8, true) } } m.look(D).box(0, 0.5, 0, 1.9, 0.5, 1.7, '')
  m.turn(swing); m.look(Y).box(0, 1, 0.5, 2.6, 0.35, 3.5, ''); m.box(0.55, 1.35, 1, 1.45, 1, 2.4, 'b'); m.look(D).box(0, 1.1, 2.4, 2.5, 1.15, 0.6, ''); m.look(Y).box(-0.8, 1.35, -0.3, 0.95, 1.7, 1.6, 'b'); m.look({ col: 0x1b2326, rough: 0.15 }).box(-0.8, 1.85, -0.3, 0.99, 0.95, 1.45, 'bt').box(-0.8, 1.75, -0.35, 0.8, 1.15, 1.56, 'bt')
  const e: [number, number, number] = [0.15, 4.6, -2.6 - reach * 0.2], h: [number, number, number] = [0.15, 3.7, -4.6 - reach * 0.5], t: [number, number, number] = [0.15, 1, -5 - reach]; m.look(Y).bar([0.15, 1.5, -0.8], e, 0.3, 0.26, 4).bar(e, h, 0.26, 0.2, 4).bar([0.15, h[1] + 0.5, h[2] + 0.6], t, 0.22, 0.16, 4); m.look({ col: 0xb9bcbc, rough: 0.3, metal: 0.8 }).bar([0.15, 1.5, -1.7], [0.15, 3.9, -2.7], 0.07, 0.07, 5).bar([0.15, 4.9, -3], [0.15, h[1] + 0.6, h[2] + 0.5], 0.07, 0.07, 5); m.look(D).box(0.15, 0.05, t[2] + 0.15, 1.1, 0.95, 0.9, ''); m.pop()
}
export function machines(m: Mesher, ctx: Ctx) {
  if (!fine()) { m.look({ col: 0xc09030, rough: 0.6 }); for (const [x, z] of [[-2030, -2023], [-2019, -2031.5]] as const) m.box(x, ground(ctx, [x, z]), z, 3, 3, 4, 'b'); return }
  digger(m, ctx, -2030, -2023, 60, 40, 1.4); digger(m, ctx, -2019, -2031.5, 200, -30, 0.6) // guess: how they stand today
  // tipper truck body beside the second machine
  m.push().move(-2002, ground(ctx, [-2002, -2024]), -2020).turn(25); m.look({ col: 0x2b2a28, rough: 0.8 }); for (const s of [-1, 1]) for (const z of [-2.2, 1, 2.3]) m.bar([s * 0.8, 0.5, z], [s * 1.2, 0.5, z], 0.5, 0.5, 10, true); m.box(0, 0.6, 0, 1, 0.35, 6.4, ''); m.look({ col: 0xb8552a, rough: 0.6, age: 0.8 }).box(0, 0.9, -2.5, 2.3, 1.9, 1.7, ''); m.look({ col: 0x1b2326, rough: 0.2 }).box(0, 1.8, -2.55, 2.34, 0.75, 1.5, 'bt').box(0, 1.8, -2.5, 2.05, 0.75, 1.74, 'bt'); m.look({ col: 0x9a7a3a, rough: 0.7, metal: 0.3, age: 1 }).box(0, 1.05, 1, 2.4, 1.3, 4.4, ''); m.look({ tex: 10, rough: 0.95 }).box(0, 2.3, 1, 2.2, 0.25, 4.1, 'b'); m.pop()
}
/** Sheet sheds: the long blue one by the mall street, the grey and rusty ones on the south side. */
export function sheds(m: Mesher, ctx: Ctx) {
  const shed = (x: number, z: number, w: number, d: number, h: number, turn: number, roof: number, wall: number) => { const g = ground(ctx, [x, z]); m.push().move(x, g, z).turn(turn); m.look({ tex: 25, col: wall, rough: 0.65, metal: 0.4, age: 0.9 }).box(0, -0.6, 0, w, h + 0.6, d, 'bt'); m.look({ tex: 25, col: roof, rough: 0.55, metal: 0.4, age: 0.8 }); const e = 0.4, r = 0.9; m.quad([-w / 2 - e, h, d / 2 + e], [w / 2 + e, h, d / 2 + e], [w / 2 + e, h + r, -d / 2 - e], [-w / 2 - e, h + r, -d / 2 - e]); m.quad([-w / 2 - e, h + r - 0.05, -d / 2 - e], [w / 2 + e, h + r - 0.05, -d / 2 - e], [w / 2 + e, h - 0.05, d / 2 + e], [-w / 2 - e, h - 0.05, d / 2 + e]); m.look({ tex: 25, col: wall, rough: 0.65, metal: 0.4, age: 0.9 }); q(m, -w / 2, w / 2, h - 0.01, h + 0.02, d / 2 + 0.01)
    m.quad([w / 2, h, d / 2], [w / 2, h, -d / 2], [w / 2, h + r * 0.92, -d / 2], [w / 2, h + 0.06, d / 2]); m.quad([-w / 2, h, -d / 2], [-w / 2, h, d / 2], [-w / 2, h + 0.06, d / 2], [-w / 2, h + r * 0.92, -d / 2]); m.quad([w / 2, h, -d / 2], [-w / 2, h, -d / 2], [-w / 2, h + r * 0.92, -d / 2], [w / 2, h + r * 0.92, -d / 2]); if (fine()) { m.look({ col: 0x3b3a36, rough: 0.8 }); q(m, -w / 2 + 0.8, -w / 2 + 1.8, 0, 2, d / 2 + 0.03); m.look({ tex: 21, rough: 0.9 }); for (let i = 0; i < 6; i++) m.box(-w / 2 + 1 + i * (w - 2) / 5, h + r * 0.45, 0.3 - i % 2, 0.3, 0.14, 0.22, 'b') } m.pop() }
  shed(-2061, -2077.5, 11, 4.4, 2.9, 22, 0x3d86bd, 0xb9bdba); shed(-2047, -2072.4, 8, 3.6, 2.6, 22, 0xc9cbc7, 0x8a9296); shed(-2052, -2001, 10, 6, 3, 25, 0xa7a49d, 0x7f8486); shed(-2064, -2002, 5.5, 3.2, 2.7, 20, 0x9a5a3e, 0x8d5b46); if (fine()) { tank(m, -2043.5, ground(ctx, [-2043.5, -1997]), -1997, 0.8, 1.6) }
  // puddle: a wet, almost flat patch on the low side
  m.look({ col: 0x6f5a49, rough: 0.06, age: 0 }); const c: P = [-2022, -2019]; let h = -1e9; const ring: P[] = Array.from({ length: 12 }, (_, i) => { const r = 3.4 + rnd(i) * 1.6, p: P = [c[0] + r * 1.4 * Math.cos(i * Math.PI / 6), c[1] + r * 0.8 * Math.sin(i * Math.PI / 6)]; h = Math.max(h, ground(ctx, p)); return p }); m.cap(ring, h + 0.03)
}
