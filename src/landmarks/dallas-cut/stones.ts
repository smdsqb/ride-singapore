import type { Mesher } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Ctx } from '../../core/types'
import { type P, type Piece, foot, mix, rnd } from './frame'
import { type P3, soft, type Tri } from './rock'
const GRANITE = [0xb39c86, 0xa8937f, 0xbda892, 0xa08b77]
/** Big rounded granite boulders on the hill east of the road: x, z, half length, half width, height, heading of the long side. The first nine from aerial 33 (camera solved, +-10 m), the rest are a guess. */
export const BOULDERS: readonly (readonly [number, number, number, number, number, number])[] = [[-362, 1360, 7.5, 4.6, 5.6, 60], [-353.5, 1355, 3, 2.4, 3, 20], [-354, 1366, 2.6, 2, 2.4, 100], [-371, 1385, 3.8, 3.4, 5.2, 0], [-365.5, 1388.5, 2, 1.8, 2.6, 30], [-352, 1430, 7.6, 5, 5.4, 75], [-343, 1433, 4, 3.2, 4.2, 10], [-338, 1450, 5.6, 4.4, 5, 40], [-331, 1455, 2.6, 2.2, 2.6, 0], [-384, 1338, 3.4, 2.6, 3.2, 70], [-379, 1316, 4.6, 3.2, 4, 15], [-377, 1262, 5, 3.6, 4.4, 100]]
/** Weathered by peeling: an egg sunk into the ground with a few soft dents. */
function boulder(m: Mesher, ctx: Ctx, b: readonly number[], k: number, near: boolean) {
  const [x, z, a, w, h, t] = b, n = near ? 18 : 8, r = near ? 8 : 3, c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180), P: P3[] = [], T: Tri[] = [], g = Math.min(foot(ctx, [x, z]), foot(ctx, [x - a * 0.6, z]), foot(ctx, [x, z + w * 0.6]))
  for (let j = 0; j <= r; j++) for (let i = 0; i < n; i++) { const e = -0.5 + (Math.PI / 2 + 0.5) * j / r, q = i / n * Math.PI * 2, cy = Math.max(0.004, Math.cos(e)) ** 0.62, d = 1 + 0.13 * Math.sin(q * 2 + k) * Math.cos(e) + 0.09 * Math.sin(q * 3 + k * 2.3 + e * 3) + 0.05 * (rnd(k * 31 + i + j * 40) - 0.5), u = Math.cos(q) * a * cy * d, v = -Math.sin(q) * w * cy * d; P.push([x + u * c - v * s, g + Math.sin(e) * h * 0.95 - 0.2, z + u * s + v * c]) }
  for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) { const o = j * n + i, p = j * n + (i + 1) % n; T.push([o, p, p + n, 0], [o, p + n, o + n, 0]) }
  soft(m, P, T, (_, i) => { const v = 0.9 + 0.2 * rnd(i % n * 1.3 + k) - (i < n * 2 ? 0.16 : 0), C = GRANITE[k % 4]; m.look({ tex: TEX.granite_rock, tri: true, col: [16, 8, 0].reduce((o, q) => o | Math.min(255, Math.round((C >> q & 255) * v)) << q, 0), rough: 0.93, age: 0.4 }); return true })
}
export const boulders: Piece[] = [0, 6].map(o => (m, ctx, near) => BOULDERS.slice(o, o + 6).forEach((b, i) => { if (near || b[2] > 4.5) boulder(m, ctx, b, i + o, near) }))
/** A cover over the ground along a line, w metres to both sides, its edge uneven. */
function cover(m: Mesher, ctx: Ctx, line: readonly P[], w: number, k: number, step: number) {
  const C = 4, rows: number[][] = []; let i = 0
  for (let q = 0; q + 1 < line.length; q++) { const A = line[q], B = line[q + 1], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / step)); for (let e = 0; e < n + (q + 2 === line.length ? 1 : 0); e++, i++) { const t = e / n, x = mix(A[0], B[0], t), z = mix(A[1], B[1], t), dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, row: number[] = []
    for (let j = 0; j <= C; j++) { const s = (j / C * 2 - 1) * w * (j % C ? 1 : 0.78 + 0.5 * rnd(i * 3.7 + j + k)), X = x - dz * s, Z = z + dx * s; row.push(m.v(X, foot(ctx, [X, Z]) + (j % C ? 0.07 : 0.015), Z, 0, 1, 0, X, Z)) } rows.push(row) } }
  for (let r = 0; r + 1 < rows.length; r++) for (let j = 0; j < C; j++) { const a = rows[r][j], b = rows[r][j + 1], c = rows[r + 1][j + 1], d = rows[r + 1][j]; m.tri(a, b, c); m.tri(a, c, d) }
}
/** Haul track over the cleared plot, from behind the corner shed between the shops and the rock (aerial 33). */
export const TRACK: readonly P[] = [[-471, 1338], [-475, 1318], [-479, 1300], [-487, 1275], [-498, 1240], [-508, 1205], [-521, 1172], [-546, 1142]]
/** Tip of broken pale rock at the back of the ridge (aerial 33, along the road +-20 m). */
export const TIP: readonly P[] = [[-478, 1258], [-487, 1228], [-494, 1196], [-500, 1160]]
/** Heaps of red earth: x, z, radius, height. guess: number and size. */
export const HEAPS: readonly (readonly [number, number, number, number])[] = [[-499, 1284, 5, 2.4], [-507, 1275, 4, 1.8], [-514, 1262, 5.6, 2.8], [-523, 1230, 4.4, 2], [-531, 1222, 6, 2.6], [-540, 1180, 5, 2.2], [-491, 1303, 3.4, 1.5], [-556, 1200, 6.4, 3]]
const chunk = (m: Mesher, x: number, y: number, z: number, r: number, k: number) => {
  const a = rnd(k) * 6.3, c = Math.cos(a), s = Math.sin(a), p = (u: number, v: number, w: number, i: number): P3 => { const f = 0.75 + 0.5 * rnd(k * 3.3 + i), U = u * r * f, W = w * r * (0.55 + 0.4 * rnd(k + 5)) * f; return [x + U * c - W * s, y + v * r * (0.5 + 0.6 * rnd(k * 1.7 + i)), z + U * s + W * c] }
  const B = [p(-1, -0.4, 1, 0), p(1, -0.4, 1, 1), p(1, -0.4, -1, 2), p(-1, -0.4, -1, 3)], T = [p(-0.7, 1, 0.7, 4), p(0.8, 1, 0.6, 5), p(0.6, 1, -0.8, 6), p(-0.8, 1, -0.6, 7)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; m.quad(B[i], B[j], T[j], T[i]) } m.quad(T[0], T[1], T[2], T[3])
}
const along = (l: readonly P[], t: number): P => { const q = Math.min(l.length - 1.001, t * (l.length - 1)), i = Math.floor(q); return [mix(l[i][0], l[i + 1][0], q - i), mix(l[i][1], l[i + 1][1], q - i)] }
const pale = (m: Mesher, k: number) => m.look({ tex: TEX.granite_rock, tri: true, col: [0xb8b0a2, 0xa59c8d, 0xc4bcae, 0x978a78][Math.floor(rnd(k * 5.3) * 4)], rough: 0.95, age: 0.15 })
const tip = (from: number, to: number): Piece => (m, ctx, near) => { if (near) for (let i = from; i < to; i++) { const [x, z] = along(TIP, rnd(i * 1.13)), s = (rnd(i * 2.7) + rnd(i * 4.1) - 1) * 10, X = x + s, Z = z + s * 0.25, r = 0.35 + 1.1 * rnd(i * 6.1) ** 2.4; pale(m, i); chunk(m, X, foot(ctx, [X, Z]) + r * 0.2, Z, r, i) } }
const heap = (m: Mesher, ctx: Ctx, [x, z, r, h]: readonly number[], k: number, near: boolean) => {
  const n = near ? 14 : 6, q = near ? 5 : 2, P: P3[] = [], T: Tri[] = []; for (let j = 0; j <= q; j++) for (let i = 0; i < n; i++) { const t = j / q, a = -i / n * Math.PI * 2, R = r * (1 - t * 0.98) * (0.85 + 0.35 * rnd(k * 9 + i)), X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R; P.push([X, foot(ctx, [X, Z]) - 0.12 + h * (t * t * (3 - 2 * t)) * (0.94 + 0.12 * rnd(i + j * 20 + k)), Z]) }
  for (let j = 0; j < q; j++) for (let i = 0; i < n; i++) { const o = j * n + i, p = j * n + (i + 1) % n; T.push([o, p, p + n, 0], [o, p + n, o + n, 0]) } m.look({ tex: TEX.soil_red, tri: true, col: k % 2 ? 0x9a6446 : 0xa87450, rough: 0.96, age: 0.1 }); soft(m, P, T, () => true)
}
export const plot: Piece[] = [
  (m, ctx, near) => { m.look({ tex: TEX.soil_red, col: 0xa9785a, rough: 0.96, age: 0.2 }); cover(m, ctx, TRACK, 3.6, 1, near ? 3 : 14); if (near) { cover(m, ctx, [[-494, 1298], [-510, 1268], [-526, 1234]], 8, 9, 3); m.look({ tex: TEX.dust_gravel, col: 0xb39c80, rough: 0.96, age: 0.2 }); cover(m, ctx, [[-524, 1206], [-542, 1186], [-562, 1192]], 11, 21, 3) } m.look({ tex: TEX.stone_rubble, col: 0xaba193, rough: 0.95, age: 0.2 }); cover(m, ctx, TIP, 8, 5, near ? 3 : 14) },
  (m, ctx, near) => HEAPS.forEach((h, i) => { if (near || h[3] > 2) heap(m, ctx, h, i, near) }), tip(0, 90), tip(90, 180), tip(180, 260),
  // loose stones over the plot
  (m, ctx, near) => { if (near) for (let i = 0; i < 110; i++) { const z = 1165 + 145 * rnd(i * 3.1 + 4), x = -478 - (1310 - z) * 0.18 - 80 * rnd(i * 1.9 + 9), r = 0.18 + 0.7 * rnd(i * 7.7) ** 3; if (x < -500 - (1310 - z) * 1.1) continue; pale(m, i + 500); chunk(m, x, foot(ctx, [x, z]) + r * 0.1, z, r, i + 900) } },
]
