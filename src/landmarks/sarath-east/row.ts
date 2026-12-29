import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import type { Ctx } from '../../core/types'
import { letters } from '../../build/letters'
import { along, fine, ground, on, type P, parapet, q, rnd, slab } from '../kc-around/frame'
import { ac, cooler, punched, room, rows, tank } from '../kc-around/kit'
/**
 * The row along the flyover's service road, south to north: silver showroom, two sheds of the car dealers, Al Taza, the glass house of Barbeque Nation, white office row, grey house, dark house of Wah Mandi. Outlines from
 * OpenStreetMap and the raster block g-1857_-2085; which is which comes from the solved camera of the owner's picture 38 (corners fall on the mapped ones within 3 m). Heights read off with it, +-1 m.
 * Names from the labels of pictures 38 and 39 and from OpenStreetMap; signs that cannot be read stay plain boards.
 */
export const SILVER: readonly P[] = [[-1915.1, -2020.4], [-1926.6, -1998.7], [-1890.8, -1983], [-1879.7, -2003.2]]
export const SHED2: readonly P[] = [[-1912.4, -2050.2], [-1924.2, -2028.4], [-1884.3, -2007.1], [-1873.1, -2029.2]]
/** guess: drawn 4 m further north than picture 38 shows it, because a mapped lane runs between the sheds. */
export const SHED1: readonly P[] = [[-1893.1, -2062.9], [-1898.5, -2052.8], [-1868.5, -2036.8], [-1863.1, -2046.9]]
export const LOW: readonly P[] = [[-1883.4, -2071.9], [-1887.5, -2063.9], [-1856.5, -2048.2], [-1852.4, -2056.2]]
export const TAZA: readonly P[] = [[-1879.4, -2115.2], [-1889.1, -2094.6], [-1879.6, -2090.2], [-1869.9, -2110.7]]
export const GLASS: readonly P[] = [[-1864.5, -2107.5], [-1880.3, -2079.9], [-1849.3, -2061.7], [-1833.3, -2089.6]]
export const WHITE: readonly P[] = [[-1850.8, -2146], [-1863.7, -2121.4], [-1853.1, -2115.9], [-1840.2, -2140.5]]
export const BACK: readonly P[] = [[-1840.2, -2140.5], [-1853.1, -2115.9], [-1829.7, -2103.7], [-1820.7, -2120.8], [-1813.5, -2117.1], [-1805.5, -2132.3], [-1837.5, -2148.9]]
export const GREY: readonly P[] = [[-1844.7, -2172.3], [-1849.6, -2160.4], [-1837.5, -2155.5], [-1832.5, -2167.3]]
export const DARK: readonly P[] = [[-1806.4, -2197.8], [-1832.7, -2158.3], [-1802.4, -2138], [-1776, -2177.6]]
export const BAGARA: readonly P[] = [[-1929.6, -2033.6], [-1932.9, -2027.4], [-1928, -2024.8], [-1924.7, -2031]]
export const H = { silver: 50, shed2: 39.9, shed1: 39.8, low: 37.8, taza: 40, glass: 45.5, white: 46, back: 49.5, grey: 44, dark: 47 }
const lowest = (ctx: Ctx, r: readonly P[]) => Math.min(...r.map(p => ground(ctx, p))), highest = (ctx: Ctx, r: readonly P[]) => Math.max(...r.map(p => ground(ctx, p)))
const plaster = (m: Mesher, col: number, age = 0.7) => m.look({ tex: 18, col, rough: 0.88, age })
const board = (m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, col: number, text = '', ink = 0xf2efe6, h = (y1 - y0) * 0.5) => { m.look({ col, rough: 0.5, glow: 0.3, age: 0.4 }); slab(m, x0, x1, y0, y1, z, z + 0.16, 'n'); if (text && fine()) { m.look({ col: ink, rough: 0.45, glow: 0.7, age: 0.1 }); letters(m, text, (x0 + x1) / 2, (y0 + y1 - h) / 2, z + 0.16, h, 0.05) } }
/** Wall of n storeys with pairs of windows, for the sides nobody has photographed too. */
function plain(m: Mesher, L: number, y0: number, g: number, top: number, n: number, col: number, seed: number, step = 3.4, ww = 1.7) {
  const c = Math.max(1, Math.round(L / step)), p = L / c, h = (top - 1 - g) / n; punched(m, 0, L, y0, top, Array.from({ length: c }, (_, i) => [p * (i + 0.5) - ww / 2, p * (i + 0.5) + ww / 2] as P), rows(g, h, n, 0.95, h > 3 ? 1.45 : 1.2), () => plaster(m, col), { seed, d: 0.2 })
  if (fine()) for (let i = seed % 3; i < c * n; i += 5) ac(m, p * (i % c + 0.5) + ww / 2 + 0.5 > L - 0.5 ? L - 0.6 : p * (i % c + 0.5) + ww / 2 + 0.5, g + Math.floor(i / c) * h + 1)
}
// ---- silver showroom
/** A long lens-shaped slit under a bulging lip of silver sheet, as they cover this house. */
function wave(m: Mesher, a: number, b: number, y: number, h: number, up: number) {
  const n = fine() ? 10 : 4, f = (i: number) => { const t = i / n; return [a + (b - a) * t, y + up * (t - 0.5) * 1.6 + Math.sin(t * Math.PI * 2) * 0.12, Math.sin(Math.PI * t) ** 0.8] as const }
  for (let i = 0; i < n; i++) { const [x0, c0, s0] = f(i), [x1, c1, s1] = f(i + 1); m.look({ col: 0x23272a, rough: 0.5 }); m.quad([x0, c0 - h * 0.5 * s0, 0.04], [x1, c1 - h * 0.5 * s1, 0.04], [x1, c1 + h * 0.5 * s1, 0.04], [x0, c0 + h * 0.5 * s0, 0.04])
    m.look({ tex: 23, col: 0xc9cdd0, rough: 0.35, metal: 0.6, age: 0.3 }); m.quad([x0, c0 + h * 0.2 * s0, 0.05 + 0.45 * s0], [x1, c1 + h * 0.2 * s1, 0.05 + 0.45 * s1], [x1, c1 + h * 0.75 * s1, 0.05], [x0, c0 + h * 0.75 * s0, 0.05]); if (fine()) m.quad([x1, c1 + h * 0.2 * s1, 0.05 + 0.45 * s1], [x0, c0 + h * 0.2 * s0, 0.05 + 0.45 * s0], [x0, c0 + h * 0.28 * s0, 0.05], [x1, c1 + h * 0.28 * s1, 0.05]) }
}
const silver = (m: Mesher) => m.look({ tex: 23, col: 0xb9bec2, rough: 0.38, metal: 0.55, age: 0.35 })
export function silverFront(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, SILVER) + 0.2, y0 = lowest(ctx, SILVER) - 0.5, T = H.silver, F = (T - g - 1) / 5
  on(m, SILVER[0], SILVER[1], L => {
    silver(m); q(m, 0, L, g + F, T, 0); m.look({ tex: 22, col: 0x3a3c3e, rough: 0.5 }); q(m, 0, L, y0, g, 0); m.glass(0x2a3337, 0.4, 0.9, 21, { spandrel: 0, rooms: ROOMS.shop, joints: 2 }); q(m, 0.6, L - 0.6, g, g + F - 0.9, -0.4, 0, 0, 10, 1); if (fine()) { silver(m); for (let i = 0; i <= 5; i++) slab(m, i * (L - 0.7) / 5, i * (L - 0.7) / 5 + 0.7, y0, g + F, -0.4, 0.05, 'nb') }
    board(m, 0.8, L - 0.8, g + F - 0.9, g + F + 0.25, 0, 0x1f5f3a, 'RATNADEEP', 0xf4f1e6, 0.72)
    // boards on every floor, their words cannot be read in the pictures
    for (const [k, a, b, col] of [[1, 1, 11, 0x26282b], [2, 8, L - 1, 0x202326], [3, 1, 9, 0x5a4a32], [4, 11, L - 0.4, 0x1f2224]] as const) { board(m, a, b, g + k * F + 1.5, g + k * F + 2.7, 0.02, col); if (fine()) { m.look({ col: 0xd9d6cc, rough: 0.5, glow: 0.4 }); for (let i = 0, x = a + 0.8; i < 9 && x < b - 1.2; i++) { const w = 0.25 + rnd(i + k * 9) * 0.6; slab(m, x, x + w, g + k * F + 1.9, g + k * F + (i % 4 ? 2.2 : 2.32), 0.18, 0.2, 'n'); x += w + (i % 4 === 3 ? 0.45 : 0.12) } } }
    for (const [k, a, b] of [[1, 12, 23.5], [2, 0.6, 7.6], [3, 10, 23.5], [4, 0.6, 10]]) wave(m, a, b, g + k * F + 1.6, 1.5, 0.4)
  })
}
export function silverSide(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, SILVER) + 0.2, y0 = lowest(ctx, SILVER) - 0.5, T = H.silver, F = (T - g - 1) / 5
  on(m, SILVER[1], SILVER[2], L => { silver(m); q(m, 0, L, g + F * 0.75, T, 0); plaster(m, 0x6f7071); q(m, 0, L, y0, g + F * 0.75, 0)
    for (let k = 0; k < 4; k++) for (const [a, b] of [[0.6, 8], [9, 17.5], [30, L - 0.6]]) wave(m, a + (k % 2) * 0.8, b - (k % 3) * 0.7, g + F * (k + 1.25), 1.5, 0.7)
    // rounded frame with dark glass
    const a = 18.6, b = 28.6; m.look({ tex: 23, col: 0xd3d6d8, rough: 0.3, metal: 0.6, age: 0.2 }); slab(m, a, a + 1.1, g + 1, T, 0, 1.5, 'nb'); slab(m, b - 1.1, b, g + 1, T, 0, 1.5, 'nb'); const n = fine() ? 6 : 2, pt = (i: number) => { const t = Math.PI / 2 * i / n; return [T - 0.6 + Math.sin(t) * 1.6, Math.cos(t) * 1.6 - 0.1] as const }
    for (let i = 0; i < n; i++) { const [y, z] = pt(i), [Y, Z] = pt(i + 1); m.quad([a, y, z], [b, y, z], [b, Y, Z], [a, Y, Z]) } q(m, a, b, T - 3.4, T - 0.6, 1.5)
    m.glass(0x1d2427, 0.55, 0.6, 27, { spandrel: 0.12, rooms: ROOMS.office, joints: 2 }); q(m, a + 1.1, b - 1.1, g + 2.4, T - 3.4, 0.25, 0, 0, 5, 3); if (fine()) { m.look({ col: 0x3a3e40, rough: 0.5 }); for (let i = 0; i < 4; i++) slab(m, a + 1.4, b - 1.4, T - 3 + i * 0.55, T - 2.75 + i * 0.55, 1.5, 1.53, 'n'); m.look({ tex: 25, col: 0x9ba0a2, rough: 0.6, metal: 0.4, age: 0.8 }); slab(m, 1, 12, g + 2.5, g + 2.62, 0, 2.6, 'n'); slab(m, 30, 36, g + 2.7, g + 2.82, 0, 2.2, 'n') }
  })
  on(m, SILVER[2], SILVER[3], L => plain(m, L, y0, g, T, 5, 0xc6c7c6, 29)); on(m, SILVER[3], SILVER[0], L => plain(m, L, y0, g, T, 5, 0xcdcdcb, 31))
}
/** Sheet roof with a low ridge along the long side; r runs front left, front right, back right, back left. */
function gable(m: Mesher, r: readonly P[], y: number, rise: number, col: number, age = 0.5) {
  on(m, r[1], r[2], L => { const D = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), o = 0.35; m.look({ tex: 25, col, rough: 0.5, metal: 0.35, age }); m.quad([-o, y, o], [L + o, y, o], [L + o, y + rise, -D / 2], [-o, y + rise, -D / 2]).quad([L + o, y, -D - o], [-o, y, -D - o], [-o, y + rise, -D / 2], [L + o, y + rise, -D / 2])
    m.quad([-o, y, -D - o], [-o, y, o], [-o, y + rise, -D / 2], [-o, y + rise, -D / 2]).quad([L + o, y, o], [L + o, y, -D - o], [L + o, y + rise, -D / 2], [L + o, y + rise, -D / 2]) })
}
export function silverRoof(m: Mesher) {
  parapet(m, SILVER, H.silver - 0.6, H.silver, 0.25, 0xaeb2b4, 0x8c8983); gable(m, SILVER.map(([x, z]) => [x + (-1903 - x) * 0.05, z + (-2001.3 - z) * 0.05] as P), H.silver + 0.3, 1.1, 0x5fa3cf, 0.4)
  const c: P = [-1889, -1996]; m.push().move(c[0], 0, c[1]).turn(23.7); m.look({ tex: 25, col: 0x6fb0d8, rough: 0.5, metal: 0.35 }).box(0, H.silver + 2.6, 0, 11, 0.2, 18, ''); m.look({ tex: 23, col: 0xd0d3d5, rough: 0.4, metal: 0.5 }).box(0, H.silver + 0.6, 0, 10, 2, 17, 'bt'); m.pop()
}
// ---- sheds of the car dealers
export function sheds(m: Mesher, ctx: Ctx) {
  for (const [r, y, rise, col] of [[SHED2, H.shed2, 1.5, 0xdcdcd9], [SHED1, H.shed1, 1.9, 0xe2e1dd], [LOW, H.low, 0.6, 0x5fa3cf]] as const) { const g = lowest(ctx, r) - 0.5
    r.forEach((a, i) => on(m, a, r[(i + 1) % 4], L => { m.look({ tex: 25, col: r === LOW ? 0x9aa0a2 : 0xc3c6c6, rough: 0.6, metal: 0.3, age: 0.8 }); q(m, 0, L, g, y, 0); if (fine()) { plaster(m, 0xa7a299, 0.9); slab(m, 0, L, g, g + 1.6, 0, 0.12, 'nb'); if (i) { m.look({ col: 0xe7ebea, rough: 0.4, glow: 0.2 }); for (let x = 3; x < L - 4; x += 5.5) q(m, x, x + 2.6, y - 1.5, y - 0.7, 0.03) } } })); gable(m, r, y, rise, col, r === LOW ? 0.5 : 0.7) }
  // glazed fronts under dark boards
  const front = (A: P, B: P, y: number, name: string, seed: number) => on(m, A, B, L => { const g = Math.max(ground(ctx, A), ground(ctx, B)) + 0.1; m.glass(0x2c3639, 0.4, 0.9, seed, { spandrel: 0, rooms: ROOMS.shop, joints: 2 }); q(m, 0.5, L - 0.5, g, y - 2, 0.06, 0, 0, L / 2.4, 1); board(m, 0, L, y - 1.9, y + 0.5, 0.05, 0x24282c, name, 0xe9e7e0, 0.95); if (fine()) { m.look({ col: 0x9da2a4, rough: 0.5, metal: 0.4 }); for (let x = 0.5; x < L; x += 2.4) slab(m, x - 0.05, x + 0.05, g, y - 2, 0.06, 0.16, 'nbt') } })
  front(SHED2[0], SHED2[1], H.shed2, 'VENKATARAMANA MOTORS', 33); front(SHED1[0], SHED1[1], H.shed1, 'MAHINDRA', 35)
  // blue lean-to in front of the low shed, posts, dark board on the road side
  on(m, LOW[0], LOW[1], L => { const y = H.low, g = lowest(ctx, LOW); m.look({ tex: 25, col: 0x5fa3cf, rough: 0.5, metal: 0.35, age: 0.5 }); m.quad([-1, y - 1, 7], [L + 1, y - 1, 7], [L + 1, y - 0.1, 0], [-1, y - 0.1, 0]).quad([L + 1, y - 1.05, 7], [-1, y - 1.05, 7], [-1, y - 0.15, 0], [L + 1, y - 0.15, 0]); m.look({ col: 0x6d7173, rough: 0.6, metal: 0.4 }); for (const x of [-0.6, L / 2, L + 0.6]) m.bar([x, g - 0.5, 6.7], [x, y - 1, 6.7], 0.07, 0.07, 5); board(m, -1, L + 1, y - 1.1, y + 0.4, 7, 0x2b3034) })
  // Bagara Annam Kodi Kura: small brick-red house before the big shed
  const y = highest(ctx, BAGARA) + 4.3, g = lowest(ctx, BAGARA) - 0.5; BAGARA.forEach((a, i) => on(m, a, BAGARA[(i + 1) % 4], L => { plaster(m, 0x9a4b35); q(m, 0, L, g, y, 0); if (i > 1) return; m.glass(0x39302a, 0.25, 1, 37 + i, { spandrel: 0, rooms: ROOMS.shop, joints: 0 }); q(m, 0.5, L - 0.5, g + 0.6, y - 1.9, 0.03, 0, 0, 2, 0.9); board(m, 0.1, L - 0.1, y - 1.2, y, 0, i ? 0xb5532f : 0xc26a2e, i ? 'KODI KURA' : 'BAGARA ANNAM', 0xfbe9c0, 0.5); m.look({ tex: 30, col: 0xb8442f, rough: 0.7 }); m.quad([0, y - 1.8, 1.6], [L, y - 1.8, 1.6], [L, y - 1.25, 0.1], [0, y - 1.25, 0.1]) })); m.look({ tex: 20, col: 0x9d9890, rough: 0.9, age: 0.9 }).cap(BAGARA, y)
}
// ---- Al Taza
export function taza(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, TAZA) + 0.1, y0 = lowest(ctx, TAZA) - 0.5, T = H.taza
  on(m, TAZA[0], TAZA[1], L => { plaster(m, 0xc98a68); q(m, 0, L, y0, T, 0); m.glass(0x30383a, 0.35, 0.9, 41, { spandrel: 0, rooms: ROOMS.shop, joints: 1 }); q(m, 0.8, L - 0.8, g, g + 2.6, 0.04, 0, 0, 8, 1); q(m, 1, L * 0.45, g + 4.2, T - 1.2, 0.04, 0, 0, 5, 1); board(m, 0.4, L - 0.4, g + 2.7, g + 3.8, 0, 0x1f4d33, 'AL TAZA', 0xf5edd0, 0.7); board(m, L * 0.5, L - 0.5, g + 4.1, T - 0.3, 0.1, 0x33373a); if (fine()) { plaster(m, 0xe0b090); for (const y of [g + 3.9, T - 0.25]) slab(m, 0, L, y, y + 0.22, 0, 0.35, 'n'); for (let i = 0; i <= 5; i++) slab(m, i * (L - 0.4) / 5, i * (L - 0.4) / 5 + 0.4, y0, T, 0, 0.12, 'nb') } })
  on(m, TAZA[1], TAZA[2], L => { plaster(m, 0xc4c3be, 0.95); q(m, 0, L, y0, T, 0) }); on(m, TAZA[2], TAZA[3], L => plain(m, L, y0, g, T, 2, 0xc9c0b2, 43)); on(m, TAZA[3], TAZA[0], L => plain(m, L, y0, g, T, 2, 0xc9a68c, 45))
  parapet(m, TAZA, T - 0.7, T, 0.2, 0xc6bdb0, 0x918b81); room(m, -1880, T - 0.7, -2104, 4, 3, 4, 0xd2d0ca, 24); if (fine()) for (const x of [0, 1.8]) tank(m, -1880 + x, T + 2.4, -2104, 0.7, 1.4, x ? 0x24282b : 0xe4e4e0)
}
// ---- glass house of Barbeque Nation
export function glassFront(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, GLASS) + 0.1, y0 = lowest(ctx, GLASS) - 0.5, T = H.glass, B = g + 2.9, PANEL = [0x5a4030, 0x6d6a3a, 0x8a5a38, 0x3f3a30, 0xa5673c, 0x4d5532]
  const curtain = (L: number, a: number, b: number, seed: number, strips: readonly number[]) => {
    m.glass(0x39434a, 0.5, 0.55, seed, { spandrel: 0.22, rooms: ROOMS.office, joints: 1 }); q(m, a, b, B, T - 0.5, 0, 0, 0, Math.round((b - a) / 1.3), 4); m.look({ tex: 23, col: 0x3a3e40, rough: 0.5, metal: 0.4 }); slab(m, a, b, T - 0.5, T - 0.05, 0, 0.15, 'n'); slab(m, a, b, B - 0.3, B, 0, 0.2, 'n')
    const w = 1.3, h = (T - 0.5 - B) / 8; for (const s of strips) for (let k = 0; k < 8; k++) { const wide = s < 0 ? 3 : 1, x = s < 0 ? (s === -1 ? a : b - 3 * w) : s; for (let j = 0; j < wide; j++) { const r = rnd(k * 7 + j * 3 + s * 1.7 + seed); if (!fine() && (k % 2 || j)) continue; if (s >= 0 && r < 0.18) continue; m.look({ tex: 23, col: PANEL[Math.floor(rnd(r * 91 + k) * 6)], rough: 0.45, metal: 0.2, age: 0.3 }); const f = fine() ? 1 : 2; q(m, x + j * w, x + (j + (fine() ? 1 : wide)) * w, B + k * h, B + (k + f) * h, 0.05) } }
    if (fine()) { m.look({ col: 0x6d7375, rough: 0.4, metal: 0.5 }); for (let x = a + w; x < b - 0.1; x += w) slab(m, x - 0.03, x + 0.03, B, T - 0.5, 0, 0.1, 'nbt'); for (let k = 1; k < 8; k++) slab(m, a, b, B + k * h - 0.025, B + k * h + 0.025, 0, 0.08, 'n') }
  }
  on(m, GLASS[0], GLASS[1], L => { curtain(L, 0, L, 51, [3.9, 7.8, 9.1, 14.3, 18.2, 22.1, -2]); plaster(m, 0xb3b0aa); q(m, 0, L, y0, B - 0.3, 0); m.glass(0x2b3538, 0.35, 1, 53, { spandrel: 0, rooms: ROOMS.shop, joints: 2 }); q(m, 1.5, 16, g, g + 2.3, 0.04, 0, 0, 6, 1); q(m, 22, 24.2, g, g + 2.3, 0.04, 0, 0, 1, 1); board(m, 9, 24, B + 0.3, B + 1.7, 0.08, 0x23262a, 'BARBEQUE NATION', 0xe8893a, 0.75); if (fine()) { m.look({ tex: 25, col: 0x7fb0cc, rough: 0.5, metal: 0.3 }); slab(m, 1, 17, g + 2.45, g + 2.56, 0, 1.7, 'n') } })
  on(m, GLASS[1], GLASS[2], L => {
    curtain(L, 0, 12, 55, [-1, 5.2]); plaster(m, 0xaeb1b4); q(m, 0, L, y0, B - 0.3, 0); q(m, 12, L, B - 0.3, T, 0); slab(m, 12, 17.4, y0, T + 3.8, -1, 1.1, 'b')
    // five decks with projecting ledges
    const n = 5, a = 18.4, h = (T - 0.6 - g - 0.4) / n; for (let k = 0; k < n; k++) { const y = g + 0.7 + k * h; m.look({ col: 0x2a2f32, rough: 0.7 }); q(m, a, L - 0.5, y + 0.95, y + h - 0.1, 0.03); plaster(m, 0xc3c6c8); if (fine()) { slab(m, a - 0.4, L + 0.6, y - 0.1, y + 0.12, 0, 1.25, 'n'); slab(m, a, L + 0.4, y + 0.12, y + 0.9, 0.5, 0.65, 'b') } else q(m, a - 0.4, L + 0.6, y - 0.1, y + 0.9, 0.7) } if (fine()) for (let k = 1; k < n; k += 1) ac(m, a + 4 + k * 2.6, g + 0.9 + k * h, 0.55)
  })
}
export function glassBack(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, GLASS) + 0.1, y0 = lowest(ctx, GLASS) - 0.5, T = H.glass; on(m, GLASS[2], GLASS[3], L => plain(m, L, y0, g, T, 4, 0xb9bab9, 57)); on(m, GLASS[3], GLASS[0], L => plain(m, L, y0, g, T, 4, 0xa7a9aa, 59, 3.1, 2.3))
  parapet(m, GLASS, T - 0.8, T, 0.3, 0xb5b2ab, 0xa39d92); room(m, -1851, T - 0.8, -2094, 7, 3.4, 5, 0xaaa9a6, 29.6); room(m, -1861.5, T - 0.8, -2074, 4, 3, 3.6, 0xc9cac9, 29.6)
  if (!fine()) return; m.push().move(-1866, T - 0.8, -2088).turn(-52); m.look({ col: 0x4a5257, rough: 0.6, metal: 0.4 }).box(0, 0.8, 0, 8, 3, 0.12, ''); m.look({ col: 0x6d7173, rough: 0.6, metal: 0.4 }); for (const x of [-3.6, 0, 3.6]) m.bar([x, 0, 0.1], [x, 3.8, 0.1], 0.06, 0.06, 5).bar([x, 0, 1.8], [x, 3, 0.1], 0.04, 0.04, 4); m.pop()
  for (let i = 0; i < 3; i++) { m.push().move(-1846 + i * 2.7, T - 0.8, -2076 + i * 1.5).turn(29.6); cooler(m, 2, 1.5, 1.2, 1, 0xc4c7c3); m.pop() } tank(m, -1861.5, T + 2.4, -2074, 0.8, 1.5)
}
// ---- white office row, orange-grey block behind it, grey house
export function whiteRow(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, WHITE) + 0.1, y0 = lowest(ctx, WHITE) - 0.5, T = H.white, F = (T - 0.9 - g) / 4
  on(m, WHITE[0], WHITE[1], L => { const n = 6, p = L / n
    plaster(m, 0xdfe1e2, 0.5); if (fine()) { punched(m, 0, L, g + F, T, Array.from({ length: n * 2 }, (_, i) => [p * (i + 0.5) / 2 - 0.95, p * (i + 0.5) / 2 + 0.95] as P), rows(g + F, F, 3, 0.95, 1.5), () => plaster(m, 0xdfe1e2, 0.5), { seed: 61, d: 0.3 }); plaster(m, 0xf0f1f1, 0.4); for (let i = 0; i <= n; i++) slab(m, Math.min(L - 0.4, i * p), Math.min(L - 0.4, i * p) + 0.4, g, T, 0, 0.55, 'nb'); for (let k = 1; k <= 4; k++) slab(m, 0, L, g + k * F - 0.18, g + k * F + 0.2, 0, 0.6, 'n') } else { q(m, 0, L, g + F, T, 0); m.glass(0x2c3438, 0.4, 0.5, 61, { spandrel: 0.5, rooms: ROOMS.office, joints: 1 }); q(m, 0.5, L - 0.5, g + F, T - 0.9, 0.05, 0, 0, 12, 3) }
    plaster(m, 0xa9aaa9); q(m, 0, L, y0, g + F, 0); m.glass(0x334046, 0.35, 0.9, 63, { spandrel: 0, rooms: ROOMS.shop, joints: 2 }); q(m, 0.7, L - 0.7, g, g + F - 1, 0.05, 0, 0, 12, 1); board(m, 0.6, p * 2, g + F - 1, g + F - 0.2, 0.1, 0x8a4430); board(m, p * 2.2, p * 4, g + F - 1, g + F - 0.2, 0.1, 0x2e6e8e, 'MOHAN DENTAL', 0xf2f2ee, 0.45); board(m, p * 4.2, L - 0.4, g + F - 1, g + F - 0.2, 0.1, 0x3a3d40, 'SPRING BOARD', 0xf2f2ee, 0.45)
  })
  on(m, WHITE[1], WHITE[2], L => { plain(m, L, y0, g, T, 4, 0xd3d8dd, 65, 5, 3.6) }); on(m, WHITE[3], WHITE[0], L => plain(m, L, y0, g, T, 4, 0xcdcecd, 67)); parapet(m, WHITE, T - 0.8, T, 0.25, 0xe4e5e5, 0xd3d1ca)
  const B = H.back; BACK.forEach((a, i) => on(m, a, BACK[(i + 1) % BACK.length], L => plain(m, L, y0, g, B, 5, i ? 0xcbb79f : 0xc9b197, 69 + i, 4.2))); parapet(m, BACK, B - 0.8, B, 0.25, 0xcbb79f, 0x8f897e)
  on(m, WHITE[2], [-1829.7, -2103.7], () => { m.look({ tex: 25, col: 0xe5e5e1, rough: 0.5, metal: 0.3, age: 0.6 }); m.quad([1, B + 2.1, -1], [13.5, B + 2.1, -1], [13.5, B + 2.7, -24], [1, B + 2.7, -24]); m.look({ tex: 25, col: 0x4b4d50, rough: 0.6, metal: 0.3, age: 0.7 }); m.quad([13.5, B + 2.1, -1], [22, B + 1.2, -1], [22, B + 1.8, -17], [13.5, B + 2.7, -17]); plaster(m, 0xc9b197); slab(m, 1.5, 21.5, B - 0.6, B + 1.1, -16.5, -1.4, 'bt'); slab(m, 1.5, 13, B + 1.1, B + 2, -23, -1.4, 'bt') })
  const y = lowest(ctx, GREY) - 0.5, G = highest(ctx, GREY) + 0.1; GREY.forEach((a, i) => on(m, a, GREY[(i + 1) % 4], L => plain(m, L, y, G, H.grey, 4, 0xa8a9a8, 77 + i, 3.1, 2.4))); parapet(m, GREY, H.grey - 0.7, H.grey, 0.2, 0xb5b5b2, 0x97928a); room(m, -1839, H.grey - 0.7, -2164, 3.5, 2.8, 3.5, 0xc9c8c4, 22)
}
// ---- dark house of Wah Mandi and Special-9
export function dark(m: Mesher, ctx: Ctx) {
  const g = highest(ctx, DARK) + 0.1, y0 = lowest(ctx, DARK) - 0.5, T = H.dark, F = (T - 0.9 - g) / 4
  on(m, DARK[0], DARK[1], L => { m.look({ tex: 22, col: 0x4b423b, rough: 0.6, age: 0.6 }); q(m, 0, L, y0, T, 0); m.glass(0x23292b, 0.45, 0.7, 81, { spandrel: 0.3, rooms: ROOMS.office, joints: 1 }); q(m, 0.6, L - 0.6, g + F, T - 1, 0.04, 0, 0, 30, 3); m.glass(0x2c3538, 0.35, 1, 83, { spandrel: 0, rooms: ROOMS.shop, joints: 2 }); q(m, 0.8, L - 0.8, g, g + F - 1.2, 0.04, 0, 0, 20, 1)
    m.look({ tex: 23, col: 0x7a6148, rough: 0.5, metal: 0.2, age: 0.5 }); for (let k = 1; k <= 4; k++) slab(m, -0.04, L + 0.04, g + k * F - (k === 4 ? 0.6 : 0.5), g + k * F + 0.45, 0, fine() ? 0.55 : 0.2, 'n'); board(m, 2, 15, g + F - 1.2, g + F - 0.3, 0.1, 0x6e1f1c, 'WAH MANDI', 0xf4e2b0, 0.6); board(m, 30, 41, g + F - 1.2, g + F - 0.3, 0.1, 0x1f3b52, 'SPECIAL-9', 0xf2f2ee, 0.6); board(m, 17, 28, g + F - 1.2, g + F - 0.3, 0.1, 0x3c3f42, 'ALIGARH HOUSE', 0xf2efe4, 0.55); for (const [a, b, k] of [[4, 11, 2], [20, 30, 2], [33, 44, 1], [6, 16, 3]]) board(m, a, b, g + k * F + 1.1, g + k * F + 2.2, 0.1, 0x26292b); if (fine()) { m.look({ tex: 22, col: 0x5c5149, rough: 0.6 }); for (let i = 0; i <= 8; i++) slab(m, i * (L - 0.7) / 8, i * (L - 0.7) / 8 + 0.7, y0, T, 0, 0.35, 'nb') } })
  on(m, DARK[1], DARK[2], L => plain(m, L, y0, g, T, 4, 0x8f8a83, 85, 3.6, 2.2)); on(m, DARK[2], DARK[3], L => plain(m, L, y0, g, T, 4, 0xb7b2a8, 87)); on(m, DARK[3], DARK[0], L => plain(m, L, y0, g, T, 4, 0xa39d94, 89)); parapet(m, DARK, T - 0.8, T, 0.3, 0xa7a197, 0x8d877c)
  for (const [x, z, w, d, h] of [[-1812, -2178, 8, 6, 3.4], [-1796, -2160, 11, 7, 3.2], [-1790, -2176, 5, 5, 3]]) room(m, x, T - 0.8, z, w, h, d, 0xc4c1ba, 33.7); if (!fine()) return; for (let i = 0; i < 4; i++) tank(m, -1788 + i * 2, T + 2.4 - 3.2, -2166 - i * 1.4, 0.8, 1.7, i % 2 ? 0x24282b : 0xe4e4e0); m.look({ tex: 18, col: 0xd5d3cd, rough: 0.88 }); m.push().move(-1816, 0, -2164).turn(33.7); for (const x of [-6, 0, 6]) m.box(x, T - 0.8, 0, 0.4, 3, 0.4, 'b'); m.box(0, T + 2.2, 0, 12.6, 0.4, 0.4, ''); m.pop()
}
export const front = (r: readonly P[]) => along(r[0], r[1], 5, 2)
