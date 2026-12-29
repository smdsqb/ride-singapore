import type { Solids } from '../../core/solids'
import * as bank from './bank'
import * as gate from './gate'
import { type Gr, level, off, type P, walk } from './kit'
import * as mural from './mural'
import * as north from './north'
import * as pen from './peninsula'
import * as pier from './pier'
import * as south from './south'
import * as west from './west'
/** What one bumps into, in world metres: walls, posts, fences, hedges, the painted rock, sheds and what lies on the shore. Gates and walks stay open. */
export function solidsOf(id: string, s: Solids, g: Gr) {
  const y = (x: number, z: number) => g.base(x, z), line = (p: readonly P[], h: number, close = false, lo = -0.8) => { const n = p.length; for (let i = close ? 0 : 1; i < n; i++) { const a = p[(i - 1 + n) % n], b = p[i], q = [y(...a), y(...b)]; s.addWall(a[0], a[1], b[0], b[1], Math.min(...q) + lo, Math.max(...q) + h) } }, post = (p: P, r: number, h: number) => s.addCircle(p[0], p[1], r, y(...p) - 0.5, y(...p) + h)
  const box = (x: number, z: number, h: number, w: number, d: number, H: number) => { const a = h * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); line([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P => [x + c * u * w / 2 - n * v * d / 2, z + n * u * w / 2 + c * v * d / 2]), H, true) }
  if (id === 'gate') {
    const X = gate.X, T = gate.TOP, W = gate.W, L = (q: P[], h: number, c = true) => line(q.map(p => W(...p)), h, c); L([[X.low, -0.75], [X.ticket, -0.75], [X.ticket, -4.2], [X.hindi, -4.2], [X.hindi, -4], [X.open, -4], [X.open, 0.35], [X.hindi, 0.35], [X.hindi, 0], [X.ticket, 0], [X.ticket, -0.3], [X.low, -0.3]], T.hindi); L([[X.pylon, -3.4], [X.step, -3.4], [X.step, 0.2], [X.pylon, 0.2]], T.step); L([[X.step, 0.2 - gate.THIN], [X.end, 0.2 - gate.THIN], [X.end, 0.2], [X.step, 0.2]], T.pylon)
    L([[9.4, -2.9], [13.4, -4.9], [16, -6.1]], 4.6, false); L([[-3.5, -23.5], [10.5, -23.5], [10.5, -18.5], [-3.5, -18.5]], 3.4); for (const p of [[-3.9, -2.6], [3.9, -2.6]] as P[]) post(W(...p), 0.13, 6); for (let i = 0; i < 4; i += 3) L([[X.open + 0.15 + i * 2.27, -0.6], [X.open + 2.3 + i * 2.27, -0.6]], 2.2, false) // the two middle leaves are the way in
    line(gate.BED.map(p => W(...p)), 0.5, true); for (const p of gate.BOLLARDS) post(W(...p), 0.18, 0.6); for (const [x, z, r] of [[21, -7.5, 6.8], [13.5, -6.2, 2.7], [28.5, -5.5, 3.2]]) post(W(x, z), r, 5); post([628, 233], 0.2, 9)
  } else if (id === 'south') {
    line(south.edge(g).filter((_, i) => i % 3 === 0), 0.6); const o = south.outlet(g); box(o.x, o.z, o.h, 4.2, 4.2, 3.3)
  } else if (id === 'west') {
    const S = walk(west.WALK, 4); for (const o of [west.RAIL, 4.9]) line(S.map(([x, z, dx, dz]): P => [x - dz * o, z + dx * o]), 1.15); for (const [x, z] of west.lampSpots()) post([x, z], 0.14, 6); for (const [x, z] of [[571.2, 409.8], [573, 411.4], [574.8, 412.9], [576.5, 414.8]] as P[]) box(x, z, 130, 1.9, 0.5, 1.25); box(578.2, 408.2, 225, 1.9, 1.7, 2.3); box(573.4, 396.4, 262, 2.7, 1.8, 2.3)
    for (const X of [-west.PERGOLA.w, west.PERGOLA.w]) for (const Z of [-3.4, 0, 3.4]) { const a = west.PERGOLA.h * Math.PI / 180; post([west.PERGOLA.x + Math.cos(a) * X - Math.sin(a) * Z, west.PERGOLA.z + Math.sin(a) * X + Math.cos(a) * Z], 0.1, 2.7) } for (const w of west.DRAIN) line(w, 2.4, false, -1.5)
  } else if (id === 'bank') { post(bank.MAST, 0.3, 17); box(...bank.CABIN, 120, 2.4, 2, 2.4); box(585.5, 801, 35, 1.15, 2.3, 1.4); }
  else if (id === 'isle') {
    const Y = level(g), R = bank.RIM, wall = (a: P, b: P, lo: number, hi: number) => s.addWall(a[0], a[1], b[0], b[1], lo, hi); for (let i = 1; i < R.length; i++) wall(R[i - 1], R[i], Y - 2, Y + 2.5)
    for (let i = 0; i < 14; i++) { const a = bank.mound(g, i, 0.88), b = bank.mound(g, i + 1, 0.88); wall([a[0], a[2]], [b[0], b[2]], Math.min(g.base(a[0], a[2]), g.base(b[0], b[2])) - 0.5, bank.MOUND.top + 0.4) } // the pier's mound
    // The causeway: the chain across its bank end, and along both sides the earth it lies on, near the foot of the slope. Nobody gets out on the slab or on the lake bed under it.
    const L = Math.hypot(bank.SLAB.b[0] - bank.SLAB.a[0], bank.SLAB.b[1] - bank.SLAB.a[1]), e = (t: number, k: 1 | -1) => bank.onSlab(t, k * (bank.SLAB.half + 0.82 * (bank.footOf(g, t, k) - bank.SLAB.half))), y0 = bank.slabY(g, 0)
    wall(bank.onSlab(bank.SLAB.post, -bank.SLAB.half), bank.onSlab(bank.SLAB.post, bank.SLAB.half), y0 - 1, y0 + 0.95); for (const k of [-1, 1] as const) { wall(bank.onSlab(0, k * bank.SLAB.half), e(1, k), y0 - 1, y0 + 0.2); for (let i = 0; i < 5; i++) { const t = 1 + (L - 1) * i / 5, u = 1 + (L - 1) * (i + 1) / 5; wall(e(t, k), e(u, k), Y - 2, bank.slabY(g, t) + 0.2) } }
  }
  else if (id === 'mural') { const F = mural.PTS.filter((_, i) => i % 8 === 0).map(([x, z, dx, dz]): P => [x - dz * 0.5, z + dx * 0.5]); line(F, 5); line(mural.PTS.filter((q, i) => i % 8 === 0 && q[4] > 14 && q[4] < 88).map(([x, z, dx, dz]): P => [x - dz * 3.2, z + dx * 3.2]), 0.55) }
  else if (id === 'north') { for (const p of north.lampSpots(g)) post(p, 0.09, 4.5); const D = north.DRAIN; line([[D[0] - 3.3, D[1] - 1], [D[0] + 3.3, D[1] - 1]], 1.3); for (const k of [-1, 1]) line([[805.5 + k * 2.6, D[1] - 2], [806.5 + k * 2.6, 215], [807.5 + k * 2.6, 195], [808.2 + k * 2.6, 176]], 0.6) }
  else if (id === 'jetty') {
    line(pen.TANK, 0.95, true); for (const f of pen.fenceRuns()) line(f, 1.45); for (const p of pen.LAMPS) post(p, 0.08, 4); for (const p of pen.POSTS) post(p, 0.12, 6); line([[950, 402], [958, 424], [967, 446], [973, 462]], 1.6); box(943.5, 471, 292, 3, 2.4, 2.6); box(pen.TURTLE.x, pen.TURTLE.z, pen.TURTLE.h, 2.1, 8.5, 1.1); box(926, 466.5, 104, 1.2, 3.8, 0.6); post([932.5, 401], 1.1, 3); for (const [x, z, h] of [[941, 420, 90], [943, 438, 90], [886, 420, 270], [887, 436, 270]]) box(x, z, h, 1.7, 0.6, 0.5)
    const Y = level(g), a = pen.BOAT.h * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), Q = [[-2.3, -9], [2.3, -9], [2.3, 10.4], [-2.3, 10.4]].map(([u, v]): P => [pen.BOAT.x + c * u - n * v, pen.BOAT.z + n * u + c * v]); Q.forEach((p, i) => { const q = Q[(i + 1) % 4]; s.addWall(p[0], p[1], q[0], q[1], Y - 1, Y + 3.4) })
  } else if (id === 'pier') { const S = pier.SHED, a = S.h * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), at = (u: number, v: number): P => [S.x + c * u - n * v, S.z + n * u + c * v], w = S.W / 2, l = S.L / 2; line([at(w, -l), at(w, l)], 4); for (const k of [-1, 1]) { line([at(-w, k * l), at(-1.9, k * l)], 4); line([at(1.9, k * l), at(w, k * l)], 4) } line([at(-w, -l), at(-w, l)], 0.6); post(pier.MAST, 0.3, 16); post([846, 652], 0.25, 11); line([[846, 700], [842, 712], [838, 724]], 1.1); for (let i = 0; i < 6; i++) post([838 + i * 1.1, 668 + (i % 2) * 0.7], 0.3, 0.9); box(842, 664, 0, 2.6, 1.8, 1.1) }
  void off
}
