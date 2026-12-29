// What stands round the towers: podium with granite front towards the service lanes, terrace, steel canopies over the two drop-offs, garden between the
// towers, forecourt behind them, low walls, name walls, black boards. Seen on photographs of 2022 and 2023 and on air pictures 20, 12 and 09.
import { BUCKET, PATTERN, ROOMS, type Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { TEX } from '../../core/texindex'
import { sans } from './sans'
import { block, COL, face, FASCIA, flat, GRID, ground, on, type P, rnd, site, T10, T20, TERRACE, tone, type Tower, uo } from './frame'
type Kind = 'wall' | 'bed' | 'dark' | 'shut' | 'door' | 'stair'
/** Bays of the podium between the grid lines, north to south. Counted from Skyview 10 u 96 southwards and Skyview 20 u 0 to 64; the others are a guess that repeats them. */
const FRONT: Record<number, readonly Kind[]> = { 10: ['bed', 'bed', 'dark', 'bed', 'dark', 'dark', 'door', 'door', 'dark', 'bed', 'bed', 'bed', 'dark', 'wall'], 20: ['shut', 'dark', 'bed', 'shut', 'bed', 'stair', 'door', 'door', 'dark', 'bed', 'bed', 'shut', 'bed', 'wall'] }
export const CANOPY = [45, 106] as const
/** Ends of the podium along each tower's own frame: Skyview 10 north end, Skyview 20 south end. */
export const NORTH = -5, SOUTH = 157, JOG = -14
export const bays = (t: Tower) => FRONT[t.id].map((k, i) => ({ k, a: GRID[i] + 0.7, b: GRID[i + 1] - 0.7 }))
export const DEPTH: Record<Kind, number> = { wall: 0, bed: 2.6, dark: 6, shut: 0.7, door: 3, stair: 3.4 }
/** Edge of the podium, counter-clockwise from the north-west corner of Skyview 10. */
export const rim = (): P[] => [uo(T10, NORTH, T10.front), uo(T10, T10.L, T10.front), uo(T20, JOG, T20.front), uo(T20, SOUTH, T20.front), uo(T20, SOUTH, T20.back), uo(T10, NORTH, T10.back)]
const stone = (m: Mesher, f = 1, age = 0.35) => m.look({ tex: TEX.granite_clad, col: tone(COL.granite, f), rough: 0.45, age })
const low = (ctx: Ctx, A: P, B: P) => Math.min(...[0, 0.25, 0.5, 0.75, 1].map(k => ctx.ground.base(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k))) - 0.3
/** Plain granite walls of the podium: everything but the two bay fronts. */
export function podium(m: Mesher, ctx: Ctx) {
  const R = rim(), wall = (A: P, B: P) => on(m, A, B, () => { const w = Math.hypot(B[0] - A[0], B[1] - A[1]), y = low(ctx, A, B); face(m, 0, w, y, TERRACE + 0.35, 0); face(m, 0, w, FASCIA - 0.06, FASCIA, 0.02) })
  stone(m); wall(R[1], R[2]); wall(R[3], R[4]); wall(R[4], R[5]); wall(R[5], R[0]); wall(R[0], uo(T10, GRID[0] + 0.7, T10.front)); wall(uo(T10, GRID[14] - 0.7, T10.front), R[1]); wall(R[2], uo(T20, GRID[0] + 0.7, T20.front)); wall(uo(T20, GRID[14] - 0.7, T20.front), R[3])
  m.look({ tex: TEX.footpath_tile, col: 0x9f958c, rough: 0.8, age: 0.5 }).cap(R, TERRACE)
}
/** Front of the podium under one tower, bays i0..i1-1. */
export function front(m: Mesher, ctx: Ctx, t: Tower, i0: number, i1: number, near = true) {
  const zf = t.front, F = FASCIA
  site(m, t, () => { bays(t).forEach(({ k, a, b }, i) => { if (i < i0 || i >= i1) return; const y = Math.min(ground(ctx, t, a, zf), ground(ctx, t, b, zf), ground(ctx, t, (a + b) / 2, zf - 4)) - 0.25, g = Math.max(ground(ctx, t, a, zf), ground(ctx, t, b, zf)), d = zf - DEPTH[k]
    stone(m); block(m, b, b + 1.4, y, F, zf - 1.1, zf + 0.12, 'nbt'); if (!i) block(m, a - 1.4, a, y, F, zf - 1.1, zf + 0.12, 'nbt'); block(m, i ? a : a - 1.4, b + 1.4, F, TERRACE + 0.35, zf - 0.5, zf, 'nb')
    if (k === 'wall') { stone(m, 0.96); face(m, a, b, y, F, zf - 0.02); return }
    if (!near) { m.look({ col: k === 'shut' ? COL.cream : k === 'bed' ? 0x5d6231 : 0x2b2624, rough: 0.8 }); face(m, a, b, y, F, zf - 0.6); return }
    // Recess: soffit, cheeks, back.
    m.look({ col: 0x8d7a6d, rough: 0.85 }); flat(m, a, b, d, zf, F, false); stone(m, 0.7); if (d < zf - 1.1) m.quad([a, y, zf - 1.1], [a, y, d], [a, F, d], [a, F, zf - 1.1]).quad([b, y, d], [b, y, zf - 1.1], [b, F, zf - 1.1], [b, F, d])
    if (k === 'bed') { stone(m, 0.6); face(m, a, b, y, F, d); stone(m); block(m, a, b, y, g + 0.55, zf - 0.35, zf - 0.05, 'nb'); m.look({ col: 0x3b2a1e, rough: 1 }); flat(m, a, b, d, zf - 0.35, g + 0.45); m.look({ tex: TEX.lawn, col: 0x7f862f, rough: 1, age: 0 }); block(m, a + 0.4, b - 0.4, g + 0.4, g + 1, zf - 1.75, zf - 0.75) }
    else if (k === 'dark') { m.look({ col: 0x1d1b1a, rough: 0.9 }); face(m, a, b, y, F, d); m.look({ tex: TEX.concrete, col: 0x55524e, rough: 0.9 }); flat(m, a, b, d, zf, g + 0.02); m.look({ col: 0xf4f1e6, glow: 0.9 }); for (const x of [a + 2, b - 2]) flat(m, x - 0.07, x + 0.07, d + 0.6, zf - 1.4, F - 0.03, false)
      m.look({ col: 0x17181a, rough: 0.35 }); block(m, a, b, F - 0.62, F - 0.06, zf - 0.32, zf - 0.2, 'nt'); m.look({ col: 0xe9e8e4, rough: 0.5, glow: 0.7 }); sans(m, 'BASEMENT PARKING', (a + b) / 2 + 0.4, F - 0.46, zf - 0.19, 0.24, 0, 0.16, false); m.look({ col: 0xf2c230, rough: 0.6 }); face(m, a, b, F - 0.68, F - 0.62, zf - 0.19) }
    else if (k === 'shut') { m.look({ tex: TEX.shutter, col: COL.cream, rough: 0.55, age: 0.5 }); face(m, a + 2.6, b, y, F - 0.5, d); m.look({ col: 0xcbc1ab, rough: 0.6 }); block(m, a + 2.6, b, F - 0.5, F, d, d + 0.35, 'nt'); m.look({ col: 0x3a3532, rough: 0.7 }); face(m, a, a + 2.5, y, F, d) }
    else if (k === 'door') { m.look({ col: 0xffe6bd, rough: 0.9, glow: 0.35 }); face(m, a, b, g + 2.9, F, d); m.glass(0xb9c6c4, 0.25, 1, t.seed + i, { rooms: ROOMS.lobby, spandrel: 0, joints: 0 }); face(m, a, b, g, g + 2.9, d, 0, 0, 6, 1); m.look({ col: 0x2d2f31, rough: 0.4, metal: 0.4 }); for (let q = 0; q <= 6; q++) { const x = a + (b - a) * q / 6; block(m, Math.max(a, x - 0.04), Math.min(b, x + 0.04), g, g + 2.9, d, d + 0.1, 'nbt') } block(m, a, b, g + 2.35, g + 2.45, d, d + 0.12, 'n')
      m.look({ tex: TEX.granite_clad, col: 0x8f8a85, rough: 0.35 }); flat(m, a, b, d, zf, g + 0.02); m.look({ col: 0xfff0d2, glow: 1 }); for (const x of [a + 1.8, (a + b) / 2, b - 1.8]) flat(m, x - 0.15, x + 0.15, zf - 1.7, zf - 1.4, F - 0.02, false) }
    else { m.look({ col: 0xe6e4dd, rough: 0.6 }); const n = 10, s = (b - a - 3) / n, h = (F - g) / n; for (let q = 0; q < n; q++) block(m, a + 2.6 + q * s, a + 2.6 + (q + 1) * s, g - 0.2, g + (q + 1) * h * 0.92, d + 0.2, zf - 0.9, 'nb'); m.look({ col: 0x4a4542, rough: 0.8 }); face(m, a, b, y, F, d) } }) })
}
/** A bank of clipped shrubs: overlapping humps in a row, leaves by texture. */
export function shrubs(m: Mesher, a: number, b: number, z: number, y: number, seed: number, h = 0.9, col: number = COL.green) {
  const n = Math.max(1, Math.round((b - a) / 1.25)), w = (b - a) / n
  for (let i = 0; i < n; i++) { const q = rnd(i * 3.7 + seed), r = w * (0.52 + q * 0.16), H = h * (0.75 + rnd(i * 5.9 + seed) * 0.5); m.look({ tex: TEX.lawn, tri: true, col: tone(col, 0.8 + q * 0.4), rough: 1, age: 0 }).lathe(a + (i + 0.5) * w, y, z + (q - 0.5) * 0.3, [[r * 0.8, 0], [r, H * 0.45], [r * 0.7, H * 0.85], [0.02, H]], 7) }
}
/** The shrubs in the planted bays, humps over the plain bodies of front(). */
export function bedding(m: Mesher, ctx: Ctx, t: Tower) { const zf = t.front; site(m, t, () => { bays(t).forEach(({ k, a, b }, i) => { if (k !== 'bed') return; const g = Math.max(ground(ctx, t, a, zf), ground(ctx, t, b, zf)); shrubs(m, a + 0.3, b - 0.3, zf - 1.15, g + 0.4, t.seed + i, 1.05, 0x9aa03a) }) }) }
/** Green that hangs over the granite edge, in uneven tongues, and the hedge behind it. Drawn along an edge of the podium from its left end, seen from outside. */
export function drape(m: Mesher, L: number, i0: number, i1: number, seed: number) {
  const n = Math.max(1, Math.round(L / 1.15)), w = L / n
  for (let i = Math.floor(i0 * n); i < Math.floor(i1 * n); i++) { const x = i * w, q = rnd(i * 2.3 + seed), H = TERRACE + 0.75 + q * 0.4, col = q > 0.78 ? COL.lime : COL.green
    for (const k of [0, 0.5]) { const e = rnd((i + k) * 7.1 + seed), d = q < 0.12 ? 0.12 : 0.2 + e * 1.05, c = x + k * w, s = rnd((i + k) * 3.7) * 0.18; m.look({ tex: TEX.lawn, col: tone(col, 0.65 + rnd((i + k) * 4.9) * 0.5), rough: 1, age: 0 }).quad([c + s * w, TERRACE + 0.35 - d, 0.07], [c + w * (0.52 - s * 0.6), TERRACE + 0.35 - d * (0.7 + e * 0.3), 0.07], [c + w * 0.54, TERRACE + 0.55, 0.16], [c - 0.02, TERRACE + 0.55, 0.16], c, 0) }
    m.look({ tex: TEX.lawn, col: tone(col, 0.8 + q * 0.3), rough: 1, age: 0 }).quad([x, TERRACE + 0.5, 0.16], [x + w, TERRACE + 0.5, 0.16], [x + w, H, -0.25], [x, H, -0.25], x, 1).quad([x, H, -0.25], [x + w, H, -0.25], [x + w, H - 0.1, -1.1], [x, H - 0.1, -1.1], x, 2) }
}
export function hanging(m: Mesher, t: Tower, part: 0 | 1) {
  const R = rim(), [A, B] = t.id === 10 ? [R[0], R[1]] : [R[2], R[3]], L = Math.hypot(B[0] - A[0], B[1] - A[1]); on(m, A, B, () => drape(m, L, part / 2, (part + 1) / 2, t.seed))
  if (part && t.id === 10) on(m, R[1], R[2], () => drape(m, Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]), 0, 1, 5))
}
/** Terrace before the lobby: stone in grey and pink strips, lawns, hedge. */
export function terrace(m: Mesher, t: Tower) {
  site(m, t, () => { const y = TERRACE + 0.02, z1 = t.front - 1.4; for (let i = 0; i < 28; i++) { const x = i * 5.4; m.look({ tex: TEX.granite_clad, col: i & 1 ? COL.graniteGrey : COL.granite, rough: 0.5, age: 0.4 }); flat(m, x, Math.min(t.L, x + 5.4), 0.9, z1, y)
      if (i % 3 !== 1) { m.look({ tex: TEX.lawn, rough: 1, age: 0 }); flat(m, x + 0.4, x + 4.8, 4.8, 9, y + 0.03) } }
    m.look({ tex: TEX.lawn, rough: 1, age: 0 }); flat(m, 0, t.L, -0.25, 0.9, y); m.look({ tex: TEX.lawn, col: COL.green, rough: 1, age: 0 }); block(m, 0, 44, TERRACE, TERRACE + 0.7, 9.3, 10.1); block(m, 107, t.L, TERRACE, TERRACE + 0.7, 9.3, 10.1) })
}
/** Small trees of the terrace row: a leaning stem and three uneven crowns, 3 to 4 m. guess: which kind. */
export function trees(m: Mesher, t: Tower, i0: number, i1: number) {
  site(m, t, () => { for (let i = i0; i < i1; i++) crown(m, 3 + i * 7.6 + rnd(i + t.seed) * 1.6, 6.9 + rnd(i * 3 + t.seed), 2.9 + rnd(i * 5 + t.seed) * 1.2, i) })
}
/** One small tree on the terrace, x and z in the frame of a tower, h = height of the stem and crown. */
export function crown(m: Mesher, x: number, z: number, h: number, i: number) {
  const y = TERRACE; m.look({ tex: TEX.bark_neem, tri: true, rough: 0.9 }).bar([x, y, z], [x + 0.2, y + h * 0.62, z], 0.09, 0.06, 5)
  for (let q = 0; q < 3; q++) { const a = q * 2.1 + i, r = 0.75 + rnd(i * 2 + q) * 0.35; m.look({ tex: TEX.lawn, tri: true, col: tone(0x5d7a3a, 0.8 + rnd(i + q * 3) * 0.4), rough: 1, age: 0 }).lathe(x + 0.2 + Math.cos(a) * 0.6, y + h * (0.5 + q * 0.08), z + Math.sin(a) * 0.6, [[0.05, 0], [r, r * 0.45], [r * 0.85, r], [0.03, r * 1.35]], 7) }
}
/** Blue-grey steel canopy over the drop-off: box beams on the granite edge, tubes across, struts back to the wall. */
export function canopy(m: Mesher, t: Tower, near = true) {
  const z0 = t.front - 0.1, z1 = t.id === 10 ? 18 : 16.2, [a, b] = CANOPY, n = near ? 12 : 6, y0 = FASCIA + 0.75, y1 = FASCIA - 0.35
  site(m, t, () => { m.look({ col: COL.trellis, rough: 0.45, metal: 0.3, age: 0.35 }); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; m.quad([x - 0.1, y0 - 0.3, z0], [x + 0.1, y0 - 0.3, z0], [x + 0.1, y0, z0], [x - 0.1, y0, z0]); beam(m, x, 0.1, z0, y0, z1, y1, 0.3); if (near) m.bar([x, FASCIA - 0.9, z0], [x, y1 + (y0 - y1) * 0.4, z0 + (z1 - z0) * 0.6], 0.05, 0.05, 5) }
    const tubes = near ? 7 : 1; for (let i = 0; i < tubes; i++) { const k = (i + 0.5) / tubes; m.bar([a - 0.6, y0 + (y1 - y0) * k + 0.06, z0 + (z1 - z0) * k], [b + 0.6, y0 + (y1 - y0) * k + 0.06, z0 + (z1 - z0) * k], 0.06, 0.06, 4) }
    if (near) { m.look({ tex: PATTERN.bars, pitch: 0.6, fill: 0.1, col: COL.trellis, rough: 0.5 }, BUCKET.CUT).quad([a, y0 + 0.1, z0], [a, y1 + 0.1, z1], [b, y1 + 0.1, z1], [b, y0 + 0.1, z0], 0, 0, z1 - z0, b - a); m.look({ col: 0xfff0d2, glow: 1 }); for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n; flat(m, x - 0.1, x + 0.1, z0 + 1, z0 + 1.2, y0 - 0.45, false) } } })
}
const beam = (m: Mesher, x: number, w: number, za: number, ya: number, zb: number, yb: number, h: number) => { const l = x - w, r = x + w; m.quad([l, ya, za], [l, yb, zb], [r, yb, zb], [r, ya, za]).quad([l, ya - h, za], [r, ya - h, za], [r, yb - h, zb], [l, yb - h, zb]).quad([l, ya - h, za], [l, yb - h, zb], [l, yb, zb], [l, ya, za]).quad([r, yb - h, zb], [r, ya - h, za], [r, ya, za], [r, yb, zb]).quad([l, yb - h, zb], [r, yb - h, zb], [r, yb, zb], [l, yb, zb]) }
/** Garden between the towers and the forecourt behind them, on the podium. */
export function garden(m: Mesher) {
  const y = TERRACE + 0.02
  site(m, T10, () => { const a = T10.L + 1.2, b = T10.L + 26; for (let i = 0; i < 7; i++) { const z = 5 - i * 7.4; m.look({ tex: TEX.granite_clad, col: i & 1 ? COL.graniteGrey : COL.granite, rough: 0.5, age: 0.4 }); flat(m, a, b, z - 7.4, z, y)
      for (const [p, q] of [[a + 1.5, a + 9.5], [a + 13, a + 22.5]] as const) { if (i < 1) continue; m.look({ tex: TEX.lawn, rough: 1, age: 0 }); flat(m, p, q, z - 6.2, z - 1.6, y + 0.12); m.look({ tex: TEX.lawn, col: COL.green, rough: 1, age: 0 }); block(m, p, q, TERRACE, TERRACE + 0.55, z - 6.9, z - 6.2) } }
    // Two flat glass roofs over the stairs down to the car park.
    for (const [p, q] of [[162, 166], [172, 176]] as const) { m.look({ col: 0x54585a, rough: 0.5, metal: 0.4 }); for (const x of [p, q - 0.12]) for (const z of [1.2, 8.9]) block(m, x, x + 0.12, TERRACE, TERRACE + 2.7, z, z + 0.12, 'bt'); m.look({ col: 0x8d9698, rough: 0.25, metal: 0.2 }); block(m, p - 0.3, q + 0.3, TERRACE + 2.7, TERRACE + 2.86, 0.9, 9.3, ''); m.glass(0xa9b6b8, 0.4, 0.8, p, { rooms: ROOMS.empty, spandrel: 0, joints: 1 }); on(m, [p, 1.3], [q, 1.3], () => face(m, 0, q - p, TERRACE, TERRACE + 2.7, 0, 0, 0, 3, 1)) } })
}
/** Shrubs along the lawns of the garden. */
export function gardenShrubs(m: Mesher) { site(m, T10, () => { for (let i = 1; i < 7; i++) { const z = 5 - i * 7.4; for (const [p, q] of [[T10.L + 2.7, T10.L + 10.7], [T10.L + 14.2, T10.L + 23.7]] as const) shrubs(m, p + 0.4, q - 0.4, z - 2, TERRACE, i * 3 + p, 0.8, i & 1 ? COL.lime : COL.green) } }) }
export function forecourt(m: Mesher, t: Tower) {
  const y = TERRACE + 0.02
  site(m, t, () => { const z0 = t.back + 1.2, z1 = -t.W - 0.4; for (let i = 0; i < 14; i++) { const x = i * t.L / 14; m.look({ tex: TEX.granite_clad, col: i & 1 ? COL.graniteGrey : tone(COL.granite, 1.05), rough: 0.5, age: 0.4 }); flat(m, x, x + t.L / 14, z0 + 3, z1, y); if (i > 4 && i < 9) continue; m.look({ tex: TEX.lawn, rough: 1, age: 0 }); flat(m, x + 1.6, x + 9, z0 + 6, z1 - 6, y + 0.12); if (i % 2) { m.look({ tex: TEX.lawn, col: COL.green, rough: 1, age: 0 }); block(m, x + 2, x + 8.6, TERRACE, TERRACE + 0.75, z0 + 7.5, z0 + 8.4) } }
    m.look({ tex: TEX.lawn, col: COL.green, rough: 1, age: 0 }); block(m, 0, t.L, TERRACE, TERRACE + 0.9, z0 - 0.2, z0 + 1.4) })
}
/** Low cream wall with a slatted fence between the lane and the main road, name walls at the mouth of the lane, black boards, sheet shelter. */
export const LOW_WALL = [17, 108] as const, WALL_OUT = 24.6, BOARDS = [[30, 23.4], [48.5, 23.4], [74.3, 23.4]] as const, NAMES = [{ t: T10, u: 150.4, out: 21.4, s: 'THE SKYVIEW 10' }, { t: T20, u: -14.2, out: 15.6, s: 'THE SKYVIEW 20' }] as const, SHELTER = [129.5, 138.5, 14.6, 17.6] as const
export function road(m: Mesher, ctx: Ctx) {
  site(m, T10, () => { const n = 13, w = (LOW_WALL[1] - LOW_WALL[0]) / n; for (let i = 0; i < n; i++) { const a = LOW_WALL[0] + i * w, b = a + w, y = Math.min(ground(ctx, T10, a, WALL_OUT), ground(ctx, T10, b, WALL_OUT)), h = Math.max(ground(ctx, T10, a, WALL_OUT), ground(ctx, T10, b, WALL_OUT))
      m.look({ tex: TEX.plaster_stained, col: COL.cream, rough: 0.85, age: 0.6 }); block(m, a, b, y - 0.3, h + 0.55, WALL_OUT - 0.1, WALL_OUT + 0.1); m.look({ col: 0x6d7f8d, rough: 0.5, metal: 0.3 }); block(m, a - 0.03, a + 0.03, h + 0.55, h + 1.35, WALL_OUT - 0.03, WALL_OUT + 0.03); m.look({ tex: PATTERN.slats, pitch: 0.16, fill: 0.55, col: 0x6d7f8d, rough: 0.5 }, BUCKET.CUT); face(m, a, b, h + 0.6, h + 1.3, WALL_OUT) }
    for (const [u, z] of BOARDS) { const y = ground(ctx, T10, u, z); m.look({ col: 0x17181a, rough: 0.35 }); block(m, u - 0.6, u + 0.6, y - 0.2, y + 4.8, z - 0.14, z + 0.14, 'b'); m.look({ col: 0xf0efe9, rough: 0.5, glow: 0.8 }); for (const back of [false, true]) { m.push(); if (back) m.move(u, 0, z).turn(180).move(-u, 0, -z); sans(m, 'THE', u, y + 4.25, z + 0.15, 0.16, 0, 0.16, false); sans(m, 'SKYVIEW', u, y + 3.95, z + 0.15, 0.19, 0, 0.16, false); sans(m, u < 40 ? '10' : '10  20', u, y + 3.35, z + 0.15, 0.34, 0, 0.16, false); m.pop() } }
    const [a, b, c, d] = SHELTER, g = ground(ctx, T10, a, d); m.look({ col: 0x6f7476, rough: 0.5, metal: 0.4 }); for (const x of [a + 0.1, b - 0.1]) for (const z of [c + 0.1, d - 0.1]) block(m, x - 0.05, x + 0.05, g - 0.4, g + 2.6, z - 0.05, z + 0.05, 'bt'); m.look({ tex: TEX.corrugated, col: 0xa6abac, rough: 0.55, metal: 0.4 }); m.quad([a - 0.3, g + 2.5, d + 0.3], [b + 0.3, g + 2.5, d + 0.3], [b + 0.3, g + 2.8, c - 0.2], [a - 0.3, g + 2.8, c - 0.2]).quad([a - 0.3, g + 2.77, c - 0.2], [b + 0.3, g + 2.77, c - 0.2], [b + 0.3, g + 2.47, d + 0.3], [a - 0.3, g + 2.47, d + 0.3]) })
  for (const { t, u, out, s } of NAMES) site(m, t, () => { const y = ground(ctx, t, u, out); stone(m); block(m, u - 3.4, u + 3.4, y - 0.4, y + 1.5, out - 0.35, out); m.look({ tex: TEX.granite_clad, col: COL.graniteGrey, rough: 0.4 }); block(m, u - 3.5, u + 3.5, y + 1.5, y + 1.6, out - 0.4, out + 0.05, ''); m.look({ col: 0xf4f2ea, rough: 0.4, glow: 0.8 }); sans(m, s, u, y + 0.62, out, 0.46, 0.04, 0.16) })
}
