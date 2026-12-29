import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { BRICK, fine, q, slab, TILE, WALL, WHITE, Y } from './frame'
import { serif } from './serif'
import { telugu } from './telugu'
/** The entrance front, 19.8 m wide: four brick-red piers, a deep bay beside each pair, the carved door in the white middle, brackets with red panels (3 + 7 + 3) under the eaves, a strip of red tiles with two small hips. */
const white = (m: Mesher, col = WHITE) => m.look({ tex: 17, col, rough: 0.82, age: 0.45 }), red = (m: Mesher) => m.look({ tex: 17, col: BRICK, rough: 0.8, age: 0.45 }), wood = (m: Mesher, col = 0x7b4124) => m.look({ tex: 29, col, rough: 0.6, age: 0.35 })
const frame = (m: Mesher) => m.look({ col: 0x2b1d18, rough: 0.6 })
export const PIERS: readonly (readonly [number, number])[] = [[-9.9, -8.8], [-5.75, -4.7], [4.7, 5.75], [8.8, 9.9]]
const DOOR = 3.1, MID = -0.6, WX = [-3, 0, 3], WW = 1.05
/** Glazed grid: glass with nx by ny panes and dark bars before it. */
export function grid(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, nx: number, ny: number, seed: number, rooms: number) {
  m.glass(0x2a3438, 0.42, 0.55, seed, { rooms, spandrel: 0, joints: fine() ? 0 : 1 }); q(m, x0, x1, y0, y1, z, 0, 0, nx / 2, 1); if (!fine()) return
  frame(m); for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; slab(m, x - 0.045, x + 0.045, y0, y1, z, z + 0.09, 'ntb') } for (let j = 0; j <= ny; j++) { const y = y0 + (y1 - y0) * j / ny; slab(m, x0, x1, y - 0.045, y + 0.045, z, z + 0.075, 'new') }
}
/** Sides, soffit and sill of an opening from the wall plane z back to `back`. */
export function reveal(m: Mesher, x0: number, x1: number, y0: number, y1: number, z: number, back: number, sill = true) {
  m.quad([x0, y0, z], [x0, y0, back], [x0, y1, back], [x0, y1, z]).quad([x1, y0, back], [x1, y0, z], [x1, y1, z], [x1, y1, back]).quad([x0, y1, back], [x1, y1, back], [x1, y1, z], [x0, y1, z]); if (sill) m.quad([x0, y0, z], [x1, y0, z], [x1, y0, back], [x0, y0, back])
}
export function portal(m: Mesher) {
  white(m); const z = MID, h = Y; q(m, -4.7, -DOOR, h(-0.3), h(6.2), z); q(m, DOOR, 4.7, h(-0.3), h(6.2), z); q(m, -4.7, 4.7, h(6.2), h(8.2), z); q(m, -4.7, 4.7, h(10.9), h(12.95), z)
  let x = -4.7; for (const c of [...WX, 5.75]) { q(m, x, c - WW, h(8.2), h(10.9), z); x = c + WW } reveal(m, -DOOR, DOOR, h(0), h(6.2), z, z - 0.8, false); for (const c of WX) reveal(m, c - WW, c + WW, h(8.2), h(10.9), z, z - 0.3)
  if (fine()) { slab(m, -DOOR - 0.25, DOOR + 0.25, h(6.2), h(6.32), z, z + 0.07); slab(m, -4.7, 4.7, h(8), h(8.12), z, z + 0.09); m.look({ col: 0xc9c5bb }); for (const s of [-1, 1]) q(m, s > 0 ? DOOR : -4.7, s > 0 ? 4.7 : -DOOR, h(3.02), h(3.05), z + 0.004) }
  WX.forEach((c, i) => grid(m, c - WW, c + WW, h(8.2), h(10.9), z - 0.28, 3, 2, 21 + i, ROOMS.lobby)); grid(m, -DOOR, DOOR, h(4.7), h(6.2), z - 0.72, 6, 1, 31, ROOMS.lobby)
}
/** Carved wooden door: fixed panels over two leaves; the right one stands open. */
export function door(m: Mesher) {
  const z = MID - 0.7; wood(m); q(m, -DOOR, DOOR, Y(0), Y(4.7), z); if (!fine()) return
  const panel = (x0: number, x1: number, y0: number, y1: number, d = 0.05) => { wood(m, 0x8a4b2a); slab(m, x0, x1, Y(y0), Y(y1), z, z + d, 'n'); wood(m, 0x5f2f19); slab(m, x0 + (x1 - x0) * 0.3, x1 - (x1 - x0) * 0.3, Y(y0 + (y1 - y0) * 0.3), Y(y1 - (y1 - y0) * 0.3), z + d, z + d + 0.03, 'n') }
  for (let i = 0; i < 6; i++) panel(-DOOR + 0.12 + i * 0.985, -DOOR + 0.95 + i * 0.985, 3.6, 4.55); wood(m, 0x5a2c18); slab(m, -DOOR, DOOR, Y(3.35), Y(3.5), z, z + 0.14, 'n'); for (const x of [-DOOR + 0.06, -1.62, 0, 1.62, DOOR - 0.06]) slab(m, x - 0.06, x + 0.06, Y(0), Y(3.35), z, z + 0.12, 'nb')
  for (const [a, b] of [[-2.95, -1.72], [-1.52, -0.1]]) for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) { const w = (b - a) / 2; panel(a + i * w + 0.05, a + (i + 1) * w - 0.05, 0.12 + j * 0.8, 0.82 + j * 0.8) } for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) panel(1.75 + i * 0.6, 2.28 + i * 0.6, 0.12 + j * 0.8, 0.82 + j * 0.8)
  m.look({ col: 0x120e0c, rough: 0.95 }); q(m, 0.08, 1.54, Y(0.02), Y(3.3), z + 0.02); wood(m, 0x6f3a20); m.push().move(1.56, 0, z + 0.05).turn(82); slab(m, 0, 1.4, Y(0.02), Y(3.3), 0, 0.07, ''); m.pop()
}
/** Bays between the piers: tall glass below, white balcony front, upper window deep in the wall. */
export function sides(m: Mesher) {
  for (const [a, b, s] of [[-8.8, -5.75, 41], [5.75, 8.8, 47]] as const) {
    grid(m, a, b, Y(0.7), Y(6.1), -0.95, 3, 4, s, ROOMS.lobby); grid(m, a, b, Y(8.2), Y(10.9), -1.5, 3, 2, s + 3, ROOMS.lobby); white(m); q(m, a, b, Y(-0.3), Y(0.7), -0.9); slab(m, a, b, Y(6.1), Y(8.2), -1.5, -0.1, 'new'); q(m, a, b, Y(10.9), Y(12.95), 0)
    m.quad([a, Y(10.9), -1.5], [b, Y(10.9), -1.5], [b, Y(10.9), 0], [a, Y(10.9), 0]); if (fine()) { slab(m, a, b, Y(6.05), Y(6.17), -0.1, -0.02, 'new'); slab(m, a, b, Y(8.1), Y(8.24), -0.1, 0, 'new') }
  }
  for (const [a, b] of PIERS) { const s = a < 0 ? -1 : 1, outer = Math.abs(a + b) > 14; red(m); slab(m, a, b, Y(-0.6), Y(9.6), -1.5, 0.35, 'nb'); white(m); slab(m, a, b, Y(9.6), Y(11.5), -1.5, 0.12, 'nb'); slab(m, a, b, Y(11.5), Y(12.95), -1.5, 0, 'nb'); if (!fine()) continue
    m.quad([a, Y(9.6), 0.35], [b, Y(9.6), 0.35], [b, Y(10.8), 0.12], [a, Y(10.8), 0.12]).quad([b, Y(9.6), 0.35], [b, Y(9.6), 0.12], [b, Y(10.8), 0.12], [b, Y(10.8), 0.12]).quad([a, Y(9.6), 0.12], [a, Y(9.6), 0.35], [a, Y(10.8), 0.12], [a, Y(10.8), 0.12]); m.look({ col: 0x5f1d17, rough: 0.9 }); for (let y = 0.6; y < 9.4; y += 0.62) { q(m, a, b, Y(y), Y(y + 0.035), 0.354); if (!outer) { const e = s > 0 ? a : b; m.push().move(e - s * 0.004, 0, 0).turn(s > 0 ? 90 : -90); q(m, s > 0 ? -1.5 : -0.35, s > 0 ? 0.35 : 1.5, Y(y), Y(y + 0.035), 0); m.pop() } } }
  white(m, WALL); q(m.push().turn(180), -9.9, 9.9, Y(12.6), Y(13.42), 4.8); m.pop()
}
/** Eaves, brackets and red panels. */
export function eaves(m: Mesher) {
  const run = (a: number, b: number, z: number, n: number) => { white(m); slab(m, a, b, Y(12.95), Y(13.17), z - 0.2, z + 0.9, 't'); slab(m, a - 0.12, b + 0.12, Y(13.17), Y(13.42), z - 0.2, z + 1.08, ''); if (!fine()) { m.look({ col: 0x6a2a24, rough: 0.9 }); q(m, a + 0.4, b - 0.4, Y(11.9), Y(12.7), z + 0.02); return }
    const p = (b - a - 0.5) / n; for (let i = 0; i <= n; i++) { const x = a + 0.25 + p * i, w = 0.1, y0 = Y(11.55), y1 = Y(12.95), f = z + 0.14, g = z + 0.78; white(m); m.quad([x - w, y0, f], [x + w, y0, f], [x + w, y1 - 0.35, g], [x - w, y1 - 0.35, g]).quad([x - w, y1 - 0.35, g], [x + w, y1 - 0.35, g], [x + w, y1, g], [x - w, y1, g]).quad([x + w, y0, z], [x + w, y1 - 0.35, z], [x + w, y1 - 0.35, g], [x + w, y0, f]).quad([x + w, y1 - 0.35, g], [x + w, y1 - 0.35, z], [x + w, y1, z], [x + w, y1, g]).quad([x - w, y0, f], [x - w, y1 - 0.35, g], [x - w, y1 - 0.35, z], [x - w, y0, z]).quad([x - w, y1 - 0.35, z], [x - w, y1 - 0.35, g], [x - w, y1, g], [x - w, y1, z]).quad([x - w, y0, z], [x + w, y0, z], [x + w, y0, f], [x - w, y0, f])
      if (i === n) break; const c = x + p / 2, k = Math.min(0.44, p / 2 - 0.2); m.look({ tex: 17, col: 0x7a2a24, rough: 0.85 }); q(m, c - k, c + k, Y(11.86), Y(12.74), z + 0.03); m.look({ col: 0x431512, rough: 0.9 }); const o = 0.3, y = Y(12.3); m.quad([c, y - o, z + 0.035], [c + o, y, z + 0.035], [c, y + o, z + 0.035], [c - o, y, z + 0.035]); m.look({ col: 0x9a4237, rough: 0.85 }); m.quad([c, y - 0.15, z + 0.04], [c + 0.15, y, z + 0.04], [c, y + 0.15, z + 0.04], [c - 0.15, y, z + 0.04]) } }
  run(-4.7, 4.7, MID, 7); run(-10.2, -4.55, 0, 3); run(4.55, 10.2, 0, 3)
}
const tile = (m: Mesher) => m.look({ tex: 25, col: TILE, rough: 0.8, age: 0.5 })
/** Four slopes from a base rectangle to a peak (or ridge x0..x1). */
export function hip(m: Mesher, a: number, b: number, z0: number, z1: number, y: number, p0: number, p1: number, pz: number, top: number) {
  tile(m); m.quad([a, y, z1], [b, y, z1], [p1, top, pz], [p0, top, pz]).quad([b, y, z1], [b, y, z0], [p1, top, pz], [p1, top, pz]).quad([b, y, z0], [a, y, z0], [p0, top, pz], [p1, top, pz]).quad([a, y, z0], [a, y, z1], [p0, top, pz], [p0, top, pz])
}
export function tiles(m: Mesher) {
  const y = Y(13.42), z0 = -4.8; tile(m); m.quad([-5, y, MID + 1], [5, y, MID + 1], [5, Y(14.75), -2.2], [-5, Y(14.75), -2.2]).quad([5, y, z0], [-5, y, z0], [-5, Y(14.75), -2.2], [5, Y(14.75), -2.2])
  for (const s of [-1, 1]) { const c = s * 7.4; hip(m, c - 2.95, c + 2.95, z0, 1.02, y, c - 0.05, c + 0.05, -1.8, Y(15.6)); if (!fine()) continue; m.look({ col: 0xb8923c, rough: 0.35, metal: 0.6 }).lathe(c, Y(15.5), -1.8, [[0.2, 0], [0.24, 0.12], [0.08, 0.26], [0.17, 0.4], [0.06, 0.52], [0.11, 0.62], [0.01, 0.95]], 8)
    m.look({ tex: 17, col: 0x8d3f30, rough: 0.8 }); for (const [x, z] of [[-2.95, 1.02], [2.95, 1.02], [-2.95, z0], [2.95, z0]]) m.bar([c + x, y + 0.03, z], [c, Y(15.6), -1.8], 0.07, 0.07, 5) }
  if (fine()) { m.look({ tex: 17, col: 0x8d3f30, rough: 0.8 }); m.bar([-5.2, Y(14.78), -2.2], [5.2, Y(14.78), -2.2], 0.09, 0.09, 6) }
}
/** The name in brass-coloured letters over the door, Telugu above English. guess: lit softly at night. */
export function name(m: Mesher) { m.look({ col: 0x94691f, rough: 0.45, metal: 0.3, glow: 0.35 }); serif(m, 'SHILPAKALA VEDIKA', 0, Y(6.42), MID, 0.72, 6.5); m.look({ col: 0x8a5a12, rough: 0.45, metal: 0.3, glow: 0.75 }); telugu(m, 0, Y(7.18), MID, 3.9, 0.12) }
