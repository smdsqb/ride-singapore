import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { hedge } from '../inorbit/green'
import { UNDERFOOT, type P, type Piece } from './frame'
import { blob } from './front'
/**
 * Green between the rear blocks: lawns with a paved walk and a stone edge, trees and hedges on them, a paved yard before the new block. The owner's picture 26 shows beds, lawn and trees on this ground;
 * guess: outlines, places and kinds. They keep off the mapped service roads: a cell that touches one is left out. Drawn from this half of the campus, because the rear half has no triangles left.
 */
interface Lawn { c: P; L: number; w: number; /** 1 = along NW-SE, as BEDS in ../knowledge-city-west/site.ts */ dir: 0 | 1; trees: readonly P[]; lawn: boolean }
export const GREENS: readonly Lawn[] = [
  { c: [-262, 352], L: 48, w: 21, dir: 1, trees: [[-18, 4], [-11, -4], [-4, 3.4], [4, -3.6], [11, 4], [18, -3]], lawn: true },
  { c: [-243.8, 406.8], L: 42, w: 15, dir: 1, trees: [[-14, 1], [-5, -1.6], [5, 1.4], [14, -1]], lawn: true },
  { c: [-283, 374], L: 42, w: 24, dir: 1, trees: [], lawn: false },
]
const CELL = 3, frame = (q: Lawn) => { const u: P = q.dir ? [0.762, 0.648] : [0.648, -0.762]; return (a: number, b: number): P => [q.c[0] + u[0] * a - u[1] * b, q.c[1] + u[1] * a + u[0] * b] }
/** Paved plot or plaza, where nothing drives. */
const free = (ctx: Ctx, x: number, z: number) => { const s = (ctx.ground.at(x, z, ctx.ground.base(x, z) + 0.3) as unknown as { surface: number }).surface; return s === 13 || s === 14 }
const bed = (q: Lawn): Piece => (m, ctx) => {
  const f = frame(q), U = UNDERFOOT(ctx), n = Math.round(q.L / CELL), k = Math.round(q.w / CELL), at = (i: number, j: number) => f((i / n - 0.5) * q.L, (j / k - 0.5) * q.w), ok = (i: number, j: number) => i >= 0 && j >= 0 && i < n && j < k && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => { const p = at(i + a, j + b); return free(ctx, p[0], p[1]) })
  const inner = (i: number, j: number) => q.lawn && i > 0 && j > 0 && i < n - 1 && j < k - 1 && ok(i, j)
  for (const grass of [false, true]) { if (grass) m.look({ tex: TEX.lawn, tri: true, col: 0x5f7f3a, rough: 0.95, age: 0 }); else m.look({ tex: TEX.paver_zigzag, col: 0xa89d90, rough: 0.9, age: 0.5 })
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { if (!ok(i, j) || inner(i, j) !== grass) continue; const v = (a: number, b: number): [number, number, number] => { const p = at(a, b); return [p[0], U(p[0], p[1]) + (grass ? 0.09 : 0.015), p[1]] }; m.quad(v(i, j + 1), v(i + 1, j + 1), v(i + 1, j), v(i, j), i * CELL, j * CELL, (i + 1) * CELL, (j + 1) * CELL) } }
  m.look({ tex: TEX.granite_clad, col: 0xb1aea6, rough: 0.6 }) // stone edge between grass and walk
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) if (inner(i, j)) for (const [a, b, c, d, o, r] of [[0, 0, 1, 0, 0, -1], [1, 0, 1, 1, 1, 0], [1, 1, 0, 1, 0, 1], [0, 1, 0, 0, -1, 0]]) { if (inner(i + o, j + r)) continue
    const p = at(i + a, j + b), e = at(i + c, j + d), L = Math.hypot(e[0] - p[0], e[1] - p[1]), ya = U(p[0], p[1]), yb = U(e[0], e[1]), nx = (e[1] - p[1]) / L * 0.09, nz = -(e[0] - p[0]) / L * 0.09, v = (t: P, y: number, s: number): [number, number, number] => [t[0] + nx * s, y, t[1] + nz * s]
    m.quad(v(e, yb - 0.2, 1), v(p, ya - 0.2, 1), v(p, ya + 0.14, 1), v(e, yb + 0.14, 1)).quad(v(p, ya - 0.2, -1), v(e, yb - 0.2, -1), v(e, yb + 0.14, -1), v(p, ya + 0.14, -1)).quad(v(p, ya + 0.14, -1), v(e, yb + 0.14, -1), v(e, yb + 0.14, 1), v(p, ya + 0.14, 1)) }
}
/** Small trees of a campus: stem, two forks and a crown of three uneven clumps; a clipped hedge along the back of the lawn. */
const plants = (q: Lawn): Piece => (m: Mesher, ctx) => {
  const f = frame(q), g = (x: number, z: number) => ctx.ground.base(x, z)
  q.trees.forEach(([a, b], i) => { const [x, z] = f(a, b); if (!free(ctx, x, z)) return; const y = g(x, z), h = 4.6 + (i * 7 % 4) * 0.45, t = i * 2.1; m.look({ tex: TEX.bark_palm, col: 0x8a7a66, rough: 0.95 }).bar([x, y - 0.2, z], [x + 0.1, y + h * 0.48, z], 0.13, 0.09, 6); for (const s of [0, 2.6]) m.bar([x + 0.1, y + h * 0.42, z], [x + Math.cos(t + s) * 0.9, y + h * 0.7, z + Math.sin(t + s) * 0.9], 0.07, 0.04, 4)
    for (const [d, up, r, c] of [[0, 0.52, 1.75, 0x55752f], [1.05, 0.4, 1.3, 0x4a692b], [-1, 0.44, 1.2, 0x64843a]]) { m.look({ tex: TEX.leaf_litter, tri: true, col: c, rough: 0.85, age: 0 }); blob(m, x + Math.cos(t) * d, y + h * up, z + Math.sin(t) * d, r, r * 1.45, i * 3 + r * 10, 8, 0.24) } })
  const e = q.w / 2 - CELL - 0.55; let run: P[] = []; const put = () => { if (run.length > 1) hedge(m, g, run[0], run[run.length - 1], 0.85, 0.7, 0x4d7030); run = [] }
  for (let a = CELL + 1 - q.L / 2; a <= q.L / 2 - CELL - 1; a += 1) { const p = f(a, e); if (free(ctx, p[0], p[1])) run.push(p); else put() } put()
}
export const greens: readonly Piece[] = [...GREENS.map(bed), ...GREENS.filter(q => q.lawn).map(plants)]
