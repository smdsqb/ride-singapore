import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { dist } from './frame'
import { ac, board, curtain, face, fine, on, on4, PLASTER, type P, q, shed, slab, stair, tank, top, wall } from './kit'
/** Corner of Lumbini Avenue and the Gachibowli road: the clad hall, Quality Inn, the clinic house and Preston Prime Mall. Plans from the map; looks from KartaView frames of 2022 and April 2025 and picture 20. */
/** One building on two outlines of the map, 45 m long: white plaster below, white ribbed sheet above, low gable along its length, dark glass at the road. */
export const HALL: P[] = [[-900.5, 815], [-888, 826], [-862.2, 791.5], [-868.3, 780.2]], KY = 3.99, K1 = KY + 15.5, KT = KY + 25.4
export function hall(m: Mesher) {
  const [SW, SE, NE, NW] = HALL, w = PLASTER(0xe7e8e6, 0.45), rib = { tex: 25, col: 0xeceeed, rough: 0.5, metal: 0.05, age: 0.35 }, lo = 1.9
  wall(m, SW, SE, lo, K1, w, { n: 3, f: 4, y: KY, fh: 3.8, w: 1.2, s: 1, h: 1.2, seed: 401, x0: 1, x1: 9.5 }, L => { m.look({ col: 0xb5543c, rough: 0.6 }); if (fine()) { q(m, L - 3, L - 2, KY + 11.5, KY + 13.6, 0.04); slab(m, L - 3.6, L - 1.4, KY + 11.3, KY + 11.45, 0, 1); m.push().move(L - 4.6, KY + 12.6, 0.3); ac(m); m.pop() } })
  on(m, SE, NE, L => { curtain(m, 0.2, L - 0.2, KY, K1, Math.round(L / 1.6), 4, 0.03, 403, { pane: PANE.nearBlack, bar: 0x4a4f52, rooms: ROOMS.shop, lit: 0.6 }); m.look({ tex: 22, col: 0x5b5d5f, rough: 0.4 }); face(m, 0, L, lo, KY); m.look({ tex: 23, col: 0x44484b, rough: 0.45 }); slab(m, -0.1, 0.25, lo, K1, 0, 0.25); slab(m, 0, L, K1 - 0.35, K1 + 0.25, 0, 0.35); slab(m, L - 9, L + 0.6, K1 + 3, K1 + 3.35, 0, 2.4, 'n'); if (fine()) board(m, 1.5, L - 11, KY + 3.8, KY + 4.9, 0.14, 0x26292b) })
  wall(m, NE, NW, lo, K1, w, { n: 3, f: 4, y: KY, fh: 3.8, w: 1.4, s: 1, h: 1.3, seed: 405 }); wall(m, NW, SW, lo, K1, w, { n: 11, f: 4, y: KY, fh: 3.8, w: 1.3, s: 1, h: 1.3, seed: 407, flat: true, skip: (i, k) => (i * 5 + k * 3) % 6 === 0 }, L => { if (!fine()) return; m.look({ tex: 25, col: 0x9c5240, rough: 0.5 }); m.quad([L - 14, KY + 4, 3.4], [L - 4, KY + 4, 3.4], [L - 4, KY + 13, 0.1], [L - 14, KY + 13, 0.1]); m.quad([L - 4, KY + 4, 3.4], [L - 14, KY + 4, 3.4], [L - 14, KY + 13, 0.06], [L - 4, KY + 13, 0.06]); m.look({ col: 0x6a6d6f, rough: 0.6 }); for (const x of [L - 14, L - 9, L - 4]) m.bar([x, KY - 1.5, 3.3], [x, KY + 4, 3.3], 0.08, 0.08, 5) })
  m.look(rib); const eave = KT - 1.3, mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], S = mid(SW, SE), N = mid(NE, NW), up = (A: P, B: P) => on(m, A, B, L => { m.quad([0, K1, 0.02], [L, K1, 0.02], [L, eave, 0.02], [0, eave, 0.02]) }); for (const [A, B] of [[SW, SE], [SE, NE], [NE, NW], [NW, SW]]) up(A, B)
  for (const [A, B, C] of [[SW, SE, S], [NE, NW, N]]) m.tri(m.v(A[0], eave, A[1], 0, 0, C === S ? 1 : -1, 0, 0), m.v(B[0], eave, B[1], 0, 0, C === S ? 1 : -1, dist(A, B), 0), m.v(C[0], KT, C[1], 0, 0, C === S ? 1 : -1, dist(A, B) / 2, 1.3))
  m.look({ tex: 25, col: 0xc9cccb, rough: 0.5, age: 0.6 }); m.quad([SE[0], eave, SE[1]], [NE[0], eave, NE[1]], [N[0], KT, N[1]], [S[0], KT, S[1]]); m.quad([NW[0], eave, NW[1]], [SW[0], eave, SW[1]], [S[0], KT, S[1]], [N[0], KT, N[1]])
  if (fine()) { m.look({ col: 0x8e9393, rough: 0.5, metal: 0.4 }); for (let i = 1; i < 12; i++) { const k = i / 12, x = S[0] + (N[0] - S[0]) * k, z = S[1] + (N[1] - S[1]) * k; m.lathe(x, KT - 0.05, z, [[0.18, 0], [0.18, 0.25], [0.32, 0.3], [0.3, 0.5], [0, 0.6]], 8) } m.look({ col: 0xd9dbda, rough: 0.5 }); for (const [A, B] of [[SW, SE], [SE, NE], [NE, NW], [NW, SW]]) on(m, A, B, L => slab(m, -0.05, L + 0.05, eave - 0.12, eave + 0.08, 0, 0.16, 'n')) }
}
/** Quality Inn: three-sided block with blunted corners, white bands and dark ribbons, the top storeys set back as white bent parapets. */
const T3: P[] = [[-884.3, 861.6], [-850.3, 892.2], [-857.5, 832.1]], cut = (a: P, b: P, d: number): P => { const L = dist(a, b); return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L] }
export const INN: P[] = [cut(T3[0], T3[2], 2.2), cut(T3[0], T3[1], 2.2), cut(T3[1], T3[0], 4), cut(T3[1], T3[2], 4), cut(T3[2], T3[1], 4), cut(T3[2], T3[0], 4)], QY = 3.4, Q1 = QY + 21.4, QT = QY + 27.4
export function inn(m: Mesher) {
  const c = PLASTER(0xeae9e4, 0.45), n = INN.length, C: P = [-863.6, 862.4], small = INN.map(p => [C[0] + (p[0] - C[0]) * 0.93, C[1] + (p[1] - C[1]) * 0.93] as P)
  INN.forEach((A, i) => { const B = INN[(i + 1) % n], L0 = dist(A, B); on(m, A, B, L => {
    m.look({ tex: 22, col: 0x6d655c, rough: 0.4 }); face(m, 0, L, QY - 2, QY); curtain(m, 0, L, QY, QY + 4, Math.max(1, Math.round(L / 2.2)), 1, 0, 421 + i, { pane: PANE.nearBlack, rooms: ROOMS.lobby, lit: 0.9, spandrel: 0.05 }); m.look(c)
    for (let k = 0; k < 5; k++) { const y = QY + 4 + k * 3.48; face(m, 0, L, y, y + 1.3, 0.16); if (fine()) { m.quad([0, y + 1.3, 0.16], [L, y + 1.3, 0.16], [L, y + 1.3, -0.12], [0, y + 1.3, -0.12]); m.quad([0, y, -0.12], [L, y, -0.12], [L, y, 0.16], [0, y, 0.16]) } } face(m, 0, L, QY + 21.4 - 0.6, Q1 + 0.9, 0.16)
    const bays = Math.max(1, Math.round(L / 3.3)); m.glass(...PANE.nearBlack, 0.5, 431 + i, { rooms: ROOMS.flat, spandrel: 0, joints: 1 }); for (let k = 0; k < 5; k++) { const y = QY + 5.3 + k * 3.48; q(m, 0, L, y, Math.min(y + 2.18, Q1 - 0.6), -0.1, 0, k + 0.2, bays, k + 0.9) }
    if (fine() && L0 > 8) { m.look(c); for (let b = 0; b <= bays; b++) { const x = L * b / bays; slab(m, Math.max(0, x - 0.35), Math.min(L, x + 0.35), QY + 5.3, Q1 - 0.6, -0.1, 0.1, 'nbt') } }
  }) }); m.look({ tex: 20, col: 0xa8a59e, rough: 0.9 }).cap(INN, Q1 + (fine() ? 0.05 : 0.9)); if (fine()) { m.look(c); m.wall([...small].map(p => [C[0] + (p[0] - C[0]) * 1.05, C[1] + (p[1] - C[1]) * 1.05] as P).reverse(), Q1, Q1 + 0.9, true); INN.forEach((A, i) => { const B = INN[(i + 1) % n]; on(m, A, B, L => slab(m, 0, L, Q1 + 0.86, Q1 + 0.96, -0.2, 0.22, '')) }) }
  small.forEach((A, i) => on(m, A, small[(i + 1) % n], L => { m.look(c); const e = Math.min(1.1, L * 0.2); m.quad([0, Q1, 0], [L, Q1, 0], [L - e, QT, -0.7], [e, QT, -0.7]); if (L > 8) { m.glass(...PANE.nearBlack, 0.6, 441 + i, { rooms: ROOMS.lobby, spandrel: 0 }); m.quad([e + 0.6, Q1 + 1.3, -0.12], [L - e - 0.6, Q1 + 1.3, -0.12], [L - e - 0.6, Q1 + 3.4, -0.37], [e + 0.6, Q1 + 3.4, -0.37], 0, 0, Math.round(L / 3), 1) } }))
  m.look({ tex: 20, col: 0xb2afa8, rough: 0.9 }).cap(small.map(p => [C[0] + (p[0] - C[0]) * 0.94, C[1] + (p[1] - C[1]) * 0.94] as P), QT)
  on(m, INN[3], INN[4], L => { board(m, L * 0.28, L * 0.72, Q1 - 0.5, Q1 + 0.85, 0.18, 0x1d4f3a, 'QUALITY INN', 0xf3e9c0, 0.95); m.look({ tex: 23, col: 0xd9d7cf, rough: 0.5 }); slab(m, L * 0.4, L * 0.6, QY + 3.6, QY + 4.1, 0.1, 3.4, 'n') })
  if (fine()) { m.push().move(C[0] - 2, QT, C[1]).turn(41); stair(m, 5, 5, 2.6, c); m.move(0, 0, 5); tank(m, 0xdcdcd6); m.move(1.9, 0, 0); tank(m, 0xdcdcd6); m.pop(); m.look({ col: 0xb5463a, rough: 0.5 }); m.bar([C[0] + 4, QT, C[1] - 9], [C[0] + 4, QT + 6, C[1] - 9], 0.12, 0.06, 6) }
}
/** Clinic house: grey and white fields, red and green window frames, blue and black boards, a steel roof that rises to the road. */
export const CLIN: P[] = [[-948.4, 874.7], [-929.2, 891.8], [-904.8, 864.9], [-924, 847.8]], CY = 1.68, CT = CY + 14.4
export function clinic(m: Mesher) {
  const c = PLASTER(0xe1e2df, 0.5), g = PLASTER(0x6f7376, 0.5, 23), lo = -0.4, w = { f: 3, y: CY + 4, fh: 3.45, w: 1.9, s: 0.8, h: 1.7 }
  const front = (A: P, B: P, seed: number, names: [string, number, number][]) => wall(m, A, B, CY + 3.1, CT, c, { ...w, n: 6, seed, frame: 0x2f7a4c, skip: i => i === 0 || i === 5 }, L => {
    m.look(g); face(m, 0, L, lo, CY); slab(m, 0, L * 0.18, CY, CT, 0, 0.35); slab(m, L * 0.82, L, CY + 3.1, CT, 0, 0.35); curtain(m, L * 0.18, L, CY, CY + 3.1, 10, 1, 0.02, seed + 1, { pane: PANE.greyGreen, rooms: ROOMS.shop, lit: 0.95, spandrel: 0.02 }); m.look({ tex: 23, col: 0xb23a32, rough: 0.5 }); if (fine()) for (let i = 1; i < 5; i++) { const x = L * (i + 1) / 6; slab(m, x - 0.14, x + 0.14, CY + 7, CT, 0, 0.3) }
    names.forEach(([t, col, ink], i) => { const y = [CY + 3.1, CT - 1.6, CT - 3.2][i], a = i ? L * 0.02 : L * 0.05, b = i ? L * 0.38 : L * 0.95; board(m, a, b, y, y + (i ? 1.5 : 2.1), 0.36, col, t, ink, i ? 0.62 : 1.15) }) })
  front(CLIN[0], CLIN[1], 501, [['REDEFINE', 0x191b1c, 0x59c07a], ['FOCUS DENTAL CARE', 0x23509a, 0xf4f6f8]]); front(CLIN[3], CLIN[0], 511, [['REDEFINE', 0x191b1c, 0xf4f4f0], ['MOTHERHOOD', 0xf1eef0, 0xa03a78]]); wall(m, CLIN[1], CLIN[2], lo, CT, c, { ...w, f: 4, y: CY + 0.4, n: 8, w: 1.4, h: 1.4, seed: 521, flat: true }); wall(m, CLIN[2], CLIN[3], lo, CT, c, { ...w, f: 4, y: CY + 0.4, n: 6, w: 1.4, h: 1.4, seed: 523, flat: true })
  top(m, CLIN, CT - 0.9, 0.9, 0xe1e2df); on4(m, CLIN, CT - 0.9, at => { at(0.5, 0.42, () => { m.look({ tex: 25, col: 0xd9dcdc, rough: 0.5, age: 0.5 }); const W = 13.3, D = 16.6; m.quad([-W, 5.2, D], [W, 5.2, D], [W, 3.6, -D * 0.7], [-W, 3.6, -D * 0.7]); m.look({ col: 0x7b8083, rough: 0.6 }); m.quad([-W, 3.52, -D * 0.7], [W, 3.52, -D * 0.7], [W, 5.12, D], [-W, 5.12, D]); if (!fine()) return; m.look({ col: 0x55595c, rough: 0.5, metal: 0.4 }); for (let i = 0; i <= 5; i++) for (const [z, h] of [[D - 1.6, 5], [0, 4.2], [-D * 0.65, 3.6]]) { const x = -W + 1.2 + (2 * W - 2.4) * i / 5; m.bar([x, 0, z], [x, h, z], 0.08, 0.08, 5); if (z > 1) m.bar([x, h - 1.6, z], [x, 5.1, z + 1.5], 0.05, 0.05, 4) } }); at(0.7, 0.4, () => stair(m, 5, 5, 2.8, c)); if (fine()) { at(0.2, 0.4, () => tank(m)); at(0.3, 0.4, () => tank(m)); at(0.4, 0.3, () => ac(m)); at(0.45, 0.3, () => ac(m)) } })
}
/** Preston Prime Mall: cream stone box, 84 m long. To the road one big glass front in a white frame, slanted at its left edge and stepped at its upper right, names over it, black boards beside it. Sides 0..3 of the map ring: SE, NE, NW, SW. */
export const MALL: P[] = [[-990.4, 835.9], [-971.7, 814.6], [-1034.8, 759.8], [-1053.5, 781.1]], MY = 1.15, MT = MY + 30.6, ML = 83.6
const stone = { tex: 24, col: 0xd9c08c, rough: 0.55, age: 0.45 }
/** Outline of the glass, along the front and above the street. Read off the frames of April 2025: foot from 0.21, top from 0.33 to 0.87 of the length. */
const GX = [0.21, 0.33, 0.76, 0.81, 0.87].map(u => u * ML), G1 = MY + 25.2, G2 = MY + 22, G3 = MY + 18.4
export function mallFront(m: Mesher) {
  on(m, MALL[3], MALL[0], L => {
    const [a, b, c, d, e] = GX, y0 = MY; m.look(stone); face(m, 0, a, MY - 1.4, MT + 1.4); face(m, a, b, G1, MT + 1.4); face(m, b, c, G1, MT + 1.4); face(m, c, d, G2, MT + 1.4); face(m, d, e, G3, MT + 1.4); face(m, e, L, MY - 1.4, MT + 1.4); m.quad([a, y0, 0], [b, G1, 0], [a, G1, 0], [a, G1, 0], a, y0, a, G1); m.look({ tex: 22, col: 0x8a8378, rough: 0.4 }); face(m, a, e, MY - 1.4, MY)
    const z = -0.6, nf = 6; m.glass(...PANE.ribbon, 0.75, 601, { rooms: ROOMS.shop, spandrel: 0.16, joints: 1 }); const uv = (x: number, y: number) => [(x - a) / 1.55, (y - y0) / (G1 - y0) * nf] as const, pane = (x0: number, x1: number, t: number) => { const [u0, v0] = uv(x0, y0), [u1, v1] = uv(x1, t); q(m, x0, x1, y0, t, z, u0, v0, u1, v1) }
    pane(b, c, G1); pane(c, d, G2); pane(d, e, G3); const N = fine() ? 9 : 3; for (let i = 0; i < N; i++) { const s = a + (b - a) * i / N, t = a + (b - a) * (i + 1) / N, h = (x: number) => y0 + (G1 - y0) * (x - a) / (b - a), A = uv(s, y0), B = uv(t, h(t)); const v = [m.v(s, y0, z, 0, 0, 1, A[0], A[1]), m.v(t, y0, z, 0, 0, 1, B[0], A[1]), m.v(t, h(t), z, 0, 0, 1, B[0], B[1]), m.v(s, h(s), z, 0, 0, 1, A[0], uv(s, h(s))[1])]; m.tri(v[0], v[1], v[2]); m.tri(v[0], v[2], v[3]) }
    // white frame round the glass
    m.look({ tex: 23, col: 0xf0efeb, rough: 0.4 }); const F = 0.9, o = 0.55, strip = (p: P, r: P) => { const l = Math.hypot(r[0] - p[0], r[1] - p[1]), nx = -(r[1] - p[1]) / l * F, ny = (r[0] - p[0]) / l * F; m.quad([p[0], p[1], o], [r[0], r[1], o], [r[0] + nx, r[1] + ny, o], [p[0] + nx, p[1] + ny, o]); m.quad([r[0], r[1], o], [p[0], p[1], o], [p[0], p[1], z], [r[0], r[1], z]); m.quad([p[0] + nx, p[1] + ny, o], [r[0] + nx, r[1] + ny, o], [r[0] + nx, r[1] + ny, 0], [p[0] + nx, p[1] + ny, 0]) }
    strip([a, y0], [b, G1]); strip([b, G1], [c, G1]); strip([c, G1], [c, G2]); strip([c, G2], [d, G2]); strip([d, G2], [d, G3]); strip([d, G3], [e, G3]); strip([e, G3], [e, y0])
    if (!fine()) return; m.look({ col: 0x9aa7aa, rough: 0.4, metal: 0.5 }); for (let x = b; x < e; x += 3.1) slab(m, x - 0.05, x + 0.05, y0, x < c ? G1 : x < d ? G2 : G3, z, z + 0.16, 'nbt'); for (let k = 1; k < nf; k++) { const y = y0 + (G1 - y0) * k / nf, r = y < G3 ? e : y < G2 ? d : c; slab(m, a + (b - a) * k / nf, r, y - 0.07, y + 0.07, z, z + 0.14, 'new') }
  })
}
export function mallNames(m: Mesher) {
  on(m, MALL[3], MALL[0], L => {
    m.look({ tex: 23, col: 0x7a5a40, rough: 0.5 }); slab(m, -0.2, L + 0.2, MT + 1.1, MT + 1.5, -0.3, 0.3, ''); if (!fine()) return
    board(m, GX[1] + 6, GX[1] + 24, G1 - 5.2, G1 - 3, -0.45, 0x2c4a50, 'PRESTON PRIME', 0xe9f4f2, 1.55); board(m, GX[1] + 9, GX[1] + 21, G1 - 7.6, G1 - 5.6, -0.45, 0x2c4a50, 'PVR CINEMAS', 0x8fe0dc, 1.15)
    for (const [x0, x1, y0, y1] of [[2, 7.6, MT - 7, MT - 1.4], [3, 9, MY + 15.5, MY + 18.4], [3, 8, MY + 11, MY + 14], [L - 8.6, L - 3.4, MY + 13, MY + 16.4], [L - 8.6, L - 3.4, MY + 8.4, MY + 11.8]]) board(m, x0, x1, y0, y1, 0.02, 0x1b1a19)
    m.look({ tex: 24, col: 0xc7ab74, rough: 0.55, age: 0.5 }); for (const y of [MY + 6.2, MY + 12.4, MY + 18.6, G1 + 2]) { slab(m, 0, y < G3 ? GX[0] + (GX[1] - GX[0]) * (y - MY) / (G1 - MY) - 1 : L, y - 0.05, y + 0.05, 0, 0.05, 'new'); if (y < G3) slab(m, GX[4] + 1, L, y - 0.05, y + 0.05, 0, 0.05, 'new') }
    m.look({ col: 0x2b2f31, rough: 0.3 }); for (let k = 0; k < 5; k++) for (const x of [L - 2.4, L - 1.5]) slab(m, x, x + 0.6, MY + 6 + k * 4.4, MY + 7.6 + k * 4.4, 0, 0.03, 'nbt')
    // entrance: white portal with a glass porch
    const c = GX[2] - 6; m.look({ tex: 23, col: 0xf2f1ed, rough: 0.4 }); for (const x of [c - 6, c + 5.3]) slab(m, x, x + 0.7, MY - 0.8, MY + 5.6, -0.5, 4.2, ''); slab(m, c - 6, c + 6, MY + 5.6, MY + 6.4, -0.5, 4.2, ''); m.glass(...PANE.greyGreen, 0.95, 611, { rooms: ROOMS.lobby, spandrel: 0.05 }); q(m, c - 5.3, c + 5.3, MY, MY + 5.6, 1.2, 0, 0, 7, 1); m.look({ col: 0x8f9699, rough: 0.4, metal: 0.5 }); for (let i = 1; i < 7; i++) slab(m, c - 5.3 + i * 10.6 / 7 - 0.04, c - 5.3 + i * 10.6 / 7 + 0.04, MY, MY + 5.6, 1.2, 1.3, 'nbt')
  })
}
export function mallSides(m: Mesher) {
  const [S, E, N, W] = MALL, w = (n: number, seed: number) => ({ n, f: 5, y: MY + 5, fh: 5, w: 1, s: 1.6, h: 1.6, seed, rooms: ROOMS.shop }); wall(m, S, E, MY - 1.4, MT + 1.4, stone, { ...w(5, 621), skip: (i, k) => (i + k) % 3 === 2 }); wall(m, N, W, MY - 1.4, MT + 1.4, stone, { ...w(6, 623), skip: i => i > 3 }, L => { for (const [x, y] of [[L - 7, MT - 6], [L - 7, MY + 15], [L - 7, MY + 10]]) if (fine()) board(m, x, x + 5, y, y + 3.6, 0.02, 0x1b1a19) })
  wall(m, E, N, MY - 1.4, MT + 1.4, stone, { ...w(16, 625), flat: true, skip: (i, k) => (i * 3 + k * 7) % 5 < 2 }, L => { m.look({ tex: 26, col: 0x7d8588, rough: 0.5, age: 0.7 }); for (const x of [8, 20, 60]) slab(m, x, x + 5, MY - 0.4, MY + 4.4, 0, 0.06); m.look({ tex: 28, col: 0xb5b9ba, rough: 0.5 }); if (fine()) for (const x of [32, 34, 47]) slab(m, x, x + 1.1, MY + 4, MT + 1, 0, 0.7) })
}
export function mallRoof(m: Mesher) {
  top(m, MALL, MT, 1.4, 0xd9c08c); on4(m, MALL, MT, at => {
    // the plan's long sides run along t: s across, t along. guess: what stands on the roof; only that plant shows over the edge
    at(0.45, 0.3, () => m.look({ ...stone, col: 0xcbb688 }).box(0, 0, 0, 17, 3, 26)); if (!fine()) return; for (let i = 0; i < 6; i++) at(0.3 + 0.4 * (i % 2), 0.6 + 0.09 * Math.floor(i / 2), () => { m.look({ col: 0xa9b5b0, rough: 0.6, age: 0.6 }).box(0, 0.4, 0, 4.4, 2.6, 4.4, ''); m.look({ col: 0x8b9492, rough: 0.5 }).lathe(0, 3, 0, [[1.8, 0], [1.6, 0.6], [1.45, 0.6], [1.45, 0.1], [0, 0.1]], 12) }); for (let i = 0; i < 4; i++) at(0.85, 0.62 + i * 0.05, () => tank(m, 0xd9d9d3, 1, 2)); at(0.4, 0.9, () => stair(m, 5, 6, 3, stone)); at(0.8, 0.85, () => shed(m, 6, 9, 2.6, 0xb9bdbd, 0.3))
  })
}
