import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { ac, AMEN, ground, inset, JPM, OCT, type P } from './frame'
import { CANOPY_POSTS } from './canopy'
import { JPM_DOORS, OCT_DOORS } from './towers'
import { FRONT, PIERS } from './west'
import { BASE, BODY, COOL, LOW, qr, STRIP_POSTS, TOP, TOWER } from './elixir-roof'
import { CANOPY, columns, ELX, GUITAR_AT, PYLONS, WAVY } from './elixir'
import { FOUNTAIN, rim, TUBS } from './court'
import { MEDIAN, PORTAL, TERRACE } from './front'
/** Collision follows what stands there: glass lines, columns, cabins, walls, fences. The gates, the forecourt and the lanes stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const lo = 15, ring = (p: readonly P[], hi: number, y0 = lo) => p.forEach((A, i) => { const B = p[(i + 1) % p.length]; s.addWall(A[0], A[1], B[0], B[1], y0, hi) })
  const wall = (a0: number, c0: number, a1: number, c1: number, hi: number) => { const A = ac(a0, c0), B = ac(a1, c1); s.addWall(A[0], A[1], B[0], B[1], Math.min(ground(ctx, a0, c0), ground(ctx, a1, c1)) - 1, hi) }
  const box = (a0: number, a1: number, c0: number, c1: number, hi: number) => { wall(a0, c0, a1, c0, hi); wall(a1, c0, a1, c1, hi); wall(a1, c1, a0, c1, hi); wall(a0, c1, a0, c0, hi) }
  ring(inset(JPM, 1.15), 101.6); ring(inset(OCT, 1.1), 102); ring([ELX[0], ...BODY.slice(1, 5), ELX[1]], TOP); ring(JPM, 101.6, 36.9); ring(OCT, 102, 37.7); ring([AMEN[0], ...BODY.slice(1, 5), AMEN[3]], 61, 36.5)
  { const [q0, q1, r0, r1] = TOWER; ring([qr(q1, r0), qr(q1, r1), qr(q0, r1), qr(q0, r0)], TOWER[5]) } for (const q of [COOL, LOW]) ring([qr(q[1], q[2]), qr(q[1], q[3]), qr(q[0], q[3]), qr(q[0], q[2])], q[5], BASE)
  for (const q of STRIP_POSTS) s.addCircle(q[0], q[1], 0.47, lo, BASE); for (const q of CANOPY_POSTS) s.addCircle(q[0], q[1], 0.17, lo, 34)
  for (const [p] of PYLONS) s.addCircle(p[0], p[1], 0.8, lo, ctx.ground.base(p[0], p[1]) + 4)
  for (const d of [-2.6, 2.6]) s.addCircle(CANOPY[0] + 0.673 * d, CANOPY[1] - 0.739 * d, 0.16, lo, ctx.ground.base(CANOPY[0], CANOPY[1]) + 4.3)
  for (const q of columns) s.addCircle(q[0], q[1], 0.6, lo, 36.5)
  s.addWall(WAVY[0][0], WAVY[0][1], WAVY[1][0], WAVY[1][1], lo, ctx.ground.base(WAVY[0][0], WAVY[0][1]) + 3.4)
  s.addCircle(GUITAR_AT[0], GUITAR_AT[1], 1.7, lo, ctx.ground.base(GUITAR_AT[0], GUITAR_AT[1]) + 8)
  const cols = (p: readonly P[], d: number, only: (i: number) => boolean) => p.forEach((A, i) => { if (!only(i)) return; const B = p[(i + 1) % p.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L; for (let x = 0.6; x < L; x += (L - 1.2) / Math.max(1, Math.round((L - 1.2) / 8.4)) - 1e-4) s.addCircle(A[0] + ux * x + uz * d, A[1] + uz * x - ux * d, 0.35, lo, 38) })
  cols(JPM, 0.45, () => true); cols(OCT, 0.4, i => i > 1)
  { const [A, B] = OCT, L = Math.hypot(B[0] - A[0], B[1] - A[1]), u: P = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], p = (x: number, o: number): P => [A[0] + u[0] * x - u[1] * o, A[1] + u[1] * x + u[0] * o], q = [p(13.8, -1.1), p(13.8, 0.6), p(23.1, 0.1), p(23.1, -1.1)]; for (let i = 0; i < 3; i++) s.addWall(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], lo, 102) }
  // metal portals of the entrances, half a metre deep, and the two piers of Octave's north-west wall that come down to the ground
  const bump = (p: readonly P[], i: number, x0: number, x1: number, z0: number, z1: number, hi: number) => { const A = p[i], B = p[(i + 1) % p.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, at = (x: number, z: number): P => [A[0] + ux * x - uz * z, A[1] + uz * x + ux * z], q = [at(x0, z0), at(x0, z1), at(x1, z1), at(x1, z0)]; for (let k = 0; k < 3; k++) s.addWall(q[k][0], q[k][1], q[k + 1][0], q[k + 1][1], lo, hi) }
  for (const [p, doors, z] of [[JPM, JPM_DOORS, -1.2], [OCT, OCT_DOORS, -1.1]] as const) for (const [i, xs] of Object.entries(doors)) for (const x of xs) bump(p, +i, x - 1.81, x + 1.81, z, z + 0.5, 34)
  for (const [a, b] of PIERS) bump(OCT, 1, a, b, -1.1, FRONT, 102)
  for (const part of MEDIAN.parts) for (const [side, d] of [['campus', -MEDIAN.w], ['other', MEDIAN.w]] as const) { const { line } = part[side]; for (let i = 0; i + 1 < line.length; i++) { const [p, q] = [line[i], line[i + 1]], n = Math.ceil((q[0] - p[0]) / 12), at = (t: number) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
    for (let k = 0; k < n; k++) { const [a, c] = at(k / n), [b, e] = at((k + 1) / n), y = Math.max(ground(ctx, a, c), ground(ctx, b, e)) + MEDIAN.h; wall(a, c, b, e, y); wall(a, c + d, b, e + d, y) } } }
  for (const part of MEDIAN.parts) { const [p, q] = [part.campus.line, part.other.line], e = p.length - 1; wall(p[e][0], p[e][1], q[e][0], q[e][1], ground(ctx, p[e][0], p[e][1]) + MEDIAN.h); wall(p[0][0], p[0][1], q[0][0], q[0][1], ground(ctx, p[0][0], p[0][1]) + 0.38) }
  // the portals stand askew to the road by up to 1.8 degrees, their legs with them
  for (const p of [PORTAL.O, PORTAL.N]) { const L = Math.hypot(p.a1 - p.a0, p.c1 - p.c0), u = (p.a1 - p.a0) / L, v = (p.c1 - p.c0) / L, at = (t: number, o: number) => [p.a0 + u * t - v * o, p.c0 + v * t + u * o]
    for (const t of [0, L - 0.9]) { const Q = [at(t, 0), at(t + 0.9, 0), at(t + 0.9, 5.2), at(t, 5.2)]; Q.forEach((q, i) => { const r = Q[(i + 1) % 4]; wall(q[0], q[1], r[0], r[1], p.y) }) } }
  { const y = ctx.ground.base(...FOUNTAIN) + 0.7; ring(rim(0), y) } for (const t of TUBS) s.addCircle(t[0], t[1], 0.95, lo, ctx.ground.base(t[0], t[1]) + 1.8)
  for (const a of [10.1, 12.8]) { const q = ac(a, 24.4); s.addCircle(q[0], q[1], 0.31, lo, 37) }
  for (const a of [130, 140.6, 145.2]) box(a - 0.21, a + 0.21, 28.5, 31.5, 37)
  box(-23.9, -20.5, 17.7, 21.1, 34); box(-2.2, 1.7, 21, 23.8, 33.8); box(22, 25.4, 20.7, 24.8, 33.8); box(8.6, 15.8, 16.05, 17.95, 30.4); box(15.8, 25.7, 16.05, 17.95, 30.3); box(1.5, 7.1, 17.9, 19.4, 30.2); wall(-28, 17.1, -12.6, 17.1, 30.2)
  wall(0.4, 19.45, 14.6, 19.45, 31.4); wall(28.3, 17.1, 31.4, 16.5, 30.5); wall(31.4, 16.5, 34.4, 16.1, 30.5); wall(26.7, 19.1, 33.5, 19.9, 31.8); wall(35.6, 13.4, 36.55, 10.2, 30.7); wall(14.9, 18.8, 26.6, 18.9, 31.4); box(47, 73.4, 19, 23.4, 34.3); wall(40, 16.9, 66.8, 16.9, 30.9); wall(66.8, 16.9, 99, 17.2, 30.9); box(79, 88.4, 20.6, 23.4, 33.4); box(99.4, 104, 20.2, 23.6, 33.4)
  wall(119, 17.8, 117.3, 23.3, 33.6); wall(119, 17.8, 127.6, 17.8, 33.3); wall(152.5, 17, 186, 17, 33); box(TERRACE.a0, TERRACE.a1, TERRACE.c0 - 0.2, TERRACE.c1, 31.4); box(160.2, 164.6, 15.7, 16.7, 32); box(139.6, 141.2, 17.3, 17.7, 33.4)
}
