import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { CLUB, TEMPLE } from './club'
import { C, out, type P, type Tower } from './frame'
import { quad, wall } from './kit'
/**
 * The grounds: pool court between the clubhouse and the private road, gardens between the towers. Seen only on the owner's pictures 12, 24 and 32 (facts only, by eye): crazy paving, four small
 * pools in a row, a winding green strip along the road, a low wall round the corner garden; between the towers lawns with pale kerbs, terracotta paths along the tower ends, one square with
 * scrolls in each court. guess: every size and place, +- 3 m by the club and +- 6 m between the towers. All of it lies on our sloping ground; the real courts are terraced.
 */
type F = { at: P; turn: number }
const put = (f: F, u: number, w: number) => out(f as unknown as Tower, u, w)
export const COURTS: readonly F[] = [{ at: [-631, 624], turn: -8.9 }, { at: [-619.5, 724], turn: -8.9 }]
/** North kerb of the private road behind the club (u, w in the club's frame), read from the ground raster. */
const RIM: P[] = [[-46, 19.4], [-35, 19.2], [-30, 21.4], [-25, 24.7], [-15, 25.1], [0, 25], [10, 24.7], [15, 24.4], [20, 23.1], [25, 19.7], [30, 17], [34, 16.8], [84, 16.8]]
const rim = (u: number) => { let i = 0; while (i + 2 < RIM.length && RIM[i + 1][0] < u) i++; const [a, b] = [RIM[i], RIM[i + 1]]; return a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]) }
/** Pools: middle, and corners round it in metres (an irregular star with a point to the south, picture 24). */
const STAR: P[] = [[2.9, -1.6], [0.6, -2.1], [-2.2, -1.7], [-3, 0.1], [-1.5, 1], [-0.7, 2.3], [0.8, 1.6], [2.4, 1.5]]
export const POOLS: readonly P[][] = [[2, 10.4, 1], [14, 10.6, -1], [26, 11.4, 1], [37.5, 10.6, -1]].map(([u, w, s]) => (s > 0 ? STAR : STAR.map(p => [-p[0], p[1]] as P).reverse()).map(p => put(CLUB, u + p[0], w + p[1])))
/** Low pale wall round the corner garden at the club's east end. guess: 0.9 m high. */
export const CORNER: P[] = [[60.6, -5.2], [69, -5.4], [69, 3], [76, 5]].map(p => put(CLUB, p[0], p[1]))
/** Small house with a pale flat roof between temple and road. guess: 3.5 x 3 x 2.9 m. */
export const KIOSK = { at: [-738.6, 500.6] as P, turn: TEMPLE.turn, w: 3.5, d: 3, h: 2.9 }
/** Lawns and scroll squares of a court (e0, e1, s0, s1 from its middle); the lawns between both courts belong to the first. They keep off two low blocks that the height raster shows there (v1bb8124b12, v582d992e8). */
export const LAWNS: readonly (readonly [number, number, number, number])[][] = [[[-20, -8, -12.5, -2.5], [-20, -8, 2.5, 12.5], [9, 21, -12.5, -2.5], [9, 21, 2.5, 12.5], [-4, 5, 7, 12.5], [-19, -6.5, 20, 45], [-19, -6.5, 50, 74], [11, 19, 20, 44], [-3, 2.5, 36, 74], [6.5, 19, 64.5, 74]], [[-20, -8, -12.5, -2.5], [-20, -8, 2.5, 12.5], [9, 21, -12.5, -2.5], [9, 21, 2.5, 12.5], [-4, 5, -12.5, -7]]]
/** Terracotta paths along the tower ends, from the court to the ring road. */
export const PATHS: readonly (readonly [number, number, number, number])[][] = [[[28, 73, -15.2, -13], [28, 73, 13, 15.2]], [[24, 72, -11.2, -9], [33, 72, 9, 11.2]]]
export const ring = (f: F, [a, b, c, d]: readonly number[]): P[] => [put(f, a, d), put(f, b, d), put(f, b, c), put(f, a, c)]
/** What the scattered plants keep off: pool court, courts. */
export const COURT: P[] = [...RIM.filter(p => p[0] >= -25 && p[0] <= 84).map(p => put(CLUB, p[0], p[1])), put(CLUB, 84, 3), put(CLUB, 61, 3), put(CLUB, 61, 5.4), put(CLUB, -25, 5.4)]
const PALE = 0xc6c0b2, green = (m: Mesher, col = 0x74874a) => m.look({ tex: TEX.lawn, col, rough: 1, age: 0 })
/** A sheet that follows the ground, `up` above it, in cells of about `step` metres. */
function sheet(m: Mesher, ctx: Ctx, f: F, [a, b, c, d]: readonly number[], up: number, step: number) {
  const n = Math.ceil((b - a) / step), k = Math.ceil((d - c) / step), o = step * 0.4, at: [number, number, number][][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: k + 1 }, (_, j) => { const p = put(f, a + (b - a) * i / n, c + (d - c) * j / k), g = (x: number, z: number) => ctx.ground.base(p[0] + x, p[1] + z), y = g(0, 0); return [p[0], Math.min(y + 0.1, Math.max(y, (g(o, 0) + g(-o, 0)) / 2, (g(0, o) + g(0, -o)) / 2)) + up, p[1]] })), v = (i: number, j: number) => at[i][j]
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) m.quad(v(i, j + 1), v(i + 1, j + 1), v(i + 1, j), v(i, j), 0, 0, (b - a) / n, (d - c) / k)
}
/** Pale kerb along a path of the plan, its face on the right-hand side of the walk. */
function kerb(m: Mesher, ctx: Ctx, a: P, b: P, up: number, step: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)), x = (b[0] - a[0]) / L, z = (b[1] - a[1]) / L, v = (i: number, o: number, y: number): [number, number, number] => { const s = L * i / n, p: P = [a[0] + x * s, a[1] + z * s]; return [p[0] - z * o, ctx.ground.base(p[0], p[1]) + y, p[1] + x * o] }
  m.look({ tex: TEX.concrete, col: PALE, rough: 0.9, age: 0.4 }); for (let i = 0; i < n; i++) m.quad(v(i, 0.1, -0.1), v(i + 1, 0.1, -0.1), v(i + 1, 0.1, up), v(i, 0.1, up)).quad(v(i, 0.1, up), v(i + 1, 0.1, up), v(i + 1, -0.1, up), v(i, -0.1, up))
}
/** Crazy paving: flat stones of about 2 m with open joints, cells round a jittered grid. */
function crazy(m: Mesher, ctx: Ctx, u0: number, u1: number, w0: number, w1: (u: number) => number, seed: number, from = -1, to = 1e3) {
  const S = 2.15, h = (i: number, j: number, k: number) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + seed) * 43758.5453; return s - Math.floor(s) }, p = (i: number, j: number): P => [u0 + (i + 0.12 + 0.76 * h(i, j, 1)) * S, w0 + (j + 0.12 + 0.76 * h(i, j, 2)) * S], cut = (q: P[], nx: number, nz: number, d: number) => { if (q.every(a => a[0] * nx + a[1] * nz <= d)) return q; const o: P[] = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], s = a[0] * nx + a[1] * nz - d, t = b[0] * nx + b[1] * nz - d; if (s <= 0) o.push(a); if (s < 0 && t > 0 || s > 0 && t < 0) o.push([a[0] + (b[0] - a[0]) * s / (s - t), a[1] + (b[1] - a[1]) * s / (s - t)]) } return o }
  const N = Math.ceil((u1 - u0) / S) + 1, dots: P[][] = []; for (let i = -3; i <= N + 2; i++) { dots[i + 3] = []; for (let j = -3; j < 12; j++) dots[i + 3][j + 3] = p(i, j) }
  const kinds: P[][][] = [[], [], []]; for (let i = from; i < Math.min(N, to); i++) for (let j = -1; j < 10; j++) {
    const c = dots[i + 3][j + 3]; if (c[1] > w1(c[0]) + 2) continue; let q: P[] = [[c[0] - 3, c[1] + 3], [c[0] + 3, c[1] + 3], [c[0] + 3, c[1] - 3], [c[0] - 3, c[1] - 3]]
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if ((a || b) && a * a + b * b < 8) { const e = dots[i + a + 3][j + b + 3], dx = e[0] - c[0], dz = e[1] - c[1], l = Math.hypot(dx, dz); q = cut(q, dx / l, dz / l, (c[0] * dx + c[1] * dz) / l + l / 2 - 0.05) }
    q = cut(cut(cut(q, -1, 0, -u0), 1, 0, u1), 0, -1, -w0); const s = (w1(c[0] + 0.5) - w1(c[0] - 0.5)), l = Math.hypot(s, 1); q = cut(q, -s / l, 1 / l, (w1(c[0]) - s * c[0]) / l); q = q.filter((a, k) => { const b = q[(k + 1) % q.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.12 }); if (q.length > 2) kinds[Math.floor(h(i, j, 3) * 3)].push(q)
  }
  const v = (a: P): [number, number, number] => { const r = put(CLUB, a[0], a[1]); return [r[0], ctx.ground.base(r[0], r[1]) + 0.035, r[1]] }
  kinds.forEach((l, c) => { m.look({ tex: TEX.granite_rock, col: [0xb7a68e, 0xa99a86, 0xc0b19a][c], rough: 0.9, bump: 0.5, age: 0.4 }); for (const q of l) for (let k = 1; k + 1 < q.length; k += 2) { const a = q[k], b = q[k + 1], d: P = k + 2 < q.length ? q[k + 2] : [(b[0] + q[0][0]) / 2, (b[1] + q[0][1]) / 2]; if (k + 2 < q.length) m.quad(v(q[0]), v(a), v(b), v(d)); else m.quad(v(q[0]), v(a), v([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), v(b)) } })
}
/** Crazy paving round the pools, in two halves (`k`), and the smaller piece beyond the club's east end. */
export function paving(m: Mesher, ctx: Ctx, k: number) { crazy(m, ctx, -14, 44, 7.75, u => rim(u) - 3.85, 3, k ? 12 : -1, k ? 99 : 12); if (k) crazy(m, ctx, 62, 75, 5.6, () => 13, 9) }
export function pools(m: Mesher, ctx: Ctx) {
  const g = (p: P) => ctx.ground.base(p[0], p[1])
  // pools: coping a hand above the highest ground beside them, water just below its edge
  for (const q of POOLS) { const n = q.length, c: P = [q.reduce((s, p) => s + p[0], 0) / n, q.reduce((s, p) => s + p[1], 0) / n], y = Math.max(...q.map(g)) + 0.16, big = q.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (p[0] - c[0]) * 0.4 / l, p[1] + (p[1] - c[1]) * 0.4 / l] as P }), v = (p: P, t: number): [number, number, number] => [p[0], t, p[1]]
    m.look({ tex: TEX.granite_clad, col: 0xd2c8b6, rough: 0.7, age: 0.3 }); q.forEach((a, i) => { const j = (i + 1) % n; m.quad(v(big[j], y), v(big[i], y), v(a, y), v(q[j], y)).quad(v(big[j], g(big[j]) - 0.2), v(big[i], g(big[i]) - 0.2), v(big[i], y), v(big[j], y)).quad(v(a, y - 0.07), v(q[j], y - 0.07), v(q[j], y), v(a, y)) })
    m.look({ col: 0x2f93b4, rough: 0.06, metal: 0.1, age: 0 }); m.cap(q, y - 0.07) }
  // corner garden and the house by the temple
  for (let i = 0; i + 1 < CORNER.length; i++) { const a = CORNER[i], b = CORNER[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), lo = Math.min(g(a), g(b)) - 0.3, hi = Math.max(g(a), g(b)) + 0.9; m.push().move(a[0], 0, a[1]).turn(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI); m.look({ tex: TEX.plaster_clean, col: 0xc3c6c2, rough: 0.9, age: 0.5 }); m.box(L / 2, lo, 0, L + 0.24, hi - lo, 0.24); m.pop() }
  const K = KIOSK, y = g(K.at); m.push().move(K.at[0], y, K.at[1]).turn(K.turn); wall(m); m.box(0, -0.6, 0, K.w - 0.4, K.h + 0.4, K.d - 0.4, 'bt'); m.look({ tex: TEX.concrete, col: 0xd0c8ba, rough: 0.9, age: 0.4 }); m.box(0, K.h - 0.2, 0, K.w, 0.2, K.d, ''); m.look({ col: C.dark, rough: 0.5 }); m.push().turn(180); quad(m, -0.45, 0.45, 0.02, 2.1, K.d / 2 - 0.18); m.pop().pop()
}
/** The winding strip and the lawns along the road, with their kerbs. */
export function strip(m: Mesher, ctx: Ctx) {
  const v = (u: number, w: number): [number, number, number] => { const p = put(CLUB, u, w); return [p[0], ctx.ground.base(p[0], p[1]) + 0.05, p[1]] }
  for (let u = -14; u < 84; u += 2) { const a = rim(u), b = rim(u + 2); green(m, u < 44 ? 0x8b9f52 : 0x5d7040); for (let k = 0; k < 2; k++) m.quad(v(u, a - 0.5 - 1.6 * k), v(u + 2, b - 0.5 - 1.6 * k), v(u + 2, b - 2.1 - 1.6 * k), v(u, a - 2.1 - 1.6 * k), 0, 0, 2, 1.6) }
  for (let u = -14; u < 44; u += 4) { kerb(m, ctx, put(CLUB, u, rim(u) - 0.42), put(CLUB, u + 4, rim(u + 4) - 0.42), 0.12, 4); kerb(m, ctx, put(CLUB, u + 4, rim(u + 4) - 3.76), put(CLUB, u, rim(u) - 3.76), 0.12, 4) }
  green(m); sheet(m, ctx, CLUB, [44.2, 60, 9, 13], 0.05, 2.7); m.look({ tex: TEX.footpath_tile, col: 0xa7a39a, rough: 0.9, age: 0.5 }); sheet(m, ctx, CLUB, [40.2, 60.5, 5.6, 8.8], 0.03, 2.1)
}
/** One court between the towers. */
export function court(m: Mesher, ctx: Ctx, i: number) {
  const f = COURTS[i]
  for (const r of LAWNS[i]) { green(m, 0x5f7340); sheet(m, ctx, f, r, 0.07, 2.8); const q = ring(f, r); for (let k = 0; k < 4; k++) kerb(m, ctx, q[(k + 1) % 4], q[k], 0.13, 4.5) }
  for (const r of PATHS[i]) { m.look({ tex: TEX.paver_zigzag, col: 0x8c5748, rough: 0.9, age: 0.4 }); sheet(m, ctx, f, r, 0.05, 2) }
  // square with four scrolls round a diamond, a plane laid on the slope
  const h = (e: number, s: number) => { const p = put(f, e, s); return ctx.ground.base(p[0], p[1]) }, H = 4.2, ge = (h(H, 0) - h(-H, 0)) / 2 / H, gs = (h(0, H) - h(0, -H)) / 2 / H, c = h(0, 0); let lift = 0; for (let a = -H; a <= H; a += 0.7) for (let b = -H; b <= H; b += 0.7) lift = Math.max(lift, h(a, b) - c - ge * a - gs * b)
  const v = (e: number, s: number, up: number): [number, number, number] => { const p = put(f, e, s); return [p[0], c + ge * e + gs * s + lift + up, p[1]] }, box = (r: number, a: number, b: number) => { const o: P[] = [[-r, r], [r, r], [r, -r], [-r, -r]]; o.forEach((p, k) => { const q = o[(k + 1) % 4]; m.quad(v(p[0], p[1], a), v(q[0], q[1], a), v(q[0], q[1], b), v(p[0], p[1], b)) }) }
  green(m, 0x3f5230); m.quad(v(-H, H, 0.05), v(H, H, 0.05), v(H, -H, 0.05), v(-H, -H, 0.05), 0, 0, 2 * H, 2 * H); m.look({ tex: TEX.concrete, col: PALE, rough: 0.9, age: 0.4 }); box(H, -0.5, 0.05); for (const [a, b, d, e] of [[-H, H, H - 0.3, H], [-H, H, -H, 0.3 - H], [H - 0.3, H, 0.3 - H, H - 0.3], [-H, 0.3 - H, 0.3 - H, H - 0.3]]) m.quad(v(a, e, 0.08), v(b, e, 0.08), v(b, d, 0.08), v(a, d, 0.08))
  for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2, s = Math.sin(t), o = Math.cos(t), at = (j: number, w: number) => { const n = 13, a = (-0.75 + 1.55 * 2 * j / n) * Math.PI, r = 1.75 - 1.35 * j / n + w, x = 2 + r * Math.cos(a), z = 2 + r * Math.sin(a); return v(x * o - z * s, x * s + z * o, 0.08) }; for (let j = 0; j < 13; j++) m.quad(at(j, 0.13), at(j, -0.13), at(j + 1, -0.13), at(j + 1, 0.13)) }
}
