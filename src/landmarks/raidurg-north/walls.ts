// Collision walls in world metres: what you see is what you hit. The recess under the front of TCS and the entrance recess of Cyber Pearl I stay open.
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { side, spot } from '../mindspace/kit'
import { HOTEL } from './hotel'
import { G, RING, type P } from './site'
import { BLOCKS } from './offices'
import { FRAME } from './frame'
import { campRings, HOARD, TWIN } from './camp'
import { posts, ROOFS } from './solar'
import { HUT, NETTING, NETS, RED, STONES } from './courts'
import { ARCS, AXIS, FENCE, GATE, WEDGE, ringAt } from './tcs'
export function solids(s: Solids, ctx: Ctx) {
  const g = G(ctx), line = (p: readonly P[], hi: number | null, closed = false) => p.forEach((a, i) => { if (!closed && i === p.length - 1) return; const b = p[(i + 1) % p.length], ya = g(...a), yb = g(...b); s.addWall(a[0], a[1], b[0], b[1], Math.min(ya, yb) - 1.5, hi ?? Math.max(ya, yb) + 2.5) })
  // TCS: fins and glass as one drum, the court, and the glass hall nine metres behind the plain front, with the two piers.
  for (const [b0, b1] of ARCS) { const n = Math.round((b0 - b1) / 8); line(Array.from({ length: n + 1 }, (_, i) => ringAt(b0 + (b1 - b0) * i / n, 50.8)), 62) } line(WEDGE, 62); const e = 26.8, hall: P[] = [ringAt(AXIS + 29, 50.8)]; for (let i = 0; i <= 6; i++) hall.push(ringAt(AXIS + e - 2 * e * i / 6, 41.8)); hall.push(ringAt(AXIS - 29, 50.8)); line(hall, 43.6)
  for (const t of [-1.7, 1.7]) { const p = ringAt(AXIS + t, 49.2); s.addCircle(p[0], p[1], 0.9, 30, 43.6) } line(GATE.house, 40, true); line(FENCE, null)
  const p = RING.pearl1, E = side(p[2], p[3]), at = (x: number, z: number) => spot(E.A, E.B, x, z), c = E.L - 33.4, d = E.L - 10; line([at(c, 0), at(c, -5.2), at(d, -5.2), at(d, 0), p[3], p[0], p[1], p[2], at(c, 0)], 72); for (const x of [E.L - 21.5, E.L - 12.6]) { const q = at(x, -0.9); s.addCircle(q[0], q[1], 0.85, 36, 60) }
  line(RING.pearl2, 72, true); line(RING.park, 63, true); line(HOTEL, 82, true); const h = side(HOTEL[1], HOTEL[2]), q = (x: number, z: number) => spot(h.A, h.B, x, z); line([q(12, 0), q(12, 1.95), q(h.L - 2, 1.95), q(h.L - 2, 0)], 39.5)
  line(RING.mouri, 50, true); line(RING.trinity, 87, true); line(RING.trinityLow, 69, true); line(FRAME, 59, true); for (const o of BLOCKS) line(o.ring, o.top, true)
  for (const o of ROOFS) for (const [x, z] of posts(o)) { const q = spot(o.A, o.B, x, z); s.addCircle(q[0], q[1], 0.15, g(...q) - 1, g(...q) + 4.6) }
  for (const r of campRings()) line(r, null, true); line(HOARD, null); for (const [A, B, w] of TWIN) for (let i = 0; i <= 7; i++) for (const e of [-1, 1]) { const q = spot(A, B, Math.hypot(B[0] - A[0], B[1] - A[1]) * i / 7, e * (w / 2 - 0.25)); s.addCircle(q[0], q[1], 0.16, g(...q) - 1, g(...q) + 5) }
  // Courts of TCS: fence, nets, hut, boulders
  line(NETTING, null); line([...NETTING].reverse(), null); line(HUT, Math.max(...HUT.map(p => g(...p))) + 3, true); for (const [x, z, r, h] of STONES) s.addCircle(x, z, r * 0.88, g(x, z) - 1, g(x, z) + h * 0.8)
  for (const b of NETS) { const A: P = [RED[0] - 6.4 * Math.cos(0.2653) - b * Math.sin(0.2653), RED[1] - 6.4 * Math.sin(0.2653) + b * Math.cos(0.2653)], B: P = [A[0] + 12.8 * Math.cos(0.2653), A[1] + 12.8 * Math.sin(0.2653)], lo = Math.min(g(...A), g(...B)); s.addWall(A[0], A[1], B[0], B[1], lo - 0.5, lo + 1.1); s.addWall(B[0], B[1], A[0], A[1], lo - 0.5, lo + 1.1) }
}
