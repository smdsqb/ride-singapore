import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { EDGE, front as roadFront, fr, sc } from '../knowledge-city-west/frame'
export { EDGE, fr, roadFront, sc }
/**
 * RMZ Nexity and Gowra Palladium. World metres and world heights (y 0 = 560 m above sea); index.ts moves everything to the origin.
 * Two frames:
 *   (s, c) of Knowledge City Road as in knowledge-city-west/frame.ts: s along the road towards Inorbit, c into the campus. The architects' ground floor
 *          plan lies in it without a turn: c = 2.5 + (u - 335) * 0.0988, s = 404.3 + (v - 1500) * 0.0988 (u, v = pixels of the published sheet).
 *   (s, d) the same, but d counts from the kerb. All that stands along Knowledge City Road uses it, so it moves with EDGE when the road is widened.
 */
export type P = readonly [number, number]
export const AT: [number, number] = [5, 785]
/** Mapped corners S, E, N, W squared up to true rectangles; none moves more than 1.1 m. */
const square = (r: readonly P[]): P[] => {
  const cx = r.reduce((t, p) => t + p[0] / 4, 0), cz = r.reduce((t, p) => t + p[1] / 4, 0), ax = r[1][0] - r[0][0] + r[2][0] - r[3][0], az = r[1][1] - r[0][1] + r[2][1] - r[3][1], bx = r[2][0] - r[1][0] + r[3][0] - r[0][0], bz = r[2][1] - r[1][1] + r[3][1] - r[0][1]
  // the second side turned back by a quarter, both averaged by their length
  const dx = ax + bz * -1, dz = az + bx, L = Math.hypot(dx, dz), X = dx / L, Z = dz / L, a = Math.hypot(ax, az) / 4, b = Math.hypot(bx, bz) / 4
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => [cx + i * a * X + j * b * Z, cz + i * a * Z - j * b * X] as P)
}
export const T10 = square([[42.3, 876.2], [77.7, 835.1], [20.6, 786.6], [-14.7, 827.6]])
export const T30 = square([[96.6, 809.6], [130.4, 768.8], [73.5, 718.4], [39.2, 760.4]])
export const T20 = square([[-29.6, 809.3], [25.1, 742], [-5.2, 717.4], [-59.9, 784.7]])
/** Moved 15 m east and 5 m south of its mapped outline; three sources ask for it, see the facts file. */
export const PAL = square([[-97.5, 757.9], [-41.7, 698.3], [-94.5, 656.5], [-146, 717.9]])
export const gy = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
export const gsc = (ctx: Ctx, s: number, c: number) => gy(ctx, sc(s, c))
export const gfr = (ctx: Ctx, s: number, d: number) => gy(ctx, fr(s, d))
/** Repeatable 0..1 from any number. */
export const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Distance from the kerb of Knowledge City Road to the campus fence. */
export const FENCE = 3.4
/**
 * One wall. A and B are its left and right end seen from outside; `u` counts from the corner that matters, from B when `flip`. That way towers 10 and 30, which mirror
 * each other, are written once. z comes out of the wall, y is world height.
 */
export class Side {
  readonly L: number; readonly m: Mesher; readonly A: P; readonly B: P; readonly flip: boolean
  constructor(m: Mesher, A: P, B: P, flip = false) { this.m = m; this.A = A; this.B = B; this.flip = flip; this.L = Math.hypot(B[0] - A[0], B[1] - A[1]) }
  x(u: number) { return this.flip ? this.L - u : u }
  in(f: () => void) { this.m.push().move(this.A[0], 0, this.A[1]).turn(Math.atan2(this.B[1] - this.A[1], this.B[0] - this.A[0]) * 180 / Math.PI); f(); this.m.pop() }
  /** World point. */
  at(u: number, z = 0): P { const x = this.x(u), dx = (this.B[0] - this.A[0]) / this.L, dz = (this.B[1] - this.A[1]) / this.L; return [this.A[0] + dx * x - dz * z, this.A[1] + dz * x + dx * z] }
  /** Upright face from u0 to u1, uv in metres unless given. */
  q(u0: number, u1: number, y0: number, y1: number, z = 0, zt = z, U0 = 0, V0 = 0, U1 = NaN, V1 = NaN) { const a = Math.min(this.x(u0), this.x(u1)), b = Math.max(this.x(u0), this.x(u1)); this.m.quad([a, y0, z], [b, y0, z], [b, y1, zt], [a, y1, zt], U0, V0, U1, V1) }
  /** Pane field with uv in panes of `pw` and storeys of `h` counted from `base`, so that all fields of a wall share one grid; top and bottom may differ in length and depth. */
  g(b0: number, b1: number, t0: number, t1: number, y0: number, y1: number, z0: number, z1: number, base: number, h: number, pw = 1.1) {
    const f = this.flip, l = [f ? b1 : b0, f ? t1 : t0], r = [f ? b0 : b1, f ? t0 : t1], ny = -(z1 - z0) / (y1 - y0), v = (u: number, y: number, z: number) => this.m.v(this.x(u), y, z, 0, ny, 1, (f ? this.L - u : u) / pw + 2, (y - base) / h + 1)
    const a = v(l[0], y0, z0), b = v(r[0], y0, z0), c = v(r[1], y1, z1), d = v(l[1], y1, z1); this.m.tri(a, b, c).tri(a, c, d)
  }
  /** Return wall at u, from depth z0 back to z1, looking towards growing u (`dir` 1) or falling u (-1). */
  r(u: number, z0: number, z1: number, y0: number, y1: number, dir: number, U1 = NaN, V1 = NaN) { const x = this.x(u), hi = Math.max(z0, z1), lo = Math.min(z0, z1); if ((this.flip ? -dir : dir) > 0) this.m.quad([x, y0, hi], [x, y0, lo], [x, y1, lo], [x, y1, hi], 0, 0, U1, V1); else this.m.quad([x, y0, lo], [x, y0, hi], [x, y1, hi], [x, y1, lo], 0, 0, U1, V1) }
  /** Level face. */
  deck(u0: number, u1: number, z0: number, z1: number, y: number, up = true) { const a = Math.min(this.x(u0), this.x(u1)), b = Math.max(this.x(u0), this.x(u1)), h = Math.max(z0, z1), l = Math.min(z0, z1); if (up) this.m.quad([a, y, h], [b, y, h], [b, y, l], [a, y, l]); else this.m.quad([a, y, l], [b, y, l], [b, y, h], [a, y, h]) }
  /** Box; `skip` as in Mesher.box: s outer face, n inner face, t, b, and e w together for both ends. */
  box(u0: number, u1: number, y0: number, y1: number, z0: number, z1: number, skip = 'b') { this.m.box((this.x(u0) + this.x(u1)) / 2, y0, (z0 + z1) / 2, Math.abs(u1 - u0), y1 - y0, Math.abs(z1 - z0), skip) }
}
export type Piece = (m: Mesher, ctx: Ctx) => void
