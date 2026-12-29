import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { ATRIA, CAPELLA, NCC, ORBIT, type P, Path } from './frame'
import { ARC, CAN, COLS } from './front'
import { BOOTH, CABIN, GATE, GREEN, H, LANE, PALE, ROAD } from './plot'
import { sB, sD, V } from './vega'
/** What stops a rider: walls, columns, fences as they are drawn. The ways into the car parks stay open for as far as one can see in, and so does the gate of the plot. */
const line = (s: Solids, p: readonly P[], y0: number, y1: number, closed = false) => { for (let i = 0; i + 1 < p.length + (closed ? 1 : 0); i++) { const a = p[i], b = p[(i + 1) % p.length]; s.addWall(a[0], a[1], b[0], b[1], y0, y1) } }
/** Wall along a path from s0 to s1 with open mouths; each mouth is a room `deep` metres long under a lintel at `head`. */
function run(s: Solids, p: Path, s0: number, s1: number, y0: number, y1: number, mouths: readonly (readonly [number, number, number, number])[] = []) {
  let a = s0; const go = (u: number, v: number, lo: number) => { const c = p.cuts(u, v); line(s, c.map(q => p.at(q)), lo, y1) }
  for (const [u, v, deep, head] of mouths) { go(a, u, y0); line(s, [p.at(u), p.at(u, -deep), p.at(v, -deep), p.at(v)], y0, head + 0.5); go(u, v, head); a = v } go(a, s1, y0)
}
const circle = (s: Solids, ctx: Ctx, p: P, r: number, h: number) => { const y = ctx.ground.base(p[0], p[1]); s.addCircle(p[0], p[1], r, y - 0.5, y + h) }
export function west(s: Solids, ctx: Ctx) {
  run(s, V, 0, V.L - 0.001, 21, 74, [[sB + 0.7, sB + 9.4, 6, 31.1], [sD + 27.5, sD + 45.5, 6, 27.4], [sD + 68, sD + 82, 6, 27.4]]); line(s, ARC, 24, 77)
  const { l0, l1, lob } = CAN; line(s, [V.at(l0), V.at(l0, lob), V.at(l1, lob), V.at(l1)], 25, 32); for (const [f, z] of COLS) circle(s, ctx, V.at(f, z), 0.36, 5.5); circle(s, ctx, V.at(38.5, 9), 0.4, 3)
  const A = new Path(ATRIA, true), e = A.S[1], n = A.S[3]; run(s, A, 0, A.L - 0.001, 25, 83, [[2.9, 12.8, 9, 29.4], [37.6, 47.6, 9, 29.4], [e + 26, e + 34.5, 9, 29.4], [e + 37.5, e + 46, 9, 29.4], [e + 49, e + 57.5, 9, 29.4], [n + 40, n + 48.5, 9, 29.4]])
  line(s, CAPELLA, 22, 56, true); for (const f of [LANE, PALE, GREEN, ROAD]) line(s, f, 24, 31 + H); for (const p of GATE) circle(s, ctx, p, 0.15, 3.4); const [a] = GATE; line(s, [a, [a[0] - 3.9, a[1] - 3.4]], 27, 33)
  for (const [c, w, d] of [[CABIN, 2.8, 1.3], [BOOTH, 0.75, 0.75]] as const) { const r = 35 * Math.PI / 180, X = Math.cos(r), Z = Math.sin(r), y = ctx.ground.base(c[0], c[1]), q = (i: number, j: number): P => [c[0] + i * w * X - j * d * Z, c[1] + i * w * Z + j * d * X]; line(s, [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], y - 0.5, y + 2.7, true) }
}
export function east(s: Solids, ctx: Ctx) { line(s, NCC, -1, 56, true); line(s, ORBIT, 2, 29, true); const N = new Path(NCC, true), p = N.at(73, 2.6); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]] as const) circle(s, ctx, [p[0] + x, p[1] + z], 0.12, 4) }
