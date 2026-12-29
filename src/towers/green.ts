// Planting that belongs to a tower: hedges in beds, bushes in tubs and pots, creepers over a parapet. A dark uneven body on the level where the
// thing appears, small leaves over it on the closest one. Street trees and hedges come from src/veg.
import { Mesher } from '../core/mesh.ts'
import { CLOSE, type K } from './facade.ts'
import { at, type Run } from './poly.ts'
import { shade } from './recipe.ts'
const r1 = (s: number) => { const v = Math.sin(s * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
/** Leaf colours of what is planted here: ixora and duranta greens, golden duranta, red alternanthera. */
export const TONES = [0x4b6b2e, 0x3f5f2b, 0x647a34, 0x6f3f3a], BLOOM = [0xc2347a, 0xd9572e, 0xe6c23a, 0xf0ece6]
const body = (k: K, col: number) => k.m.look({ tex: k.tex.lawn ?? 0, tri: true, col, rough: 0.95, age: 0 })
/** One small bent leaf cluster: two triangles that look outwards. */
function leaf(m: Mesher, x: number, y: number, z: number, nx: number, ny: number, nz: number, s: number, th: number, w: number) {
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const q = Math.hypot(nz, nx) || 1, ux = nz / q, uz = -nx / q, vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux, c = Math.cos(th), d = Math.sin(th), tx = (ux * c + vx * d) * s, ty = vy * d * s, tz = (uz * c + vz * d) * s, bx = (ny * tz - nz * ty) * w, by = (nz * tx - nx * tz) * w, bz = (nx * ty - ny * tx) * w, k = s * 0.35
  m.quad([x - tx, y - ty, z - tz], [x - bx, y - by, z - bz], [x + tx + nx * k, y + ty + ny * k, z + tz + nz * k], [x + bx, y + by, z + bz])
}
/** Leaves are many and only matter a few steps away. The closest level therefore leaves them out, and this mesher goes over the same code once more,
 *  quietly, and keeps nothing but the leaves inside one square (x0, z0, x1, z1): small pieces that come and go with the rider. */
export class Leaves extends Mesher {
  loud = false; readonly sq: readonly [number, number, number, number]
  constructor(sq: readonly [number, number, number, number]) { super(); this.sq = sq }
  has(x: number, z: number) { const q = this.sq; return x >= q[0] && x < q[2] && z >= q[1] && z < q[3] }
  /** Could anything within r of this point lie inside? */
  nears(x: number, z: number, r: number) { const q = this.sq; return x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r }
  override v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, top = 63.5) { return this.loud ? super.v(x, y, z, nx, ny, nz, u, v, top) : 0 }
  override tri(a: number, b: number, c: number) { return this.loud ? super.tri(a, b, c) : this }
}
const TINTS = [-0.24, -0.06, 0.07]
/** Hedge along a wall between a and b, from offset d0 to d1. Cross-section from the wall side over the top to the front; every ring is dented a little. */
export function hedge(k: K, R: Run, a: number, b: number, y: number, h: number, d0: number, d1: number, seed: number, tone: number, o: { step?: number; bloom?: number; leaves?: boolean } = {}) {
  const m = k.m, L = b - a, w = d1 - d0; if (L < 0.3 || w < 0.1) return; const n = Math.max(2, Math.round(L / (o.step ?? 0.55))), S = [[0.04, 0], [0, 0.6], [0.16, 0.93], [0.52, 1], [0.86, 0.92], [1, 0.58], [0.95, 0]] as const, N = [[-1, 0], [-1, 0.2], [-0.6, 0.8], [0, 1], [0.6, 0.8], [1, 0.2], [1, 0]] as const
  const top = (s: number) => h * (0.9 + 0.13 * Math.sin(s * 1.9 + seed) * Math.sin(s * 0.83 + seed * 2.1))
  if (o.leaves && k.lv === CLOSE) {
    if (!(m instanceof Leaves)) return; const mid = at(R, (a + b) / 2, d1); if (!m.nears(mid[0], mid[1], L / 2 + 1)) return; m.loud = true; const count = Math.round(L * (h * 1.1 + w) * 105)
    for (let t = 0; t < 3; t++) { m.look({ col: shade(tone, TINTS[t]), rough: 0.6, age: 0 }); for (let i = t; i < count; i += 3) { const e = seed * 3.1 + i * 1.37, s = a + 0.03 + r1(e) * (L - 0.06), f = r1(e + 0.31), H = top(s), g = f * (H * 1.05 + w), up = g > H, dd = up ? d1 - 0.05 - (g - H) / (H * 0.05 + w) * w * 0.95 : d1 - 0.03 + 0.05 * Math.sin(g / H * 3.1), yy = y + (up ? H * (0.97 + 0.05 * r1(e + 0.7)) : 0.04 + g * 0.94), [x, z, nx, nz] = at(R, s, dd), q = r1(e + 0.5) - 0.5; if (m.has(x, z)) leaf(m, x, yy, z, up ? nx * 0.3 + q : nx + q * 0.9, up ? 1 : 0.35, up ? nz * 0.3 - q : nz - q * 0.9, 0.036 + 0.034 * r1(e + 0.9), r1(e + 0.2) * 6.283, 0.55) } }
    if (o.bloom) { m.look({ col: o.bloom, rough: 0.6, age: 0 }); for (let i = 0; i < L * 13; i++) { const e = seed * 5.3 + i * 2.9, c = Math.floor(r1(Math.floor(i / 5) + seed) * L * 2) / 2, s = Math.min(b - 0.08, a + 0.08 + c + r1(e) * 0.5), f = r1(e + 0.4), [x, z, nx, nz] = at(R, s, d1 - 0.02 - f * w * 0.8); if (m.has(x, z)) leaf(m, x, y + top(s) * (f < 0.25 ? 0.8 : 1.03), z, nx * 0.5 + r1(e + 0.6) - 0.5, 1, nz * 0.5 + r1(e + 0.8) - 0.5, 0.04 + 0.025 * r1(e + 0.1), i, 0.8) } } m.loud = false; return
  }
  body(k, shade(tone, -0.12)); let q: number[] = []
  for (let i = 0; i <= n; i++) {
    const s = a + L * i / n, e = i === 0 || i === n, H = top(s) * (e ? 0.9 : 1), p: number[] = []
    for (let j = 0; j < 7; j++) { const g = e ? 0.5 + (S[j][0] - 0.5) * 0.82 : S[j][0], j1 = 0.06 * (r1(seed + i * 3.7 + j * 1.3) - 0.5), [x, z, nx, nz] = at(R, Math.max(0.01, Math.min(R.L - 0.01, s)), d0 + w * g + j1), t = N[j]; p.push(m.v(x, y + H * S[j][1] + (j > 1 && j < 5 ? j1 : 0), z, nx * t[0], t[1], nz * t[0], 0, 0)) }
    if (i) for (let j = 0; j < 6; j++) m.tri(q[j], q[j + 1], p[j + 1]).tri(q[j], p[j + 1], p[j]); q = p
    if (e) { const [x, z] = at(R, Math.max(0.01, Math.min(R.L - 0.01, s)), d0 + w / 2), g = R.segs.find(v => s <= v.s + v.L + 1e-6) ?? R.segs[0], f = i ? 1 : -1, c = m.v(x, y + H * 0.5, z, g.dx * f, 0.2, g.dz * f, 0, 0), l: number[] = []; for (let j = 0; j < 7; j++) { const [X, Z] = at(R, Math.max(0.01, Math.min(R.L - 0.01, s)), d0 + w * (0.5 + (S[j][0] - 0.5) * 0.82)); l.push(m.v(X, y + H * S[j][1], Z, g.dx * f, 0.2, g.dz * f, 0, 0)) } for (let j = 0; j < 6; j++) if (i) m.tri(c, l[j], l[j + 1]); else m.tri(c, l[j + 1], l[j]) }
  }
}
/** Round or pointed bush: a dented ball, with leaves on the closest level. */
export function bush(k: K, x: number, y: number, z: number, r: number, h: number, seed: number, tone: number, o: { n?: number; rows?: number; leaves?: number; bloom?: number; cone?: boolean } = {}) {
  const m = k.m, fat = (t: number) => o.cone ? Math.max(0.06, 1.12 - 1.05 * (t * 0.5 + 0.5)) : 1
  if (k.lv === CLOSE && o.leaves) { if (!(m instanceof Leaves) || !m.has(x, z)) return; m.loud = true; const c = [0, 1, 2].map(t => shade(tone, TINTS[t])); if (o.bloom) c.push(o.bloom); c.forEach((col, t) => { m.look({ col, rough: 0.6, age: 0 }); const b = t === 3; for (let i = t; i < o.leaves!; i += b ? 9 : 3) { const e = seed * 5.7 + i * 2.31, p = r1(e) * 6.283, v = 1 - 1.7 * r1(e + 0.17), u = Math.sqrt(Math.max(0, 1 - v * v)) * fat(v), C = Math.cos(p), D = Math.sin(p), q = 0.95 + 0.13 * r1(e + 0.4); leaf(m, x + C * u * r * q, y + h * (0.5 + 0.5 * v * q), z + D * u * r * q, C * u + r1(e + 0.5) * 0.8 - 0.4, v + 0.3, D * u + r1(e + 0.6) * 0.8 - 0.4, (b ? 0.6 : 0.8 + 0.5 * r1(e + 0.7)) * Math.min(0.062, r * 0.17), r1(e + 0.8) * 6.283, b ? 0.8 : 0.5) } }); m.loud = false; return }
  const n = o.n ?? 8, rows = o.rows ?? 4, v: number[][] = []; body(k, shade(tone, -0.12))
  for (let j = 0; j <= rows; j++) { v.push([]); for (let i = 0; i <= n; i++) { const t = -(i % n) / n * 6.2832 + seed, p = j / rows * 2.75 + 0.39, w = 0.93 + 0.13 * r1(seed + (i % n) * 2.7 + j * 1.9), Y = -Math.cos(p), u = Math.sin(p) * fat(Y), X = u * Math.cos(t), Z = u * Math.sin(t); v[j].push(m.v(x + X * r * w, y + h * (0.48 + 0.5 * Y), z + Z * r * w, Math.sin(p) * Math.cos(t), Y + (o.cone ? 0.4 : 0), Math.sin(p) * Math.sin(t), 0, 0)) } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) m.tri(v[j][i], v[j][i + 1], v[j + 1][i + 1]).tri(v[j][i], v[j + 1][i + 1], v[j + 1][i])
}
/** Creeper that hangs over a parapet: one sheet with a ragged lower edge that never repeats. `y` is the top of the parapet. */
export function drape(k: K, R: Run, a: number, b: number, y: number, up: number, drop: number, d: number, seed: number, tone: number, step = 0.6) {
  const m = k.m, n = Math.max(1, Math.round((b - a) / step)); body(k, tone); let pa = -1, pb = -1, pc = -1
  for (let i = 0; i <= n; i++) {
    const s = Math.max(0.01, Math.min(R.L - 0.01, a + (b - a) * i / n)), f = r1(Math.floor(s / 4.3) + seed) * 0.7 + 0.3 * r1(s * 1.7 + seed), low = drop * Math.max(0.06, f * f + 0.35 * r1(i * 3.3 + seed) * f), [x, z, nx, nz] = at(R, s, d + 0.05 * r1(i + seed)), [x2, z2] = at(R, s, d - 0.28)
    const A = m.v(x, y - low, z, nx, -0.1, nz, 0, 0), B = m.v(x, y + up * (0.35 + 0.65 * f), z, nx, 0.6, nz, 0, 0), C = m.v(x2, y + up * 0.8 * f, z2, 0, 1, 0, 0, 0); if (i) { m.tri(pa, A, B).tri(pa, B, pb).tri(pb, B, C).tri(pb, C, pc) } pa = A; pb = B; pc = C
  }
}
