// Solar roofs over the car park of TCS, as in the owner's aerial picture 19: a long one with a pale gap between two tables, and two short ones at its south end. Their ground is flat grey, cars stand below.
// Plan: the long one lies between the two mapped lanes of the car park, the short ones on the two raster outlines (vbd27e91350, v56b1c0e258); all three agree within 6 m with the picture (camera solved on nine corners).
// guess: heights (4.6 m of room at the uphill side), tilt, posts and beams; the owner's picture shows the roofs only from above.
import { TEX } from '../../core/texindex'
import type { Mesher } from '../../core/mesh'
import { spot } from '../mindspace/kit'
import { G, mat, on, type Draw, type P } from './site'
/** South edge from west to east, depth to the north, gap of the tables as a share of the width (0: none). */
export interface Solar { A: P; B: P; deep: number; gap: number; frames: number }
export const ROOFS: readonly Solar[] = [
  { A: [-519, -524], B: [-495.5, -524], deep: 93, gap: 0.4, frames: 12 },
  { A: [-553.5, -495.5], B: [-501.2, -492.8], deep: 11.6, gap: 0, frames: 8 },
  { A: [-525.9, -472.7], B: [-501.9, -471.3], deep: 11.6, gap: 0, frames: 4 }]
const long = (o: Solar) => o.gap > 0
export const ringOf = (o: Solar): P[] => { const L = Math.hypot(o.B[0] - o.A[0], o.B[1] - o.A[1]); return [o.A, o.B, spot(o.A, o.B, L, -o.deep), spot(o.A, o.B, 0, -o.deep)] }
/** Posts in wall coordinates (x along the south edge, z out of it). */
export function posts(o: Solar): P[] { const L = Math.hypot(o.B[0] - o.A[0], o.B[1] - o.A[1]), r: P[] = [], n = o.frames; for (let i = 0; i <= n; i++) if (long(o)) for (const t of [0.12, 0.5, 0.88]) r.push([L * t, -1.5 - (o.deep - 3) * i / n]); else for (const t of [0.22, 0.78]) r.push([1.2 + (L - 2.4) * i / n, -o.deep * t]); return r }
const one = (o: Solar): Draw => (m, ctx, near) => {
  const g = G(ctx), R = ringOf(o), hi = Math.max(...R.map(p => g(...p))) + 4.6
  on(m, o.A, o.B, L => {
    // the roof leans to the west (long one) or to the south (short ones)
    const D = o.deep, W = long(o) ? L : D, rise = W * 0.05, at = (s: number, e: number, dy = 0): [number, number, number] => long(o) ? [s, hi + rise * s / W + dy, e] : [e, hi + rise * s / W + dy, -s]
    const strip = (s0: number, s1: number, dy: number, up: boolean) => { const q = long(o) ? [at(s0, 0, dy), at(s1, 0, dy), at(s1, -D, dy), at(s0, -D, dy)] : [at(s0, 0, dy), at(s0, L, dy), at(s1, L, dy), at(s1, 0, dy)]; if (up) m.quad(q[0], q[1], q[2], q[3]); else m.quad(q[3], q[2], q[1], q[0]) }
    const dark = () => m.look({ col: 0x4b5156, rough: 0.4, metal: 0.15, age: 0.5 }), pale = () => m.look({ col: 0xa7abab, rough: 0.6, metal: 0.3, age: 0.4 })
    if (!near) { dark(); strip(0, W, 0, true); return }
    const n = Math.max(3, Math.round(W / 2.1)), p = W / n, k = long(o) ? Math.round(n * o.gap) : -1; for (let i = 0; i < n; i++) { const c = i === k ? 0.75 : 0.06; dark(); strip(i * p + (i ? c : 0), (i + 1) * p, 0, true); if (i) { pale(); strip(i * p, i * p + c, 0, true) } }
    m.look({ col: 0x6d7275, rough: 0.8 }); strip(0, W, -0.05, false)
    // edge rail all round, then posts, beams across, purlins along
    m.look(mat(true, TEX.galvanised, 0x9aa1a4, { rough: 0.5, metal: 0.5 })); const c = [at(0, 0), at(W, 0), at(W, long(o) ? -D : L), at(0, long(o) ? -D : L)]; for (let i = 0; i < 4; i++) m.bar([c[i][0], c[i][1] - 0.09, c[i][2]], [c[(i + 1) % 4][0], c[(i + 1) % 4][1] - 0.09, c[(i + 1) % 4][2]], 0.05, 0.05, 4)
    const Y = (x: number, z: number) => hi + rise * (long(o) ? x : -z) / W, P = posts(o); for (const [x, z] of P) { const w = spot(o.A, o.B, x, z), y = g(w[0], w[1]); m.box(x, y - 0.4, z, 0.22, Y(x, z) - y + 0.15, 0.22, 'tb') }
    const a = long(o) ? 3 : 2; for (let i = 0; i < P.length; i += a) { const z = P[i][1], x = P[i][0], q0 = long(o) ? at(0.2, z, -0.26) : at(0.2, x, -0.26), q1 = long(o) ? at(W - 0.2, z, -0.26) : at(W - 0.2, x, -0.26); m.bar(q0, q1, 0.09, 0.09, 4) }
  })
}
export const solarDraw: readonly (readonly [string, Draw])[] = ROOFS.map((o, i) => [`solar roof ${i + 1}`, one(o)] as const)
