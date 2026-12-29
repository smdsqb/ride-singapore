import type { Mesher, V3 } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { rnd, type Part } from './site'
/**
 * Plants of the beds. near() draws a cheap core of each; the same planting run once more through `leafy` adds the single leaves for the close layer.
 * Everything is in the solid bucket: leaves seen from both sides are drawn twice, so that nothing is dithered.
 */
let fine = false
/** True while the leaves of the close layer are drawn. */
export const closeUp = () => fine
export const leafy = (p: Part): Part => (m, c, y) => { fine = true; try { p(m, c, y) } finally { fine = false } }
/** A colour made darker or lighter. */
export const shade = (c: number, f: number) => [16, 8, 0].reduce((o, b) => o | Math.min(255, Math.round((c >> b & 255) * f)) << b, 0)
/** Outline of a bush from the skirt to the crown: share of the radius, share of the height, brightness, how far the surface looks up. */
const SHAPE = [[0.8, 0, 0.5, -0.1], [1, 0.36, 0.76, 0.2], [0.84, 0.7, 0.95, 0.62], [0.44, 0.93, 1.08, 0.9], [0, 1, 1.12, 1]] as const
const dent = (A: number, q: number) => 1 + 0.09 * Math.sin(3 * A + q) + 0.06 * Math.sin(5 * A + 2.3 * q)
const LEAF = { tex: TEX.none, rough: 0.62, age: 0, bump: 0 }
export const bush = (m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, n = 7) => {
  const q = x * 7.3 + z * 3.1; if (fine) return foliage(m, x, y, z, r, h, col, q)
  const v = SHAPE.slice(0, 4).map(([k, t, f, up], j) => { m.look({ tex: TEX.lawn, tri: true, col: shade(col, f * 0.86), rough: 0.95, age: 0 }); const e = Math.sqrt(1 - up * up); return Array.from({ length: n + 1 }, (_, i) => { const A = (i % n) / n * 6.2832, w = dent(A, q), X = Math.sin(A), Z = -Math.cos(A); return m.v(x + X * r * k * w, y + (j ? h * t * (0.94 + 0.06 * w) : 0), z + Z * r * k * w, X * e, up, Z * e, 0, 0) }) })
  const T = m.v(x, y + h * 0.99, z, 0, 1, 0, 0, 0); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) m.tri(v[j][i + 1], v[j][i], v[j + 1][i]).tri(v[j][i + 1], v[j + 1][i], v[j + 1][i + 1]); m.tri(v[3][i + 1], v[3][i], T) }
}
/** One pointed leaf, lifted at the tip, lying on a surface with normal N. */
const leaf = (m: Mesher, P: V3, N: V3, s: number, g: number, g2: number, col: number) => {
  const l = Math.hypot(N[0], N[2]) || 1, X = N[0] / l, Z = N[2] / l, e = l, up = N[1], th = (g2 * 3 + g) * 6.2832, C = Math.cos(th), S = Math.sin(th) * 0.8 + 0.35, T = [-Z * C - X * up * S, e * S, X * C - Z * up * S], B = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]]
  m.look({ ...LEAF, col, rough: 0.92 }); const at = (a: number, o: number, u: number) => m.v(P[0] + (T[0] * a + B[0] * o + N[0] * u) * s, P[1] + (T[1] * a + B[1] * o + N[1] * u) * s, P[2] + (T[2] * a + B[2] * o + N[2] * u) * s, N[0] + T[0] * (g - 0.5) * 0.7, N[1] + 0.1, N[2] + T[2] * (g - 0.5) * 0.7, 0, 0); m.tri(at(0, 0.24, 0.02), at(0.2, -0.34, 0.12), at(1, 0.04, 0.34))
}
/** Leaves lying over the core like tiles, each turned its own way and lifted at the tip. */
const foliage = (m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, q: number) => {
  const n = Math.min(660, Math.max(100, Math.round(540 * r * h))), s0 = 0.045 + 0.035 * Math.min(1.1, r)
  for (let i = 0; i < n; i++) {
    const t = 0.04 + 0.95 * (i + 0.5) / n; let j = 0; while (j < 3 && SHAPE[j + 1][1] < t) j++; const a = SHAPE[j], b = SHAPE[j + 1], u = (t - a[1]) / (b[1] - a[1]), k = a[0] + (b[0] - a[0]) * u, up = a[3] + (b[3] - a[3]) * u, e = Math.sqrt(Math.max(0, 1 - up * up))
    const A = i * 2.399963 + q, X = Math.sin(A), Z = -Math.cos(A), g = rnd(i * 1.37 + q), g2 = rnd(i * 2.11 + q + 5), w = r * k * dent(A, q) * (0.97 + 0.12 * g)
    leaf(m, [x + X * w, y + h * t, z + Z * w], [X * e, up, Z * e], s0 * (0.7 + 0.6 * g2), g, g2, shade(col, (a[2] + (b[2] - a[2]) * u) * (0.68 + 0.3 * g)))
  }
}
/** Clump of long arching leaves: spider plant, agapanthus, dracaena. Three coarse leaves in near(), 15 to 17 fine ones more close up. */
export const tuft = (m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, n = 17) => {
  const q = x * 3 + z, N = fine ? n : 3, row = fine ? [[0, 0, 0.7], [0.3, 0.72, 1], [0.7, 1, 0.75], [1, 0.8, 0]] : [[0, 0, 1], [0.5, 0.95, 1.3], [1, 0.8, 0]]
  for (let i = 0; i < N; i++) {
    const A = i * 2.399963 + q, s = Math.sin(A), c = -Math.cos(A), j = (i * 3 % 5) / 4, g = rnd(i + q), R = r * (0.3 + 0.8 * j) * (0.85 + 0.3 * g), H = h * (1.3 - 0.6 * j) * (0.85 + 0.3 * g), w = (0.02 + 0.012 * r) * (fine ? 1 : 1.5)
    m.look({ ...LEAF, col: shade(col, 0.72 + 0.5 * g), rough: 0.5 }); const v = row.map(([d, u, k], e) => { const nx = e < 2 ? -0.35 : 0.45, V = (o: number) => m.v(x + s * R * d - c * w * k * o, y + H * u, z + c * R * d + s * w * k * o, s * nx - c * o * 0.3, 0.85, c * nx + s * o * 0.3, 0, 0); return k ? [V(-1), V(1)] : [V(0)] })
    for (let e = 0; e + 1 < v.length; e++) { const [a, b] = v[e], [d, f] = v[e + 1]; m.tri(a, b, d).tri(b, a, d); if (f !== undefined) m.tri(b, f, d).tri(f, b, d) }
  }
}
/** Heart-shaped leaf in outline: share of the length, half width. */
const HEART = [[-0.16, 0.24], [0.1, 0.42], [0.42, 0.36], [0.74, 0.17]] as const
/** Big-leaved plant (elephant ear, canna): leaves on stalks, folded along the middle rib. */
export const bigLeaf = (m: Mesher, x: number, y: number, z: number, h: number, n: number, col = 0x4f7a35) => {
  const from = fine ? 3 : 0, to = fine ? 3 + Math.ceil(n * 0.62) : 3
  for (let i = from; i < to; i++) {
    const A = i * 2.399963 + z, s = Math.sin(A), c = -Math.cos(A), g = rnd(i * 3 + x), k = 0.55 + 0.5 * g, l = 0.36 * h * k, d = 0.3 * h * (0.4 + 0.8 * rnd(i + z)), Y = y + h * 0.78 * k, down = 0.25 + 0.4 * rnd(i * 5 + x), bx = x + s * d, bz = z + c * d, col1 = shade(col, 0.75 + 0.5 * g)
    m.look({ ...LEAF, col: shade(col, 0.8), rough: 0.6 }); m.bar([x + s * 0.04, y, z + c * 0.04], [bx, Y, bz], 0.012 * h, 0.007 * h, 3); m.look({ ...LEAF, col: col1, rough: 0.42 })
    // along the leaf: outwards and down; ribs: the two halves rise from the middle
    const at = (u: number, o: number) => { const e = l * u, f = l * 1.1 * o; return m.v(bx + s * e - c * f, Y - e * down - Math.max(0, u - 0.5) * l * 0.25 + Math.abs(f) * 0.32, bz + c * e + s * f, s * down * 0.6 + c * o, 0.95, c * down * 0.6 - s * o, 0, 0) }, mid = [0, 0.15, 0.45, 0.75].map(u => at(u, 0)), tip = at(1.05, 0)
    for (const o of [1, -1]) { const e = HEART.map(([u, w]) => at(u, w * o)), t = (a: number, b: number, d2: number) => m.tri(a, b, d2).tri(b, a, d2); if (fine) { for (let j = 0; j < 3; j++) t(mid[j], e[j], e[j + 1]), t(mid[j], e[j + 1], mid[j + 1]); t(mid[3], e[3], tip) } else t(mid[0], e[1], mid[2]), t(e[1], e[2], mid[2]), t(mid[2], e[2], tip) }
  }
}
/** Small open flowers on a bush, only close up. */
export const blooms = (m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, n: number) => {
  if (!fine) return; const q = x * 5.1 + z
  for (let i = 0; i < n; i++) { const A = i * 2.399963 + q, t = Math.sqrt((i + 0.5) / n), X = Math.sin(A) * r * t, Z = -Math.cos(A) * r * t, Y = y + h * (1.05 - 0.4 * t * t), s = 0.035 + 0.02 * rnd(i + q); m.look({ ...LEAF, col: shade(col, 0.85 + 0.3 * rnd(i * 3 + q)) }); const O = m.v(x + X, Y, z + Z, Math.sin(A) * t, 1, -Math.cos(A) * t, 0, 0); for (let k = 0; k < 5; k++) { const p = (e: number, u: number) => { const a = (k + e) * 1.2566 + A; return m.v(x + X + Math.sin(a) * s * u, Y + 0.012, z + Z - Math.cos(a) * s * u, Math.sin(A) * t, 1, -Math.cos(A) * t, 0, 0) }, a = p(-0.42, 1), b = p(0.42, 1); m.tri(O, b, a) } }
}
/** Single blades of grass standing on a surface; `at` gives points and returns null outside. */
export const lawn = (m: Mesher, n: number, col: (i: number) => number, at: (i: number) => readonly [number, number, number] | null) => { for (let i = 0; i < n; i++) { const p = at(i); if (!p) continue; const a = rnd(i * 1.9) * 6.283, s = Math.sin(a), c = Math.cos(a), h = 0.07 + 0.09 * rnd(i * 2.3), w = 0.012, l = 0.05 * rnd(i * 3.1); m.look({ ...LEAF, col: shade(col(i), 0.85 + 0.4 * rnd(i * 4.7)) }); const V = (o: number, u: number, d: number) => m.v(p[0] + c * o - s * d, p[1] + u, p[2] + s * o + c * d, 0, 1, 0, 0, 0), A = V(-w, -0.02, 0), B = V(w, -0.02, 0), T = V(0, h, l); m.tri(A, B, T).tri(B, A, T) } }
