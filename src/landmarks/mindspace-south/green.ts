// Round shrubs in planters and single leaves. Hedges and garden shrubs are real plants (data/dossier/clear/mindspace-south.json).
import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import { rnd } from '../mindspace/kit'
/** A colour made lighter or darker. */
export const tone = (col: number, f: number) => { const c = (s: number) => Math.min(255, Math.round((col >> s & 255) * f)); return c(16) << 16 | c(8) << 8 | c(0) }
/** Round clipped shrub: uneven ball on a short stem, r wide, from y to y + h. */
export function ball(m: Mesher, x: number, y: number, z: number, r: number, h: number, col: number, n = 11, rows = 6) {
  const id: number[][] = []; for (let k = 0; k <= rows; k++) { const t = Math.PI * (0.12 + 0.88 * k / rows), R = Math.sin(t), Y = (1 - Math.cos(t)) / 2, line: number[] = []; for (let i = 0; i <= n; i++) { const a = -(i % n) / n * 6.2832 + k * 0.28, e = k === rows ? 0 : 0.95 + 0.1 * rnd(x * 3 + (i % n) * 1.7 + k * 5.3), c = Math.cos(a), s = Math.sin(a); m.look({ tex: TEX.lawn, tri: true, col: tone(col, 0.55 + Y * 0.6 + (rnd((i % n) * 2.9 + k * 7.1 + z) - 0.5) * 0.2), rough: 1, age: 0 }); line.push(m.v(x + c * R * r * e, y + h * Y, z + s * R * r * e, c * R, -Math.cos(t), s * R, 0, 0)) } id.push(line) }
  for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) { const [a, b, c, d] = [id[k][i], id[k][i + 1], id[k + 1][i + 1], id[k + 1][i]]; if (k === rows - 1) m.tri(a, b, c); else m.tri(a, b, c).tri(a, c, d) }
}
/** One pointed leaf, bent along its rib: it starts at (x, y, z), grows len metres along d and looks along n. Two triangles, seen from the side of n. */
export function leaf(m: Mesher, x: number, y: number, z: number, d: readonly [number, number, number], n: readonly [number, number, number], len: number, wide = 0.42) {
  let l = Math.hypot(...d) || 1; const dx = d[0] / l, dy = d[1] / l, dz = d[2] / l; let sx = dy * n[2] - dz * n[1], sy = dz * n[0] - dx * n[2], sz = dx * n[1] - dy * n[0]; l = Math.hypot(sx, sy, sz) || 1; const w = len * wide / 2; sx *= w / l; sy *= w / l; sz *= w / l; const e = len * 0.45, k = len * 0.1, ux = (dy * sz - dz * sy) / w, uy = (dz * sx - dx * sz) / w, uz = (dx * sy - dy * sx) / w
  // Base, right edge, tip, left edge, counter-clockwise from the side of n; both edges are lifted a little.
  m.quad([x, y, z], [x + dx * e + sx - ux * k, y + dy * e + sy - uy * k, z + dz * e + sz - uz * k], [x + dx * len, y + dy * len, z + dz * len], [x + dx * e - sx - ux * k, y + dy * e - sy - uy * k, z + dz * e - sz - uz * k])
}
/** Leaves that stand out of a ball (r, h as in ball), seen from outside. */
export function leaves(m: Mesher, x: number, y: number, z: number, r: number, h: number, n: number, cols: readonly number[], len: number, flower?: number) {
  cols.forEach((col, c) => { for (let i = c; i < n; i += cols.length) { const t = 1 - 1.72 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - t * t), X = Math.cos(a) * q, Z = Math.sin(a) * q, R = (k: number) => rnd(i * 3.1 + x * 7 + k * 11.3) - 0.5, k = 0.9 + R(1) * 0.16; m.look({ col: tone(col, 0.7 + 0.35 * (t + 1) / 2 + R(9) * 0.2), rough: 0.6, age: 0 }); leaf(m, x + X * r * k, y + h * (0.5 + 0.5 * t * k), z + Z * r * k, [X * 0.5 + R(2) * 1.3, 0.45 + t * 0.5 + R(3), Z * 0.5 + R(4) * 1.3], [X + R(5) * 0.7, t + 0.2, Z + R(6) * 0.7], len * (0.75 + R(7) * 0.6)) } })
  if (flower !== undefined) { m.look({ col: flower, rough: 0.8, age: 0 }); for (let i = 0; i < n / 5; i++) { const t = 0.95 - rnd(i * 7.7 + x) * 1.1, a = i * 2.39996 + 1, q = Math.sqrt(1 - t * t), X = Math.cos(a) * q, Z = Math.sin(a) * q; leaf(m, x + X * r * 1.08, y + h * (0.5 + 0.54 * t), z + Z * r * 1.08, [rnd(i * 3.3) - 0.5, 0.6, rnd(i * 5.1) - 0.5], [X, t + 0.4, Z], 0.12, 0.95) } }
}
