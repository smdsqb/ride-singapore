import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
/** World metres and world heights; index.ts moves it to AT. Where the numbers come from: docs/research/landmarks/dallas-cut.md. */
export type P = readonly [number, number]
export type Piece = (m: Mesher, ctx: Ctx, near: boolean) => void
export const AT: [number, number] = [-440, 1255]
export const rnd = (n: number) => { let h = Math.imul(n * 8191 | 0, 0x9e3779b1); h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296 }
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Straight lines between [x, y] pairs. */
export const curve = (t: readonly P[], x: number) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return mix(t[i - 1][1], t[i][1], (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1] }
export const foot = (ctx: Ctx, p: P) => ctx.ground.base(p[0], p[1])
export const dist = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1])
/** Draws on a wall from A (left end, seen from outside) to B: x runs along it, z comes out of it, y is world height. */
export function on(m: Mesher, A: P, B: P, f: (L: number) => void) { m.push().move(A[0], 0, A[1]).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); f(dist(A, B)); m.pop() }
/** A road's centre line walked by its length; `off` metres to the left of travel. */
export class Way {
  readonly s: number[] = [0]; readonly p: readonly P[]
  constructor(p: readonly P[]) { this.p = p; for (let i = 1; i < p.length; i++) this.s.push(this.s[i - 1] + dist(p[i - 1], p[i])) }
  get len() { return this.s[this.s.length - 1] }
  private dir(i: number): P { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(this.p.length - 1, i + 1)], L = dist(a, b); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }
  at(u: number, off = 0): P { const { p, s } = this; let i = 1; while (i < p.length - 1 && s[i] < u) i++
    const t = (u - s[i - 1]) / (s[i] - s[i - 1]), k = Math.min(1, Math.max(0, t)), d = this.dir(i - 1), e = this.dir(i), x = mix(d[0], e[0], k), z = mix(d[1], e[1], k), l = Math.hypot(x, z)
    return [mix(p[i - 1][0], p[i][0], t) + z / l * off, mix(p[i - 1][1], p[i][1], t) - x / l * off] }
}
/** Centre lines of the two carriageways of Dallas Centre Road (public/world/roads.json, OpenStreetMap contributors), each with the hill on its left. */
export const UP = new Way([[-450.8, 1355.2], [-445.4, 1344.5], [-439.8, 1331], [-435.3, 1317.5], [-431.8, 1303.6], [-430.4, 1290.3], [-429.3, 1278], [-429.2, 1265], [-430.1, 1249.4], [-431, 1233.8], [-432, 1218.1], [-432.9, 1202.5], [-433.8, 1189.5], [-435.9, 1176.7], [-438.7, 1161], [-441.4, 1145.4], [-444.2, 1129.8], [-446.9, 1114.2], [-449.7, 1098.6], [-452.4, 1083], [-455.1, 1067.3], [-457.9, 1051.7], [-460.6, 1036.1]])
export const DOWN = new Way([[-444.5, 1048.4], [-441.9, 1064], [-439.2, 1079.7], [-436.6, 1095.4], [-433.9, 1111.1], [-431.3, 1126.8], [-428.6, 1142.5], [-426, 1158.2], [-423.3, 1173.9], [-421.5, 1185], [-420.4, 1196.2], [-418.9, 1212], [-417.5, 1227.8], [-416, 1243.5], [-414.5, 1259.3], [-413.4, 1273.9], [-414.1, 1287.3], [-415.5, 1297.9], [-417.5, 1310.7], [-421.6, 1325], [-425.9, 1338.9], [-430.8, 1352], [-433.6, 1358.1]])
