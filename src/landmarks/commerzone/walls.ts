import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { along, G, I, N, OUTLINE, type P, Q, S, W } from './frame'
import { rockAt, ROCK } from './cliff'
import { BARREL, DECKRING, MOUTH, OUT, P3, P4, P5 } from './podium'
import { BOOMS, FRAMES, HUTS, rect, SHED, SIGN, TABLES, terraceAt, TIN } from './site'
import { COOL, STACKS, STRIP, X0, X1, yardAt } from './yard'
/** What you see is what you hit: tower, podium with the lane's mouth left open, service yard, foot of the rock, cabins, sheds, posts. */
export function solids(s: Solids, ctx: Ctx) {
  const g = (p: P) => ctx.ground.base(p[0], p[1]), line = (p: readonly P[], hi: number | null, closed = false) => p.forEach((a, i) => { if (!closed && i === p.length - 1) return; const b = p[(i + 1) % p.length], ya = g(a), yb = g(b); s.addWall(a[0], a[1], b[0], b[1], Math.min(ya, yb) - 1.5, hi ?? Math.max(ya, yb) + 2.6) }), post = (p: P, r: number, h = 4) => s.addCircle(p[0], p[1], r, g(p) - 1, g(p) + h)
  line(OUTLINE, 138, true)
  // podium: the edge of the deck, but at the lane's mouth the wall lies 7 m further in
  DECKRING.forEach((a, i) => { const b = DECKRING[(i + 1) % DECKRING.length]; if (a !== P4 && a !== I) line([a, b], 54) }); line([P5, along(P5, P4, 0, -MOUTH.deep), along(P5, P4, Math.hypot(P4[0] - P5[0], P4[1] - P5[1]), -MOUTH.deep), P4], 54); line(OUT, 50)
  const c = rect(BARREL.x, BARREL.z, BARREL.w, BARREL.d - 0.4, BARREL.h); line([c[0], c[1], c[2], c[3]], null)
  for (const x of [10, 18, 24, 30]) post(along(S, Q, x, 9.2), 0.25)
  // west yard
  line([yardAt(-1, 0.85), yardAt(59, 0.85)], null); line([yardAt(0.6, -4), yardAt(X0, -4), yardAt(X0, -9), yardAt(X1 - 0.5, -9), yardAt(X1 - 0.5, -15), yardAt(0.6, -16)], 42.4, true); line(COOL, 44, true); for (const [x, z] of STACKS) line(rect(x, z, 4.6, 3, -83.7), 63, true)
  for (let i = 0; i < 4; i++) { const a = STRIP.x0 + i * 12; line([along(N, W, a, STRIP.z0), along(N, W, a + 11, STRIP.z0), along(N, W, a + 11, STRIP.z1), along(N, W, a, STRIP.z1)], null, true) } for (let i = 0; i < 3; i++) post(along(N, W, 146 + i * 2.9, 15.4), 1.3)
  // rock: gabions at the foot, the face at both ends
  const n = 8; line([rockAt(0, 9), rockAt(9, -0.2), ...Array.from({ length: n }, (_, i): P => rockAt(9 + (ROCK.len - 18) * i / (n - 1), -1.3)), rockAt(ROCK.len - 9, -0.2), rockAt(ROCK.len, 9)], null)
  for (const h of HUTS) line(rect(h.x, h.z, h.w, h.d, h.h), null, true); for (const [x, z] of BOOMS) post([x, z], 0.22, 1.2); line(rect(TIN.x, TIN.z, TIN.w, TIN.d, TIN.h), null, true); line(rect(SIGN.x, SIGN.z, 6.2, 0.5, SIGN.h), null, true); const L = Math.hypot(SHED[1][0] - SHED[0][0], SHED[1][1] - SHED[0][1]); for (let i = 0; i <= 7; i++) for (const e of [-2.9, 2.9]) post(along(SHED[0], SHED[1], L * i / 7, e), 0.1)
  for (const [x, z] of TABLES) post(terraceAt(x, z), 0.5, 1); for (const [a, b] of [[3, 13.5], [17.5, 28]]) line([terraceAt(a, 7.8), terraceAt(b, 7.8), terraceAt(b, 8.4), terraceAt(a, 8.4)], G(ctx, P3[0], P3[1]) + 1, true); for (let i = 0; i < 6; i++) for (const e of [-3.5, 3.5]) post(along(FRAMES[0], FRAMES[1], 6 + i * 2.8, e), 0.14)
}
