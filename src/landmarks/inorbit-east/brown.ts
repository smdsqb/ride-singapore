import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { ac, curtain, faces, fine, floors, glassRail, ground, on, type P, paint, parapet, punched, q, slab, spread, tank, under } from './frame'
/**
 * Dark brown glass house north of the empty plot (way 754163942; the map's outline lies 8.5 m too far east). Storeys 3.1 m, five over the street floor. A red board without a readable name over the street floor, a white blank board on the roof edge,
 * a sloping pale roof over the terrace; the west part stands one and a half storeys higher. The owner's picture and the aerial of 21 August 2026.
 */
export const RING: readonly P[] = [[513.6, 372.7], [542.6, 375], [543.9, 358.3], [514.9, 356]]
export const F = [5.3, 8.3, 11.4, 14.6, 17.6], TOP = 19.1, HIGH = 23.1
const BROWN = [0x3a2c26, 0.44] as const, DARK = 0x2f2a29, PALE = 0xb9b8b6, W0 = 11.6
export function east(m: Mesher, ctx: Ctx) {
  const [A, B] = faces(RING)[1], g = under(ctx, RING), fl = Math.max(ground(ctx, A), ground(ctx, B)) + 0.35; on(m, A, B, L => {
    curtain(m, 0, L, F, 1.4, BROWN, { seed: 121, lit: 0.55, rooms: ROOMS.office, mull: 0x1f1b1a, mullW: 0.06, mullOut: 0.06, band: DARK, bandH: 0.34, bandOut: 0.08 }); m.look({ tex: 23, col: DARK, rough: 0.5, age: 0.3 }); slab(m, -0.05, L + 0.05, F[4], TOP, 0, 0.14, 'n')
    // balcony over the south half of the first floor, boards
    q(m, 0, L, 4.2, F[0], 0.02); m.look({ tex: 17, col: 0xd8d5cf, rough: 0.8, age: 0.4 }); slab(m, 0.4, 8.6, 8, 8.25, 0, 1.25, 'n'); glassRail(m, 0.4, 8.6, 8.25, 1, 1.2); m.look({ tex: 23, col: 0xa3262a, rough: 0.5, glow: 0.45 }); slab(m, 0.5, L - 0.5, 4.2, 5.25, 0, 0.32, 'n'); m.look({ tex: 23, col: 0xeceae4, rough: 0.5, glow: 0.35 }); slab(m, 4.4, 12.6, 17.85, 18.95, 0.14, 0.4, 'n')
    // street floor: glazed shops between dark piers, 1.1 m behind the front. guess: their number
    m.look({ tex: 22, col: 0x3a3534, rough: 0.4 }); q(m, 0, L, g, fl, -1.1); m.glass(0x33393a, 0.32, 0.9, 122, { spandrel: 0.08, joints: 2, rooms: ROOMS.shop }); q(m, 0, L, fl, 4.2, -1.1, 0, 0, 10, 1); m.look({ tex: 17, col: 0x8a8683, rough: 0.85 }).quad([0, 4.2, -1.1], [L, 4.2, -1.1], [L, 4.2, 0], [0, 4.2, 0]); if (!fine()) return
    m.look({ tex: 22, col: 0x3a3534, rough: 0.4 }); for (const x of [0.3, 5.5, 11, L - 0.3]) slab(m, x - 0.3, x + 0.3, g, 4.2, -1.1, 0.02, 'nbt'); m.look({ tex: 22, col: 0x8d8a86, rough: 0.5 }); slab(m, 0, L, g, fl, -1.1, 0.05, 'nb'); for (let i = 0; i < 2; i++) slab(m, 0.6, L - 0.6, g, fl - 0.17 * (i + 1), 0.05 + i * 0.33, 0.38 + i * 0.33, 'nb')
    m.look({ col: 0xfff0d6, glow: 0.9 }); for (let i = 0; i < 6; i++) { const x = 1.6 + i * 2.7; m.quad([x - 0.1, 4.19, -0.7], [x + 0.1, 4.19, -0.7], [x + 0.1, 4.19, -0.5], [x - 0.1, 4.19, -0.5]) } m.look({ col: 0x9aa0a2, metal: 0.6, rough: 0.35 }); for (const x of [2.9, 3.02, 8.2, 8.32, 13.7, 13.82]) slab(m, x - 0.02, x + 0.02, fl + 0.8, fl + 1.5, -1.08, -1.02, 'n')
  })
}
export function sides(m: Mesher, ctx: Ctx) {
  const f = faces(RING), g = under(ctx, RING), P0 = { col: PALE, age: 0.65 }
  on(m, f[0][0], f[0][1], L => {
    const o = { frame: 0x4a4e50, panes: 2, ledge: 0.45, ledgeCol: 0xa5a4a1 }; punched(m, 0, W0, g, HIGH, [[1.6, 2.7], [5, 6.1], [8.4, 9.5]], floors(F, 1, 2.2), P0, { ...o, seed: 123 }); punched(m, W0, 21.2, g, TOP, [[13.2, 14.3], [16.2, 17.3], [19, 20.1]], floors(F.slice(0, 4), 1, 2.2), P0, { ...o, seed: 124, skip: (c, r) => c === 0 && r % 2 === 1 })
    curtain(m, 21.2, L, [g + 0.8, ...F.slice(0)], 1.55, BROWN, { seed: 124, lit: 0.5, mull: 0x1f1b1a, band: DARK, bandH: 0.34 }); m.look({ tex: 23, col: DARK, rough: 0.5 }); slab(m, 21.2, L + 0.05, F[4], TOP, 0, 0.14, 'n'); q(m, 21.2, L, g, g + 0.8, 0.02); if (!fine()) return
    for (const [x, y] of [[3.8, 6.2], [7.2, 9.4], [11.2, 12.5], [11.2, 15.7], [15.2, 9.4], [18.2, 12.5]]) ac(m, x, y); m.look({ col: 0x55585a, rough: 0.6 }); slab(m, 12.2, 12.36, g, TOP, 0, 0.16, 'nbt'); m.look({ tex: PATTERN.mesh, pitch: 0.12, fill: 0.2, col: 0x44484a }, BUCKET.CUT); q(m, 13, 20.6, TOP - 1.3, TOP, 0.9); m.look({ tex: 20, col: 0x8f8d88 }); slab(m, 13, 20.6, TOP - 1.42, TOP - 1.3, 0, 0.9, 'n'); for (let i = 0; i < 5; i++) ac(m, 14 + i * 1.4, TOP - 1.25, 0.1)
  })
  // guess: north and west side
  on(m, f[2][0], f[2][1], L => { curtain(m, 0, 6, [g + 0.8, ...F], 1.5, BROWN, { seed: 125, band: DARK, bandH: 0.34 }); m.look({ tex: 23, col: DARK, rough: 0.5 }); slab(m, 0, 6, F[4], TOP, 0, 0.14, 'n'); q(m, 0, 6, g, g + 0.8, 0.02); punched(m, 6, L, g, TOP, spread(6.5, L - 0.5, 6, 1.2), floors(F.slice(0, 4), 1, 2.2), P0, { frame: 0x4a4e50, ledge: 0.4, seed: 126 }); paint(m, P0); q(m, L - W0, L, TOP, HIGH, 0) })
  on(m, f[3][0], f[3][1], L => punched(m, 0, L, g, HIGH, spread(1, L - 1, 4, 1.2), floors([...F, 20.3], 1, 2.2), P0, { frame: 0x4a4e50, ledge: 0.4, seed: 127 }))
}
export function roof(m: Mesher) {
  const f = faces(RING), a = (s: number, o = 0): P => { const [A, B] = f[0], L = Math.hypot(B[0] - A[0], B[1] - A[1]); return [A[0] + (B[0] - A[0]) * s / L + (RING[3][0] - A[0]) * o, A[1] + (B[1] - A[1]) * s / L + (RING[3][1] - A[1]) * o] }, c = a(W0), d = a(W0, 1)
  parapet(m, [c, RING[1], RING[2], d], TOP - 0.7, TOP, 0.25, DARK, 0x9c968c, 0x57504e); paint(m, { col: PALE, age: 0.6 }).wall([c, d], TOP - 0.7, HIGH); parapet(m, [RING[0], c, d, RING[3]], HIGH - 0.6, HIGH, 0.22, PALE, 0xa9a49a)
  // terrace room of dark glass under the sloping roof
  on(m, a(27.4, 0.08), a(27.4, 0.92), L => { m.glass(0x2f2a28, 0.4, 0.8, 128, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); q(m, 0, L, TOP - 0.7, 20.7, -1.6, 0, 0, 9, 1) }); const p = [a(12, 0.04), a(28.6, 0.04), a(28.6, 0.96), a(12, 0.96)], h = [22.6, 20.9, 20.9, 22.6], v = (i: number, t: number) => [p[i][0], h[i] + t, p[i][1]] as const
  m.look({ tex: 25, col: 0xcfccc4, rough: 0.7, age: 0.6 }).quad(v(0, 0.14), v(1, 0.14), v(2, 0.14), v(3, 0.14)); m.look({ col: 0x8f8a82, rough: 0.8 }).quad(v(3, 0), v(2, 0), v(1, 0), v(0, 0)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; m.quad(v(i, 0), v(j, 0), v(j, 0.14), v(i, 0.14)) }
  m.glass(0x2f2a28, 0.4, 0.6, 129, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); on(m, a(12.4, 0.1), a(25.8, 0.1), L => m.quad([0, TOP - 0.7, 0], [L, TOP - 0.7, 0], [L, 20.9, 0], [0, 22.3, 0], 0, 0, 7, 1)); if (!fine()) return
  m.look({ col: 0x3b3735, rough: 0.6, metal: 0.3 }); for (const o of [0.06, 0.35, 0.65, 0.94]) { const e = a(28.3, o); m.bar([e[0], TOP - 0.7, e[1]], [e[0], 20.95, e[1]], 0.07, 0.07, 6) } on(m, a(28.75, 0.02), a(28.75, 0.98), L => glassRail(m, 0, L, TOP, 0.55, 0))
  for (const [s, o] of [[2, 0.2], [3.7, 0.2], [2, 0.36], [3.7, 0.36]]) { const e = a(s, o); tank(m, e[0], HIGH - 0.6, e[1], 0.72, 1.45) } const e = a(8, 0.7); m.look({ tex: 28, rough: 0.5, metal: 0.4 }).box(e[0], HIGH - 0.6, e[1], 2.4, 1.3, 1.2, 'b')
}
