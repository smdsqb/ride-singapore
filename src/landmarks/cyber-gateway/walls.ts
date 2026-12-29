// Collision walls in world metres. The opening of every gate and the court behind it stay open, as in reality; stairs are solid up to their first landing.
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { blades, NORTH, ROLLER, SOUTH } from './canopy'
import { BLOCKS, courtZ, DECK, DEEP, EAST, GAP, gateZ, glassZ, half, type P, TOP, world } from './frame'
import { gates } from './gate'
import { bays, drumPlan } from './slabs'
import { CABIN, MOUTHS, stopRing, stretches } from './site'
import { foot } from './stairs'
export function solids(s: Solids, ctx: Ctx) {
  const g = (p: P) => ctx.ground.base(p[0], p[1]), line = (p: readonly P[], hi: number | ((g: number) => number), closed = false) => p.forEach((a, i) => { if (!closed && i === p.length - 1) return; const b = p[(i + 1) % p.length], y = [g(a), g(b)]; s.addWall(a[0], a[1], b[0], b[1], Math.min(...y) - 1.5, typeof hi === 'number' ? hi : hi(Math.max(...y))) })
  for (const b of BLOCKS) {
    const h = half(b), W = (x: number, z: number) => world(b, x, z)
    for (const e of [1, -1]) {
      const z = glassZ(h, DECK) - 1.7
      for (const q of gates(b)) {
        // a leg: back, side to the street, front, side to the opening. The leg leans, so the wall stands where its face is 1.5 m above the ground.
        const y = g(W(q.x, e * h * 0.6)) + 1.5, X = q.x - q.d * DEEP; line([W(X, e * z), W(X, e * h), W(q.x, e * h), W(q.x, e * gateZ(y)), W(X, e * gateZ(y)), W(X, e * courtZ(y))], TOP)
        const f = foot(ctx, q, e); line([W(q.x, f.z0), W(q.x + q.d * 2.2, f.z0), W(q.x + q.d * 2.2, f.z1), W(q.x, f.z1)], f.y + 2)
      }
      const d = drumPlan(h); for (const [a, c] of bays(b)) line([W(a, e * z), W(c, e * z)], TOP); line([W(GAP[0], e * z), ...d.slice(1, -1).map(p => W(p[0], e * p[1])), W(GAP[1], e * z)], TOP)
      const y = Math.max(b.floor, g(W(-54, 0))) + 1.5, k = courtZ(y); line([W(b.x0 - DEEP, e * k), W(GAP[0], e * k), W(GAP[0], e * (k - 1.3)), W(GAP[1], e * (k - 1.3)), W(GAP[1], e * k), W(b.x1 + DEEP, e * k)], TOP)
    }
  }
  const E = (p: P) => world(EAST, p[0], p[1])
  for (const w of stretches(ctx)) { const a = E(w.p), b = E(w.q); s.addWall(a[0], a[1], b[0], b[1], w.lo, w.hi) }
  for (const m of MOUTHS) { for (const p of [m.a, m.b]) { const q = E(p); s.addCircle(q[0], q[1], 0.5, g(q) - 1, g(q) + 2.8) } if (m.cabin) { const [x, z] = m.cabin, r = CABIN, c: P[] = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]]; line(c.map(E), y => y + 2.7, true) } }
  for (const b of [SOUTH, NORTH]) for (const p of blades(b)) line(p, y => y + 7, true)
  const a = (ROLLER.h - 90) * Math.PI / 180, dx = Math.sin(a) * 1.7, dz = -Math.cos(a) * 1.7; s.addWall(ROLLER.x - dx, ROLLER.z - dz, ROLLER.x + dx, ROLLER.z + dz, 30, g([ROLLER.x, ROLLER.z]) + 2.4)
  line(stopRing(), y => y + 3.2, true)
}
