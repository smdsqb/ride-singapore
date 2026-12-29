import { BUCKET, type Mesher, PATTERN } from '../../core/mesh'
import { TEX } from '../../core/texindex'
import type { Solids } from '../../core/solids'
import type { Ctx } from '../../core/types'
import { along, foot, type P, pane, type Piece, rnd, TOWER, wall, wd, within } from './frame'
/**
 * Open plot between the Image Tower's site, Dallas Centre Road and the Mindspace Flyover (map label CBRE Raidurg), a group that loads on its own. Frame `tower`. Read from the owner's picture 36 (camera solved on T-Hub,
 * T-Works, the road's median and the flyover; near the lower edge of the picture two solutions differ by up to 10 m, the mean is used: E +-6 m). The red earth itself is the painted ground (surface `soil`); the scrub is in
 * data/dossier/clear/t-hub.json. The mapped road is narrower than the real one, so the fence stands about 12 m behind the game's footpath. guess: heights of rock, walls and ruin, every single stone.
 */
/** Blue sheet along Dallas Centre Road round the corner to the flyover's service road; from there a compound wall. A gap for the lane to the workers' camp; no fence where the rock and the thicket stand. */
export const SHEETS: readonly (readonly P[])[] = [[[117.2, -100], [112.6, -164.4], [101, -180], [80, -185.5], [44, -185.5]], [[-47, -185.5], [-99.5, -183]], [[-110, -181], [-121, -174]]]
export const COMPOUND: readonly P[] = [[121.8, -35], [117.2, -100]]
export const RUIN = { x: 72.5, z: -146.2, t: 53, w: 13.6, d: 6 }
/** Blocks of the outcrop by the road: x, z of the middle, width, depth, height. */
export const CRAG: readonly (readonly [number, number, number, number, number])[] = [[-5.2, -178.4, 4.2, 6.4, 3.4], [-1.4, -178.8, 4, 8, 5], [2.4, -179.3, 3.9, 8.6, 6.1], [6, -178.7, 3.7, 8, 5.5], [9.8, -179.4, 4.3, 8.8, 6.6], [13.8, -178.9, 4.2, 8, 6.2], [17.6, -179.2, 3.8, 7.4, 5.1], [21.2, -178.2, 4, 6, 3.6], [4, -173.6, 6.5, 4.6, 4.2], [11.4, -173.4, 7, 4.8, 4.6], [17.8, -174, 5, 4, 3.2]]
/** Round boulders: x, z, radius. */
export const ROUND: readonly (readonly [number, number, number])[] = [[29.5, -167.6, 2], [26.4, -166.2, 1.6], [24, -164.4, 1.9], [20.8, -163, 1.4], [18.4, -161.4, 1.7], [-29, -117, 1.7], [-48.5, -72.5, 1.9], [-47, -86, 2.2], [-37, -104, 1.3], [2.6, -178.6, 1.5], [10.4, -174, 1.8], [-14, -171, 1.6], [33, -181, 1.8], [36.4, -178.6, 1.2], [56, -118, 1.1], [-2, -136, 0.8]]
const GREY = [0x9d978c, 0x8b857b, 0xada699, 0x7f7a72], stone = (i: number) => ({ tex: TEX.granite_rock, tri: true, col: GREY[i & 3], rough: 0.93, age: 0.35 })
const SHEET = [0x3d74a8, 0x467fae, 0x6f8fa6, 0x35689a]
/** One block of the outcrop from afar: four pushed corners. */
function block(m: Mesher, x: number, z: number, w: number, d: number, y: number, h: number, s: number) {
  const rows = [0, 1], C = [[-1, 1], [1, 1], [1, -1], [-1, -1]], j = (k: number, a: number) => rnd(s * 7.7 + k * 3.1 + a * 1.7) - 0.5
  const q = rows.map((t, r) => C.map(([a, b], k): [number, number, number] => [x + a * w * (0.53 - 0.07 * t) + (r ? j(r * 4 + k, 1) * 0.6 : 0), y + h * t + (t === 1 ? j(k, 5) * 1.1 : 0), z + b * d * (0.52 - 0.08 * t) + (r ? j(r * 4 + k, 2) * 0.7 : 0)]))
  for (let r = 0; r + 1 < rows.length; r++) for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; m.look(stone(s)); m.quad(q[r][k], q[r][n], q[r + 1][n], q[r + 1][k]) }
  const t = q[rows.length - 1]; m.look(stone(2)); m.quad(t[0], t[1], t[2], t[3])
}
/** The same near by: rings of eight corners pushed in and out, joints where two blocks meet, dry grass and earth on the top. */
function rock(m: Mesher, x: number, z: number, w: number, d: number, y: number, h: number, s: number) {
  const K = 8, rows = [0, 0.27, 0.52, 0.78, 0.94, 1], q = rows.map((t, r) => Array.from({ length: K }, (_, i): [number, number, number] => { const a = (0.5 - i) / K * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), e = (1.16 - 0.1 * t - (r === 5 ? 0.24 : r === 4 ? 0.07 : 0)) * (0.92 + 0.2 * rnd(s * 5.3 + i * 2.7) + 0.13 * (rnd(s * 3.1 + i * 1.9 + r * 7.7) - 0.5)); return [x + Math.sign(c) * Math.abs(c) ** 0.6 * e * w * 0.5, y + h * (t + (r ? (rnd(s + i * 4.1 + r) - 0.5) * 0.09 : 0)), z + Math.sign(n) * Math.abs(n) ** 0.6 * e * d * 0.5] }))
  const flat = (a: number[], b: number[], c: number[]) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, V = (p: number[]) => m.v(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, p[0] + p[2], p[1]); m.tri(V(a), V(b), V(c)) }
  for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < K; i++) { const n = (i + 1) % K, u = rnd(s * 1.7 + Math.floor(i / 2) * 2.9 + Math.floor(r / 2) * 5.3); m.look({ ...stone(Math.floor(u * 4)), col: u > 0.8 ? 0x9c8b7b : GREY[Math.floor(u * 4)] }); flat(q[r][i], q[r][n], q[r + 1][n]); flat(q[r][i], q[r + 1][n], q[r + 1][i]) }
  m.look({ tex: s % 3 ? TEX.grass_dry : TEX.soil_red, tri: true, col: s % 3 ? 0x7f7a4c : 0x9a6a4c, rough: 0.95 }); const t = q[5], c = [x, y + h * 1.04, z]; for (let i = 0; i < K; i++) flat(t[i], t[(i + 1) % K], c)
}
/** A boulder: rings of a flattened ball with bumps, smooth light. */
function ball(m: Mesher, x: number, y: number, z: number, r: number, s: number, K = 9) {
  m.look(stone(Math.floor(s))); const R = [[-0.25, 0.86], [0.3, 1.04], [0.72, 0.8], [0.98, 0.38]]
  const id = R.map(([h, f], q) => Array.from({ length: K }, (_, i) => { const a = -i / K * Math.PI * 2, e = f * (0.8 + 0.34 * rnd(s * 3.1 + i * 3.3) + 0.12 * rnd(s + i * 5.1 + q * 7)), c = Math.cos(a), n = Math.sin(a), up = h * 0.9, l = Math.hypot(f, up) || 1; return m.v(x + c * e * r, y + r * h * 0.95, z + n * e * r * 0.84, c * f / l, up / l, n * f / l, i, q) })), top = m.v(x, y + r * 1.06, z, 0, 1, 0, 0, 4)
  for (let i = 0; i < K; i++) { const n = (i + 1) % K; for (let q = 0; q < 3; q++) m.tri(id[q][i], id[q][n], id[q + 1][n]).tri(id[q][i], id[q + 1][n], id[q + 1][i]); m.tri(id[3][i], id[3][n], top) }
}
const crag: Piece = (m, ctx, near) => within(m, TOWER, () => { CRAG.forEach(([x, z, w, d, h], i) => { const y = foot(ctx, TOWER, x, z) - 0.8; if (near) rock(m, x, z, w, d, y, h + 0.8, i); else if (i < 8) block(m, x, z, w, d, y, h + 0.8, i) }) })
const stones: Piece = (m, ctx, near) => within(m, TOWER, () => {
  ROUND.forEach(([x, z, r], i) => { const top = CRAG.find(c => Math.abs(x - c[0]) < c[2] / 2 && Math.abs(z - c[1]) < c[3] / 2); if (near || r > 1.8) ball(m, x, foot(ctx, TOWER, x, z) + (top ? top[4] - 0.4 : 0), z, r, i + 1, near ? 9 : 5) })
})
/** Two heaps of field stones and loose ones over the red earth. */
const rubble = (part: number): Piece => (m, ctx) => within(m, TOWER, () => {
  const heap = (cx: number, cz: number, n: number, a: number, b: number, s: number) => { for (let i = 0; i < n; i++) { const t = rnd(i * 3.3 + s) * 6.28, e = Math.sqrt(rnd(i * 5.7 + s)), x = cx + Math.cos(t) * e * a, z = cz + Math.sin(t) * e * b, r = 0.3 + rnd(i * 2.3 + s) * 0.55; ball(m, x, foot(ctx, TOWER, x, z) + (1 - e) * 0.7, z, r, i + s, 6) } }
  if (part) { heap(42, -159.5, 30, 5.5, 3.6, 40); heap(63, -80, 26, 5, 4, 90) } else { heap(18, -100, 20, 34, 6, 130); heap(6, -132, 26, 40, 22, 170) }
})
/** Heaps of dug red earth beside the row building and the site road, path trodden to the gap in the fence. */
const earth: Piece = (m, ctx) => within(m, TOWER, () => {
  m.look({ tex: TEX.soil_red, tri: true, col: 0x9a6a4c, rough: 0.96 }); for (const [cx, cz, r, h] of [[-88, -69.5, 5.4, 2.2], [-82, -71.5, 3.8, 1.4], [70, -92, 4.6, 1.1]]) {
    const K = 14, rows = [[1, -0.15], [0.72, 0.42], [0.38, 0.84]], id = rows.map(([f, t], q) => Array.from({ length: K }, (_, i) => { const a = -i / K * Math.PI * 2, e = r * f * (0.85 + 0.3 * rnd(i * 2.7 + cx + q)), x = cx + Math.cos(a) * e, z = cz + Math.sin(a) * e; return m.v(x, foot(ctx, TOWER, x, z) + h * t, z, Math.cos(a) * 0.45, 0.89, Math.sin(a) * 0.45, i, q) })), top = m.v(cx, foot(ctx, TOWER, cx, cz) + h, cz, 0, 1, 0, 0, 3)
    for (let i = 0; i < K; i++) { const n = (i + 1) % K; for (let q = 0; q < 2; q++) m.tri(id[q][i], id[q][n], id[q + 1][n]).tri(id[q][i], id[q + 1][n], id[q + 1][i]); m.tri(id[2][i], id[2][n], top) } }
  m.look({ tex: TEX.dust_gravel, col: 0xb79a80, rough: 0.95 }); const W: P[] = [[-20, -120], [-12, -130], [-3, -141], [8, -152], [18, -157.5], [30, -161.5], [38, -166.5], [41, -175], [42, -184]], pt: P[] = []
  for (let k = 1; k < W.length; k++) for (let i = 0; i < 5; i++) { const t = i / 5; pt.push([W[k - 1][0] + (W[k][0] - W[k - 1][0]) * t, W[k - 1][1] + (W[k][1] - W[k - 1][1]) * t]) }
  const ids = pt.map(([x, z], i) => { const q = pt[Math.min(pt.length - 1, i + 1)], p = pt[Math.max(0, i - 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l, w = 0.42 + rnd(i * 1.7) * 0.2; return [1, -1].map(s => { const X = x + nx * w * s, Z = z + nz * w * s; return m.v(X, foot(ctx, TOWER, X, Z) + 0.02, Z, 0, 1, 0, s * w, i * 2.4) }) })
  for (let i = 1; i < ids.length; i++) m.tri(ids[i - 1][0], ids[i][1], ids[i - 1][1]).tri(ids[i - 1][0], ids[i][0], ids[i][1])
})
/** Corrugated sheets on posts with two rails, some newer, some bent. */
const sheets = (n: number): Piece => (m, ctx, near) => { const f = SHEETS[n].map(p => wd(TOWER, p[0], p[1])); for (let k = 1; k < f.length; k++) along(m, f[k], f[k - 1], L => {
  const A = f[k], B = f[k - 1], y = (x: number) => ctx.ground.base(A[0] + (B[0] - A[0]) * x / L, A[1] + (B[1] - A[1]) * x / L), c = Math.max(1, Math.round(L / (near ? 3 : 15))), W = L / c
  for (let i = 0; i < c; i++) { const a = i * W, b = a + W, p = y(a), q = y(b), s = rnd(i * 1.7 + k * 40 + n * 90), h = 2.5 + (near ? (rnd(i * 3.9 + k) - 0.5) * 0.22 : 0), o = near && s > 0.86 ? 0.28 : 0
    m.look({ tex: TEX.corrugated, col: SHEET[Math.floor(s * 23) & 3], rough: 0.6, metal: 0.2, age: 0.7 }); m.quad([a, p - 0.1, 0], [b, q - 0.1, 0], [b, q + h, o], [a, p + h, 0]); m.quad([b, q - 0.1, -0.03], [a, p - 0.1, -0.03], [a, p + h, -0.03], [b, q + h, o - 0.03]); if (!near) continue
    m.look({ tex: TEX.rust, col: 0x8d8478, rough: 0.7, age: 0.6 }); m.box(a, p - 0.3, -0.1, 0.07, h + 0.5, 0.07, 'b'); for (const v of [0.6, 1.9]) m.bar([a, p + v, -0.06], [b, q + v, -0.06], 0.025, 0.025, 4) }
}) }
/** Old plastered wall with pillars and coping; two pieces have fallen. */
const compound: Piece = (m, ctx, near) => { const [A, B] = COMPOUND.map(p => wd(TOWER, p[0], p[1])); along(m, B, A, L => {
  const y = (x: number) => ctx.ground.base(B[0] + (A[0] - B[0]) * x / L, B[1] + (A[1] - B[1]) * x / L), c = near ? Math.round(L / 3) : 5, W = L / c
  for (let i = 0; i < c; i++) { const a = i * W, g = Math.min(y(a), y(a + W)), h = near && (i === 7 || i === 15) ? 1.3 : 2.1; m.look({ tex: h < 2 ? TEX.brick : TEX.plaster_old, col: h < 2 ? 0xa08a78 : 0xa7a196, rough: 0.92, age: 0.8 }); m.box(a + W / 2, g - 0.4, 0, W, h + 0.4, 0.2, 'b'); if (!near) continue
    m.look({ tex: TEX.concrete, col: 0x9a958b, rough: 0.92, age: 0.8 }); m.box(a, g - 0.4, 0, 0.34, 2.7, 0.34, 'b'); if (h > 2) m.box(a + W / 2, g + h, 0, W - 0.3, 0.1, 0.3, '') }
}) }
/** Small roofless building: slab, broken walls, a strip of the roof left over the back wall with a dark slot below it. */
const ruin: Piece = (m, ctx, near) => within(m, TOWER, () => {
  const { x, z, t, w, d } = RUIN, y = foot(ctx, TOWER, x, z); m.push().move(x, y, z).turn(t); const old = { tex: TEX.plaster_old, col: 0x8f8a80, rough: 0.93, age: 0.85 }, conc = { tex: TEX.concrete, col: 0x9b968c, rough: 0.93, age: 0.8 }
  m.look(conc); m.box(0, -0.6, 0, w, 1, d, 'b'); m.look(old); m.box(0, 0.4, d / 2 - 0.12, w, 2.5, 0.24, 'b'); m.look(conc); m.box(0, 2.9, d / 2 - 0.8, w + 0.3, 0.16, 1.8, '')
  if (near) { m.look(old); for (const s of [-1, 1]) { m.box(s * (w / 2 - 0.12), 0.4, 0.9, 0.24, 2.5, d - 2, 'b'); m.box(s * (w / 2 - 0.12), 0.4, -1.9, 0.24, s > 0 ? 0.9 : 1.5, 2, 'b') } for (const [a, l, h] of [[-5, 3.2, 1.1], [-1.2, 2.6, 0.6], [4.4, 4, 1.5]]) m.box(a, 0.4, -d / 2 + 0.12, l, h, 0.24, 'b')
    m.look({ tex: TEX.brick, col: 0xa18672, rough: 0.95, age: 0.6 }); m.box(-1.6, 0.4, 0.4, 0.23, 1.7, d - 2.2, 'b'); m.box(2.9, 0.4, 0.2, 0.23, 1.1, d - 2.6, 'b')
    for (const a of [-6.3, -2.2, 2.2, 6.3]) { m.look(conc); m.box(a, 0.4, d / 2 - 1.6, 0.28, 2.5, 0.28, 'tb'); m.look({ tex: TEX.rust, col: 0x7a4a30, rough: 0.9 }); for (const e of [-0.08, 0.08]) m.bar([a + e, 3, d / 2 - 1.6 + e], [a + e * 2.5, 3.7, d / 2 - 1.7], 0.012, 0.012, 3) }
    for (let i = 0; i < 14; i++) { m.push().move(-6 + rnd(i * 3.7) * 12, 0.35, -2.2 + rnd(i * 7.1) * 3.4).turn(rnd(i) * 180); m.look(i % 3 ? conc : { tex: TEX.brick, col: 0xa18672, rough: 0.95 }); m.box(0, 0, 0, 0.3 + rnd(i * 2) * 0.7, 0.14 + rnd(i * 5) * 0.2, 0.3 + rnd(i * 9) * 0.4, 'b'); m.pop() } }
  m.pop()
})
/** Blue sheets, slabs and a torn net along the site road. */
const scrap: Piece = (m, ctx) => within(m, TOWER, () => {
  const g = (x: number, z: number) => foot(ctx, TOWER, x, z); m.look({ tex: TEX.tarpaulin, col: 0x3f86bd, rough: 0.75, age: 0.4 }); for (const [x, z, w, d, h] of [[52, -70, 4, 2.6, 0.8], [44, -71.5, 3, 2.2, 0.6], [58, -71, 2.6, 2, 1.1]]) m.box(x, g(x, z) - 0.2, z, w, h + 0.2, d, 'b')
  m.look({ tex: TEX.concrete, col: 0xb3afa5, rough: 0.9, age: 0.6 }); for (let i = 0; i < 16; i++) { const x = 34 - i * 6.6 + rnd(i) * 3, z = -67.5 - rnd(i * 3.1) * 2.4; m.push().move(x, g(x, z), z).turn(rnd(i * 7) * 40 - 20).box(0, -0.2, 0, 2 + rnd(i * 5) * 2.2, 0.5 + rnd(i * 9) * 0.6, 0.9, 'b'); m.pop() }
  m.look({ tex: PATTERN.net, col: 0x2f7f86, pitch: 0.05, fill: 0.6, rough: 0.9 }, BUCKET.CUT); wall(m, -40, 30, -66, -60, 2, L => { for (let i = 0; i < 6; i++) if (i % 3 !== 1) { const y = g(30 - (i + 0.5) * L / 6, -66); pane(m, i * L / 6 + 1, (i + 1) * L / 6 - 1, y + 0.2, y + 1.7) } })
})
export const FAR: readonly Piece[] = [crag, stones, ...SHEETS.map((_, i) => sheets(i)), compound, ruin]
export const NEAR: readonly Piece[] = [crag, stones, rubble(0), rubble(1), earth, ...SHEETS.map((_, i) => sheets(i)), compound, ruin, scrap]
export function plotSolids(s: Solids, ctx: Ctx) {
  const line = (a: P, b: P, h: number) => { const A = wd(TOWER, a[0], a[1]), B = wd(TOWER, b[0], b[1]), n = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 14)); for (let i = 0; i < n; i++) { const p = (t: number): P => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], q = p(i / n), r = p((i + 1) / n), g = [ctx.ground.base(q[0], q[1]), ctx.ground.base(r[0], r[1])]; s.addWall(q[0], q[1], r[0], r[1], Math.min(...g) - 0.6, Math.max(...g) + h) } }
  for (const f of [...SHEETS, COMPOUND]) for (let k = 1; k < f.length; k++) line(f[k - 1], f[k], 2.3)
  const box = (x: number, z: number, w: number, d: number, t: number, h: number) => { const c = Math.cos(t * Math.PI / 180), n = Math.sin(t * Math.PI / 180), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]): P => [x + a * w / 2 * c - b * d / 2 * n, z + a * w / 2 * n + b * d / 2 * c]); q.forEach((p, i) => line(p, q[(i + 1) % 4], h)) }
  for (const [x, z, w, d, h] of CRAG) box(x, z, w, d, 0, h - 0.5); box(RUIN.x, RUIN.z, RUIN.w, RUIN.d, RUIN.t, 2.4)
  for (const [x, z, r] of ROUND) { const p = wd(TOWER, x, z), g = ctx.ground.base(p[0], p[1]); s.addCircle(p[0], p[1], r * 0.85, g - 0.5, g + r * 0.9) }
}
