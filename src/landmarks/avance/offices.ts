import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { dist, each, fine, inset, on, orient, type P, parapet, q, rnd, slab } from './frame'
import { cooler, punched, room, rows, solar } from './kit'
/** The older houses of the campus. Outlines: OpenStreetMap (ids in ids.ts). Roof heights, metres over the datum: H04 83.9, Quest 86.7 (laser and raster agree with the cameras of pictures 42 and 43), H02 78.6, Hub 84.5, H01A 80. */
const plaster = (m: Mesher, col: number, age = 0.7) => m.look({ tex: 18, col, rough: 0.88, age })
/** Roof frame: x along the edge a-b, z towards the inside is negative. */
const roof = (m: Mesher, a: P, b: P, y: number, f: () => void) => on(m, a, b, () => { m.push().move(0, y, 0); f(); m.pop() })
const cols = (L: number, n: number, w: number, a = 0, b = L): P[] => Array.from({ length: n }, (_, i) => { const x = a + (b - a) * (i + 0.5) / n; return [x - w / 2, x + w / 2] as P })

// ---- H04, Cognizant: west, south, east, north
export const H04 = orient([[-1346, -835], [-1298, -820], [-1268, -914], [-1316, -929]])
const T4 = 83.9, F4 = 43.2, S4 = 3.75, PINK = 0xb49f90, BEIGE = 0xc0b6a8, PALE = 0xe0dfda
const block = (m: Mesher, x0: number, x1: number, seed: number) => { // white corner block that stands out, with glass slots and grey louvres
  plaster(m, PALE, 0.5); slab(m, x0, x1, 47.5, T4 + 0.8, 0, 1.2, 'n'); const w = x1 - x0; m.glass(...PANE.nearBlack, 0.5, seed, { spandrel: 0.1, joints: 1 }); q(m, x0 + w * 0.5, x1 - 0.6, 58, 71, 1.24, 0, 0, 3, 3.5); m.look({ tex: 25, col: 0x9a9d9e, rough: 0.6, metal: 0.3 }); q(m, x0 + w * 0.15, x0 + w * 0.7, 49.5, 56.5, 1.24); q(m, x0 + w * 0.2, x0 + w * 0.7, 75, 79, 1.24)
}
export function h04(m: Mesher, i: number) {
  on(m, H04[i], H04[(i + 1) % 4], L => {
    const long = L > 70, west = long && H04[i][1] < H04[(i + 1) % 4][1], ys = rows(F4 + 3.3, S4, 9, 1.35, 1.15), wall = (c: number) => () => { plaster(m, c) }
    // open foot: dark parking bays between piers
    m.look({ tex: 20, col: 0x4b4844, rough: 0.95, age: 0.8 }); q(m, 0, L, 34, F4 + 3.3, -0.8); plaster(m, 0xaea79c); const p = Math.round(L / 5); for (let k = 0; k <= p; k++) { const x = Math.min(L - 0.5, Math.max(0.5, L * k / p)); slab(m, x - 0.5, x + 0.5, 34, F4 + 3.3, -0.8, 0, 'nbt') } slab(m, 0, L, 34, 41.6, -0.8, -0.1, 'nb'); slab(m, 0, L, F4 + 2.4, F4 + 3.3, -0.8, 0, 'nt')
    if (long) { const e = 11, n = 6, w = (L - 2 * e) / n; punched(m, 0, e, F4 + 3.3, T4, cols(e, 2, 1.1), ys, wall(BEIGE), { seed: 80, d: 0.2 }); for (let k = 0; k < n; k++) punched(m, e + k * w, e + (k + 1) * w, F4 + 3.3, T4, k === 2 ? [[e + (k + 0.5) * w - 0.4, e + (k + 0.5) * w + 0.4]] : cols(w, 2, 1.15).map(([a, b]) => [a + e + k * w, b + e + k * w] as P), ys, wall(west ? (k % 3 === 2 ? BEIGE : PINK) : k % 2 ? 0xbab4ab : 0xc9c4bb), { seed: 81 + k, d: 0.2 }); punched(m, L - e, L, F4 + 3.3, T4, cols(L, 2, 1.1, L - e, L), ys, wall(BEIGE), { seed: 90, d: 0.2 })
      if (west) { block(m, 0, 9, 91); block(m, L - 10, L, 93); plaster(m, 0x8f8b85); if (fine()) for (let k = 0; k < 9; k++) slab(m, L * 0.46, L * 0.49, F4 + 4.2 + k * S4, F4 + 5.6 + k * S4, 0, 0.9, 'n') } else { plaster(m, PALE, 0.5); slab(m, L * 0.52, L * 0.94, 67.5, 74.5, 0, 1.6, 'n'); m.glass(...PANE.nearBlack, 0.5, 95, { spandrel: 0.1 }); q(m, L * 0.54, L * 0.92, 69, 73, 1.64, 0, 0, 24, 1) } }
    else punched(m, 0, L, F4 + 3.3, T4, cols(L, 5, 1.2), ys, wall(0xcfcbc3), { seed: 96, d: 0.2 })
  })
}
export function h04roof(m: Mesher) {
  parapet(m, H04, T4 - 1.1, T4, 0.3, BEIGE, 0xa8a49b, 0xdddcd6); const k = H04.findIndex((a, i) => dist(a, H04[(i + 1) % 4]) > 70 && a[1] < H04[(i + 1) % 4][1])
  roof(m, H04[k], H04[(k + 1) % 4], T4 - 1.1, () => { for (const x of [22, 77]) { m.push().move(x, 0, -24); m.look({ col: 0x8d9192, rough: 0.5, metal: 0.5 }); for (const a of [-10, 0, 10]) for (const b of [-10, 10]) m.box(a, 0, b, 0.2, 2.6, 0.2, 'b'); solar(m, 24, 25, 2.6); m.pop() }
    for (let i = 0; i < 7; i++) { m.push().move(36 + i * 4.4, 0, -4); cooler(m, 3.6, 2.6, 3, 1, 0xdfe1de); m.pop() } room(m, 48, 0, -27, 14, 3.4, 9, 0xc9c5bc); room(m, 5, 0, -8, 7, 4.2, 7, 0xd8d6d0); room(m, 93, 0, -8, 7, 4.2, 7, 0xd8d6d0) })
}
// ---- H02: beige with small slots, staggered from storey to storey
export const H02 = orient([[-1170, -934], [-1149, -986], [-1188, -1001], [-1209, -950]])
export function h02(m: Mesher) {
  const T = 78.6, F = 49, S = 4
  each(m, H02, (L, i) => { m.look({ tex: 20, col: 0x46433f, rough: 0.95, age: 0.8 }); q(m, 0, L, 42, F, -0.9); plaster(m, 0xb7ada0); const p = Math.round(L / 6); for (let k = 0; k <= p; k++) { const x = Math.min(L - 0.45, Math.max(0.45, L * k / p)); slab(m, x - 0.45, x + 0.45, 42, F, -0.9, 0, 'nbt') } slab(m, 0, L, F - 0.8, F, -0.9, 0.05, 'n')
    for (let k = 0; k < 7; k++) { const n = Math.round(L / 7.5), xs = cols(L, n, 2.1).map(([a, b], j) => { const o = (rnd(k * 9 + j * 5 + i * 3) - 0.5) * 3.4; return [a + o, b + o] as P }); punched(m, 0, L, F + k * S, k === 6 ? T : F + (k + 1) * S, xs, [[F + k * S + 1.4, F + k * S + 2.3]], () => { plaster(m, 0xc0b5a7, 0.6) }, { seed: 100 + k, d: 0.25, flat: true }) }
    if (fine()) { m.look({ col: 0x8f867b, rough: 0.9 }); for (let k = 1; k < 7; k++) q(m, 0, L, F + k * S - 0.03, F + k * S + 0.03, 0.01) }
    if (i === 1) for (let k = 0; k < 7; k++) { plaster(m, 0xd9d6ce); slab(m, 0, 5, F + k * S, F + k * S + 1.1, 0, 1.3, 'n') } })
  parapet(m, H02, T - 1.2, T, 0.3, 0xc0b5a7, 0x8d8a83); const k = H02.findIndex((a, i) => dist(a, H02[(i + 1) % 4]) < 45); roof(m, H02[k], H02[(k + 1) % 4], T - 1.2, () => { room(m, 9, 0, -9, 9, 4.6, 8, 0xc9c0b4); room(m, 33, 0, -40, 8, 3.6, 10, 0xc9c0b4); for (let i = 0; i < 5; i++) { m.push().move(20 + i * 3.4, 0, -10); cooler(m, 2.8, 2.4, 5, 1, 0xc6cac7); m.pop() } })
}
// ---- H01A: dark, balcony bands round the rounded southern corner, garden and sails on the roof
const arc = (a: P, c: P, b: P, r: number, n: number): P[] => { const u = dist(c, a), v = dist(c, b), p: P = [c[0] + (a[0] - c[0]) * r / u, c[1] + (a[1] - c[1]) * r / u], s: P = [c[0] + (b[0] - c[0]) * r / v, c[1] + (b[1] - c[1]) * r / v]; return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = 1 - t; return [p[0] * w * w + 2 * c[0] * w * t + s[0] * t * t, p[1] * w * w + 2 * c[1] * w * t + s[1] * t * t] as P }) }
export const H01 = orient([[-1319, -985], ...arc([-1319, -985], [-1270, -957.5], [-1245, -987], 21, 8), [-1245, -987], [-1296, -1026]])
export function h01(m: Mesher) {
  const T = 80, F = 45.5, n = 8, S = (T - 1 - F) / n, iN = H01.findIndex(p => p[0] === -1296)
  each(m, H01, (L, i) => { const back = i === iN || (i + 1) % H01.length === iN
    if (back) { punched(m, 0, L, 38, T, cols(L, Math.round(L / 4.2), 2.6), rows(F, S, n, 1.1, 1.5), () => { m.look({ tex: 23, col: 0x4d5154, rough: 0.5, age: 0.6 }) }, { seed: 120 + i, d: 0.3, flat: true }); return }
    m.glass(...PANE.nearBlack, 0.45, 124 + i % 3, { spandrel: 0.05, joints: 1 }); q(m, 0, L, F, T - 1, -0.5, 0, 0, Math.max(1, Math.round(L / 1.6)), n); m.glass(0x20292d, 0.35, 0.8, 5, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); q(m, 0, L, 38, F, -0.9, 0, 0, Math.max(1, Math.round(L / 2.4)), 2) })
  // the balcony bands run round the corner without gaps: outer line 0.7 m out, inner line 0.5 m behind the front
  const o = inset(H01, -0.7), e = inset(H01, 0.5), N = H01.length
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; if (i === iN || j === iN) continue; const [a, b, c, d] = [o[i], o[j], e[j], e[i]]
    for (let k = 0; k <= n; k++) { const y0 = F + k * S - 0.45, y1 = F + k * S + 0.95; m.look({ tex: 23, col: k % 2 ? 0x6d7275 : 0x7d8285, rough: 0.5, metal: 0.2, age: 0.6 })
      m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); m.quad([a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]); m.quad([d[0], y0, d[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], [a[0], y0, a[1]])
      if ((i + N - 1) % N === iN) m.quad([d[0], y0, d[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [d[0], y1, d[1]]); if ((j + 1) % N === iN) m.quad([b[0], y0, b[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [b[0], y1, b[1]]) } }
  parapet(m, H01, T - 1, T - 0.02, 0.3, 0x6d7275, 0x8c8982); roof(m, [-1319, -985], [-1270, -957.5], T - 1, () => { m.look({ tex: 13, rough: 0.95 }).box(37, 0, -19, 15, 0.25, 20, 'b'); room(m, 9, 0, -20, 9, 4, 12, 0x9b9d9c); if (fine()) for (let i = 0; i < 4; i++) { m.push().move(18 + i * 3, 0, -34); cooler(m, 2.6, 2.2, 2.2, 1, 0xc6cac7); m.pop() }
    for (let i = 0; i < 4; i++) { const x = 49, z = -10 - i * 7; m.look({ tex: 30, col: 0xecebe5, rough: 0.7, age: 0.3 }); for (const s of [1, -1]) { const A = [x - 4, 3, z] as const, B = [x + 1, 4.6, z - 3] as const, C = [x + 4, 2.8, z + 1] as const, D = [x - 1, 4.2, z + 3] as const; if (s > 0) m.quad(D, C, B, A); else m.quad(A, B, C, D) } m.look({ col: 0x6b6f70, metal: 0.5, rough: 0.5 }).bar([x + 1, 0, z - 3], [x + 1, 4.6, z - 3], 0.07, 0.07, 5).bar([x - 4, 0, z], [x - 4, 3, z], 0.07, 0.07, 5) } })
}
// ---- The rest as simple bodies with their kind of front
interface Body { ring: readonly P[]; y0: number; foot: number; top: number; n: number; seed: number; kind: 'ribs' | 'hub' | 'white'; /** walls with the glazed, finned front */ glass: readonly number[]; solar: boolean; /** roof floor */ deck: number }
export const HUB: Body = { ring: orient([[-1234, -1000], [-1212, -1032], [-1236, -1056], [-1257, -1068], [-1283, -1035]]), y0: 40, foot: 47, top: 84.5, n: 9, seed: 130, kind: 'hub', glass: [], solar: false, deck: 0xa79f93 }
export const QUEST: Body = { ring: orient([[-1393, -1012], [-1342, -989], [-1308, -1051], [-1334, -1075], [-1351, -1056], [-1362, -1055], [-1380, -1035]]), y0: 35, foot: 43, top: 86.7, n: 10, seed: 140, kind: 'ribs', glass: [0, 1], solar: true, deck: 0xcfcfca }
export const OPTUM: Body = { ring: orient([[-1353.4, -1105.3], [-1306.6, -1061.9], [-1269.9, -1101.5], [-1316.5, -1144.7]]), y0: 38, foot: 45, top: 82.3, n: 9, seed: 150, kind: 'ribs', glass: [], solar: true, deck: 0xcfcfca }
/** The low wing of the mapped house round it: only the part north-east of the main block is drawn. */
export const WING: Body = { ring: orient([[-1269.9, -1101.5], [-1316.5, -1144.7], [-1296.3, -1166.3], [-1214.5, -1090.5], [-1229.8, -1074.2], [-1249.2, -1092.1], [-1258, -1095.6], [-1264, -1095.5]]), y0: 39, foot: 46, top: 80, n: 8, seed: 160, kind: 'ribs', glass: [], solar: true, deck: 0xcfcfca }
export const TECHNIP: Body = { ring: orient([[-1482.6, -990.8], [-1444.9, -957.6], [-1414.5, -991.7], [-1474.9, -1044.5], [-1497.1, -1027.8], [-1475.5, -1009.3], [-1470.5, -1004.3]]), y0: 33, foot: 40, top: 73.5, n: 8, seed: 170, kind: 'ribs', glass: [0], solar: false, deck: 0x5e5d5a }
export const TECHM: Body = { ring: orient([[-1137, -1086], [-1145, -1067], [-1076, -1041], [-1050, -1105], [-1084, -1144], [-1098, -1148]]), y0: 44, foot: 50, top: 84, n: 8, seed: 180, kind: 'white', glass: [], solar: true, deck: 0xcfcfca }
export function body(m: Mesher, b: Body) {
  const S = (b.top - 1.2 - b.foot) / b.n, dark = b.kind === 'ribs', main = dark ? 0x55585a : b.kind === 'hub' ? 0xb9aa98 : 0xe1e1dd
  each(m, b.ring, (L, i) => {
    m.look({ tex: 22, col: dark ? 0x3c3e40 : 0x8d877e, rough: 0.5, age: 0.6 }); q(m, 0, L, b.y0, b.foot, 0); if (L > 12) { m.glass(0x20292d, 0.35, 0.8, b.seed + i, { rooms: ROOMS.lobby, spandrel: 0, joints: 2 }); q(m, 2, L - 2, b.foot - 3.4, b.foot - 0.5, 0.04, 0, 0, Math.round(L / 2.4), 1) }
    const front = b.glass.includes(i) || b.kind === 'white' && b.ring[i][1] > -1070 && b.ring[(i + 1) % b.ring.length][1] > -1070 && L > 60
    if (front) { m.glass(...PANE.nearBlack, 0.45, b.seed + i, { spandrel: 0.25, joints: 1 }); q(m, 0, L, b.foot, b.top, 0, 0, 0, Math.round(L / 1.5), b.n); m.look({ tex: 23, col: dark ? 0x6f7376 : 0x8c8072, rough: 0.5, metal: 0.3, age: 0.5 }); const n = dark ? Math.round(L / (fine() ? 2.6 : 6)) : 5; for (let k = 0; k <= n; k++) { const w = dark ? 0.2 : 3, x = Math.min(L - w, Math.max(w, L * k / n)); slab(m, x - w, x + w, b.foot + (dark && k % 3 ? S : 0), b.top - (dark && k % 2 ? S : 0), 0, dark ? 0.6 : 0.4, 'nb') } slab(m, 0, L, b.top - 1.6, b.top, 0, 0.65, 'n'); return }
    if (L < 8) { m.look({ tex: 23, col: main, rough: 0.6, age: 0.6 }); q(m, 0, L, b.foot, b.top, 0); return }
    const n = Math.round(L / (dark ? 5.2 : 4.6)); punched(m, 0, L, b.foot, b.top, cols(L, n, dark ? 1.1 : 1.6), rows(b.foot, S, b.n, 1.2, dark ? 1.3 : 1.5), () => { m.look({ tex: dark ? 23 : 18, col: main, rough: 0.75, age: 0.6 }) }, { seed: b.seed + i, d: 0.22, flat: true })
    if (dark) { m.look({ tex: 23, col: 0x3a3d3f, rough: 0.6, metal: 0.2, age: 0.5 }); for (let k = 0; k <= n; k++) if (fine() || k % 2 === 0) { const x = Math.min(L - 0.7, Math.max(0.7, L * k / n)); slab(m, x - 0.7, x + 0.7, b.foot, b.top, 0, 0.22, 'nb') } }
    if (b.kind === 'hub') { m.look({ tex: 23, col: 0x9a6146, rough: 0.6, age: 0.6 }); for (const s of [0.12, 0.78]) slab(m, L * s, L * s + 4, b.foot - 3, b.top, 0, 0.35, 'nb') }
  })
  parapet(m, b.ring, b.top - 1.2, b.top, 0.3, main, b.deck, 0xd2d2cd); let k = 0, best = 0; b.ring.forEach((a, i) => { const L = dist(a, b.ring[(i + 1) % b.ring.length]); if (L > best) { best = L; k = i } })
  const c = inset(b.ring, 1), cx = c.reduce((s, p) => s + p[0], 0) / c.length, cz = c.reduce((s, p) => s + p[1], 0) / c.length, A = b.ring[k], B = b.ring[(k + 1) % b.ring.length]
  m.push().move(cx, b.top - 1.2, cz).turn(Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI); if (b.solar) for (const s of [-1, 1]) { m.push().move(s * best * 0.23, 0, 0); solar(m, best * 0.36, 24, 0.2); m.pop() } room(m, 0, 0, 0, 6, 3.6, 8, 0xc9c7c1); if (!b.solar) for (let i = 0; i < 4; i++) { m.push().move(-14 + i * 3.4 + (i > 1 ? 14 : 0), 0, 4); cooler(m, 2.8, 2.2, 2.4, 1, 0xc6cac7); m.pop() } m.pop()
}
