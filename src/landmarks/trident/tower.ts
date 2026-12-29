import type { Mesher } from '../../core/mesh'
import { words } from '../../build/letters'
import { block, concrete, CREAM, DECK, face, fine, glass, GT, hotel, K, METAL, type P, RB, rnd, RT, tile, YP, YS } from './frame'
/**
 * The guest floors: two slabs in a stepped row, dark mirror glass, planted concrete ledges three floors apart and wrapped round the corner, blind panel walls at the ends, a white frame on posts round the open roof.
 * Ledges, floors and levels: street frames (solved together) and the owner's pictures 28 (road side) and 29 (garden side).
 */
/** Glass lines and ledge lines (o): road side north and south wing, garden side. */
export const EN = -1.9, ES = 7.2, WN = -18.6, WS = -8, OUT = 1.9
const GREEN = [0x47592e, 0x3e5128, 0x516233, 0x394b25]
/** Ledge of floor k between u0 and u1, from the glass line `at` out; upstand 0.3, 1.65 deep. */
function ledge(m: Mesher, s: 'E' | 'W', u0: number, u1: number, at: number, k: number) {
  const o0 = s === 'E' ? at : at - OUT, o1 = s === 'E' ? at + OUT : at, y = K(k) + 0.3; concrete(m); block(m, u0, u1, o0, o1, y - 1.65, y, s === 'E' ? 'W' : 'E'); if (s === 'W') hedge(m, u0 + 0.05, u1 - 0.05, o0, o1, y, k * 7 + u0); else green(m, u0 + 0.12, u1 - 0.12, o0 + 0.1, o1 - 0.1, y, k * 7 + u0, s)
}
/** Garden side: a closed hedge of creepers that hides the concrete, bulging and ragged at the lower edge (picture 29). */
function hedge(m: Mesher, u0: number, u1: number, o0: number, o1: number, y: number, seed: number) {
  const n = fine() ? Math.max(2, Math.round((u1 - u0) / 1.3)) : 1, p: [number, number, number][] = []; for (let i = 0; i <= n; i++) { const r = rnd(seed + i * 2.3), q = rnd(seed * 1.7 + i * 5.1); p.push([0.2 + 0.6 * r * r + 0.1 * q, 0.1 + 0.32 * q, 0.6 + 1 * rnd(seed + i * 7.7)]) }
  for (let i = 0; i < n; i++) {
    const a = -(u0 + (u1 - u0) * i / n), b = -(u0 + (u1 - u0) * (i + 1) / n), [h0, f0, d0] = p[i], [h1, f1, d1] = p[i + 1], z = o0; m.look({ tex: 13, col: rnd(seed + Math.floor(i / 3)) > 0.5 ? 0x46592c : 0x3f5227, rough: 0.95, age: 0.25 })
    m.quad([a, y + h0, z + 0.25], [b, y + h1, z + 0.25], [b, y + 0.1, o1 - 0.3], [a, y + 0.1, o1 - 0.3]); m.quad([a, y - 0.15, z - f0], [b, y - 0.15, z - f1], [b, y + h1, z + 0.25], [a, y + h0, z + 0.25]); m.quad([a, y - d0, z - 0.06], [b, y - d1, z - 0.06], [b, y - 0.15, z - f1], [a, y - 0.15, z - f0])
    if (!i) m.quad([a, y - d0, z - 0.06], [a, y - 0.15, z - f0], [a, y + h0, z + 0.25], [a, y + 0.1, o1 - 0.3]); if (i === n - 1) m.quad([b, y + 0.1, o1 - 0.3], [b, y + h1, z + 0.25], [b, y - 0.15, z - f1], [b, y - d1, z - 0.06])
  }
}
/** Road side: one strip with a wavy top that hangs over the edge here and there. */
function bush(m: Mesher, u0: number, u1: number, o0: number, z: number, y: number, seed: number) {
  const n = fine() ? Math.max(2, Math.round((u1 - u0) / 0.9)) : 1, i0 = o0 + 0.4, p = Array.from({ length: n + 1 }, (_, i) => { const r = rnd(seed + i * 3.7), q = rnd(seed + i * 9.1 + 5), s = rnd(seed + i * 5.3 + 2); return n > 1 ? [0.36 + 0.5 * r, 0.14 + 0.16 * q, s > 0.6 ? 0.15 + 0.75 * (s - 0.4) : 0.06] : [0.35, 0.14, 0.1] })
  for (let i = 0; i < n; i++) {
    const a = -(u0 + (u1 - u0) * i / n), b = -(u0 + (u1 - u0) * (i + 1) / n), [h0, f0, d0] = p[i], [h1, f1, d1] = p[i + 1]; if (i % 3 === 0) m.look({ tex: 13, col: GREEN[Math.floor(rnd(seed + i * 1.9) * 4)], rough: 0.95, age: 0.3 })
    m.quad([a, y + 0.1, i0], [b, y + 0.1, i0], [b, y + h1, z - 0.2], [a, y + h0, z - 0.2]).quad([b, y - d1, z + f1], [a, y - d0, z + f0], [a, y + h0, z - 0.2], [b, y + h1, z - 0.2])
    if (!i) m.quad([a, y - d0, z + f0], [a, y - 0.05, i0], [a, y + 0.1, i0], [a, y + h0, z - 0.2]); if (i === n - 1) m.quad([b, y - 0.05, i0], [b, y - d1, z + f1], [b, y + h1, z - 0.2], [b, y + 0.1, i0])
  }
}
/** Grass and creepers on the ledge round the corner: uneven clumps. */
function green(m: Mesher, u0: number, u1: number, o0: number, o1: number, y: number, seed: number, s: 'E' | 'N') {
  if (s === 'E') { bush(m, u0, u1, o0, o1, y, seed); return }
  const long = o1 - o0, n = fine() ? Math.max(1, Math.round(long / 1.5)) : 1
  for (let i = 0; i < n; i++) {
    const r = rnd(seed + i * 3.7), q = rnd(seed + i * 9.1 + 5), a = i / n, b = (i + 1) / n, h = n > 1 ? 0.2 + 0.55 * r * r + 0.12 : 0.35, col = GREEN[Math.floor(q * 4)]; m.look({ tex: 13, col, rough: 0.95, age: 0.3 })
    block(m, u0, u1, o0 + long * a, o0 + long * b, y - 0.05, y + h, 'b')
  }
}
/** Every planted ledge: from u, to u, guest floor. */
const LE: readonly (readonly [number, number, number, number])[] = [[0.6, 32, 10, EN], [0.6, 32, 7, EN], [0.6, 32, 4, EN], [20.8, 51.6, 9, EN], [20.8, 51.6, 6, EN], [20.8, 51.6, 3, EN], [49.7, 84.4, 11, ES], [49.7, 84.4, 8, ES], [49.7, 84.4, 5, ES], [49.7, 84.4, 2, ES], [78.2, 100.5, 10, ES], [78.2, 100.5, 7, ES], [78.2, 100.5, 4, ES]]
const LW: readonly (readonly [number, number, number, number])[] = [...[11, 8, 5, 2].map(k => [0.6, 27.5, k, WN] as const), ...[12, 9, 6, 3].map(k => [18.3, 55.8, k, WN] as const), ...[10, 7, 4].map(k => [47.5, 68.6, k, WN] as const), ...[11, 8, 5].map(k => [61.5, 74.2, k, WN] as const)]
/** Blades of grass standing along the edge and strands hanging over it, so that the planting has a ragged outline from the street. guess: density and length. */
const blades = (m: Mesher, s: 'E' | 'W', l: readonly (readonly [number, number, number, number])[], up: number, down: number) => hotel(m, () => {
  const d = s === 'E' ? 1 : -1, z0 = d * (OUT + 0.02); for (const [a, b, k, at] of l) { const y = K(k) + 0.3, z = at + z0, n = Math.round((b - a) * (up + down)); m.look({ tex: 13, col: GREEN[k % 4], rough: 0.95, age: 0.25 })
    for (let i = 0; i < n; i++) { const r = rnd(i * 1.37 + k * 11 + a), q = rnd(i * 2.91 + k * 5 + b), u = a + 0.15 + (b - a - 0.3) * (i + r) / n, w = 0.07 + q * 0.13, hang = i % (up + down) >= up, h = hang ? -(0.35 + r * q * 1.5) : 0.3 + r * 0.55, lean = hang ? 0.05 : 0.05 + q * 0.2, zb = z + d * (s === 'W' ? (hang ? 0.3 : 0.02) : hang ? 0.12 : -0.1), t = (r - 0.5) * 0.3, x = -u
      const lo = Math.min(0, h), hi = Math.max(0, h), wl = hang ? 0.02 : w, wh = hang ? w : 0.02, zl = zb + (hang ? d * lean : 0), zh = zb + (hang ? 0 : d * lean), xl = hang ? x + t * 0.4 : x, xh = hang ? x : x + t
      m.quad([xl - d * wl, y + lo, zl], [xl + d * wl, y + lo, zl], [xh + d * wh, y + hi, zh], [xh - d * wh, y + hi, zh]) } }
})
export const grassE1 = (m: Mesher) => blades(m, 'E', LE.slice(0, 6), 3, 2), grassE2 = (m: Mesher) => blades(m, 'E', LE.slice(6), 3, 2), grassW = (m: Mesher) => blades(m, 'W', LW, 1, 2)
/** Road side of the north wing: glass from the slate parapet to the roof, ledges to the end wall at floors 10, 7, 4 and 1, short ones beside the step a floor lower. */
export const eastN = (m: Mesher) => hotel(m, () => {
  glass(m, 'E', 0.6, 9.6, YS - 0.4, GT, EN, 11); glass(m, 'E', 9.6, 51.6, YP - 1.4, GT, EN, 11); for (const k of [10, 7, 4]) ledge(m, 'E', 0.6, 32, EN, k); for (const k of [9, 6, 3]) ledge(m, 'E', 20.8, 51.6, EN, k)
  if (!fine()) return; m.look({ col: 0xd5d7d8, rough: 0.5 }).bar([-51.35, YP, EN + 0.22], [-51.35, RB, EN + 0.22], 0.09, 0.09, 6); floors(m, 'E', 0.6, 51.6, EN)
})
/** Panel wall in the step and the ledges round the corner. */
export const step = (m: Mesher) => hotel(m, () => {
  tile(m); face(m, 'N', EN, ES, YP - 1, GT, 51.6)
  for (const k of [11, 8, 5, 2]) { const y = K(k) + 0.3; ledge(m, 'E', 49.7, 84.4, ES, k); concrete(m); block(m, 49.7, 51.6, EN, ES, y - 1.65, y, 'SEW'); green(m, 49.8, 51.5, EN + 0.2, ES, y, k * 5, 'N') }
})
export const eastS = (m: Mesher) => hotel(m, () => { glass(m, 'E', 51.6, 100.5, YP - 1, GT, ES, 23); for (const k of [10, 7, 4]) ledge(m, 'E', 78.2, 100.5, ES, k); if (fine()) floors(m, 'E', 51.6, 100.5, ES) })
/** Garden side: rows of ledges in four fields, two upright joints, a thin panel wall, then plain glass further back. */
export const westN = (m: Mesher) => hotel(m, () => { glass(m, 'W', 0.6, 74.6, YS, GT, WN, 37); for (const k of [11, 8, 5, 2]) ledge(m, 'W', 0.6, 27.5, WN, k); for (const k of [12, 9, 6, 3]) ledge(m, 'W', 18.3, 55.8, WN, k); if (fine()) floors(m, 'W', 0.6, 74.6, WN) })
export const westS = (m: Mesher) => hotel(m, () => {
  for (const k of [11, 8, 5]) ledge(m, 'W', 61.5, 74.2, WN, k); for (const k of [10, 7, 4]) ledge(m, 'W', 47.5, 68.6, WN, k); m.look({ col: 0xc9cbcb, rough: 0.5 }); for (const u of [48.3, 52.6]) if (fine()) block(m, u - 0.12, u + 0.12, WN - 0.5, WN, YS, GT, 'Etb')
  tile(m); block(m, 74.6, 75.4, -23, WN, YP - 1, 84.6, 'Eb'); face(m, 'S', WN, WS, YS, GT, 76.8); glass(m, 'W', 75.4, 76.8, YS, GT, WN, 41); glass(m, 'W', 76.8, 100.5, YS, GT, WS, 43); if (fine()) floors(m, 'W', 76.8, 100.5, WS)
})
/** Dark joint at each floor. */
function floors(m: Mesher, s: 'E' | 'W', u0: number, u1: number, at: number) { m.look({ col: 0x1a2228, rough: 0.45 }); const z = s === 'E' ? at + 0.04 : at - 0.04; for (let k = 1; k <= 12; k++) if (s === 'W' || K(k) > YP) face(m, s, u0, u1, K(k) - 0.04, K(k) + 0.04, z) }
/** North end: two blind walls with a blue glass slit between them, standing 2 m proud of the glass, open underneath. Name on the road half. */
export const north = (m: Mesher) => hotel(m, () => {
  tile(m); block(m, 0, 0.6, -10, 0, YS, RT); block(m, 0, 0.6, -20.5, -11.4, YS, RT)
  glass(m, 'N', -11.4, -10, YS + 0.6, RT - 0.3, 0.58, 51, { tint: 0x274a63, mirror: 0.65, lit: 0.2, pw: 1.4 }); tile(m); face(m, 'N', -11.4, -10, YS, YS + 0.6, 0.5)
  concrete(m, 0x5c6165).quad([-9.6, YS, 0], [-9.6, YS, -20.5], [-0.6, YS, -20.5], [-0.6, YS, 0]) // soffit of the overhang
  if (!fine()) return; m.push().turn(-90); m.look({ col: 0x6f3034, rough: 0.55, glow: 0.7 }); words(m, 'TRIDENT', 6.05, 84.2, 0.02, 1.35, { mid: true, d: 0.14, w: 0.17, gap: 0.16 }); m.pop() // 6.7 m wide, 1.4 m high (picture 28)
})
/** South end wall with its fins to both sides, and the concrete ties across the gap to the south building. */
export const south = (m: Mesher) => hotel(m, () => {
  tile(m); block(m, 100.5, 102, -12.1, 11, 46, 85.6); concrete(m, 0x8f8f8b, 0.8); for (const k of [1, 4, 7, 10]) block(m, 102, 109.6, 7, 9.4, K(k) - 1.2, K(k), 'NS') // guess: ties at the ledge floors, counted three in picture 28
})
const RINGO: readonly P[] = [[0.6, 0], [49.7, 0], [49.7, 9.1], [100.5, 9.1], [100.5, -9.9], [76.8, -9.9], [76.8, -20.5], [0.6, -20.5]], RINGI: readonly P[] = [[3, -2.6], [52.3, -2.6], [52.3, 6.5], [97.9, 6.5], [97.9, -7.3], [74.2, -7.3], [74.2, -17.9], [3, -17.9]]
/** White frame 2.6 m wide round the open roof. */
export const crown = (m: Mesher) => hotel(m, () => {
  const n = RINGO.length, v = (p: P, y: number) => [-p[0], y, p[1]] as const
  for (let i = 0; i < n; i++) { const a = RINGO[i], b = RINGO[(i + 1) % n], c = RINGI[i], d = RINGI[(i + 1) % n]
    m.look({ tex: 23, col: 0xb9bcbd, rough: 0.5, age: 0.4 }); m.quad(v(b, RT - 0.75), v(a, RT - 0.75), v(a, RT), v(b, RT)); m.look({ tex: 23, col: 0x565b5e, rough: 0.6, age: 0.5 }); m.quad(v(b, RB), v(a, RB), v(a, RT - 0.75), v(b, RT - 0.75)); m.quad(v(c, RB), v(d, RB), v(d, RT), v(c, RT)); m.look({ tex: 23, col: 0x6e7275, rough: 0.6, age: 0.4 }); m.quad(v(a, RB), v(b, RB), v(d, RB), v(c, RB))
    m.look({ tex: 23, col: CREAM, rough: 0.55, age: 0.55 }); m.quad(v(b, RT), v(a, RT), v(c, RT), v(d, RT)) }
  concrete(m, 0x6d6c69, 0.8).cap([[-0.6, EN], [-51.6, EN], [-51.6, ES], [-100.5, ES], [-100.5, WS], [-76.8, WS], [-76.8, WN], [-0.6, WN]], DECK)
  m.look({ col: 0x4a4f52, rough: 0.7 }); for (const [s, a, b, o] of [['W', 0.6, 51.6, EN - 0.15], ['W', 51.6, 100.5, ES - 0.15], ['E', 0.6, 76.8, WN + 0.15], ['E', 76.8, 100.5, WS + 0.15]] as const) face(m, s, a, b, DECK, GT, o)
})
/** Beams across the open roof, posts, purlins at the edge. */
export const frame = (m: Mesher) => hotel(m, () => {
  m.look({ tex: 23, col: METAL, rough: 0.5, age: 0.5 }); const beam = (u: number, a: number, b: number) => block(m, u - 0.14, u + 0.14, a, b, RB + 0.5, RB + 1.05, 'EW')
  for (let i = 0; i < 10; i++) beam(7 + i * 4.4, -17.9, -2.6); beam(51, -17.9, -2.6); for (let i = 0; i < 5; i++) beam(56 + i * 4.4, -17.9, 6.5); for (let i = 0; i < 5; i++) beam(78 + i * 4.4, -7.3, 6.5)
  m.look({ col: 0x9a9ea0, rough: 0.6 }); const post = (u: number, o: number) => block(m, u - 0.12, u + 0.12, o - 0.12, o + 0.12, DECK, RB, 'tb'); for (let u = 4; u < 50; u += 5.9) { post(u, -2.4); post(u, -18.2) } for (let u = 54; u < 99; u += 5.5) { post(u, 6.7); post(u, u < 74 ? -18.2 : -7.5) }
  m.look({ col: 0xb9bcbd, rough: 0.5 }); for (let u = 2; u < 50; u += 1.95) { block(m, u, u + 0.08, -2.6, 0, RB - 0.2, RB, 'EWt'); block(m, u, u + 0.08, -20.5, -17.9, RB - 0.2, RB, 'EWt') } for (let u = 53; u < 100; u += 1.95) { block(m, u, u + 0.08, 6.5, 9.1, RB - 0.2, RB, 'EWt') }
})
/** Roof plant in the well: planked walkway, air handlers, ducts, a white roof over the lifts, tanks. Kinds and rough places from picture 28, sizes by eye. */
export const plant = (m: Mesher) => hotel(m, () => {
  m.look({ tex: 29, col: 0xd9b88f, rough: 0.9, age: 0.5 }); block(m, 5, 50, -9.2, -7.8, DECK, DECK + 0.35, 'b'); block(m, 50, 52, -9.2, -1.2, DECK, DECK + 0.35, 'b'); block(m, 52, 96, -2.6, -1.2, DECK, DECK + 0.35, 'b')
  concrete(m, 0xc9c9c4, 0.4); block(m, 57, 72, -15.5, -4, DECK, DECK + 2.3, 'b'); m.look({ col: 0x7f8b93, rough: 0.6 }); block(m, 61, 71, -1, 2.6, DECK, DECK + 1.9, 'b') // guess: heights of the plant
  for (let i = 0; i < 9; i++) for (const o of [-13.6, -5]) { const u = 8 + i * 4.8 + rnd(i + o) * 0.8; m.look({ col: rnd(i * 3 + o) > 0.5 ? 0x9fa5a8 : 0x858c90, rough: 0.6, age: 0.6 }); block(m, u, u + 2.4 + rnd(i) * 1.2, o - 1.1, o + 1.1, DECK + 0.2, DECK + 1.5 + rnd(i + 2) * 0.5, 'b'); if (rnd(i * 5 + o) > 0.4) m.look({ col: 0xb3b8ba, rough: 0.4, metal: 0.6 }).bar([-(u + 1), DECK + 1.3, o], [-(u + 4.4), DECK + 0.8, o + 0.8], 0.32, 0.32, 6) }
  for (let i = 0; i < 4; i++) { const u = 78 + i * 4.8; m.look({ col: 0x8f9699, rough: 0.6, age: 0.6 }); block(m, u, u + 2.8, 1.4, 4, DECK + 0.2, DECK + 1.8, 'b') } m.look({ col: 0x3f86b8, rough: 0.5 }).lathe(-73, DECK + 2.3, -13.6, [[1, 0], [1, 1.5], [0.3, 1.9], [0, 1.9]], 10); block(m, 26, 27.6, -14.5, -12.9, DECK + 1.6, DECK + 2.6, 'b')
})
/** The level joints of the panel walls, seen from close by: every second course of 0.6 m. */
export const courses = (m: Mesher) => hotel(m, () => {
  m.look({ col: 0x7e8387, rough: 0.7 }); for (let y = YS + 0.6; y < RT - 0.2; y += 0.6) { face(m, 'N', -10, 0, y - 0.014, y + 0.014, -0.012); face(m, 'N', -20.5, -11.4, y - 0.014, y + 0.014, -0.012); if (y > YP) face(m, 'N', EN, ES, y - 0.014, y + 0.014, 51.588) }
  for (let o = -20.5; o <= 0; o += 2.05) if (o < -11.5 || o > -9.9) face(m, 'N', o - 0.012, o + 0.012, YS, RT, -0.014)
})
