import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { words } from '../../build/letters'
import { at, face, fore, rnd, stand, top } from './frame'
import { WHITE } from './spire'
/**
 * Forecourt of the Spire between the front and the footpath, read off the aerial view from the north (positions good to about 3 m). x = u, metres along the front from its east corner;
 * z = o, metres in front of it. The kerb of Inorbit Mall Road lies at o 47, the drives of the map run along u -5 and u 22 and stay free.
 */
type M = Mesher
const KERB = { tex: TEX.plaster_clean, col: 0xd9d6cc, rough: 0.85, age: 0.4 }, GRASS = { tex: TEX.lawn, col: 0x5a7a35, rough: 0.95 }, DARKG = { tex: TEX.lawn, col: 0x3a5a2a, rough: 0.95 }, SOIL = { tex: TEX.leaf_litter, col: 0x7d5a3c, rough: 0.95 }, WATER = { tex: TEX.ceramic_tile, col: 0x3f8f98, rough: 0.12, age: 0.05 }
export const KERB_O = 42.6
/** Flat sheet a little over what feet stand on, following it every 4 m. */
function sheet(m: M, ctx: Ctx, u0: number, u1: number, o0: number, o1: number, lift: number) {
  const n = Math.max(1, Math.ceil((u1 - u0) / 4)), k = Math.max(1, Math.ceil((o1 - o0) / 4)), Y = (u: number, o: number) => stand(ctx, u, o) + lift
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n, c = o0 + (o1 - o0) * j / k, d = o0 + (o1 - o0) * (j + 1) / k; m.quad([a, Y(a, d), d], [b, Y(b, d), d], [b, Y(b, c), c], [a, Y(a, c), c], a, -d, b, -c) }
}
/** Grey cobbles with darker stripes that run towards the building, and the two drain lines across each drive. */
export const paving = (m: M, ctx: Ctx) => fore(m, () => {
  m.look({ tex: TEX.paver_zigzag, col: 0x9a9791, rough: 0.9 }); sheet(m, ctx, -13, 64, 0.2, 11, 0.02); sheet(m, ctx, -13, -1.8, 11, 42, 0.02); sheet(m, ctx, 18, 26, 11, 42, 0.02); sheet(m, ctx, 26, 61, 11, 34, 0.02)
  m.look({ tex: TEX.paver_zigzag, col: 0x63625f, rough: 0.9 }); for (let u = -12; u < 63; u += 2.7) sheet(m, ctx, u, u + 0.95, 4.5, 11, 0.028); for (const c of [-12, -9.3, -6.6, -3.9, 19, 21.4, 23.8]) sheet(m, ctx, c, c + 0.95, 11, 36, 0.028)
  m.look({ col: 0x2c2d2e, rough: 0.7 }); for (const [a, b] of [[-13, -1.8], [18, 26]]) for (const o of [22, 34.5]) sheet(m, ctx, a, b, o, o + 0.3, 0.036)
})
/** Bed with a pale kerb: outline in u, o; the kerb is 0.2 m wide and `h` high. */
function bed(m: M, ctx: Ctx, ring: readonly (readonly [number, number])[], h: number, fill: Parameters<M['look']>[0], kerb = true) {
  const c = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]), y = at(ctx, c[0], c[1]); m.look(fill); m.cap(ring, y + h - 0.012)
  if (kerb) { m.look(KERB); const inner = ring.map(([u, o]) => { const l = Math.hypot(u - c[0], o - c[1]), k = Math.max(0, 1 - 0.25 / l); return [c[0] + (u - c[0]) * k, c[1] + (o - c[1]) * k] as const }); ring.forEach((p, i) => { const j = (i + 1) % ring.length, q = ring[j], a = inner[i], b = inner[j]; m.quad([p[0], y - 0.3, p[1]], [q[0], y - 0.3, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]]); m.quad([p[0], y + h, p[1]], [q[0], y + h, q[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]]) }) }
}
/** Lawn that people may step on: it lies on the ground like a cloth, only its kerb stands up. Cut in rings towards the middle, so that it follows the ground between. */
function lawn(m: M, ctx: Ctx, ring: readonly (readonly [number, number])[], h: number, fill: Parameters<M['look']>[0], cuts: number) {
  const n = ring.length, c = ring.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), Y = (p: readonly [number, number], up: number): [number, number, number] => [p[0], stand(ctx, p[0], p[1]) + up, p[1]], to = (p: readonly [number, number], k: number) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k] as const, rim = (p: readonly [number, number]) => to(p, 1 - 0.25 / Math.hypot(p[0] - c[0], p[1] - c[1]))
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % n], a = rim(p), b = rim(q); m.look(KERB); m.quad(Y(p, -0.3), Y(q, -0.3), Y(q, h), Y(p, h)); m.quad(Y(p, h), Y(q, h), Y(b, h), Y(a, h)); m.quad(Y(b, 0), Y(a, 0), Y(a, h), Y(b, h))
    m.look(fill); for (let k = 0; k < cuts; k++) { const s = 1 - k / cuts, t = 1 - (k + 1) / cuts, A = Y(to(a, s), 0.022), B = Y(to(b, s), 0.022); m.quad(A, B, Y(to(b, t), 0.022), Y(to(a, t), 0.022), a[0], -a[1]) }
  })
}
/** Outlines of beds and lawns run so that the kerb faces outward: at the road side (large o) with u rising. */
const oval = (u: number, o: number, a: number, b: number, n = 8, turn = 0.3) => Array.from({ length: n }, (_, i) => { const t = turn - i / n * Math.PI * 2; return [u + a * Math.cos(t), o + b * Math.sin(t)] as [number, number] })
const ISLAND: [number, number][] = [[-1.2, 36], [16.8, 36], [17.4, 26], [17.4, 17], [16, 13], [12.5, 10.8], [8, 10.2], [3.5, 11.2], [0.5, 14], [-0.9, 19], [-1.3, 27]]
/** Pools in the round island: hexagons with a stone rim, a second ring of planting round them. */
const POOLS = [[10.3, 15.6, 3.3], [2.7, 19.6, 2.6], [9.6, 23.2, 1.9]] as const
export const island = (m: M, ctx: Ctx) => fore(m, () => {
  lawn(m, ctx, ISLAND, 0.18, GRASS, 4)
  for (const [u, o, r] of POOLS) { bed(m, ctx, oval(u, o, r, r * 0.92, 6), 0.42, DARKG); bed(m, ctx, oval(u, o, r * 0.72, r * 0.66, 6), 0.55, WATER); bed(m, ctx, oval(u, o, r * 0.3, r * 0.28, 6), 0.75, { tex: TEX.granite_rock, col: 0xa7a294 }) }
  ribbon(m, ctx, -0.6, 16.6, u => 28.6 + 0.6 * Math.sin(u * 0.8), u => 30.6 + 0.5 * Math.sin(u * 0.8 + 0.8), 0.5, WATER); ribbon(m, ctx, -0.8, 16.8, u => 26.9 + 0.6 * Math.sin(u * 0.8 - 0.4), u => 28.4 + 0.6 * Math.sin(u * 0.8), 0.62, SOIL)
  // Raised bed of shrubs with a pale wall on the footpath; the shrubs themselves are plants of the shared kind.
  const y = at(ctx, 8, 40); m.look(KERB); m.box(8, y - 0.3, KERB_O - 0.2, 17.4, 0.95, 0.35, 'b'); m.look(DARKG); top(m, -0.6, 16.6, 37.4, KERB_O - 0.35, y + 0.45); m.look(KERB); m.box(8, y - 0.3, 37.2, 17.4, 0.85, 0.35)
})
/** A wavy strip between two curves, its front edge upright with a pale lip. */
function ribbon(m: M, ctx: Ctx, u0: number, u1: number, back: (u: number) => number, front: (u: number) => number, h: number, fill: Parameters<M['look']>[0]) {
  const n = Math.max(4, Math.round((u1 - u0) / 1.7)), y = at(ctx, (u0 + u1) / 2, back(u0)), U = (i: number) => u0 + (u1 - u0) * i / n
  for (let i = 0; i < n; i++) { const a = U(i), b = U(i + 1), A = front(a), B = front(b), C = back(a), D = back(b); m.look(fill); m.quad([a, y + h - 0.012, A], [b, y + h - 0.012, B], [b, y + h - 0.012, D], [a, y + h - 0.012, C], a, -A, b, -D); m.look(KERB); m.quad([a, y - 0.3, A], [b, y - 0.3, B], [b, y + h, B], [a, y + h, A]); m.quad([a, y + h, A], [b, y + h, B], [b, y + h, B - 0.18], [a, y + h, A - 0.18]); m.quad([b, y - 0.1, D], [a, y - 0.1, C], [a, y + h, C], [b, y + h, D]); if (!i) m.quad([a, y - 0.3, C], [a, y - 0.3, A], [a, y + h, A], [a, y + h, C]); if (i === n - 1) m.quad([b, y - 0.3, B], [b, y - 0.3, D], [b, y + h, D], [b, y + h, B]) }
}
/** Six-sided and long beds on the paving, then three terraces of waves, a lawn strip, a path and the shrub bed at the footpath. */
export const waves = (m: M, ctx: Ctx) => fore(m, () => {
  bed(m, ctx, [[29.6, 20.6], [33, 19.6], [36, 20.8], [40.2, 19.6], [40.4, 14.6], [36.5, 12.8], [30.4, 13], [29.2, 16]], 0.35, GRASS); bed(m, ctx, [[31.6, 17.6], [38, 17.8], [38, 16.4], [32, 16]], 0.6, SOIL)
  for (const [u, o, a, b] of [[46.6, 15.6, 2.9, 2], [56.6, 15, 2.2, 1.5], [33, 23.6, 2.4, 1.5], [45, 22, 2.9, 1.8]]) { bed(m, ctx, oval(u, o, a, b, 6, 0), 0.32, GRASS); bed(m, ctx, oval(u, o, a * 0.5, b * 0.5, 6, 0), 0.5, DARKG) }
  const w = (k: number, d: number) => (u: number) => 26 + d + 0.75 * Math.sin(u * 0.42 + k) + 0.35 * Math.sin(u * 0.95 + k * 2)
  ribbon(m, ctx, 28, 55, w(0, 0), w(0.25, 1.7), 0.95, SOIL); ribbon(m, ctx, 28, 55, w(0.25, 1.75), w(0.5, 3.3), 0.72, GRASS); ribbon(m, ctx, 28.6, 44, w(0.5, 3.35), w(0.7, 4.3), 0.5, WATER); ribbon(m, ctx, 44, 55, w(0.5, 3.35), w(0.7, 4.3), 0.5, SOIL); ribbon(m, ctx, 28, 55, w(0.7, 4.35), w(0.9, 6.2), 0.3, DARKG)
  m.look({ tex: TEX.footpath_tile, col: 0xb1ada2 }); sheet(m, ctx, 26.6, 44, 34.2, 36.4, 0.02); const y = at(ctx, 35, 40); bed(m, ctx, [[27, 42.4], [42.6, 42.4], [42.6, 36.8], [27, 36.8]], 0.3, DARKG); m.look(KERB); m.box(34.8, y - 0.3, KERB_O - 0.2, 15.8, 0.8, 0.3)
  lawn(m, ctx, [[56.6, 33.4], [62, 33.4], [62, 28.7], [62, 24], [56.6, 24], [56.6, 28.7]], 0.16, { ...SOIL, col: 0x6e5c40 }, 2)
  // Clipped hedge and white wall along the west edge.
  const h = at(ctx, 64, 12); m.look(KERB); m.box(63.6, h - 0.3, 10.5, 0.3, 1.2, 21); m.look({ tex: TEX.leaf_litter, tri: true, col: 0x3f5b2a, rough: 0.95 }); m.box(64.3, h - 0.2, 10.5, 1, 1.7, 21)
})
/** Guard cabin in two steps with planted roofs, and the ramps to the basements. guess: windows and door of the cabin, depth of the ramps. */
export const cabin = (m: M, ctx: Ctx) => fore(m, () => {
  const y = at(ctx, -17, 14)
  for (const [u, o, w, d, h] of [[-18, 10.5, 8, 7, 3.7], [-17.2, 17, 6, 5.6, 3.1]] as const) {
    m.look(WHITE); m.box(u, y - 0.4, o, w, h + 0.4, d, 'tb'); m.box(u, y + h - 0.25, o, w + 0.7, 0.45, d + 0.7, ''); m.look(SOIL); top(m, u - w / 2, u + w / 2, o - d / 2, o + d / 2, y + h + 0.22)
    m.look({ col: 0x2b3338, rough: 0.25 }); m.push().move(u + w / 2, 0, o).turn(-90); face(m, -d * 0.36, d * 0.36, y + 1, y + 2.5, 0.03); m.pop(); face(m, u - w * 0.36, u + w * 0.36, y + 1, y + 2.4, o + d / 2 + 0.03)
  }
  for (const [u, o0, o1, w] of [[-17, -26, -6, 5.6], [64.6, -40, -8, 5]] as const) { const g = at(ctx, u, (o0 + o1) / 2); m.look(WHITE); for (const e of [-1, 1]) m.box(u + e * w / 2, g - 0.5, (o0 + o1) / 2, 0.28, 1.45, o1 - o0); m.box(u, g - 0.5, o0, w, 1.45, 0.28); m.look({ tex: TEX.concrete_road, col: 0x4d4b48 }); sheet(m, ctx, u - w / 2, u + w / 2, o0, o1, 0.02); m.look({ col: 0x17191a, rough: 1 }); face(m, u - w / 2 + 0.14, u + w / 2 - 0.14, g, g + 0.9, o0 + 0.18)
    for (let i = 0; i < 8; i++) { m.look({ col: i & 1 ? 0xe4e2da : 0x202020, rough: 0.8 }); m.box(u + w / 2 + 0.05, g - 0.3, o1 - 0.5 - i, 0.42, 0.5, 1) } }
})
/** Name wall at the road, cones, posts with chains and booms in the east drive, seats under the columns. */
export const small = (m: M, ctx: Ctx) => fore(m, () => {
  const y = at(ctx, 8, 43); m.look({ tex: TEX.granite_clad, col: 0x4b4d50, rough: 0.45 }); m.box(8.2, y - 0.3, KERB_O + 0.25, 9.6, 1.45, 0.35); m.look({ col: 0xd8dadb, rough: 0.35, metal: 0.4, glow: 0.7 }); words(m, 'THE SPIRE', 8.2, y + 0.36, KERB_O + 0.43, 0.56, { w: 0.13, d: 0.05, mid: true, gap: 0.24 })
  for (const [u, o] of [[-9.6, 13], [-6.9, 17], [-10.2, 20.5], [-4.2, 21], [-7.6, 25], [-10.4, 27.6], [-4.4, 28.2], [-7.2, 32], [-3.4, 33.6], [-10.8, 34], [20.2, 27.5], [24.4, 24]]) { const g = at(ctx, u, o) + 0.02; m.look({ col: 0xd9401f, rough: 0.6 }); m.lathe(u, g, o, [[0.2, 0], [0.2, 0.03], [0.12, 0.04], [0.03, 0.72]], 7); m.look({ col: 0xf1f0ea, rough: 0.5 }); m.lathe(u, g + 0.34, o, [[0.085, 0], [0.066, 0.13]], 7) }
  for (const [a, b] of [[-13.2, -8.2], [-1.6, -6.4]]) { const g = at(ctx, a, 13); m.look({ col: 0xe7b32a, rough: 0.5 }); m.box(a, g, 12.6, 0.34, 1.05, 0.34); const n = 6; for (let i = 0; i < n; i++) { m.look({ col: i & 1 ? 0xf2f1ec : 0xc3261f, rough: 0.5 }); const p = a + (b - a) * i / n, q = a + (b - a) * (i + 1) / n; m.box((p + q) / 2, g + 0.88, 12.6, Math.abs(q - p), 0.1, 0.06, '') } }
  m.look({ tex: TEX.granite_clad, col: 0x8b8882, rough: 0.5 }); for (const u of [7, 19, 31.5, 45]) m.box(u, at(ctx, u, -2.6) + 0.02, -2.6, 2.4, 0.45, 0.55)
  for (let i = 0; i < 9; i++) { const u = 27.4 + i * 3.9, g = at(ctx, u, 11.2); m.look({ col: 0x9b9d9e, metal: 0.6, rough: 0.35 }); m.lathe(u, g, 11.2, [[0.08, 0], [0.08, 0.82], [0.01, 0.86]], 8) }
})
/** Low planting that belongs to a wall or a parapet: a row of uneven tufts, two crossing faces each. */
export function tufts(m: M, x0: number, x1: number, y: number, z: number, h: number, seed: number, step = 0.9, hang = 0) {
  const C = [0x4a6a30, 0x5f8138, 0x37502a, 0x6c7d3c]; for (let i = 0, x = x0; x < x1; i++, x += step * (0.7 + 0.6 * rnd(seed + i))) { const k = h * (0.55 + 0.75 * rnd(seed * 3 + i)), w = step * 0.62; m.look({ tex: TEX.leaf_litter, tri: true, col: C[Math.floor(rnd(seed + i * 7) * 4)], rough: 0.95, age: 0 }); m.quad([x - w, y - hang * rnd(i + 5), z + 0.24], [x + w, y - hang * rnd(i + 9), z + 0.2], [x + w * 0.6, y + k, z - 0.05], [x - w * 0.55, y + k * 0.86, z]); m.quad([x + w * 0.8, y, z - 0.3], [x - w * 0.9, y, z - 0.25], [x - w * 0.55, y + k * 0.86, z], [x + w * 0.6, y + k, z - 0.05]) }
}
