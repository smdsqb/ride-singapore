import type { Mesher } from '../../core/mesh'
import { BUCKET, PATTERN, ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { fine, on, type P, parapet, q, slab } from './frame'
/**
 * My Home Twitza. Ground floor and 20 office floors. Green glass behind white level blades: four to a storey in the side triangles, one broad band to a storey in an hourglass between them, whose waist lies
 * at 38 % of the height and a little left of the middle (both long faces, read off two aerial views). The short west face has an upright shaft of grey panels instead.
 */
export const T0 = 11.35, T1 = 104.25, B0 = T0 + 6.5, TH = 4.2, TN = 20, R = B0 + TN * TH
export const TNW: P = [-846.8, 399.2], TSW: P = [-839.4, 454.1], TSE: P = [-763.1, 443.4], TNE: P = [-769.3, 389]
const WHITE = 0xdfe3e2, X0 = 1, WAIST = 0.36
const white = (m: Mesher) => m.look({ col: WHITE, rough: 0.5, age: 0.35 })
/** Left and right edge of the hourglass at height y, as shares of the width. */
const glassAt = (y: number): readonly [number, number] => { const t = (y - B0) / (R - B0), c = 0.47 + (t - WAIST) * 0.02; const h = t > WAIST ? (t - WAIST) / (1 - WAIST) * 0.46 : (WAIST - t) / WAIST * 0.45; return [Math.max(0.012, c - h), Math.min(0.988, c + h)] }
function blades(m: Mesher, L: number, edges: (y: number) => readonly [number, number], core?: P) {
  const N = fine() ? 4 : 2, p = TH / N, d = 0.4
  for (let i = 0; i <= TN * N; i++) {
    const y = B0 + i * p, main = i % N === 0, [a, b] = edges(y), h = main ? (fine() ? 0.5 : 0.62) : fine() ? 0.3 : 0.62, run = (x0: number, x1: number) => { if (x1 - x0 < 0.4) return; if (fine()) slab(m, x0, x1, y - h / 2, y + h / 2, 0.02, d, x0 <= 0 && x1 >= L ? 'n' : 'n') ; else q(m, x0, x1, y - h / 2, y + h / 2, d) }
    if (main) { if (core) { run(-d, core[0]); run(core[1], L + d) } else run(-d, L + d) } else { run(-d, a * L); run(b * L, L + d) }
  }
}
function face(m: Mesher, A: P, B: P, seed: number, f: (L: number) => void) {
  on(m, A, B, L => { m.glass(...PANE.greyGreen, 0.45, seed, { spandrel: 0.26, joints: 1 }); q(m, 0, L, B0, R, 0, 20, 1, 20 + L / 1.5, TN + 1); white(m); f(L); white(m); slab(m, -0.4, L + 0.4, R, T1, 0, 0.42, 'n'); foot(m, L) })
}
/** Ground floor: glass set back behind white piers. */
function foot(m: Mesher, L: number) {
  const n = Math.round(L / 7.7), w = 1.25; m.glass(0x3f7a6c, 0.5, 0.7, 9, { spandrel: 0.12, rooms: ROOMS.lobby, joints: fine() ? 2 : 1 }); q(m, 0, L, T0 + 0.6, B0, -1, 20, 0, 20 + L / 2, 1); m.look({ col: 0xb9bcba, rough: 0.8 }).quad([0, B0 - 0.05, -1], [L, B0 - 0.05, -1], [L, B0 - 0.05, 0.4], [0, B0 - 0.05, 0.4])
  m.look({ col: 0xc9cbc7, rough: 0.7, age: 0.5 }); for (let i = 0; i <= n; i++) { const x = Math.min(L - w / 2, Math.max(w / 2, L * i / n)); m.box(x, T0 - 1.5, -0.45, w, B0 - T0 + 1.5, 1.1, 'btn') } m.look({ tex: 22, col: 0x55575a, rough: 0.35 }); slab(m, 0, L, T0 - 1.5, T0 + 0.6, -1, -0.8, 'n')
}
export const twSouth = (m: Mesher) => face(m, TSW, TSE, 61, L => blades(m, L, glassAt)), twNorth = (m: Mesher) => face(m, TNE, TNW, 67, L => blades(m, L, y => { const [a, b] = glassAt(y); return [1 - b, 1 - a] }))
const CORE: P = [20.2, 31.6]
export const twWest = (m: Mesher) => face(m, TNW, TSW, 71, L => { blades(m, L, () => [13.5 / L, 41 / L], CORE); shaft(m, CORE[0], CORE[1]) })
/** guess: the east side stands 27 m before Orbit and no picture shows it; it is drawn like the west side without the sign. */
export const twEast = (m: Mesher) => face(m, TSE, TNE, 73, L => { blades(m, L, () => [13.5 / L, 41 / L], CORE); shaft(m, CORE[0], CORE[1]) })
function shaft(m: Mesher, x0: number, x1: number) {
  m.look({ col: 0x2a2f30, rough: 0.7 }); q(m, x0, x1, B0 - 4, R, 0.05); m.look({ col: 0x9b9e9d, rough: 0.6, age: 0.4 })
  for (let k = 0; k < TN; k++) { const y = B0 + k * TH + 0.45; slab(m, x0 + 0.4, x1 - 0.4, y, y + 2.9, 0.05, fine() ? 0.45 : 0.3, fine() ? 'n' : 'nbtew') } if (!fine()) return
  m.look({ col: 0x83878a, rough: 0.6 }); for (const x of [x0 + 3.9, x0 + 7.5]) slab(m, x - 0.05, x + 0.05, B0, R, 0.4, 0.5, 'nbt')
}
/** Roof: cooling towers with their fans, plant boxes, a white membrane strip along the north, a frame of pale steel round the edge. */
export function twRoof(m: Mesher) {
  const ring: P[] = [TSW, TSE, TNE, TNW]; parapet(m, ring, R + 0.1, T1, 0.5, 0xb4b8b6, 0x9a9b98, WHITE)
  m.look({ col: 0xeef0ee, rough: 0.7, age: 0.3 }).cap([[-843, 403.5], [-842, 412], [-772, 402.2], [-773, 393.7]], R + 0.16)
  const at = (x: number, z: number, f: () => void) => { m.push().move(x, R + 0.1, z).turn(-8); f(); m.pop() }
  at(-824, 429, () => m.look({ col: 0xc3c4c0, rough: 0.8 }).box(0, 0, 0, 7, 3.4, 5)); at(-785, 418, () => m.look({ col: 0xa7aaa8, rough: 0.8 }).box(0, 0, 0, 14, 3.2, 8)); if (!fine()) { at(-812, 439, () => m.look({ col: 0x9aa09d, rough: 0.7 }).box(0, 0, 0, 26, 3.2, 8)); return }
  for (let i = 0; i < 8; i++) at(-823 + (i % 4) * 7, 441.5 - Math.floor(i / 4) * 7 - (i % 4) * 1, () => {
    m.look({ col: 0xaab0ad, rough: 0.6, age: 0.5 }).box(0, 0.5, 0, 5, 2.7, 5, ''); m.look({ tex: PATTERN.slats, pitch: 0.25, fill: 0.5, col: 0x6f7674 }, BUCKET.CUT); q(m, -2.4, 2.4, 0.7, 2.2, 2.53); m.look({ col: 0x8b918f, rough: 0.5 }).lathe(0, 3.2, 0, [[1.9, 0], [1.75, 0.7], [1.6, 0.7], [1.6, 0.1], [0, 0.1]], 12); m.look({ col: 0x3b3f40 }); for (let k = 0; k < 4; k++) { m.push().move(0, 3.6, 0).turn(k * 45 + i * 13); m.box(0, 0, 0, 3.1, 0.05, 0.28, ''); m.pop() }
  })
  m.look({ tex: 28, rough: 0.5, metal: 0.5 }); for (const [x, z, w, h, d] of [[-832, 434, 3, 2, 2], [-800, 421, 3, 1.8, 2.4], [-795, 426, 2, 2.4, 2], [-776, 436, 3, 2.2, 2.4], [-771, 425, 1.6, 4, 1.6], [-804, 413, 4, 1.4, 1.4]]) at(x, z, () => m.box(0, 0, 0, w, h, d))
  m.look({ col: 0xd6d9d7, rough: 0.6 }); for (let i = 0; i < 4; i++) on(m, ring[i], ring[(i + 1) % 4], L => slab(m, 0.6, L - 0.6, T1 + 0.45, T1 + 0.62, -0.9, -0.7, '')); for (let i = 0; i < 4; i++) on(m, ring[i], ring[(i + 1) % 4], L => { for (let x = 1; x < L; x += 5) slab(m, x - 0.06, x + 0.06, T1, T1 + 0.45, -0.86, -0.74, 'bt') })
}
