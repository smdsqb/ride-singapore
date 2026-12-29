import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { blooms, bush, closeUp, lawn, tuft } from './leaves'
import { ground, rnd, world, type Part } from './site'
/**
 * The brown bear of folded steel plates N of the flyover, on a grass mound: leans towards the flyover with both arms stretched, head thrown back, snout to the N.
 * Side outline taken point by point from the photo hyderabad_motorcycle_traffic (seen from the E), widths from raidurg_metro_station (seen from the N), 188 px = 1 m; outline corrected for the stretch of the photo towards its edge (27 degrees off the middle) and the solved distance of 42.6 m. Place and height: dossier.
 */
export const BEAR = { x: -628, z: -196, foot: 38.95 } as const, MOUNDS = [{ x: -628, z: -196, r: 6.6, top: 38.85, a: 1.12 }, { x: -611.4, z: -186.6, r: 7, top: 38.3, a: 1 }] as const
const LIGHT = 0x9c7664, MID = 0x7b5647, DARK = 0x35231f, BLACK = 0x1d1917
/** e to the E, u to the N, v up from the feet. */
const P = (e: number, u: number, v: number): V3 => [BEAR.x + e, BEAR.foot + v, BEAR.z - u]
type Ring = readonly [v: number, back: number, front: number, half: number, e?: number, slope?: number]
/** Six-cornered hull through the rings, flat plates; the plates that look N are dark. */
const hull = (m: Mesher, r: readonly Ring[], shut = 3) => {
  const c = r.map(([v, b, f, h, e = 0, s = 0]): V3[] => [P(e + h * 0.5, f, v), P(e + h, (b + f) / 2, v + s / 2), P(e + h * 0.55, b, v + s), P(e - h * 0.55, b, v + s), P(e - h, (b + f) / 2, v + s / 2), P(e - h * 0.5, f, v)])
  for (let k = 0; k < 6; k++) { for (let i = 0; i + 1 < r.length; i++) { const n = (k + 1) % 6, tone = k === 5 ? DARK : k === 0 || k === 4 ? (i + k) % 3 ? MID : LIGHT : (i + k) % 3 ? LIGHT : MID; m.look({ col: tone, rough: 0.6, age: 0.2 }); m.quad(c[i][n], c[i][k], c[i + 1][k], c[i + 1][n]) } }
  const cap = (q: V3[], up: boolean) => { m.look({ col: MID, rough: 0.6 }); const [a, b, d, e, f, g] = q; if (up) { m.quad(g, f, b, a); m.quad(f, e, d, b) } else { m.quad(a, b, f, g); m.quad(b, d, e, f) } }
  if (shut & 1) cap(c[0], false); if (shut & 2) cap(c[c.length - 1], true)
}
/** A limb: one closed skin of flat plates through all its joints [e, u, v, radius]; `tones` run round it. */
export const limb = (m: Mesher, tones: readonly number[], pts: readonly (readonly [number, number, number, number])[], N = 6, put: (e: number, u: number, v: number) => V3 = P) => {
  const c = pts.map(p => put(p[0], p[1], p[2])), sb = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l] }, cr = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  let e: V3 = [0, 0, 0]; const rows = c.map((p, i) => { const d = nm(sb(c[Math.min(c.length - 1, i + 1)], c[Math.max(0, i - 1)])); if (!i) e = nm(cr(d, Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); else { const k = e[0] * d[0] + e[1] * d[1] + e[2] * d[2]; e = nm([e[0] - d[0] * k, e[1] - d[1] * k, e[2] - d[2] * k]) } const f = cr(d, e), r = pts[i][3]; return Array.from({ length: N }, (_, k): V3 => { const a = (k + 0.5) / N * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r; return [p[0] + e[0] * x + f[0] * y, p[1] + e[1] * x + f[1] * y, p[2] + e[2] * x + f[2] * y] }) })
  for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < N; k++) { const n = (k + 1) % N; m.look({ col: tones[(i + k) % tones.length], rough: 0.6, age: 0.2 }); m.quad(rows[i][k], rows[i][n], rows[i + 1][n], rows[i + 1][k]) }
  for (const [q, up] of [[rows[0], false], [rows[rows.length - 1], true]] as const) for (let k = 1; k + 1 < N; k += 2) { const a = q[0], b = q[k], d = q[k + 1], g = q[Math.min(N - 1, k + 2)]; if (up) m.quad(a, b, d, g); else m.quad(g, d, b, a) }
}
export const bear: Part = (m, _c, y) => {
  world(m, y)
  hull(m, [[1.35, -1.05, 0, 0.6], [1.86, -1.17, -0.06, 0.64], [2.39, -1.55, -0.5, 0.59], [2.87, -1.82, -0.72, 0.56], [3.4, -1.95, -0.83, 0.6], [3.99, -1.55, -0.68, 0.54], [4.6, -1.15, -0.56, 0.34]])
  hull(m, [[-0.4, 0.08, 0.42, 0.19, 0.36], [0.15, -0.14, 0.24, 0.21, 0.36], [0.72, -0.56, -0.08, 0.26, 0.35], [1.25, -0.98, -0.2, 0.3, 0.34], [1.6, -1.12, -0.2, 0.3, 0.33]]); hull(m, [[-0.4, 0.32, 0.66, 0.19, -0.36], [0.15, 0.14, 0.52, 0.21, -0.36], [0.88, -0.34, 0.28, 0.27, -0.36], [1.6, -0.95, 0.02, 0.3, -0.33]])
  // head: rings along the neck axis, then the snout
  hull(m, [[4.38, -1.18, -0.64, 0.31], [4.85, -1.24, -0.28, 0.42], [5.25, -1.22, -0.22, 0.44], [5.52, -1.05, -0.36, 0.33], [5.66, -0.95, -0.6, 0.18]], 2)
  m.look({ col: BLACK, rough: 0.55 }); { const a: V3[] = [P(0.19, -0.5, 4.74), P(0.27, -0.46, 5.36), P(-0.27, -0.46, 5.36), P(-0.19, -0.5, 4.74)], b: V3[] = [P(0.17, -0.02, 4.86), P(0.17, -0.06, 5.22), P(-0.15, -0.06, 5.22), P(-0.15, -0.02, 4.86)], t: V3[] = [P(0.1, 0.22, 5.14), P(0.08, 0.26, 5.27), P(-0.02, 0.26, 5.27), P(-0.04, 0.22, 5.14)]; for (const [p, q] of [[a, b], [b, t]]) for (let i = 0; i < 4; i++) { const n = (i + 1) % 4; m.quad(p[n], p[i], q[i], q[n]) } m.quad(t[3], t[2], t[1], t[0]) }
  for (const e of [-0.3, 0.3]) { m.look({ col: MID, rough: 0.6 }).bar(P(e, -0.84, 5.44), P(e * 1.1, -0.9, 5.7), 0.15, 0.06, 5, true) }
  limb(m, [LIGHT, MID, LIGHT, 0x8b6656], [[0.17, -0.95, 4.52, 0.17], [0.34, -1.24, 4.22, 0.38], [0.44, -1.62, 3.82, 0.34], [0.48, -2.05, 3.47, 0.23], [0.48, -2.45, 3.43, 0.17], [0.46, -2.82, 3.58, 0.11]]); limb(m, [BLACK, 0x2a2320], [[0.46, -2.76, 3.5, 0.12], [0.46, -2.95, 3.68, 0.18], [0.46, -3, 3.95, 0.12]])
  limb(m, [BLACK, 0x2a2320], [[-0.2, -1.4, 3.4, 0.26], [-0.42, -1.7, 3.26, 0.26], [-0.46, -2.22, 3.02, 0.19], [-0.48, -2.56, 2.84, 0.14], [-0.48, -2.86, 2.48, 0.14]])
  limb(m, [LIGHT, MID, LIGHT], [[0.3, -0.75, 2.3, 0.24], [0.42, -0.2, 2.14, 0.19], [0.47, 0.18, 1.7, 0.17], [0.5, 0.5, 1.2, 0.16], [0.5, 0.7, 0.6, 0.14], [0.5, 0.78, -0.3, 0.12]]); m.look({ col: 0x0f0c0b, rough: 0.9 }); m.quad(P(0.14, 0.2, 0.2), P(-0.16, 0.22, 0.2), P(-0.12, -0.05, 1.5), P(0.12, -0.05, 1.5)); m.pop()
}
/** Height of a mound above its foot: round top, straight flanks, a foot that runs out into the lawn. */
const rise = (e: number) => e >= 1 ? 0 : 0.5 + 0.5 * Math.cos(Math.PI * e ** 1.12)
const lump = (A: number, e: number, k: number) => 1 + (0.035 * Math.sin(3 * A + k * 2) + 0.025 * Math.sin(5 * A + 1 + k)) * e
/** Point of a mound: share of the radius and compass angle in radians. */
const onMound = (q: typeof MOUNDS[number], k: number, y0: number, g: (x: number, z: number) => number, e: number, A: number): V3 => { const w = lump(A, e, k), x = q.x + q.r * q.a * e * w * Math.sin(A), z = q.z - q.r * e * w * Math.cos(A), t = rise(e); return [x, (y0 + (q.top - y0) * t) * Math.min(1, t * 8 + 0.0) + (g(x, z) - 0.06) * (1 - Math.min(1, t * 8)), z] }
/** Lawn colour: fresh green, dry brown on the NW flank of the bear's mound (photo raidurg_metro_station), patches everywhere. */
const turf = (k: number, e: number, A: number) => {
  const sm = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t) }, d = A * 180 / Math.PI, dry = Math.max(k ? 0 : sm(196, 232, d) * (1 - sm(312, 344, d)) * sm(0.28, 0.5, e), 0.55 * sm(0.72, 1, e), 0.35 * Math.max(0, Math.sin(A * 7 + e * 9 + k))), mix = (a: number, b: number) => [16, 8, 0].reduce((o, s) => o | Math.round((a >> s & 255) * (1 - dry) + (b >> s & 255) * dry) << s, 0)
  return mix(0x758a3e, 0x93804e)
}
/** Two grass mounds, under the bear and behind the flower. */
export const mounds: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), n = 22, E = [0, 0.2, 0.38, 0.56, 0.72, 0.86, 1]
  for (const [k, q] of MOUNDS.entries()) { const y0 = g(q.x, q.z), id = E.map(e => Array.from({ length: n + 1 }, (_, i) => { const A = (i % n) / n * 6.2832, p = onMound(q, k, y0, g, e, A), h = 0.03, sl = (rise(Math.max(0, e - h)) - rise(e + h)) * (q.top - y0) / (2 * h * q.r), l = Math.hypot(1, sl); m.look({ tex: TEX.lawn, col: turf(k, e, A), rough: 0.95, age: 0 }); return m.v(p[0], p[1], p[2], sl * Math.sin(A) / l, 1 / l, -sl * Math.cos(A) / l, p[0], p[2]) }))
    for (let j = 0; j + 1 < E.length; j++) for (let i = 0; i < n; i++) { { m.tri(id[j][i], id[j + 1][i + 1], id[j + 1][i]); if (j) m.tri(id[j][i], id[j][i + 1], id[j + 1][i + 1]) } } }
  m.pop()
}
/** Blades of grass on the mounds, thicker at the foot, where the mound meets the flat lawn. */
export const turfs = (k: number): Part => (m, ctx, y) => { world(m, y); const g = ground(ctx), q = MOUNDS[k], y0 = g(q.x, q.z), at = (i: number) => [i % 4 ? Math.sqrt(rnd(i * 1.3 + k)) * 1.02 : 0.9 + 0.16 * rnd(i * 1.3), rnd(i * 2.7 + 11 * k) * 6.2832] as const; lawn(m, 900, i => turf(k, ...at(i)), i => onMound(q, k, y0, g, ...at(i))); m.pop() }
/** The bed of long narrow leaves round the bear's feet. */
export const bearBed: Part = (m, ctx, y) => {
  world(m, y); const g = ground(ctx), q = MOUNDS[0], y0 = g(q.x, q.z)
  if (!closeUp()) bush(m, q.x, q.top - 0.8, q.z, 1.9, 1.12, 0x5f7d33, 9)
  const N = closeUp() ? 25 : 22; for (let i = 0; i < N; i++) { const A = (i * 2.399963) % 6.2832, e = (0.55 + 1.5 * Math.sqrt((i % 22 + 0.5 + (i > 21 ? 0.5 : 0)) / 22)) / q.r, p = onMound(q, 0, y0, g, e, A); tuft(m, p[0], p[1], p[2], 0.8, 0.46, [0x5c7b34, 0x6d8a3a, 0x86994a][i % 3]) } m.pop()
}
/** Clipped hedge between the mounds, shrubs E of the flower, a low yellow hedge and white flowers W of its plinth. */
export const shrubs = (from: number, to: number): Part => (m, ctx, y) => {
  world(m, y); const g = ground(ctx)
  for (let i = from; i < Math.min(6, to); i++) { const x = -614.4 - i * 1.4, z = -193 + i * 0.2; bush(m, x, g(x, z) - 0.05, z, 0.9, 1.1, 0x3d5626) }
  for (let i = Math.max(0, from - 6); i < Math.min(12, to - 6); i++) { const x = -606.8 + i * 0.95, z = -195.3 + (i % 2) * 1.1 + i * 0.25; bush(m, x, g(x, z) - 0.15, z, 1.0, 1.2 + 0.3 * rnd(i), i % 3 ? 0x5a702f : 0x6d7434) }
  for (let i = Math.max(0, from - 18); i < Math.min(10, to - 18); i++) { const x = -611.1 - (i % 5) * 0.3, z = -195.6 + (i > 4 ? 0.36 : 0); bush(m, x, g(x, z) - 0.05, z, 0.26, 0.5, 0x94a52e, 5) }
  for (let i = Math.max(0, from - 28); i < Math.min(6, to - 28); i++) { const x = -615.4 - i * 0.55, z = -196.4 - (i % 2) * 0.4, h = g(x, z) - 0.05; bush(m, x, h, z, 0.4, 0.55, 0x58752f, 5); blooms(m, x, h, z, 0.36, 0.55, 0xf1f0e4, 26) }
  m.pop()
}
export const farBear = (m: Mesher, y: number) => { world(m, y); m.look({ col: MID, rough: 0.6 }); const s = (a: V3, b: V3, r: number, q: number) => m.bar(a, b, r, q, 4); s(P(0, -0.2, -0.2), P(0, -1.1, 2.2), 0.45, 0.6); s(P(0, -1.1, 2), P(0, -0.9, 4.7), 0.65, 0.45); s(P(0, -0.95, 4.6), P(0, -0.2, 5.3), 0.45, 0.25); s(P(0.3, -1.3, 3.8), P(0.4, -3.3, 3.5), 0.3, 0.12); m.pop() }
export const bearSolids = (s: Solids, ctx: Ctx) => { const g = ground(ctx); s.addCircle(BEAR.x, BEAR.z + 0.4, 1.4, 36, BEAR.foot + 5.5); for (const q of MOUNDS) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, b = (i + 1) / 14 * Math.PI * 2, r = q.r * 0.8; s.addWall(q.x + r * q.a * Math.sin(a), q.z - r * Math.cos(a), q.x + r * q.a * Math.sin(b), q.z - r * Math.cos(b), g(q.x, q.z) - 1, g(q.x, q.z) + 0.9) } }
