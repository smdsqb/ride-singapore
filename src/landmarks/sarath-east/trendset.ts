import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import type { Ctx } from '../../core/types'
import { fine, ground, on, type P, parapet, q, rnd, slab } from '../kc-around/frame'
import { cooler, punched, room } from '../kc-around/kit'
/**
 * Trendset Jayabheri (name on the owner's picture 41), OpenStreetMap way 1067895341. Pictures 38 and 41: long house in a frame of grey stone with small square windows, twelve floors of balcony bands between, tall slits at the
 * foot, dark north-west end with four strips of white pattern, long low rooms and three coolers on the roof. Roof 57 m over the ground on both solved pictures (+-3 m; the raster gives 49 m as a mean). guess: north and east side.
 */
export const RING: readonly P[] = [[-1735, -2183.1], [-1653.2, -2147.2], [-1632.4, -2194], [-1677.2, -2213.6], [-1678.6, -2210.5], [-1691.1, -2215.9], [-1692.6, -2212.5], [-1720.2, -2224.5], [-1733.3, -2194.8], [-1731, -2192]]
export const TOP = 86; const Y1 = 34.4, N = 12, FH = (TOP - 1.2 - Y1) / N, STONE = 0x9b9c9b
const stone = (m: Mesher) => m.look({ tex: 22, col: STONE, rough: 0.75, age: 0.5 })
function frame(m: Mesher, a: number, b: number, seed: number) {
  if (!fine()) { stone(m); q(m, a, b, 25, TOP, 0); m.look({ col: 0x2b3033, rough: 0.4 }); for (let k = 0; k < N; k += 2) for (let i = 0; i < Math.round((b - a) / 7); i++) { const x = a + 2 + (i + rnd(seed + k * 7 + i) * 0.6) * 6; q(m, x, x + 1.1, Y1 + k * FH + 1.5, Y1 + k * FH + 2.7, 0.03) } return }
  const n = Math.max(1, Math.round((b - a) / 5)), w = (b - a) / n
  for (let k = 0; k < N; k++) { const y = Y1 + k * FH, xs: P[] = []; for (let i = 0; i < n; i++) { const x = a + (i + 0.12 + rnd(seed + k * 13 + i * 3) * 0.55) * w; xs.push([x, x + 1.1]) } punched(m, a, b, y, k === N - 1 ? TOP : y + FH, xs, [[y + 1.5, y + 2.65]], () => stone(m), { seed: seed + k, d: 0.3, rooms: ROOMS.office, flat: true, frame: 0x55595b }) }
  // foot: tall slits between piers
  const s = Math.max(2, Math.round((b - a) / 3)), p = (b - a) / s; punched(m, a, b, 25, Y1, Array.from({ length: s }, (_, i) => [a + (i + 0.3) * p, a + (i + 0.7) * p] as P), [[28.6, 33.6]], () => stone(m), { seed: seed + 50, d: 0.6, rooms: ROOMS.lobby, flat: true, frame: 0x33383a })
}
function bands(m: Mesher, a: number, b: number, seed: number) {
  const d = -1.6, col = 0xc9cac8; m.glass(...PANE.nearBlack, 0.5, seed, { spandrel: 0.15, rooms: ROOMS.office, joints: 1 }); q(m, a, b, Y1, TOP - 1.2, fine() ? d : -0.02, 0, 0, Math.round((b - a) / 1.6), N); stone(m); q(m, a, b, 25, Y1, 0); q(m, a, b, TOP - 1.2, TOP, 0)
  if (!fine()) { m.look({ tex: 18, col, rough: 0.85, age: 0.6 }); for (let k = 0; k < N; k++) q(m, a, b, Y1 + k * FH - 0.3, Y1 + k * FH + 1.65, 0.1); return }
  m.quad([a, Y1, 0], [a, Y1, d], [a, TOP - 1.2, d], [a, TOP - 1.2, 0]).quad([b, Y1, d], [b, Y1, 0], [b, TOP - 1.2, 0], [b, TOP - 1.2, d])
  for (let k = 0; k < N; k++) { const y = Y1 + k * FH; m.look({ tex: 18, col, rough: 0.85, age: 0.7 }); slab(m, a, b, y - 0.35, y, d, 0.15, 'n'); slab(m, a, b, y, y + 1.65, -0.05, 0.12, 'b'); m.look({ col: 0x6d7173, rough: 0.5, metal: 0.4 }); m.bar([a, y + 1.9, 0.03], [b, y + 1.9, 0.03], 0.035, 0.035, 4) }
  m.look({ tex: 20, col: 0x8f908e, rough: 0.9 }); const n = Math.round((b - a) / 8.8); for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; slab(m, x - 0.35, x + 0.35, Y1, TOP - 1.2, d, -0.5, 'nbt') }
  m.glass(...PANE.nearBlack, 0.8, seed + 9, { spandrel: 0, rooms: ROOMS.lobby, joints: 2 }); for (let i = 0; i < n; i++) q(m, a + (b - a) * (i + 0.12) / n, a + (b - a) * (i + 0.88) / n, 28.4, 32.6, 0.05, i * 3, 0, i * 3 + 3, 1)
  m.look({ tex: 23, col: 0x4a4e50, rough: 0.5, metal: 0.4 }); slab(m, a + 2, b - 2, 33, 33.35, 0, 2.6, 'n')
}
export const south = (m: Mesher) => on(m, RING[0], RING[1], L => { frame(m, 0, 15, 3); frame(m, L - 20, L, 5) })
export const southBands = (m: Mesher) => on(m, RING[0], RING[1], L => bands(m, 15, L - 20, 61))
export const east = (m: Mesher) => on(m, RING[1], RING[2], L => { frame(m, 0, 10, 11); bands(m, 10, L - 10, 67); frame(m, L - 10, L, 13) })
export const north = (m: Mesher) => { on(m, RING[2], RING[3], L => { frame(m, 0, 12, 17); bands(m, 12, L, 71) }); for (const i of [3, 5]) on(m, RING[i], RING[i + 1], L => { stone(m); q(m, 0, L, 25, TOP, 0) }); on(m, RING[4], RING[5], L => bands(m, 0, L, 73)); on(m, RING[6], RING[7], L => bands(m, 0, L, 79)) }
export function west(m: Mesher) {
  on(m, RING[7], RING[8], L => { m.look({ tex: 22, col: 0x3a3b3c, rough: 0.5, age: 0.4 }); q(m, 0, L, 25, TOP + 2.4, 0); m.glass(...PANE.nearBlack, 0.55, 83, { spandrel: 0.2, joints: 1 }); q(m, 1, L - 1.6, Y1 - 4.4, TOP + 1.4, 0.05, 0, -1, 18, N)
    // strips of white pattern, two glass bands across
    for (let i = 0; i < 4; i++) { const x = 1.8 + i * 7.3; for (const [a, b] of [[Y1 - 1, Y1 + 3.6 * FH], [Y1 + 4.2 * FH, Y1 + 7.8 * FH], [Y1 + 8.4 * FH, TOP + 1.2]]) { m.look({ tex: PATTERN.holes, pitch: 0.9, fill: 0.55, col: 0xcfd0ce }, BUCKET.CUT); q(m, x, x + 5.9, a, b, 0.35) } if (fine()) { m.look({ tex: 23, col: 0x2a2c2d, rough: 0.5, metal: 0.4 }); slab(m, x - 0.9, x - 0.5, Y1 - 4, TOP + 1.8, 0, 0.6, 'nb') } } })
  on(m, RING[8], RING[9], L => { stone(m); q(m, 0, L, 25, TOP, 0) }); on(m, RING[9], RING[0], L => frame(m, 0, L, 23))
}
export function roof(m: Mesher) {
  parapet(m, RING, TOP - 1, TOP, 0.3, STONE, 0x9d988e); const long = 23.7; room(m, -1688, TOP - 1, -2186, 40, 5, 15, 0xbfc1c1, long); room(m, -1662, TOP - 1, -2176, 12, 3.2, 10, 0xb5b3ad, long); m.push().move(-1688, TOP + 4.2, -2186).turn(long); m.look({ tex: 25, col: 0xc9cdcf, rough: 0.5, metal: 0.4, age: 0.6 }).box(0, 0, 0, 41, 0.3, 16, 'b'); m.pop()
  for (let i = 0; i < 3; i++) { m.push().move(-1727 + i * 5.2, TOP - 1, -2185.5 + i * 2.3).turn(long); cooler(m, 3.8, 3.2, 3.6, 1, 0xb5bab8); m.pop() } if (!fine()) return
  for (let i = 0; i < 6; i++) { m.push().move(-1713 + i * 7, TOP - 1, -2175 + i * 3.1).turn(long); cooler(m, 3, 1.6, 1.8, 2, 0xc2c6c3); m.pop() }
}
export const height = (ctx: Ctx) => ground(ctx, [-1694, -2199])
