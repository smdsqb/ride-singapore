import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { ac, board, curtain, face, fine, on, on4, PLASTER, type P, q, shed, shops, slab, stair, tank, top, wall } from './kit'
/** Lux Hospitals and its neighbours at the main road, the school behind, the restaurant block beside Gardenia. Corners from the map, heights from pictures 20 and 24. */
const WHITE = PLASTER(0xe4e3de, 0.5), GREY = PLASTER(0xb9bcbc, 0.7)
export const LUX: P[] = [[-925.5, 515.7], [-908.6, 513.1], [-910.7, 500.3], [-927.5, 502.9]], LY = 6.43, LT = LY + 20
export const ARCH: P[] = [[-922.6, 499.6], [-908.6, 497.4], [-910.3, 486.4], [-924.3, 488.6]], AY = 6.8, AT_ = AY + 15.4
export const SHOW: P[] = [[-915.8, 541.4], [-899.6, 538.9], [-902.6, 519.4], [-918.8, 521.9]], SY = 6, ST_ = SY + 14.4
export const TOWER: P[] = [[-913.6, 555.2], [-898.8, 552.9], [-900.8, 539.1], [-915.8, 541.4]], TT = SY + 18.6
export const PERF: P[] = [[-911.7, 575.2], [-898.5, 573.1], [-900.3, 561.5], [-913.6, 563.6]], PY = 5.27, PT_ = PY + 19.5
export const SCHOOL: P[] = [[-1011.1, 537.6], [-992.3, 542], [-980.9, 493.9], [-999.7, 489.5]], EY = 4.3, ET = EY + 18.5
export const ISH: P[] = [[-948.9, 382], [-938, 392.9], [-928.1, 383], [-939, 372.1]], IY = 8.85, IT = IY + 30.7
/** Dark glass front over a canopy, white plastered sides, curved balconies at the back, a striped sheet roof. */
export function lux(m: Mesher) {
  const f = 5, fh = 3.2, y = LY + 4, [SW, SE, NE, NW] = LUX
  wall(m, SW, SE, LY - 1.2, LT + 1, WHITE, { n: 4, f, y, fh, w: 1.5, s: 0.9, h: 1.3, seed: 31, x0: 1 }); wall(m, NE, NW, LY - 1.2, LT + 1, WHITE, { n: 4, f, y, fh, w: 1.4, s: 0.9, h: 1.3, seed: 33, flat: true })
  wall(m, NW, SW, LY - 1.2, LT + 1, WHITE, { n: 3, f, y, fh, w: 1.4, s: 0.9, h: 1.3, seed: 35, x0: 4.5 }, () => { for (let k = 0; k < f; k++) { m.look(WHITE); m.lathe(2.4, y + k * fh - 0.15, 0, [[0, 0], [1.9, 0], [1.9, 1], [1.78, 1], [1.78, 0.15], [0, 0.15]], fine() ? 10 : 5); if (fine()) { m.look({ col: 0x9f3a30, rough: 0.6 }); m.lathe(2.4, y + k * fh + 0.85, 0, [[1.92, 0], [1.94, 0.1], [1.76, 0.1]], 10) } } })
  on(m, SE, NE, L => {
    curtain(m, 0.35, L - 0.35, LY + 4.4, LT + 0.4, 8, 5, 0.12, 37, { pane: PANE.nearBlack, bar: 0x202427, spandrel: 0.3 }); m.look({ tex: 23, col: 0x3a3e42, rough: 0.4 }); slab(m, 0, 0.35, LY - 1, LT + 1, 0, 0.3); slab(m, L - 0.35, L, LY - 1, LT + 1, 0, 0.3); slab(m, 0.35, L - 0.35, LT + 0.4, LT + 1, 0, 0.3)
    m.look({ tex: 23, col: 0x2a2d30, rough: 0.4 }); slab(m, 0.35, L - 0.35, LY + 5.2, LY + 7.2, 0.23, 0.34); if (fine()) board(m, 0.6, L - 0.6, LY + 5.3, LY + 7.1, 0.3, 0x2a2d30, 'LUX HOSPITALS', 0xe8eef0, 1.05)
    m.glass(...PANE.greyGreen, 0.9, 38, { rooms: ROOMS.lobby, spandrel: 0.05 }); q(m, 0.35, L - 0.35, LY, LY + 4.4, -0.9 + 0.95, 0, 0, 6, 1)
    m.look({ tex: 23, col: 0xc9ccca, rough: 0.45 }); slab(m, -0.4, L + 0.4, LY + 3.7, LY + 4.25, 0.05, 3.6, 'n'); m.look({ tex: 23, col: 0x8a8f92, rough: 0.4 }); if (fine()) for (const x of [0.6, L / 2 - 2, L / 2 + 2, L - 0.6]) m.bar([x, LY - 0.6, 3.1], [x, LY + 3.7, 3.1], 0.16, 0.16, 8)
    if (fine()) { m.look({ tex: 22, col: 0x8a8680, rough: 0.5 }); slab(m, 0.4, L - 0.4, LY - 0.8, LY + 0.02, 0.05, 1.4); m.look({ col: 0x7e8486, rough: 0.4, metal: 0.5 }); for (let i = 0; i <= 6; i++) { const x = 0.35 + (L - 0.7) * i / 6; slab(m, x - 0.04, x + 0.04, LY, LY + 3.7, 0.05, 0.13, 'nbt') } }
  })
  top(m, LUX, LT, 1, 0xe4e3de); on4(m, LUX, LT, at => { at(0.72, 0.5, () => { m.look(WHITE).box(0, 0, 0, 8, 2.4, 11); m.push().move(0, 2.4, 0); shed(m, 8.8, 11.6, 0.3, 0xe2e5e6, 0.3); m.pop(); if (fine()) { m.look({ tex: 25, col: 0x4a83b8, rough: 0.5 }); m.quad([1.6, 2.86, 5.9], [4.4, 2.86, 5.9], [4.4, 3.06, -5.8], [1.6, 3.06, -5.8]) } }); if (fine()) { at(0.2, 0.3, () => tank(m)); at(0.2, 0.55, () => tank(m)); at(0.22, 0.8, () => ac(m)); at(0.32, 0.85, () => ac(m)) } })
}
/** White block with one great arch to the road, black name board over it (cannot be read), a roof terrace with balustrade and sheet roof. */
export function arch(m: Mesher) {
  const [SW, SE, NE, NW] = ARCH, w = (n: number, seed: number) => ({ n, f: 4, y: AY, fh: 3.6, w: 1.1, s: 1.1, h: 1.2, seed })
  wall(m, SW, SE, AY - 1.2, AT_ + 0.3, WHITE, w(3, 41)); wall(m, NE, NW, AY - 1.2, AT_ + 0.3, WHITE, w(4, 43)); wall(m, NW, SW, AY - 1.2, AT_ + 0.3, GREY, { ...w(4, 44), skip: (i, k) => (i * 3 + k * 5) % 7 === 0 })
  on(m, SE, NE, L => {
    const c = L / 2, R = 2.7, s = AY + 5.4, N = fine() ? 16 : 8, pt = (i: number): P => { const a = Math.PI * (1 - i / N); return [c + Math.cos(a) * R, s + Math.sin(a) * R * 1.12] }; m.look(WHITE)
    face(m, 0, c - R, AY - 1.2, AT_ + 0.3); face(m, c + R, L, AY - 1.2, AT_ + 0.3); for (let i = 0; i < N; i++) { const a = pt(i), b = pt(i + 1); m.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], AT_ + 0.3, 0], [a[0], AT_ + 0.3, 0], a[0], a[1], b[0], AT_ + 0.3) }
    const d = 3; m.look({ col: 0x2a2826, rough: 0.8 }); q(m, c - R, c + R, AY, s + R * 1.12, -d); m.glass(...PANE.nearBlack, 0.9, 45, { rooms: ROOMS.lobby }); q(m, c - 1.8, c + 1.8, AY + 0.9, AY + 4.2, -d + 0.05, 0, 0, 3, 1); m.look({ tex: 22, col: 0x8f8a82, rough: 0.5 }); m.quad([c - R, AY + 0.6, 0], [c + R, AY + 0.6, 0], [c + R, AY + 0.6, -d], [c - R, AY + 0.6, -d]); face(m, c - R, c + R, AY - 1.2, AY + 0.6)
    m.look(PLASTER(0xd2d0c8, 0.5)); m.quad([c - R, AY, 0], [c - R, AY, -d], [c - R, s, -d], [c - R, s, 0]); m.quad([c + R, AY, -d], [c + R, AY, 0], [c + R, s, 0], [c + R, s, -d]); for (let i = 0; i < N; i++) { const a = pt(i), b = pt(i + 1); m.quad([a[0], a[1], -d], [b[0], b[1], -d], [b[0], b[1], 0], [a[0], a[1], 0]) }
    if (!fine()) return; m.look(PLASTER(0xefeee9, 0.35)); for (let i = 0; i < N; i++) { const a = pt(i), b = pt(i + 1), o = (p: P): P => [c + (p[0] - c) * 1.14, s + (p[1] - s) * 1.14], A = o(a), B = o(b); m.quad([a[0], a[1], 0.14], [b[0], b[1], 0.14], [B[0], B[1], 0.14], [A[0], A[1], 0.14]); m.quad([A[0], A[1], 0.14], [B[0], B[1], 0.14], [B[0], B[1], 0], [A[0], A[1], 0]) } slab(m, c - R * 1.14, c - R, AY, s, 0, 0.14); slab(m, c + R, c + R * 1.14, AY, s, 0, 0.14)
    slab(m, 0, L, AT_ - 3.5, AT_ - 3.3, 0, 0.3); slab(m, 0, L, AT_ + 0.1, AT_ + 0.35, 0, 0.35); board(m, c - 2.1, c + 2.1, AT_ - 2.9, AT_ - 1.5, 0.02, 0x17181a); m.look({ tex: 22, col: 0x8f8a82, rough: 0.5 }); for (let i = 0; i < 4; i++) slab(m, c - R - 0.4, c + R + 0.4, AY - 1, AY + 0.45 - i * 0.15, 0.02 + i * 0.32, 0.34 + i * 0.32)
  })
  m.look({ tex: 20, col: 0xa9a69f, rough: 0.9 }).cap(ARCH, AT_ + 0.3); on4(m, ARCH, AT_ + 0.3, at => {
    at(0.3, 0.3, () => stair(m, 3.6, 4, 2.8, WHITE)); at(0.75, 0.5, () => shed(m, 6, 8.5, 3, 0xcfd2d0, 0.4)); if (!fine()) return; at(0.28, 0.75, () => tank(m))
    m.look(PLASTER(0xe9e8e2, 0.4)); const T = Math.hypot(ARCH[3][0] - ARCH[0][0], ARCH[3][1] - ARCH[0][1]); at(0.985, 0.5, () => { m.box(0, 0.85, 0, 0.26, 0.14, T - 0.3, ''); for (let i = 0; i <= 16; i++) m.lathe(0, 0, -T / 2 + 0.3 + (T - 0.6) * i / 16, [[0.07, 0], [0.11, 0.3], [0.06, 0.85]], 4) })
  })
}
/** Car showroom: glass at the street, white band with the name, brown slats, dark ribbon, roof terrace under a sheet; beside it a tower in perforated grey sheet. */
export function showroom(m: Mesher) {
  const [SW, SE, NE, NW] = SHOW, g = PLASTER(0xa9adae, 0.7); wall(m, NE, NW, SY - 1.2, ST_ + 0.9, g, { n: 5, f: 4, y: SY, fh: 3.6, w: 1.5, s: 1, h: 1.3, seed: 51, flat: true }); wall(m, NW, SW, SY - 1.2, ST_ + 0.9, WHITE, { n: 6, f: 4, y: SY, fh: 3.6, w: 1.5, s: 1, h: 1.3, seed: 53, flat: true, skip: (i, k) => (i + k * 2) % 5 === 0 }); wall(m, SW, SE, SY - 1.2, ST_ + 0.9, g)
  on(m, SE, NE, L => {
    curtain(m, 0, L, SY, SY + 3.7, 8, 1, 0.02, 54, { pane: PANE.greyGreen, rooms: ROOMS.shop, lit: 0.95, spandrel: 0.05, bar: 0x9aa0a3 }); board(m, 0, L, SY + 3.7, SY + 5.3, 0, 0xecebe6); if (fine()) board(m, 5.5, L - 3.5, SY + 3.95, SY + 5.05, 0.08, 0xf2f1ec, 'MARUTI SUZUKI', 0xc0272d, 0.85)
    m.look({ tex: 23, col: 0x5b3b31, rough: 0.6 }); face(m, 0, L, SY + 5.3, SY + 9); if (fine()) { m.look({ col: 0x6d463a, rough: 0.6 }); for (let y = SY + 5.4; y < SY + 8.95; y += 0.32) slab(m, 0, L, y, y + 0.17, 0, 0.12, 'new') }
    curtain(m, 0, L, SY + 9, SY + 12.9, 13, 1, 0.02, 55, { pane: PANE.nearBlack, spandrel: 0.1 }); m.look({ tex: 23, col: 0xdedcd5, rough: 0.5 }); slab(m, -0.1, L + 0.1, SY + 12.9, ST_ + 0.9, 0, 0.35); slab(m, 0, L, SY + 8.9, SY + 9.1, 0, 0.3)
    board(m, L * 0.42, L * 0.82, SY + 13, SY + 14.4, 0.36, 0x1c1b1a, 'POUR HOUSE 7', 0xe8b52e, 0.75); m.look({ tex: 22, col: 0x77736c, rough: 0.5 }); slab(m, 0, L, SY - 1.2, SY, -0.05, 0.12)
  })
  top(m, SHOW, ST_, 0.9, 0xd4d3cd); on4(m, SHOW, ST_, at => { at(0.76, 0.48, () => shed(m, 7, 18.4, 3, 0x6b4a3c, 0.7)); at(0.2, 0.7, () => stair(m, 4, 4.6, 2.8, GREY)); if (!fine()) return; at(0.2, 0.45, () => tank(m)); at(0.32, 0.45, () => tank(m)); for (let i = 0; i < 9; i++) at(0.95, 0.06 + i * 0.11, () => { m.look({ tex: 20, col: 0x8a5a44, rough: 0.9 }).box(0, 0, 0, 0.5, 1, 0.5); m.look({ tex: 14, col: 0x4d6b2f, rough: 0.9, tri: true }).lathe(0, 0.95, 0, [[0.1, 0], [0.42, 0.3], [0.5, 0.75], [0, 1.45]], 6) }) })
  if (fine()) { m.look({ tex: 25, col: 0x7fb2d3, rough: 0.5, age: 0.6 }); on(m, NW, SW, L => { for (const [x, y] of [[L * 0.55, SY + 10.4], [L * 0.78, SY + 6.6]]) for (let i = 0; i < 4; i++) { const a = i * 0.36, b = a + 0.36, p = (t: number) => [Math.sin(t) * 2.1, y + Math.cos(t) * 1.1 - 1.1]; const u = p(a), v = p(b); m.quad([x - 2.4, v[1], v[0]], [x + 2.4, v[1], v[0]], [x + 2.4, u[1], u[0]], [x - 2.4, u[1], u[0]]) } }) }
  const [a, b, c, d] = TOWER; wall(m, d, a, SY - 1.2, TT, PLASTER(0xc3c8ca, 0.6), { n: 3, f: 5, y: SY, fh: 3.6, w: 1, s: 1.2, h: 1, seed: 57 }); wall(m, a, b, SY - 1.2, TT, PLASTER(0xbcc6cc, 0.6), { n: 1, f: 5, y: SY, fh: 3.6, w: 3, s: 1.6, h: 0.7, seed: 58, x0: 4, x1: 10 }); wall(m, c, d, ST_, TT, PLASTER(0xbcc6cc, 0.6)); perforated(m, b, c, SY - 1, TT, 0xb4b8b9, 0x6f7476)
  top(m, TOWER, TT - 0.9, 0.9, 0xc3c8ca); if (fine()) on4(m, TOWER, TT - 0.9, at => { at(0.3, 0.5, () => ac(m)); at(0.5, 0.5, () => ac(m)); at(0.7, 0.4, () => tank(m)) })
}
/** Sheet with round holes in panels of about 1.2 by 2.4 m before a dark ground. */
function perforated(m: Mesher, A: P, B: P, y0: number, y1: number, col: number, back: number, x0 = 0, x1 = NaN) {
  on(m, A, B, L => { const b = Number.isNaN(x1) ? L : x1; m.look({ tex: 23, col: fine() ? back : col, rough: 0.6, age: 0.6 }); face(m, x0, b, y0, y1, 0); if (!fine()) return; m.look({ tex: PATTERN.holes, pitch: 0.24, fill: 0.62, col, rough: 0.5 }, BUCKET.CUT); q(m, x0, b, y0 + 0.3, y1, 0.3); m.look({ col: 0x8f9496, rough: 0.5, metal: 0.4 }); for (let x = x0; x <= b + 0.01; x += (b - x0) / Math.round((b - x0) / 1.25)) slab(m, x - 0.025, x + 0.025, y0 + 0.3, y1, 0.02, 0.33, 'nbt'); for (let y = y0 + 0.3; y < y1; y += 2.4) slab(m, x0, b, y - 0.025, y + 0.025, 0.02, 0.32, 'new') })
}
/** White house with small windows; to the road a screen of perforated sheet with a yellow portal and an ochre fin that stands over the roof. */
export function perf(m: Mesher) {
  const [SW, SE, NE, NW] = PERF, R = PY + 16.4, w = (n: number, seed: number) => ({ n, f: 5, y: PY, fh: 3.25, w: 1.2, s: 1, h: 1.2, seed }); wall(m, SW, SE, PY - 1.2, R + 1, WHITE, { ...w(4, 61), x1: 8.4 }, L => { m.look(WHITE); slab(m, 8.6, L, PY - 1.2, PT_, 0, 1.6); if (fine()) { m.look({ tex: 23, col: 0xe0a62c, rough: 0.5 }); slab(m, L - 3, L - 0.3, PY + 5.6, PY + 8.6, 1.6, 1.72) } }); wall(m, NW, SW, PY - 1.2, R + 1, WHITE, { ...w(4, 63), flat: true }); wall(m, NE, NW, PY - 1.2, R + 1, WHITE, { ...w(4, 65), flat: true })
  perforated(m, SE, NE, PY + 4.2, PY + 15.2, 0xd9dbd9, 0x7d8284); on(m, SE, NE, L => {
    m.glass(...PANE.greyGreen, 0.85, 66, { rooms: ROOMS.shop, spandrel: 0.05 }); q(m, 0, L, PY - 0.2, PY + 4.2, 0.02, 0, 0, 5, 1); m.look({ tex: 23, col: 0xe3a51f, rough: 0.45 }); slab(m, 0.2, L - 0.2, PY + 7, PY + 8.1, 0.3, 1.2, 'n'); for (const x of [0.2, L - 1]) slab(m, x, x + 0.8, PY - 0.8, PY + 7, 0.02, 1.2)
    m.look({ tex: 23, col: 0xe5e4df, rough: 0.5 }); slab(m, 0, L, PY + 15.2, R + 1, 0, 0.4); m.look({ tex: 24, col: 0xc49a58, rough: 0.5 }); slab(m, 0.3, 3.3, PY + 8.1, PT_, -0.5, 1, '')
  }); top(m, PERF, R, 1, 0xe4e3de, 0x9b7a66); on4(m, PERF, R, at => { at(0.8, 0.3, () => stair(m, 3.4, 4.6, 2.7, WHITE)); if (fine()) { at(0.25, 0.7, () => tank(m)); at(0.4, 0.7, () => tank(m)); at(0.5, 0.3, () => ac(m)) } })
}
/** Low roofs between the tall houses: the green sheet beside the hospital, and the shop annex before the house with the portal. */
export const GREEN: P[] = [[-919.6, 521.4], [-909, 519.8], [-909.9, 513.8], [-920.5, 515.4]], ANNEX: P[] = [[-905.6, 562.2], [-895.3, 560.6], [-896.6, 553.1], [-906.9, 554.7]]
export function low(m: Mesher) {
  const sheet = (r: P[], y: number, col: number) => { const [A, B, C, D] = r; m.look({ tex: 25, col, rough: 0.5, age: 0.6 }); m.quad([A[0], y, A[1]], [B[0], y, B[1]], [C[0], y + 0.5, C[1]], [D[0], y + 0.5, D[1]]) }
  GREEN.forEach((A, i) => wall(m, A, GREEN[(i + 1) % 4], SY - 1.2, SY + 4.4 + (i === 2 ? 0.5 : i ? 0.25 : 0), GREY, undefined, L => { if (i === 1) { m.look({ tex: 26, col: 0x6f7f8c, rough: 0.5, age: 0.7 }); slab(m, 1, L - 1, SY - 0.2, SY + 3, 0, 0.05) } })); sheet(GREEN, SY + 4.5, 0x1f7f78)
  ANNEX.forEach((A, i) => wall(m, A, ANNEX[(i + 1) % 4], i === 1 ? PY + 4 : PY - 1, PY + 4.7, WHITE, undefined, L => { if (i === 1) shops(m, L, PY + 0.1, 3.95, 91, WHITE, { bay: 3.6, shut: 0.2 }) })); sheet(ANNEX, PY + 4.75, 0xa9cfc4)
}
/** The school: cream and white upright fields with a blue band on the south end, long sides cream, roof in two levels. */
export function school(m: Mesher) {
  const [SW, SE, NE, NW] = SCHOOL, c = PLASTER(0xd9c08a, 0.5), W = PLASTER(0xe9e6dc, 0.45), w = { f: 5, y: EY, fh: 3.7, w: 1.9, s: 1, h: 1.4, frame: 0xf0efea }
  wall(m, SE, NE, EY - 1.4, ET + 1, c, { ...w, n: 12, seed: 71, flat: true, skip: (i, k) => k === 0 && i % 4 === 1 }, L => fields(m, L, 4)); wall(m, NW, SW, EY - 1.4, ET + 1, c, { ...w, n: 12, seed: 73, flat: true }, L => fields(m, L, 4)); wall(m, NE, NW, EY - 1.4, ET + 1, W, { ...w, n: 5, seed: 75, flat: true })
  wall(m, SW, SE, EY - 1.4, ET + 1, c, { ...w, n: 6, seed: 77, w: 1.3, skip: (i, k) => (i === 2 || i === 3) && k > 0 }, L => { m.look(W); slab(m, L * 0.36, L * 0.64, EY + 3.7, ET + 1.6, 0, 0.35); m.look(PLASTER(0x5277a8, 0.45)); slab(m, 0, L * 0.36, EY + 10.6, EY + 11.9, 0, 0.12); slab(m, L * 0.64, L, EY + 10.6, EY + 11.9, 0, 0.12); if (fine()) board(m, L * 0.2, L * 0.8, ET - 1.2, ET + 0.6, 0.36, 0x27508c, 'EUROSCHOOL', 0xf6f6f2, 1.1) })
  top(m, SCHOOL, ET, 1, 0xd9c08a, 0x8f8d88); on4(m, SCHOOL, ET, at => { at(0.6, 0.3, () => stair(m, 7, 6, 3.2, c)); at(0.5, 0.74, () => m.look({ tex: 20, col: 0xb6b2a8, rough: 0.9 }).box(0, 0, 0, 13, 1.9, 21)); if (!fine()) return; for (let i = 0; i < 4; i++) at(0.2 + 0.1 * i, 0.5, () => tank(m)); at(0.3, 0.15, () => ac(m)) })
  function fields(m: Mesher, L: number, n: number) { if (!fine()) return; m.look(PLASTER(0x56708f, 0.5)); for (let i = 0; i < n; i++) { const x = L * (i + 0.5) / n; slab(m, x - 2.6, x + 2.6, EY + 3.7 * (1 + i % 3) + 2.55, EY + 3.7 * (1 + i % 3) + 3.45, 0, 0.1) } }
}
/** Restaurant block beside Gardenia: white panels, dark glass strips between cream piers to the south, a red-brown fin at the road corner, dark glass behind the curved foot. */
export function ishtaa(m: Mesher) {
  const [W, S, E, N] = ISH, c = PLASTER(0xe6e2d6, 0.45, 23), f = 9, y = IY + 3.4, fh = (IT - y) / f
  wall(m, W, S, IY - 1.4, IT + 1.1, c, undefined, L => { for (let i = 0; i < 4; i++) { const x = 1.2 + i * (L - 1.2) / 4; curtain(m, x, x + 2.1, IY + 3.4, IT - 1.4, 2, 9, 0.05, 81 + i, { pane: PANE.petrol, bar: 0x4d5356 }) } m.look(PLASTER(0xd9c9a4, 0.4, 23)); for (let i = 0; i <= 4; i++) { const x = 0.05 + i * (L - 1.2) / 4; slab(m, x, x + 1.05, IY - 1.2, IT - 0.6, 0.05, 0.45) } })
  wall(m, S, E, IY - 1.4, IT + 1.1, c, { n: 3, f, y, fh, w: 3.1, s: 1.5, h: 0.75, seed: 85, x0: 1.4, rooms: ROOMS.office, pane: PANE.nearBlack }, L => { m.look({ tex: 23, col: 0x9a4a33, rough: 0.55 }); slab(m, -0.1, 1, IY + 6, IT + 1.8, 0, 0.7); curtain(m, 1.2, L, IY, IY + 5, 7, 1, 0.17, 86, { pane: PANE.nearBlack, rooms: ROOMS.lobby }); m.look(c); m.lathe(L / 2, IY + 5, -5, [[0, 0], [7.2, 0], [7.2, 0.7], [0, 0.7]], fine() ? 28 : 10); if (fine()) board(m, 3.2, L - 2.2, IT - 1.4, IT + 0.5, 0.02, 0x7c2f24, 'ISHTAA', 0xf3e3b8, 1.1) })
  wall(m, E, N, IY - 1.4, IT + 1.1, c, { n: 4, f, y, fh, w: 1.6, s: 1, h: 1.4, seed: 87 }); wall(m, N, W, IY - 1.4, IT + 1.1, c, { n: 4, f, y, fh, w: 1.4, s: 1, h: 1.3, seed: 89, flat: true })
  top(m, ISH, IT, 1.1, 0xe6e2d6); on4(m, ISH, IT, at => { at(0.3, 0.7, () => stair(m, 4, 5, 3, c)); at(0.68, 0.4, () => shed(m, 7, 8, 2.8, 0xbfc4c4, 0.4)); if (!fine()) return; at(0.24, 0.2, () => tank(m)); at(0.4, 0.2, () => tank(m)); at(0.12, 0.45, () => ac(m)) })
}
