import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { front, north, south } from './facade'
import { block, face, ground, L, on, type P, rnd, uo, W, X, Y } from './frame'
/**
 * The two storeys that a rider stands beside: a screen of terracotta slats with green climbers along the whole front, garage mouths at gate 2,
 * and the south corner cut open as the main entrance (gate 3). Seen in April and October 2026; positions from bearings, about 0.5 m.
 */
export const PLAZA = 31.45, SOFFIT = Y(9.9), CLAY = 0x9a6d50, CLAY_D = 0x7a543f, LIP = Y(4.75), TREAD = 0.145
const DEEP = 0x211a18
/** Climbers in frames on the screen: u from, to, how dry. */
const GREEN: readonly [number, number, number][] = [[33.8, 36.1, 0], [53.6, 59.3, 0.5], [62.1, 65.4, 0.15], [68.8, 71.2, 0], [73.7, 76.4, 0.1]]
const DOORS: readonly [number, number][] = [[36.3, 42.2], [43.2, 50.2]]
/** Slats as real bars, front and both sides, over a dark wall. Local x from a to b. `half`: 1 the wall and the darker slats, 2 the lighter ones, 3 all. */
function screen(m: Mesher, a: number, b: number, y0: number | ((x: number) => number), y1: number, near: boolean, z = 0, half = 3) {
  const lo = typeof y0 === 'number' ? () => y0 : y0
  if (!near) { m.look({ col: 0x7f5a46, rough: 0.8, age: 0.2 }).quad([a, lo(a), z], [b, lo(b), z], [b, y1, z], [a, y1, z]); return }
  if (half & 1) m.look({ col: DEEP, rough: 0.9, age: 0.1 }).quad([a, lo(a), z - 0.28], [b, lo(b), z - 0.28], [b, y1 + 0.5, z - 0.28], [a, y1 + 0.5, z - 0.28])
  const n = Math.round((b - a) / 0.33), s = (b - a) / n
  for (const q of [0, 1]) if (half & 1 + q) { m.look({ col: q ? CLAY : CLAY_D, rough: 0.75, age: 0.25 }); for (let i = 0; i < n; i++) if ((rnd(i * 3.7 + a) < 0.7 ? 1 : 0) === q) { const x = a + (i + 0.5) * s; m.box(x, lo(x), z - 0.08, 0.17, y1 - lo(x), 0.2, 'nbt') } }
}
/** Climbers: a mat of small leaves with single pointed ones of 8 to 13 cm in three greens standing off it and over its edge, brown where it has dried. */
export function climber(m: Mesher, a: number, b: number, y0: number, y1: number, z: number, dry: number, per: number, big = 1) {
  // the mat hangs in lobes: bands of uneven width and thickness, not one clean board
  const N = Math.max(2, Math.round((y1 - y0) / 0.75)), H = (y1 - y0) / N, uneven = Math.min(0.42, (b - a) * 0.12); for (let i = 0; i < N; i++) { const r = (k: number) => rnd(i * 5.3 + k * 9.1 + a * 1.7), p = a + uneven * r(1), q = b - uneven * r(2); m.look({ tex: TEX.leaf_litter, col: dry > 0.3 ? [0x5a5630, 0x4e4f2b][i & 1] : [0x47652b, 0x3d5a27, 0x52702f][Math.floor(r(3) * 3)], rough: 0.85, age: 0 }).box((p + q) / 2, y0 + i * H, z + 0.04 + 0.05 * r(4), q - p, H, 0.13, i === N - 1 ? 'nb' : 'nbt') }
  const n = Math.round((b - a) * (y1 - y0) * per), cols = [0x4f7030, 0x76903a, 0x35522a, 0x77673f]
  cols.forEach((col, q) => { m.look({ col, rough: 0.7, age: 0 }); for (let i = 0; i < n; i++) { const r = (k: number) => rnd(i * 2.31 + k * 13.7 + a * 3), x = a - 0.05 + (b - a + 0.1) * r(1), t = r(2) * 1.01, y = y0 + (y1 - y0) * t, brown = r(3) < dry * (0.4 + 1.2 * Math.abs(Math.sin(x * 2.1 + t * 5))); if ((brown ? 3 : Math.floor(r(4) * 3)) !== q) continue
    const s = (0.07 + 0.05 * r(5)) * big, e = 0.14 + 0.05 * r(6) * big, c = (r(7) - 0.5) * s; m.quad([x - s * 0.3, y, z + e], [x + c, y - s * 0.6, z + e + 0.03], [x + s * 0.3, y + c * 0.4, z + e], [x - c * 0.4, y + s * 0.5, z + e - 0.03]) } })
}
const under = (ctx: Ctx) => (x: number) => ground(ctx, L - x, 0) - 0.8
const longScreen = (half: number, near = true) => (m: Mesher, ctx: Ctx) => front(m, () => screen(m, 0, X(50.2), under(ctx), Y(9.85), near, 0, half))
const shortScreens = (near = true) => (m: Mesher, ctx: Ctx) => {
  const g = under(ctx)
  front(m, () => {
    screen(m, X(43.2), X(42.2), g, Y(9.85), near); screen(m, X(36.3), X(33), g, Y(9.85), near); screen(m, X(50.2), X(43.2), Y(4.83), Y(9.85), near); screen(m, X(42.2), X(36.3), Y(4.83), Y(9.85), near)
    // shadow gap between the screen and the glass over it
    m.look({ col: 0x1c1b1c, rough: 0.6 }); m.box(X(33) / 2, Y(9.85), -0.05, X(33), 0.5, 0.3, near ? 'n' : 'nb')
    if (!near) { m.look({ col: 0x15151a, rough: 0.9 }); for (const [a, b] of DOORS) face(m, a, b, 29.6, Y(4.83), 0.01) }
  })
}
const greens = (i: number, j: number) => (m: Mesher) => front(m, () => { for (const [a, b, dry] of GREEN.slice(i, j)) climber(m, X(b), X(a), a < 36 ? 30.4 : 31.4, Y(9.6), 0.05, dry, 11) })
/** Three broad green strips further on, their places from the aerial pictures 07 and 26 (+-1 m; between them the slats are bare); thinner leaves, since the terrace keeps riders 20 m away. */
const greensOn = ([[89.6, 95.2, 0.1], [103.6, 111.4, 0.25], [171.6, 179.2, 0.05]] as const).map(([a, b, dry]) => (m: Mesher) => front(m, () => climber(m, X(b), X(a), 31.4, Y(9.6), 0.05, dry, 18, 1.9)))
const camera = (m: Mesher) => front(m, () => { m.look({ col: 0x24262b, rough: 0.4 }).box(X(47), Y(5.9), 0.08, 0.9, 0.6, 0.1, 'n') })
export const footFar = (m: Mesher, ctx: Ctx) => { longScreen(3, false)(m, ctx); shortScreens(false)(m, ctx) }
/** In pieces of less than half a millisecond, see "Coming in piece by piece" in src/landmarks/README.md; so are `endsFoot`, and `boards`, `things`, `beds` in forecourt.ts. */
export const foot = [longScreen(1), longScreen(2), shortScreens(), greens(0, 2), greens(2, 5), ...greensOn, camera]
/** Garage behind gate 2: two bays, floor on the ground, ribbed ceiling, lamps, striped edges. */
export const garage = (m: Mesher, ctx: Ctx) => front(m, () => {
  const D = 17, y = (u: number) => ground(ctx, u, 0) + 0.02, top = Y(4.83), a = 36.3, b = 50.2, fl = Math.min(y(a), y(b)) - 0.02
  m.look({ tex: TEX.concrete, col: 0x86847f, rough: 0.8 }).quad([X(b), y(b), 0], [X(a), y(a), 0], [X(a), ground(ctx, a, -D) + 0.02, -D], [X(b), ground(ctx, b, -D) + 0.02, -D])
  m.look({ tex: TEX.plaster_clean, col: 0xa8a59d, rough: 0.85, glow: 0.06 }); face(m, a, b, fl - 0.5, top, -D); m.quad([X(b), fl - 0.5, 0], [X(b), fl - 0.5, -D], [X(b), top, -D], [X(b), top, 0]).quad([X(a), fl - 0.5, -D], [X(a), fl - 0.5, 0], [X(a), top, 0], [X(a), top, -D])
  m.look({ tex: TEX.concrete, col: 0x55534f, rough: 0.9, glow: 0.04 }).quad([X(b), top, -D], [X(a), top, -D], [X(a), top, 0], [X(b), top, 0])
  m.look({ col: 0xfff4dc, glow: 1, rough: 0.5, age: 0 }); for (let i = 0; i < 4; i++) for (const u of [39.2, 46.7]) m.box(X(u), top - 0.12, -2.5 - i * 4, 0.16, 0.06, 1.4, 't')
  m.look({ tex: TEX.concrete, col: 0x9d9a93, rough: 0.8 }); for (const z of [-5.5, -11]) m.box(X(42.7), fl - 0.3, z, 0.8, top - fl + 0.3, 0.8, 'bt'); block(m, 42.2, 43.2, -0.6, -0.3, fl - 0.5, top)
  // yellow and black edge at both sides of each mouth, and the hump in front
  for (const u of [36.42, 42.08, 43.32, 50.08]) for (let i = 0; i < 6; i++) { m.look({ col: i & 1 ? 0x1d1d1e : 0xe7b51f, rough: 0.6 }); block(m, u - 0.12, u + 0.12, -0.35, 0.03, fl + i * 0.25, fl + i * 0.25 + 0.25, i < 5 ? 'bt' : 'b') }
  for (const [p, q] of DOORS) { const n = 12; for (let i = 0; i < n; i++) { const u = p + 0.3 + (q - p - 0.6) * i / n, v = p + 0.3 + (q - p - 0.6) * (i + 1) / n, h = y((u + v) / 2) + 0.045; m.look({ col: i & 1 ? 0x1f1f20 : 0xe2b024, rough: 0.8 }).quad([X(v), h - 0.05, 0.85], [X(u), h - 0.05, 0.85], [X(u), h, 0.65], [X(v), h, 0.65]).quad([X(v), h, 0.65], [X(u), h, 0.65], [X(u), h - 0.05, 0.45], [X(v), h - 0.05, 0.45]) } }
  // two parked cars deep inside are left to the traffic; stop boards on the back wall
  m.look({ col: 0x2e6b46, rough: 0.6, glow: 0.5 }).box(X(46), top - 0.75, -D + 0.05, 0.9, 0.35, 0.08, 'n')
})
/** The open corner. Hall polygon in (u, w): the slat wall runs back from the screen, a tall glass wall closes the hall behind. */
const A: P = [33, 0], B: P = [21.5, 13.2], C: P = [2, 20.8]
const w2 = (p: P): P => uo(p[0], -p[1])
export const hall = (m: Mesher, near = true) => {
  const T = SOFFIT, F = PLAZA, a = w2(A), b = w2(B), c = w2(C), e = w2([0, 20.8]), o = w2([0, 0])
  // warm board soffit with lamps, floor of pale stone, three steps before the glass
  m.look({ tex: TEX.plaster_clean, col: 0x4b3b33, rough: 0.8, glow: 0.1 }); m.cap([a, o, e, c, b], T, false)
  m.look({ tex: TEX.footpath_tile, col: 0xa9a196, rough: 0.55 }); m.cap([w2([35, 0]), w2([35, -9]), w2([21, -9]), w2([21, -9.7]), w2([-9, -9.7]), w2([-9, 20.8]), e, c, b, a], F)
  const len = (p: P, q: P) => Math.hypot(q[0] - p[0], q[1] - p[1]), ab = len(a, b), bc = len(b, c)
  on(m, a, b, () => { if (near) { m.look({ col: 0x1d1512, rough: 0.9 }).quad([0, F - 0.4, -0.2], [ab, F - 0.4, -0.2], [ab, T, -0.2], [0, T, -0.2]); const n = Math.round(ab / 0.26); m.look({ col: 0x5a3a29, rough: 0.7, age: 0.1, glow: 0.03 }); for (let i = 0; i < n; i++) m.box((i + 0.5) * ab / n, F - 0.3, 0, 0.13, T - F + 0.3, 0.2, 'nbt') } else m.look({ col: 0x4c3225, rough: 0.8 }).quad([0, F - 0.4, 0], [ab, F - 0.4, 0], [ab, T, 0], [0, T, 0]) })
  on(m, b, c, () => {
    const lo = F + 0.45, mid = Y(6.2); m.glass(0x6f8590, 0.3, 0.95, 77, { rooms: ROOMS.lobby, spandrel: 0.02, joints: near ? 0 : 1 }); m.quad([0, lo, 0], [bc, lo, 0], [bc, T, 0], [0, T, 0], 0, 0, bc / 2.4, 2)
    m.look({ tex: TEX.granite_clad, col: 0x8f8980, rough: 0.5 }); for (let i = 0; i < 3; i++) m.box(bc / 2, F - 0.02, 0.75 - i * 0.35, bc, 0.17 + i * 0.15, 1.5 - i * 0.7 + 0.7, 'nb')
    if (!near) return
    m.look({ col: 0x2a2c30, rough: 0.45, metal: 0.4 }); const n = Math.round(bc / 2.1); for (let i = 0; i <= n; i++) m.box(i * bc / n, lo, 0.05, 0.09, T - lo, 0.2, 'nb'); for (const y of [mid, lo + 2.45, lo]) m.box(bc / 2, y, 0.05, bc, 0.1, 0.18, 'n')
    m.look({ col: 0xc9ccce, rough: 0.3, metal: 0.7 }); for (const i of [4, 5, 6]) { const x = i * bc / n; for (const s of [-0.12, 0.12]) m.bar([x + s, lo + 0.75, 0.2], [x + s, lo + 1.75, 0.2], 0.018, 0.018, 5) }
  })
  // back of the hall towards the shaft on the south-east side
  on(m, c, e, () => { m.look({ tex: TEX.granite_clad, col: 0x6d6660, rough: 0.5 }).quad([0, F - 0.4, 0], [len(c, e), F - 0.4, 0], [len(c, e), T, 0], [0, T, 0]) })
  // the fascia runs round the corner; dark band between it and the glass
  const z = 0.25; for (const s of [0, 1]) (s ? south : front)(m, () => { const x0 = s ? -z : X(33), x1 = s ? 20.8 : L + z; m.look({ col: 0x9a6340, rough: 0.6, age: 0.15 }).box((x0 + x1) / 2, T - 0.02, 0, x1 - x0, 0.45, z * 2, 'n'); m.look({ col: 0x1e2023, rough: 0.6 }).box((x0 + x1) / 2, T + 0.43, -0.1, x1 - x0, 0.14, 0.4, 'n') })
  if (!near) return
  front(m, () => {
    // two great leaning columns that make a V, and the upright one with a green strip
    m.look({ tex: TEX.concrete, col: 0x8d8a86, rough: 0.7, age: 0.2 }); const lean = (u0: number, o0: number, u1: number, o1: number, r: number) => { const q = (u: number, o: number, y: number, s: number, t: number): [number, number, number] => [X(u) + s * r, y, o + t * r * 0.8], f = (s0: number, t0: number, s1: number, t1: number) => m.quad(q(u0, o0, F - 0.3, s0, t0), q(u0, o0, F - 0.3, s1, t1), q(u1, o1, T, s1, t1), q(u1, o1, T, s0, t0)); f(-1, 1, 1, 1); f(1, 1, 1, -1); f(1, -1, -1, -1); f(-1, -1, -1, 1) }
    lean(11.9, -3.6, 13.7, -1.3, 0.62); lean(8, -3.7, 5.3, -3.9, 0.62); lean(25.9, -0.6, 25.9, -0.6, 0.6)
    climber(m, X(26.25), X(25.55), F + 0.1, T - 0.6, 0.0, 0, 9)
    m.look({ col: 0xffe2b4, glow: 1, rough: 0.5, age: 0 }); for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) { const u = 3 + i * 4, o = -2.2 - k * 4.2; if (-o < (33 - u) * 1.05 && -o < 19 - u * 0.3) m.box(X(u), T - 0.04, o, 0.22, 0.05, 0.22, 't') }
    // video screen between column and glass
    m.look({ col: 0x101114, rough: 0.4 }).box(X(20.75), Y(3.5), -4.05, 3.7, 3.8, 0.25)
    m.look({ col: 0x1c2f6b, rough: 0.3, glow: 0.55 }).quad([X(22.5), Y(3.62), -3.91], [X(19), Y(3.62), -3.91], [X(19), Y(7.18), -3.91], [X(22.5), Y(7.18), -3.91])
    m.look({ col: 0x44484c, rough: 0.5, metal: 0.3 }); for (const u of [19.4, 22.1]) m.box(X(u), F - 0.1, -4.1, 0.14, Y(3.5) - F + 0.1, 0.14)
  })
}
/** Foot of both ends. North-west: slats with three green strips, seen. South-east behind the shaft: guess, same screen. */
const footSE = (m: Mesher, ctx: Ctx, near = true) => {
  south(m, () => { const g = (x: number) => ground(ctx, 0, -x) - 0.9; screen(m, 28.7, W, g, Y(9.85), near); m.look({ col: 0x1c1b1c, rough: 0.6 }).box((28.7 + W) / 2, Y(9.85), -0.05, W - 28.7, 0.5, 0.3, 'nb') })
}
const footNW = (m: Mesher, ctx: Ctx, near = true) => {
  north(m, () => {
    const g = (x: number) => ground(ctx, L, x - W) - 0.9; screen(m, 0, W - 28.9, g, Y(9.85), near); screen(m, W - 20.7, W, g, Y(9.85), near); m.look({ col: 0x1c1b1c, rough: 0.6 }); for (const [a, b] of [[0, W - 28.9], [W - 20.7, W]]) m.box((a + b) / 2, Y(9.85), -0.05, b - a, 0.5, 0.3, 'nb')
  })
}
const greensNW = (m: Mesher, ctx: Ctx) => north(m, () => { for (const [a, b] of [[5, 6.2], [13.7, 20.6], [29, 29.8]]) climber(m, W - b, W - a, ground(ctx, L, -a) + 0.3, Y(9.4), 0.04, 0.1, 9) })
export const endsFootFar = (m: Mesher, ctx: Ctx) => { footSE(m, ctx, false); footNW(m, ctx, false) }
export const endsFoot = [(m: Mesher, ctx: Ctx) => footSE(m, ctx), (m: Mesher, ctx: Ctx) => footNW(m, ctx), greensNW]
export { BUCKET, PATTERN }
