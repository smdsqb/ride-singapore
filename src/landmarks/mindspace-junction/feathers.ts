import { BUCKET, PATTERN, type Mesher, type V3 } from '../../core/mesh'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { COL, ground, N, world, type Part } from './site'
/**
 * Six silver feathers on the N island: tall pointed leaves with a midrib and open slanting slats, each on a thin curved stem, leaning outwards like an opening bud.
 * Heights of the tips above the road 15, 15, 13, 13 m (measured +-1.5, dossier section 8), the two behind lower. Width 2.5 m estimated. guess: which feather has which height, the exact lean.
 */
const F = [{ a: 15, top: 15, w: 2.6 }, { a: 75, top: 11.6, w: 2.2 }, { a: 135, top: 13, w: 2.4 }, { a: 195, top: 15, w: 2.6 }, { a: 255, top: 13, w: 2.4 }, { a: 315, top: 11.2, w: 2.2 }] as const
const C = { x: -281.5, z: -428.9 }, FOOT = 1.95
type Leaf = typeof F[number]
/** Place on a feather: t 0 at the foot .. 1 at the tip, u -1..1 across. The blade starts at t = 0.16. */
const frame = (f: Leaf, y0: number) => {
  const H = f.top - FOOT, a = f.a * Math.PI / 180, s = Math.sin(a), c = -Math.cos(a), r = (t: number) => 2.3 + 0.55 * Math.sin(t * Math.PI * 0.75) + 2.1 * t ** 2.4, half = (t: number) => { const q = Math.max(0, (t - 0.16) / 0.84); return f.w / 2 * Math.min(1, (q / 0.34) ** 0.62) * (q > 0.34 ? Math.max(0, 1 - ((q - 0.34) / 0.66) ** 1.75) : 1) }
  return { half, p: (t: number, u: number, o = 0): V3 => { const w = half(t) * u, k = r(t) + o - 0.3 * u * u * half(t); return [C.x + s * k - c * w, y0 + FOOT + H * t, C.z + c * k + s * w] }, n: [s, 0.12, c] as const, H }
}
const blade = (m: Mesher, f: Leaf, y0: number, N: number) => {
  const q = frame(f, y0), rows = Array.from({ length: N + 1 }, (_, i) => 0.16 + 0.84 * (i / N)); let last: number[] = []
  for (const t of rows) { const w = q.half(t), s = t * q.H, id = [-1, 0, 1].map(u => { const p = q.p(t, u); return m.v(p[0], p[1], p[2], q.n[0] + u * 0.3 * q.n[2], q.n[1], q.n[2] - u * 0.3 * q.n[0], 4 + s * 0.82 - Math.abs(u) * w * 0.57, w * u + 2) }); if (last.length) for (const k of [0, 1]) m.tri(last[k], last[k + 1], id[k + 1]).tri(last[k], id[k + 1], id[k]); last = id }
}
export const feathers: Part = (m, ctx, y) => {
  world(m, y); const y0 = ground(ctx)(N.x, N.z)
  for (const f of F) { const q = frame(f, y0), n = 10
    m.look({ tex: PATTERN.bars, pitch: 0.17, fill: 0.56, col: 0xb4babf, rough: 0.35, metal: 0.55, age: 0.2 }, BUCKET.CUT); blade(m, f, y0, 12)
    m.look({ col: COL.steel, rough: 0.32, metal: 0.6, age: 0.2 }); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, w = (t: number) => 0.11 * (1 - t) + 0.02; m.bar(q.p(a, 0), q.p(b, 0), w(a), w(b), 6) }
    for (const u of [-1, 1]) for (let i = 0; i < 9; i++) { const a = 0.16 + 0.84 * i / 9, b = 0.16 + 0.84 * (i + 1) / 9; m.bar(q.p(a, u), q.p(b, u), 0.035, 0.035, 3) }
    const p = q.p(0, 0); m.look({ col: 0x6d7174, rough: 0.5, metal: 0.4 }).lathe(p[0], p[1] - 0.05, p[2], [[0.3, 0], [0.3, 0.08], [0.12, 0.1]], 8)
  } m.pop()
}
export const farFeathers = (m: Mesher, ctx: Ctx, y: number) => { world(m, y); const y0 = ground(ctx)(N.x, N.z); m.look({ tex: PATTERN.bars, pitch: 0.17, fill: 0.7, col: 0xb4babf, rough: 0.4, metal: 0.4 }, BUCKET.CUT); for (const f of F) blade(m, f, y0, 4); m.pop() }
export const featherSolids = (s: Solids, ctx: Ctx) => { const y0 = ground(ctx)(N.x, N.z); for (const f of F) { const p = frame(f, y0).p(0, 0); s.addCircle(p[0], p[2], 0.3, y0, y0 + 6) } }
