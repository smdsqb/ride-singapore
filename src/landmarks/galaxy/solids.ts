import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { E, g, N, off, type P, PE, PN, PS, PW, S, W } from './frame'
import { CANOPY, FENCES, NAME, PARK, SHED, TOTEM, WHITE } from './street'
/** Buildings closed on all sides: no door of the real ones opens to the street, and the platform cannot be ridden on. Then the street front and the building site as they are drawn; gates and lanes stay open. */
export function solids(s: Solids, ctx: Ctx) {
  const ring = (r: readonly P[], out: number, top: number) => { for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = off(a, b, -out, out), q = off(a, b, l + out, out); s.addWall(p[0], p[1], q[0], q[1], Math.min(g(ctx, a), g(ctx, b)) - 1, top) } }
  const wall = (a: P, b: P, h: number) => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)), at = (k: number): P => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]; for (let k = 0; k < n; k++) { const p = at(k), q = at(k + 1), y0 = g(ctx, p), y1 = g(ctx, q); s.addWall(p[0], p[1], q[0], q[1], Math.min(y0, y1) - 0.5, Math.max(y0, y1) + h) } }
  const post = (p: P, r: number, h: number) => { const y = g(ctx, p); s.addCircle(p[0], p[1], r, y - 0.5, y + h) }
  ring([W, S, E, N], 1, 136); ring([PS, PE, PN, PW], 0.1, 97);
  for (const f of FENCES) wall(off(f.a, f.b, f.u0, f.o - 0.15), off(f.a, f.b, f.u1, f.o - 0.15), 2.2)
  for (const [u, o] of CANOPY.posts) post(off(N, W, u, o), 0.45, 7); wall(off(N, W, NAME.u0, NAME.o - 0.25), off(N, W, NAME.u1, NAME.o - 0.25), 1.3); post(off(N, W, TOTEM[0], TOTEM[1]), 0.7, 5)
  const P = PARK, at = (u: number, o: number) => off(W, S, u, o); for (const [a, b] of [[at(P.u0, P.o0), at(P.u0, P.o1)], [at(P.u0, P.o1), at(P.a, P.o1)], [at(P.a, P.o1), at(P.a, P.o1 - 4.4)], [at(P.a, P.o1 - 4.4), at(P.b, P.o1 - 4.4)], [at(P.b, P.o1 - 4.4), at(P.b, P.o1)], [at(P.b, P.o1), at(P.u1, P.o1)], [at(P.u1, P.o1), at(P.u1, P.o0)], [at(P.u0, P.o0), at(P.u1, P.o0)]] as const) wall(a, b, 3.6)
  wall(at(P.a + 7.9, P.o1), at(P.a + 7.9, P.o1 - 4.4), 3); wall(at(SHED.u0, SHED.o0), at(SHED.u1, SHED.o0), 3); for (let i = 0; i <= 8; i++) post(at(SHED.u0 + i * 4, SHED.o1), 0.12, 3); for (const [a, b] of WHITE) wall(at(a, 26.6), at(b, 26.6), 4)
}
