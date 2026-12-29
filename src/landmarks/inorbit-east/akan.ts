import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { letters } from '../../build/letters'
import type { Ctx } from '../../core/types'
import { ac, along, dist, fine, glassRail, green, ground, head, on, type P, paint, q, rnd, slab, tank, under } from './frame'
/**
 * Akan, restaurant with two open terraces over a brick arcade. All sizes along the front from the aerial of 21 August 2026 and the photos of 6 January 2025 (s metres from the south end): three arches, wide window between grey piers, brick
 * block with the entrance arch, brick pylon and glass tower with the name on its roof, gabled dark roof over the upper terrace. The north side is cut back to the mapped lane.
 */
export const S: P = [517.4, 521], N: P = [527.7, 493.8], NW: P = [509.5, 492.6], BN: P = [492, 490.4], BW: P = [486, 508.4], BS: P = [495, 511.9]
export const RING: readonly P[] = [S, N, NW, BN, BW, BS]
const BRICK = 0xa55b3e, TRIM = 0xd9cbb0, GREY = 0x8b8d95, DARK = 0x3a342f, T1 = 10.1, S1 = 10.9, T2 = 14.4, S2 = 15.2, EAVE = 18.9, RIDGE = 21
/** Planter before the first arch: from, to along the front, top; and how far it stands out. */
export const HOLD = [[-0.2, 2.9, 8.15], [2.9, 5.3, 7.2]] as const, HOLD_D = 1.35
/** The mapped tree on the slope beside the court, and half the width of the brick box that holds its soil. */
export const TREE: P = [525.76, 521.54], BOX = 1.15
export const TREEBOX: readonly P[] = [[-BOX, -BOX], [BOX, -BOX], [BOX, BOX], [-BOX, BOX]].map(([a, b]): P => [TREE[0] + a * 0.918 + b * 0.396, TREE[1] - a * 0.396 + b * 0.918])
const brick = (m: Mesher) => m.look({ tex: 21, col: BRICK, rough: 0.9, age: 0.35 }), LEN = dist(S, N)
/** Piece of brick wall x0..x1 up to `top` with an arched opening a..b: wall round it, reveal, stone trim, dark glass behind. */
function arch(m: Mesher, x0: number, x1: number, a: number, b: number, y0: number, spring: number, top: number, z: number, d = 0.45) {
  const n = fine() ? 10 : 4, r = (b - a) / 2, c = (a + b) / 2, p = (i: number, k = 0): P => { const t = Math.PI - Math.PI * i / n; return [c + Math.cos(t) * (r + k), spring + Math.sin(t) * (r + k)] }
  brick(m); q(m, x0, a, y0, top, z, x0, y0, a, top); q(m, b, x1, y0, top, z, b, y0, x1, top); for (let i = 0; i < n; i++) { const s = p(i), t = p(i + 1); m.quad([s[0], s[1], z], [t[0], t[1], z], [t[0], top, z], [s[0], top, z], s[0], s[1], t[0], top); if (fine()) m.quad([s[0], s[1], z - d], [t[0], t[1], z - d], [t[0], t[1], z], [s[0], s[1], z]) }
  if (fine()) { m.quad([a, y0, z], [a, y0, z - d], [a, spring, z - d], [a, spring, z]); m.quad([b, y0, z - d], [b, y0, z], [b, spring, z], [b, spring, z - d]) }
  m.glass(0x2b3335, 0.45, 0.8, 8, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); q(m, a, b, y0, spring + r, z - d, 0, 0, 2, 3); if (!fine()) return
  m.look({ tex: 17, col: TRIM, rough: 0.8, age: 0.3 }); const w = 0.3, e = z + 0.07; slab(m, a - w, a, y0, spring, z, e, 'nb'); slab(m, b, b + w, y0, spring, z, e, 'nb'); for (let i = 0; i < n; i++) { const s = p(i), t = p(i + 1), u = p(i, w), v = p(i + 1, w); m.quad([s[0], s[1], e], [t[0], t[1], e], [v[0], v[1], e], [u[0], u[1], e]); m.quad([u[0], u[1], e], [v[0], v[1], e], [v[0], v[1], z], [u[0], u[1], z]) }
}
export function arcade(m: Mesher, ctx: Ctx) {
  const g = under(ctx, [S, N]); on(m, S, N, L => {
    // The ground data has the slope higher here than the photos: it ran across the glass of the first arch. So that one is glazed from the spring line only, and a brick planter in two steps holds the slope before it. guess: the planter
    brick(m); q(m, 0, 5.2, g, 8.3, 0, 0, g, 5.2, 8.3); arch(m, 0, 5.2, 2.05, 4.5, 8.3, 8.35, T1, 0); if (fine()) { m.look({ tex: 17, col: TRIM, rough: 0.8, age: 0.3 }); slab(m, 1.7, 4.85, 8.14, 8.3, 0, 0.13, 'n')
      for (const [a, b, top] of HOLD) { brick(m); slab(m, a, b, g, top, HOLD_D - 0.3, HOLD_D, 'b'); for (const x of [a, b - 0.3]) slab(m, x, x + 0.3, g, top, 0, HOLD_D - 0.3, 'nsb'); m.look({ tex: 10, col: 0xc9b8a4, rough: 1 }); m.quad([a, top - 0.12, HOLD_D - 0.3], [b, top - 0.12, HOLD_D - 0.3], [b, top - 0.12, 0], [a, top - 0.12, 0]); green(m, a + 0.3, b - 0.3, top - 0.14, 0.55, 0.6, 0x4f7034, a + 3) } }
    for (const [x0, x1, a, b] of [[5.2, 9.05, 5.95, 8.4], [9.05, 14, 9.6, 12]] as const) arch(m, x0, x1, a, b, g, 8.35, T1, 0)
    m.look({ tex: 17, col: GREY, rough: 0.8, age: 0.4 }); slab(m, 14, 15.3, g, T1, -0.4, 0.12, 'nbt'); slab(m, 23.3, 24.4, g, T1, -0.4, 0.12, 'nbt')
    m.glass(0x283136, 0.5, 0.8, 9, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); q(m, 15.3, 23.3, g, 9.4, -0.4, 0, 0, 4, 2); brick(m); slab(m, 15.3, 23.3, 9.4, T1, -0.4, 0.02, 'nt'); slab(m, 15.3, 23.3, g, 4.9, -0.4, 0.02, 'nb'); m.look({ tex: 17, col: 0xc9c8c4, rough: 0.8 }); slab(m, 15.3, 23.3, 6.1, 6.6, -0.4, 0.05, 'nwe')
    // block with the entrance arch, 1.2 m in front
    arch(m, 24.4, L, 25.5, 28.3, g, 8.2, 10.6, 1.2, 0.8); brick(m); m.quad([24.4, g, 0], [24.4, g, 1.2], [24.4, 10.6, 1.2], [24.4, 10.6, 0]); m.quad([L, g, 1.2], [L, g, 0], [L, 10.6, 0], [L, 10.6, 1.2]); m.look({ col: TRIM, rough: 0.8 }); slab(m, 24.3, L + 0.1, 10.6, 10.75, -0.4, 1.3, 'n')
    if (!fine()) return; m.look({ col: 0x8a6d46, metal: 0.5, rough: 0.4 }); for (const x of [26.85, 26.95]) slab(m, x - 0.02, x + 0.02, 3.6, 4.7, 0.42, 0.47, 'n')
    m.look({ col: 0xffe2b0, glow: 0.9, rough: 0.5 }); for (const x of [1.2, 5.25, 9.1, 13, 24.85, 28.9]) slab(m, x - 0.09, x + 0.09, 7.4, 7.8, x > 24 ? 1.2 : 0, (x > 24 ? 1.2 : 0) + 0.14, 'n')
  })
}
export function terraces(m: Mesher) {
  on(m, S, N, () => {
    const D = -4.2; for (const [y0, y1] of [[T1, S1], [T2, S2]]) { m.look({ tex: 17, col: GREY, rough: 0.8, age: 0.45 }); slab(m, 0, 21.4, y0, y1, D, 0.5, 'n') } m.look({ tex: 30, col: 0xa94a3a, rough: 0.8, age: 0.3 }); slab(m, 0.1, 21.4, T2 - 0.45, T2 - 0.02, 0.1, 0.55, 'nt')
    m.look({ tex: 17, col: DARK, rough: 0.85, age: 0.4 }); q(m, 0, 21.4, S1, T2, D); q(m, 0, 21.4, S2, EAVE + 0.4, D); m.quad([-0.5, EAVE, D], [17.3, EAVE, D], [10.6, RIDGE - 0.05, D], [10.6, RIDGE - 0.05, D]); m.quad([0, S1, D], [0, S1, -2], [0, T2, -2], [0, T2, D])
    if (!fine()) { m.look({ col: 0x2c2723 }); q(m, 0, 21.4, S1 + 1, T2, -1); return }
    m.glass(0x3a3a34, 0.35, 0.9, 5, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); q(m, 2, 20, S1, S1 + 2.7, D + 0.05, 0, 0, 9, 1); q(m, 6, 20.5, S2, S2 + 2.7, D + 0.05, 0, 0, 8, 1)
    m.look({ tex: 17, col: 0xb3a88f, rough: 0.8, age: 0.3 }); for (const x of [12.1, 15]) slab(m, x - 0.2, x + 0.2, S1, T2, -1.5, -1.1, 'bt'); for (const x of [4.6, 10.7, 16.9]) slab(m, x - 0.17, x + 0.17, S2, EAVE, -0.1, 0.24, 'bt')
    // left pavilion of the upper terrace: cream frame
    slab(m, 0.1, 0.45, S2, EAVE - 0.3, -3, 0.2, 'b'); slab(m, 3.5, 3.9, S2, EAVE - 0.3, -3, 0.2, 'b'); slab(m, 0.1, 3.9, EAVE - 0.65, EAVE - 0.3, -3, 0.24, ''); slab(m, 0.45, 3.5, S2, S2 + 0.9, 0, 0.18, 'bnwe')
    for (const y of [S1, S2]) { m.look({ tex: 17, col: 0x6f7177, rough: 0.8 }); slab(m, 0.2, 21.2, y, y + 0.35, -0.15, 0.42, 'nb'); green(m, 0.4, 21, y + 0.3, 0.15, 0.55, 0x55703a, y) } glassRail(m, 0.2, 21.2, S1 + 0.02, 1.1, -0.25)
    // tables with chairs and cloth on both terraces: seen from the air, numbers by eye
    for (let i = 0; i < 12; i++) { const y = i % 2 ? S2 : S1, x = 5.6 + (i >> 1) * 2.55, z = -1.9 - (i % 3) * 0.5; m.look({ col: 0x7a5a3c, rough: 0.6 }).box(x, y + 0.72, z, 0.8, 0.05, 0.8, ''); m.look({ col: 0x2d2b29, rough: 0.6 }).bar([x, y, z], [x, y + 0.72, z], 0.05, 0.05, 4); m.look({ col: i % 3 ? 0xb9ab8d : 0x5f4632, rough: 0.8 }); for (const s of [-0.72, 0.72]) { m.box(x + s, y + 0.42, z, 0.44, 0.06, 0.44, ''); m.box(x + s * 1.28, y + 0.45, z, 0.05, 0.45, 0.44, 'b'); m.box(x + s, y, z, 0.36, 0.42, 0.36, 'tb') } }
    m.look({ col: 0xffd9a0, glow: 1 }); for (let i = 0; i < 14; i++) { const y = i % 2 ? EAVE - 0.5 : T2 - 0.65, x = 1.6 + (i >> 1) * 2.8; m.box(x, y, -1.4, 0.16, 0.22, 0.16, '') }
  })
}
export function tower(m: Mesher) {
  on(m, S, N, L => {
    brick(m); slab(m, 21.4, 24.4, T1, 19.4, -4.2, 0.55, 'n'); if (fine()) { m.look({ col: 0x7c4430, rough: 0.9 }); for (let k = 0; k < 7; k++) slab(m, 21.4, 24.4, 11.8 + k * 1.05, 11.86 + k * 1.05, 0.55, 0.57, 'nwe') }
    m.glass(0x35434c, 0.5, 0.55, 15, { spandrel: 0.05, joints: 2, rooms: ROOMS.lobby }); q(m, 24.4, L, 10.75, 19.2, 0.1, 0, 0, 3, 4); m.quad([L, 10.75, 0.1], [L, 10.75, -4.2], [L, 19.2, -4.2], [L, 19.2, 0.1], 0, 0, 2, 4)
    m.look({ col: 0x3a4044, rough: 0.5, metal: 0.3 }); if (fine()) { for (let k = 0; k <= 4; k++) slab(m, 24.4, L + 0.06, 10.75 + k * 2.1, 10.83 + k * 2.1, -4.2, 0.18, 'n'); for (const x of [26, 27.6]) slab(m, x - 0.05, x + 0.05, 10.75, 19.2, 0.1, 0.2, 'nbt') } m.look({ tex: 17, col: 0x9a9b9d, rough: 0.7 }); slab(m, 24.2, L + 0.25, 19.2, 19.45, -5, 0.4, '')
    // the name in dark standing letters
    m.look({ col: 0x24272b, rough: 0.5, glow: 0.12 }); if (fine()) { letters(m, 'AKAN', 26.7, 19.55, 0.1, 1.15, 0.16, 0.2, 0.3); for (const x of [25, 26.1, 27.3, 28.4]) m.bar([x, 19.45, -0.8], [x, 20.3, 0.1], 0.03, 0.03, 4) } else slab(m, 24.8, 28.6, 19.6, 20.6, 0, 0.12, '')
  })
}
export function roofs(m: Mesher) {
  on(m, S, N, () => {
    // gable: ridge runs back from the front, shingles nearly black, white cloth under its front edge
    const x0 = -0.5, xr = 10.6, x1 = 17.3, z0 = 0.9, z1 = -13; m.look({ tex: 25, col: 0x4a4543, rough: 0.85, age: 0.7 }); m.quad([x0, EAVE, z0], [xr, RIDGE, z0], [xr, RIDGE, z1], [x0, EAVE, z1]); m.quad([xr, RIDGE, z0], [x1, EAVE + 0.1, z0], [x1, EAVE + 0.1, z1], [xr, RIDGE, z1])
    m.look({ col: 0x2c2926, rough: 0.9 }); m.quad([xr, RIDGE - 0.12, z0], [x0, EAVE - 0.12, z0], [x0, EAVE - 0.12, -4.2], [xr, RIDGE - 0.12, -4.2]); m.quad([x1, EAVE - 0.02, z0], [xr, RIDGE - 0.12, z0], [xr, RIDGE - 0.12, -4.2], [x1, EAVE - 0.02, -4.2])
    m.look({ tex: 31, col: 0xe5e0d2, rough: 0.9, age: 0.2 }); m.quad([4.2, EAVE + 0.25, z0 - 0.25], [xr, EAVE - 0.05, z0 + 0.1], [xr, RIDGE - 0.35, z0 - 0.25], [xr, RIDGE - 0.35, z0 - 0.25]); m.quad([xr, EAVE - 0.05, z0 + 0.1], [x1 - 0.3, EAVE + 0.1, z0 - 0.25], [xr, RIDGE - 0.35, z0 - 0.25], [xr, RIDGE - 0.35, z0 - 0.25])
    m.look({ tex: 20, col: 0x8f8b84, rough: 0.9, age: 0.8 }); m.quad([x1, EAVE + 0.02, 0.2], [24.4, EAVE + 0.02, 0.2], [24.4, EAVE + 0.02, -9], [x1, EAVE + 0.02, -9])
    // long glazed box with a white frame on the roof behind the pylon
    m.glass(0x9fb0b4, 0.35, 0.5, 4, { spandrel: 0, joints: 2, rooms: ROOMS.lobby }); q(m, 18.2, 24.2, EAVE + 0.1, EAVE + 3, -5, 0, 0, 4, 1); m.quad([24.4, EAVE + 0.1, -5], [24.4, EAVE + 0.1, -8.6], [24.4, EAVE + 3, -8.6], [24.4, EAVE + 3, -5], 0, 0, 2, 1); m.look({ col: 0xe9eaea, rough: 0.5 }); slab(m, 17.9, 24.8, EAVE + 3, EAVE + 3.3, -8.8, -4.6, ''); slab(m, 24.2, 24.8, EAVE, EAVE + 3, -5.2, -4.6, 'bt'); if (fine()) slab(m, 17.9, 18.2, EAVE, EAVE + 3, -5.2, -4.8, 'bt'); m.quad([17.9, EAVE, -8.8], [17.9, EAVE, -5], [17.9, EAVE + 3, -5], [17.9, EAVE + 3, -8.8])
  })
}
/** Side and back walls: dark, with pipes and machines; the block behind with its flat roof and a row of white cooling units. guess: windows of the north side. */
export function hind(m: Mesher, ctx: Ctx) {
  const g = under(ctx, RING), H = 17.6; m.look({ tex: 18, col: 0x5a524b, rough: 0.9, age: 0.8 }); on(m, BS, S, L => { q(m, 0, L, g, EAVE, 0); if (!fine()) return; m.look({ col: 0x77756f, rough: 0.6 }); for (const x of [3, 7.5, 12, 18]) slab(m, x - 0.08, x + 0.08, g, EAVE - 1, 0, 0.16, 'nbt'); slab(m, 5, 17, 13, 13.7, 0, 0.6, 'n'); for (const x of [6, 9, 14, 20]) ac(m, x, 9.5) })
  m.look({ tex: 18, col: 0x6d665d, rough: 0.9, age: 0.8 }); on(m, N, NW, L => { q(m, 4.2, L, g, EAVE, 0); m.look({ tex: 18, col: 0x5a524b, rough: 0.9, age: 0.6 }); q(m, 0, 4.2, g, 10.7, 0); m.quad([4.2, 10.7, -4], [4.2, 10.7, 0], [4.2, EAVE, 0], [4.2, EAVE, -4]); if (!fine()) return; m.glass(0x3c4648, 0.4, 0.5, 6, { spandrel: 0, joints: 1 }); for (let i = 0; i < 4; i++) for (const y of [7, 11.6, 15.4]) q(m, 5.4 + i * 3.1, 7 + i * 3.1, y, y + 1.6, 0.03, i, y, i + 1, y + 0.9) })
  m.look({ tex: 18, col: 0x7b756c, rough: 0.9, age: 0.8 }).wall([NW, BN, BW, BS], g, H); m.look({ tex: 20, col: 0x99948b, rough: 0.9, age: 0.85 }).cap([[505.2, 516], [512.6, 495.8], NW, BN, BW, BS], H - 0.35); m.look({ tex: 20, col: 0x8f8b84, rough: 0.9, age: 0.8 }).cap([[505.2, 516], S, N, NW], EAVE - 0.05)
  m.look({ tex: 18, col: 0x5a524b, rough: 0.9, age: 0.7 }); on(m, NW, [505.2, 516], L => { q(m, 0, L, H - 0.4, EAVE, 0) }); if (!fine()) return
  m.look({ col: 0xe1e2df, rough: 0.6, age: 0.4 }); for (let i = 0; i < 6; i++) { const x = 489.6 + i * 0.9, z = 505 - i * 2.4; m.box(x, H - 0.3, z, 1.6, 1.5, 1.1, 'b') } head(m, 500, H - 0.35, 497.5, 4.4, 3, 2.6, 20, { col: 0xd9c9a4, age: 0.5 }); tank(m, 496.5, H - 0.35, 500.5, 0.7, 1.4); tank(m, 497.9, H - 0.35, 501.3, 0.7, 1.4, 0x25282a)
}
/** Court to the street: low brick walls with planters, two brick gate piers, blue parasol (the owner's picture). guess: length of the walls. */
export const COURT: readonly (readonly [P, P])[] = [[[523.4, 519.8], [530.8, 516.6]], [[530.8, 516.6], [532.4, 511.6]], [[531.2, 496.4], [533.8, 496.7]]]
export function court(m: Mesher, ctx: Ctx) {
  for (const [a, b] of COURT) { const n = Math.max(1, Math.round(dist(a, b) / 2.2)); for (let i = 0; i < n; i++) { const p = along(a, b, dist(a, b) * i / n), r = along(a, b, dist(a, b) * (i + 1) / n), g = [ground(ctx, p), ground(ctx, r)], lo = Math.min(...g) - 0.4, y = Math.max(...g); on(m, p, r, L => { m.look({ tex: 21, col: BRICK, rough: 0.9, age: 0.4 }).box(L / 2, lo, 0, L, y + 0.65 - lo, 0.6, 'b'); if (fine()) green(m, 0.1, L - 0.1, y + 0.6, 0, 0.65, 0x4f7034, i) }) } }
  if (!fine()) return; { const y = ground(ctx, TREE) + 0.14, lo = Math.min(...TREEBOX.map(p => ground(ctx, p))) - 0.5; TREEBOX.forEach((p, i) => { const r = TREEBOX[(i + 1) % 4]; on(m, r, p, L => { brick(m); m.box(L / 2, lo, -0.13, L, y - lo, 0.26, 'bew'); m.look({ col: TRIM, rough: 0.85 }).box(L / 2, y, -0.13, L + 0.1, 0.07, 0.36, '') }) }); m.look({ tex: 10, col: 0xc9b8a4, rough: 1 }).cap(TREEBOX, y - 0.08) }
  for (const p of [[532.4, 511.2], [533.6, 497]] as P[]) { const y = ground(ctx, p); m.look({ tex: 21, col: BRICK, rough: 0.9, age: 0.4 }).box(p[0], y - 0.4, p[1], 0.8, 3, 0.8, 'b'); m.look({ col: TRIM, rough: 0.8 }).box(p[0], y + 2.6, p[1], 1, 0.16, 1, ''); m.look({ col: 0xffe2b0, glow: 1 }).box(p[0], y + 2.76, p[1], 0.3, 0.36, 0.3, 'b') }
  const p: P = [531, 501.5], y = ground(ctx, p); m.look({ col: 0x3c4043 }).bar([p[0], y, p[1]], [p[0], y + 2.6, p[1]], 0.035, 0.035, 5); m.look({ tex: 31, col: 0x3f6f9f, rough: 0.9 }).lathe(p[0], y, p[1], [[1.5, 2.1], [1.45, 2.2], [0, 2.75]], 8); void rnd; void paint
}
