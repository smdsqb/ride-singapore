import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { CANOPY, CLUB, TEMPLE } from './club'
import { CROWN, out, type P, TOWERS } from './frame'
import { CORNER, KIOSK, POOLS } from './garden'
import { PLANS } from './plans'
import { BEDS, BOARDS, GATE, GATES, gate, LEAVES, panels, WALLS } from './plot'
/** What stops a rider: the towers, the clubhouse with the columns of its canopy, the temple on its podium, the wall round the plot with its planters, the gateways' piers, the closed club gates.
 * Both gateways on Dallas Centre Road stay open, and the drives between the towers. */
export function solids(s: Solids, ctx: Ctx) {
  const ring = (f: (p: P) => P, p: readonly P[], lo: number, hi: number) => p.forEach((q, i) => { const a = f(q), b = f(p[(i + 1) % p.length]); s.addWall(a[0], a[1], b[0], b[1], lo, hi) }), K = CLUB, T = TEMPLE, place = (o: { at: P; turn: number }) => (p: P) => out(o as Parameters<typeof out>[0], p[0], p[1])
  const g = (p: P) => ctx.ground.base(p[0], p[1]), box = (x: number, z: number, w: number, d: number): P[] => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], run = (p: readonly P[], h: number, step = 10) => panels(p, step, (a, b) => s.addWall(a[0], a[1], b[0], b[1], Math.min(g(a), g(b)) - 0.5, Math.max(g(a), g(b)) + h))
  for (const t of TOWERS) ring(place(t), PLANS[t.plan].ring, 7, CROWN)
  ring(place(K), [[K.W, -K.h], [K.E, -K.h], [K.E, K.h], [K.W, K.h]], 9, K.two); ring(place(K), [[18, K.h], [K.e - 1.4, K.h], [K.e - 1.4, K.h + 2.2], [18, K.h + 2.2]], 9, K.two + 1); ring(place(T), [[-8, -11.3], [8, -11.3], [8, 11.3], [-8, 11.3]], 8, T.roof)
  for (const u of CANOPY.cols) { const p = place(K)([CANOPY.u + u, -K.h - CANOPY.d + 1.4]); s.addCircle(p[0], p[1], 0.46, 11, CANOPY.lo) }
  for (const w of WALLS) run(w.p, w.h); for (const b of BEDS) { run(b.f, b.h); run([b.b[0], b.f[0]], b.h); run([b.f[b.f.length - 1], b.b[b.b.length - 1]], b.h) }
  for (const p of POOLS) run([...p, p[0]], 0.3); run(CORNER, 0.9); ring(place(KIOSK), box(0, 0, KIOSK.w - 0.4, KIOSK.d - 0.4), g(KIOSK.at) - 0.6, g(KIOSK.at) + KIOSK.h)
  for (const l of LEAVES) run(l, 2.1); for (const b of BOARDS) run([b.p, b.q], 3.8)
  const { L, D, pier, deep } = GATE; for (const G of GATES) { const y = g(G.o), at = (p: P) => gate(G, p[0], p[1]); for (const x of [-1, 1]) for (const z of [-1, 1]) ring(at, box(x * (L - pier) / 2, z * (D - deep) / 2, pier + 0.24, deep + 0.24), y - 1, y + 7.7); ring(at, box(-L / 2 - 1.7, -1.2, 1.9, 1.9), y - 1, y + 2.6) }
}
