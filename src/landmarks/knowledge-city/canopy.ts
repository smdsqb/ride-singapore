import type { Mesher, V3 } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import type { P, Piece } from './frame'
/**
 * Roof of white triangles over the walks of the court, every triangle folded to a low pyramid: two arms that meet in the middle and a piece at JPMorgan's step. Edges, heights and colour are read from the owner's aerial
 * pictures 01, 02 and 16 (facts only; +-1.5 m, the south arm's height +-2 m). guess: the last metres before the arms meet, the piece's end at JPMorgan, posts and struts (not seen), depth of the skirt at its west edge.
 */
interface Arm { a: readonly P[]; b: readonly P[]; /** cells along and across */ n: number; w: number; /** height at both ends */ y: readonly [number, number] }
const ARMS: readonly Arm[] = [
  { a: [[-76.8, 405.6], [-71.4, 414.3], [-66, 424], [-61.7, 427.5], [-47.5, 435.5]], b: [[-60.5, 399.9], [-55.5, 409.5], [-50, 416], [-43, 420.5], [-35.5, 428.5]], n: 8, w: 3, y: [35, 34.2] },
  { a: [[-104.5, 488.5], [-101.5, 481.4], [-96.9, 476], [-91.5, 467.9], [-85.3, 459.1], [-81.1, 457.5], [-76.4, 458.1], [-72.6, 454], [-47.6, 435.6]], b: [[-103.5, 490.5], [-100.7, 488.9], [-92.4, 483], [-78.2, 473.9], [-71.5, 467.9], [-65.7, 459.8], [-61.9, 454.8], [-38, 441.5]], n: 15, w: 2, y: [33, 34.1] },
  { a: [[-31, 407.5], [-20, 414.5], [-10.4, 419.1]], b: [[-17, 387], [-10, 396], [-4, 400], [10.5, 413.2]], n: 5, w: 4, y: [35, 35.2] },
]
const along = (l: readonly P[], t: number): P => { const D = l.slice(1).map((q, i) => Math.hypot(q[0] - l[i][0], q[1] - l[i][1])); let s = t * D.reduce((a, b) => a + b, 0), i = 0; while (i < D.length - 1 && s > D[i]) s -= D[i++]; const k = Math.min(1, s / D[i]); return [l[i][0] + (l[i + 1][0] - l[i][0]) * k, l[i][1] + (l[i + 1][1] - l[i][1]) * k] }
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
/** Corner i, j of an arm; the inner ones lie a little higher or lower, the way the real roof rolls. */
const node = (A: Arm, i: number, j: number): V3 => { const p = along(A.a, i / A.n), q = along(A.b, i / A.n), t = j / A.w, e = j > 0 && j < A.w ? 0.3 + (hash(i * 3.1 + j * 7.7) - 0.5) * 0.5 : (hash(i * 5.3 + j) - 0.5) * 0.3; return [p[0] + (q[0] - p[0]) * t, A.y[0] + (A.y[1] - A.y[0]) * i / A.n + e, p[1] + (q[1] - p[1]) * t] }
const tri = (m: Mesher, a: V3, b: V3, c: V3) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], V = (q: V3) => m.v(q[0], q[1], q[2], n[0], n[1], n[2], q[0], q[2]); m.tri(V(a), V(b), V(c)) }
const TONES = [0xe3e5e5, 0xdadddd, 0xebecea]
const arm = (A: Arm, k: number): Piece => (m, _, near) => {
  if (!near) { m.look({ col: 0xe3e5e5, rough: 0.5, age: 0.2 }).cap([...A.a, ...[...A.b].reverse()], (A.y[0] + A.y[1]) / 2); return }
  for (let i = 0; i < A.n; i++) for (let j = 0; j < A.w; j++) { const a = node(A, i, j), b = node(A, i, j + 1), c = node(A, i + 1, j + 1), d = node(A, i + 1, j), T: [V3, V3, V3][] = (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]
    T.forEach((t, q) => { // from above clockwise or not depends on the arm: the sign of the area says it
      const [e, f, g] = t, up = (f[2] - e[2]) * (g[0] - e[0]) - (f[0] - e[0]) * (g[2] - e[2]) > 0 ? t : [e, g, f] as [V3, V3, V3], o: V3 = [(e[0] + f[0] + g[0]) / 3, (e[1] + f[1] + g[1]) / 3 + 0.5, (e[2] + f[2] + g[2]) / 3], lo = (v: V3): V3 => [v[0], v[1] - 0.12, v[2]]
      for (let s = 0; s < 3; s++) { m.look({ col: TONES[(i * 2 + j + q + s) % 3], rough: 0.45, metal: 0.1, age: 0.2 }); tri(m, up[s], up[(s + 1) % 3], o); m.look({ col: TONES[(i + j * 2 + q + s) % 3], rough: 0.6, age: 0.1, glow: 0.05 }); tri(m, lo(up[(s + 1) % 3]), lo(up[s]), lo(o)) } }) }
  // edge all round, 12 cm, and steel tubes along the folds of the two long edges
  const E: V3[] = [...Array.from({ length: A.n }, (_, i) => node(A, i, 0)), ...Array.from({ length: A.w }, (_, j) => node(A, A.n, j)), ...Array.from({ length: A.n }, (_, i) => node(A, A.n - i, A.w)), ...Array.from({ length: A.w }, (_, j) => node(A, 0, A.w - j))]
  m.look({ col: 0xc9cccc, rough: 0.5, metal: 0.2 }); E.forEach((a, i) => m.bar([a[0], a[1] - 0.06, a[2]], [E[(i + 1) % E.length][0], E[(i + 1) % E.length][1] - 0.06, E[(i + 1) % E.length][2]], 0.09, 0.09, 4))
  if (k === 2) for (let j = 0; j < A.w; j++) { const a = node(A, 0, j), b = node(A, 0, j + 1), c: V3 = [(a[0] + b[0]) / 2 - 0.5, (a[1] + b[1]) / 2 - 2.4, (a[2] + b[2]) / 2 - 0.3]; m.look({ col: TONES[j % 3], rough: 0.5, age: 0.2 }); tri(m, a, c, b); tri(m, b, c, a) }
}
/** Posts: slim white steel, each with four struts to the corners round it. */
const AT = ARMS.flatMap((A, k) => { const o: { p: V3; to: V3[] }[] = []; for (let i = 1; i < A.n; i += 2) { const j = A.w === 2 ? 1 : i % 4 === 1 ? 1 : A.w - 1; if (k === 2 && i > 3) continue; o.push({ p: node(A, i, j), to: [node(A, i - 1, j), node(A, i + 1, j), node(A, i, j - 1), node(A, i, j + 1)] }) } return o })
export const CANOPY_POSTS: readonly P[] = AT.map(q => [q.p[0], q.p[2]])
const posts: Piece = (m, ctx, near) => { if (!near) return; m.look({ col: 0xdfe1df, rough: 0.45, metal: 0.25, age: 0.15 }); for (const { p, to } of AT) { const g = ctx.ground.base(p[0], p[2]), y = p[1] - 2.3; m.bar([p[0], g - 0.5, p[2]], [p[0], p[1] - 0.2, p[2]], 0.15, 0.12, 8); for (const t of to) m.bar([p[0], y, p[2]], [p[0] + (t[0] - p[0]) * 0.55, p[1] - 0.15 + (t[1] - p[1]) * 0.55, p[2] + (t[2] - p[2]) * 0.55], 0.06, 0.05, 5) } }
export const canopy: readonly Piece[] = [...ARMS.map(arm), posts]
/** Under it hang violet lamps (one user panorama at night). guess: places and strength. */
export const CANOPY_LAMPS: readonly { p: P; y: number }[] = ARMS.slice(0, 2).flatMap(A => Array.from({ length: Math.floor(A.n / 2) }, (_, i) => { const a = node(A, i * 2 + 1, 0), b = node(A, i * 2 + 1, A.w); return { p: [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2] as P, y: Math.min(a[1], b[1]) - 0.6 } }))
