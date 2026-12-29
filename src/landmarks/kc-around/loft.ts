import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { fine, on, type P, parapet, q, slab } from './frame'
import { cooler, room } from './kit'
/**
 * The Loft of RMZ Nexity (name: DP Architects, in data/dossier/towers), the long red building between Gowra Palladium, the Nexity towers and My Home Abhra (raster block g-20_652). Pictures 01, 16 and 26: brick-red piers over five storeys of dark windows, a tall arch near the
 * south-east end, a grey finned storey set back above the cornice, on top a planted terrace with a long turquoise pool, a pavilion with a white roof, blue and white sheets.
 * South-west line measured on picture 01 (camera of the Nexity landmark, +-1.5 m); depth 22 m from the raster.
 */
const U: P = [0.7817, 0.6237], N: P = [0.6237, -0.7817], O: P = [-56.8, 635.5], LEN = 71.6, DEP = 22
const at = (s: number, t: number): P => [O[0] + U[0] * s + N[0] * t, O[1] + U[1] * s + N[1] * t]
export const RING: readonly P[] = [at(0, 0), at(LEN, 0), at(LEN, DEP), at(0, DEP)]
const Y0 = 28.2, FH = 4.35, RED = Y0 + 5 * FH, DECK = 54.5, TOP = 55.6, STONE = 0xa39c92
const brick = (m: Mesher) => m.look({ tex: 21, rough: 0.9, age: 0.5 }), band = (m: Mesher) => m.look({ tex: 18, col: 0x8a4c38, rough: 0.85, age: 0.6 })
function face(m: Mesher, L: number, bays: number, seed: number, arch: number) {
  const p = L / bays, subs = Math.max(2, Math.round(p / 3)); m.glass(...PANE.nearBlack, 0.55, seed, { spandrel: 0.18, joints: 1 })
  for (let i = 0; i < bays; i++) q(m, i * p, (i + 1) * p, i === arch ? Y0 + 2.1 * FH : Y0, RED, -0.35, i * subs * 2, i === arch ? 2.1 : 0, (i + 1) * subs * 2, 5)
  m.look({ tex: 22, col: 0x4a4643, rough: 0.4, age: 0.5 }); q(m, 0, L, 25.2, Y0, 0.12)
  // red spandrels at the floors, piers over them
  for (let k = 1; k < 5; k++) { band(m); for (let i = 0; i < bays; i++) if (!(i === arch && k < 3)) { if (fine()) slab(m, i * p, (i + 1) * p, Y0 + k * FH - 0.35, Y0 + k * FH + 0.35, -0.35, -0.08, 'n'); else q(m, i * p, (i + 1) * p, Y0 + k * FH - 0.35, Y0 + k * FH + 0.35, -0.2) } }
  brick(m); for (let i = 0; i <= bays; i++) { const x = Math.min(L - 0.6, Math.max(0.6, i * p)); slab(m, x - 0.6, x + 0.6, 25.2, RED, -0.35, 0.45, 'nb') }
  for (let i = 0; i < bays; i++) for (let j = 1; j < subs; j++) { const x = (i + j / subs) * p; if (i === arch) { slab(m, x - 0.25, x + 0.25, Y0 + 2.6 * FH, RED, -0.35, 0.12, 'nb'); continue } if (fine()) slab(m, x - 0.25, x + 0.25, Y0, RED, -0.35, 0.12, 'nbt'); else q(m, x - 0.25, x + 0.25, Y0, RED, 0.05) }
  if (fine()) { m.look({ col: 0x23282a, rough: 0.5, metal: 0.4 }); for (let i = 0; i < bays; i++) if (i !== arch) for (let k = 0; k < 5; k++) slab(m, i * p, (i + 1) * p, Y0 + k * FH + 2.9, Y0 + k * FH + 2.97, -0.35, -0.27, 'n') }
  if (arch >= 0) { // the arch: two and a half storeys, round head, lobby glass behind
    const c = (arch + 0.5) * p, r = p / 2 - 0.9, y = Y0 + 2.6 * FH - r, n = 12, pt = (i: number): P => [c - Math.cos(Math.PI * i / n) * r, y + Math.sin(Math.PI * i / n) * r]
    m.glass(0x2b363b, 0.35, 0.9, 5, { spandrel: 0, rooms: ROOMS.lobby, joints: 2 }); q(m, c - r, c + r, 26.4, y + r, -0.9, 0, 0, 5, 2); brick(m)
    for (let i = 0; i < n; i++) { const [a, b] = pt(i), [d, e] = pt(i + 1); m.quad([a, b, 0.2], [d, e, 0.2], [d, Y0 + 2.8 * FH, 0.2], [a, Y0 + 2.8 * FH, 0.2], a, b, d, e); m.quad([d, e, 0.2], [a, b, 0.2], [a, b, -0.9], [d, e, -0.9]) }
    for (const s of [-1, 1]) slab(m, s < 0 ? c - p / 2 : c + r, s < 0 ? c - r : c + p / 2, 25.6, Y0 + 2.8 * FH, -0.9, 0.2, 'nb'); band(m); slab(m, c - p / 2, c + p / 2, Y0 + 2.8 * FH, Y0 + 2.8 * FH + 0.5, -0.35, 0.35, 'n')
  }
  // cornice, then the grey storey with its fins
  band(m); slab(m, -0.5, L + 0.5, RED, RED + 0.7, -0.6, 0.75, 'n'); m.look({ tex: 18, col: STONE, rough: 0.85, age: 0.6 }); q(m, 0, L, RED + 0.7, TOP, -0.5); slab(m, -0.2, L + 0.2, TOP - 0.4, TOP - 0.03, -0.5, 0.1, 'n')
  m.glass(...PANE.nearBlack, 0.6, seed + 1, { spandrel: 0.1, joints: 1 }); q(m, 0.8, L - 0.8, RED + 1.1, DECK - 0.5, -0.46, 0, 0, L / 1.8, 1); m.look({ tex: PATTERN.bars, pitch: 0.42, fill: 0.36, col: 0x77746f }, BUCKET.CUT); q(m, 0, L, RED + 0.7, TOP - 0.35, -0.05)
}
export const sw = (m: Mesher) => on(m, RING[0], RING[1], L => face(m, L, 8, 131, 6))
export const ne = (m: Mesher) => on(m, RING[2], RING[3], L => face(m, L, 8, 137, -1))
export const ends = (m: Mesher) => { on(m, RING[1], RING[2], L => face(m, L, 3, 141, -1)); on(m, RING[3], RING[0], L => face(m, L, 3, 143, -1)) }
export function roof(m: Mesher) {
  parapet(m, RING, DECK, TOP, 0.35, STONE, 0x9a9186, 0xc4c0b8)
  m.push().move(O[0], DECK, O[1]).turn(Math.atan2(U[1], U[0]) * 180 / Math.PI); const t = (d: number) => -d // out of the south-west wall is +z here
  // hedge strip along the edge, pool, pavilion with white roof and dark glass
  m.look({ tex: 13, rough: 0.95 }).box(23, 0, t(1.6), 44, 0.55, 2, 'b'); m.look({ tex: 24, col: 0xcfc4b2, rough: 0.6, age: 0.5 }).box(57.5, 0, t(6.4), 21.6, 0.22, 7.4, 'b'); m.look({ col: 0x2fa3a4, rough: 0.12, age: 0 }).box(57.5, 0.1, t(6.4), 19, 0.16, 4.2, 'bnsew')
  m.look({ tex: 25, col: 0xe8eae8, rough: 0.5, metal: 0.2, age: 0.5 }).box(22, 3.3, t(8), 27, 0.2, 7, ''); m.glass(0x232b2f, 0.4, 0.7, 151, { spandrel: 0, rooms: ROOMS.lobby, joints: 2 }); q(m, 9, 35, 0, 3.3, t(5.2), 0, 0, 14, 1); m.look({ tex: 18, col: 0x8f8b84, rough: 0.9 }).box(22, 0, t(8.3), 26, 3.3, 6, 'bts')
  m.look({ tex: 20, col: 0x9b978f, rough: 0.9, age: 0.8 }).box(42.5, 2.7, t(10.6), 14, 0.2, 5, ''); m.look({ tex: 25, col: 0x2f6fb0, rough: 0.55, metal: 0.2, age: 0.5 }).box(57.6, 3.2, t(14.6), 5, 0.12, 8, ''); m.look({ tex: 30, col: 0xe9e3d3, rough: 0.7, age: 0.4 }).box(65, 3.2, t(14.6), 9.6, 0.12, 9, '')
  if (fine()) {
    m.look({ col: 0x5a4a3c, rough: 0.7 }); for (const [x, z] of [[55.4, 10.8], [60, 10.8], [64.8, 10.8], [69.4, 10.8], [55.4, 18.4], [60, 18.4], [64.8, 18.4], [69.4, 18.4], [36.4, 8.4], [42.5, 8.4], [48.6, 8.4], [36.4, 12.8], [48.6, 12.8]]) m.bar([x, 0, t(z)], [x, 3.2, t(z)], 0.09, 0.09, 6); for (let i = 0; i < 5; i++) m.box(65, 3.32, t(10.6 + i * 2), 9.6, 0.08, 0.1, 'b')
    for (let i = 0; i < 5; i++) { const x = 36 + i * 2.7, z = t(5.6); m.look({ tex: 31, col: 0xf0ede4, rough: 0.9 }).lathe(x, 0, z, [[1.3, 2.2], [1.2, 2.32], [0, 2.8]], 8); m.look({ col: 0x3c4043 }).bar([x, 0, z], [x, 2.4, z], 0.03, 0.03, 5); m.look({ tex: 29, rough: 0.7 }).box(x, 0.68, z, 0.9, 0.05, 0.9, ''); for (const s of [-0.8, 0.8]) m.box(x + s, 0, z, 0.42, 0.45, 0.42, 'b').box(x + s * 1.24, 0.45, z, 0.05, 0.45, 0.42, 'b') }
    for (let i = 0; i < 6; i++) { m.look({ col: 0xede9df, rough: 0.8 }).box(50 + i * 3, 0.45, t(3.4), 0.7, 0.1, 1.5, '').box(50 + i * 3, 0.55, t(4), 0.7, 0.35, 0.1, 'b') }
  }
  m.pop(); const rm = (s: number, d: number, w: number, h: number, dd: number, col: number) => { const [x, z] = at(s, d); room(m, x, DECK, z, w, h, dd, col, 38.6) }
  rm(7, 17, 9, 3.6, 7, 0xa8a49c); rm(20, 17.5, 11, 3, 6, 0xb9b6ae); rm(33, 17, 8, 4.4, 7, 0x9d9a93); rm(46, 17.5, 10, 3.2, 6, 0xb2afa7); if (fine()) for (let i = 0; i < 4; i++) { const [x, z] = at(23 + i * 6.4, 12.9); m.push().move(x, DECK, z).turn(38.6); cooler(m, 3.6, 1.7, 1.6, 2, 0xb7bdb9); m.pop() }
}
