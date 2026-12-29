// Planting of the plot. Trees, hedges and beds are real plants: `plantList` places them, clear.mjs writes them to data/dossier/clear/ikea.json, the plants
// bake sets them. Small round-crowned trees in the raised bed of the garden wall, 7.45 m apart and about 2 m high (photos 435, 437, 440: eleven of them
// placed by ray), hedge with yellow flowers by the gate (photo 433), dense bank to the junction (ikea.jpg). Species are guesses by shape. Only the shoots that hang over the wall are drawn here.
import type { Mesher } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { EDGE, runs } from './edge'
import { W, ground, local, rnd, type G, type P, type Piece } from './frame'
const GREEN = [0x73903f, 0x587634, 0x3f5b27]
/** One small bent leaf cluster: two triangles that look outwards. */
function leaf(m: Mesher, x: number, y: number, z: number, nx: number, ny: number, nz: number, s: number, th: number, w = 0.55) {
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const q = Math.hypot(nz, nx) || 1, ux = nz / q, uz = -nx / q, vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux, c = Math.cos(th), d = Math.sin(th), tx = (ux * c + vx * d) * s, ty = vy * d * s, tz = (uz * c + vz * d) * s, bx = (ny * tz - nz * ty) * w, by = (nz * tx - nx * tz) * w, bz = (nx * ty - ny * tx) * w, k = s * 0.35
  m.quad([x - tx, y - ty, z - tz], [x - bx, y - by, z - bz], [x + tx + nx * k, y + ty + ny * k, z + tz + nz * k], [x + bx, y + by, z + bz])
}
/** Line of the garden wall at s. */
export const lineN = (s: number) => { const p = EDGE[2].p; for (let i = 1; i < p.length; i++) if (s <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (s - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[p.length - 1][1] }
/** Top of the garden wall and of the bed behind it. */
export const bedY = (g: G, s: number) => { const r = EDGE[2], a = r.p[0][0], b = r.p[r.p.length - 1][0]; return g(s, lineN(s)) + r.h[0] + (r.h[1] - r.h[0]) * (s - a) / (b - a) }
/** Small trees in the bed, crown 2.3 m wide. */
const TREES = Array.from({ length: 18 }, (_, i): P => { const s = 15 + 7.45 * i; return [s, lineN(s) - 0.95] })
/** Two in the yard behind the gate (photo 431). guess: how far they stand from the wall. */
export const YARD_TREES: readonly P[] = [[-47.4, 16.7], [-42, 17.2]]
const along = (i: number, step: number, inside: number): { p: P[]; h: number[] } => { const p: P[] = [], h: number[] = []; runs(EDGE[i], step, (a, b, ha) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (L < 0.9 * Math.min(step, 2)) return; p.push([a[0] + (b[1] - a[1]) / L * inside, a[1] - (b[0] - a[0]) / L * inside]); h.push(ha) }); return { p, h } }
const BANKS = [3, 4].map(i => along(i, 1.5, 1.3)); export const BACKS: P[][] = [3, 4].map(i => along(i, 12, 2.2).p)
export interface Planted { kind: string; x: number; z: number; h: number; /** metres above the bare ground */ lift: number; heading: number }
export function plantList(ctx: Ctx): Planted[] {
  const g = ground(ctx), out: Planted[] = [], put = (kind: string, s: number, n: number, h: number, foot: number) => { const [x, z] = W(s, n), r = (v: number) => Math.round(v * 100) / 100; out.push({ kind, x: r(x), z: r(z), h: r(h), lift: r(Math.max(0, foot - g(s, n))), heading: Math.round(rnd(s * 3.7 + n) * 359) }) }
  const bed = (kind: string, s: number, inside: number, h: number) => put(kind, s, lineN(s) - inside, h, bedY(g, s) - 0.1)
  TREES.forEach(([s, n], i) => put('frangipani', s, n, 1.9 + 0.35 * rnd(i * 3.1), bedY(g, s) - 0.1))
  YARD_TREES.forEach(([s, n], i) => put('pongamia', s, n, 3.7 + 0.5 * i, g(s, n))); bed('prosopis', -11.6, 0.9, 4) // the one that leans over the wall (photo 433)
  for (const s of [-6.5, 0.5, 7.5]) bed('oleander', s, 0.95, 1.25); put('oleander', -43.5, 20.3, 1.2, g(-43.5, 20.3))
  for (let s = -49.8, i = 0; s < -13; s += 0.92, i++) bed('tecoma', s, 0.95 + 0.25 * rnd(i * 1.7), 1.35 + 0.4 * rnd(i * 2.9))
  BANKS.forEach((b, k) => b.p.forEach(([s, n], i) => put('conocarpus', s, n, b.h[i] + 2 + 0.9 * rnd(i * 1.3 + k), g(s, n))))
  // golden plants thick between s 20 and 62, thinner elsewhere (photos 437, 440)
  for (let s = -8, i = 0; s < 147; i++) { const thick = s > 20 && s < 62; if (Math.abs(s - 101.4) > 0.9) bed('duranta', s, 0.5 + 0.7 * rnd(i * 1.9), 0.42 + 0.24 * rnd(i * 2.3)); s += (thick ? 0.75 : 1.35) + 0.4 * rnd(i * 5.3) }
  bed('castor', 101.4, 0.6, 1.7)
  return out.filter((p, i) => p.kind !== 'duranta' || !out.some((q, j) => i !== j && (q.kind !== 'duranta' || j < i) && Math.hypot(p.x - q.x, p.z - q.z) < 0.4))
}
/** Shoots that hang over the wall at s 58 and 98 (photos 437, 440): thin stems over the cope, small leaves on both sides of them. */
export const creepers: Piece = (m, ctx, y) => local(m, y, () => { const g = ground(ctx); for (const c of [58, 59.2, 60.4, 98.2, 99.8]) for (let k = 0; k < 6; k++) { const r = (q: number) => rnd(c * 3.1 + k * 7.7 + q), len = 0.35 + 0.6 * r(1), s0 = c + (k - 2.5) * 0.2 + 0.1 * r(2), sway = 0.3 * (r(3) - 0.5), top = bedY(g, s0), n = lineN(s0)
  const at = (t: number): [number, number, number] => t < 0.3 ? [s0, top - 0.06 + 0.12 * Math.sin(t / 0.3 * 2.2), n - 0.25 + t * 1.45] : [s0 + sway * (t - 0.3), top + 0.03 - (t - 0.3) / 0.7 * len, n + 0.185 + 0.02 * Math.sin(t * 9 + k)]
  m.look({ col: 0x5b5a34, rough: 0.8, age: 0.1 }); for (let i = 0; i < 5; i++) m.bar(at(i / 5), at((i + 1) / 5), 0.006, 0.005, 3)
  for (let i = 0; i < 17; i++) { const t = 0.08 + i * 0.054, [x, v, z] = at(t), e = i & 1 ? 1 : -1; m.look({ col: GREEN[(i + k) % 3], rough: 0.55, age: 0 }); leaf(m, x + e * 0.045, v - 0.01, z + 0.02, e * 0.35, 0.45 + 0.3 * r(i + 4), 0.8, 0.05 + 0.018 * r(i + 9), e * (0.5 + 0.7 * r(i + 14)), 0.6) } } })
