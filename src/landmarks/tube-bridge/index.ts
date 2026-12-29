// Blue steel tube foot bridge over Inorbit Mall Road, 200 m from the start of the ride.
// Dossier: docs/research/landmarks/tube-bridge.md. Floors and steps lie on foot-bridge-6, -12 and -13 of public/world/decks.json.
import type { Landmark, Part } from '..'
import type { Mesher } from '../../core/mesh'
import { AT, MID, MOUTH, RING, frame, type Frame } from './frame'
import * as B from './boards'
import * as D from './deck'
import * as P from './piers'
import * as S from './stairs'
import { pictures } from './art'
import { lights } from './inside'
type Draw = (m: Mesher, F: Frame) => void
const part = (...f: Draw[]): Part => (m, ctx, y) => { const F = frame(ctx); F.draw(m, y, () => { for (const g of f) g(m, F) }) }
const both = (f: (m: Mesher, T: Frame['stairs'][0], F: Frame) => void): Draw[] => [(m, F) => f(m, F.stairs[0], F), (m, F) => f(m, F.stairs[1], F)]
const NEAR: Draw[] = [
  D.sheets(0), D.sheets(1), D.mesh(0, 0, 2), D.mesh(0, 1, 2), D.mesh(1, 0, 2), D.mesh(1, 1, 2), D.floor(0), D.floor(1), D.rings, D.landing(-1), D.landing(1), P.body(0, 3), P.body(3, 5), P.bracing, B.boards, B.lamps,
  ...both(S.sheets), ...both(S.upperMesh(0, 2)), ...both(S.upperMesh(1, 2)), ...both(S.lowerMesh), ...both(S.rings), ...both(S.steps), ...both(S.rails([-1.68])), ...both(S.plinth), lights, D.through(0), D.through(1),
], CLOSE: Draw[] = [D.fine, D.nodes(0), D.nodes(1), D.shade, P.fine, ...both(S.fine), ...both(S.sign), ...both(S.rails([-0.97, 0.94])), B.crows]
const n = NEAR.map(f => part(f)), c = CLOSE.map(f => part(f))
const l: Landmark = {
  id: 'tube-bridge', name: 'Blue tube foot bridge', at: AT, r: 34, reach: 430, closeReach: 45,
  far: part(D.far, ...both(S.far), P.far, B.far), near: n[0], parts: n.slice(1), close: c[0], closeParts: c.slice(1), extra: (ctx, y) => pictures(ctx, y),
  solids(s, ctx) {
    const F = frame(ctx), wall = (p: readonly [number, number], q: readonly [number, number], lo: number, hi: number) => s.addWall(p[0], p[1], q[0], q[1], lo, hi)
    // Piers with round ends; the braced pairs cannot be ridden through.
    for (const k of P.piers(F)) { const g = F.ground(k.a, 0) - 0.5, a = P.along(k, 0.15); for (const w of [-0.84, 0.84]) { const [x, z] = F.world(a, w); s.addCircle(x, z, P.T + 0.05, g, k.top) } for (const d of [-P.T, P.T]) wall(F.world(a + d, -0.84), F.world(a + d, 0.84), g, k.top) }
    for (const e of [0, 1]) for (const w of [-0.8, 0.8]) { const a = (e ? F.n + 0.34 : RING.s - 0.34), b = a + (e ? 2.6 : -2.6), g = F.ground(a, w); wall(F.world(a, w), F.world(b, w), g - 0.5, 35.4) }
    for (const T of F.stairs) {
      const g = (t: number) => T.g(t, 0) - 0.5, end = MOUTH[0] + 0.1, side = (t: number, k: number) => T.w(t, k * (t < MID[0] ? 2.2 : 2.2 - 0.05 * (t - MID[0])))
      // Lower tube with its plinth, from where the tube is lower than a rider's head to the mouth; closed below the steps, open at the mouth.
      for (const k of [-1, 1]) for (const [a, b] of [[6.4, MID[0]], [MID[0], 15], [15, end]]) wall(side(a, k), side(b, k), g(a), T.g(a, 0) + 3)
      wall(side(6.4, -1), side(6.4, 1), g(6.4), T.g(6.4, 0) + 2.6); const f = T.foot[0]
      // Both sides of the steps at their foot, so that nobody rides under them.
      wall(T.w(f + 0.05, -2.2), T.w(f + 0.05, -0.97), g(f), T.g(f, 0) + 1.2); wall(T.w(f + 0.05, 0.97), T.w(f + 0.05, 2.2), g(f), T.g(f, 0) + 1.2)
      for (const [a, b] of [[-2.35, -0.62], [0.62, 2.35]]) wall(T.w(MOUTH[0] + 0.4, a), T.w(MOUTH[0] + 0.4, b), g(end), T.g(end, 0) + 0.33)
      if (T.e > 0) continue; const [x, z] = [12.4, 2.85], c = (i: number, j: number) => T.w(x + i * 0.38, z + j * 0.35); for (const [p, q] of [[c(-1, -1), c(1, -1)], [c(1, -1), c(1, 1)], [c(1, 1), c(-1, 1)], [c(-1, 1), c(-1, -1)]]) wall(p, q, g(x), T.g(x, z) + 1.55)
    }
  },
}
export default l
