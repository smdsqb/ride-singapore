import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { fine, on, type P, parapet, q, slab } from './frame'
import { ac, punched, room, rows, shops, tank } from './kit'
/** PSR: slim block of seven storeys beside NCC House. South side in two halves, dark grey with three window columns and cream with two; the road side taupe with a pale line at every floor. The cream part ends one storey lower. */
export const PSR: readonly P[] = [[543.8, 131.8], [564.4, 134.2], [566.2, 118.8], [545.6, 116.4]]
const FH = 3.25, F0 = 4.3, HI = 23.9, LO = 20.55, SPLIT = 11.8, GREY = 0x6d6f73, CREAM = 0xe4dfc4, TAUPE = 0x988d82
const w = (m: Mesher, col: number) => () => { m.look({ tex: 18, col, rough: 0.88, age: 0.7 }) }, col = (xs: readonly number[], h = 0.55): P[] => xs.map(x => [x - h, x + h] as P)
export function psr(m: Mesher) {
  on(m, PSR[0], PSR[1], L => {
    punched(m, 0, SPLIT, 0.5, HI, col([2.4, 5.6, 9]), rows(F0, FH, 6, 0.6, 1.25), w(m, GREY), { seed: 51, d: 0.22 }); punched(m, SPLIT, L, 0.5, LO, col([13.4, 16.9]), rows(F0, FH, 5, 0.6, 1.25), w(m, CREAM), { seed: 53, d: 0.22 })
    m.look({ tex: 18, col: 0xc9c4ae, rough: 0.88, age: 0.7 }); slab(m, SPLIT - 0.12, SPLIT + 0.12, 0.5, LO, 0, 0.1, 'nb'); if (fine()) { slab(m, 15.1, 15.2, 1, LO, 0, 0.05, 'nbt'); for (const [x, k] of [[4, 1], [7.3, 2], [4, 4], [15.2, 1], [15.2, 3], [18.6, 2]]) ac(m, x, F0 + k * FH + 0.3); m.look({ col: 0xb9b7ae, rough: 0.7 }); m.bar([0.4, 1, 0.12], [0.4, HI, 0.12], 0.06, 0.06, 5).bar([L - 0.4, 1, 0.12], [L - 0.4, LO, 0.12], 0.06, 0.06, 5) }
    // blue sheets along the yard at the foot
    m.look({ tex: 25, col: 0x3f6f9c, rough: 0.6, metal: 0.3, age: 0.7 }); slab(m, 0.5, 14, 0.8, 3.4, 1.6, 1.66, '')
  })
  on(m, PSR[1], PSR[2], L => {
    punched(m, 0, L, 3.9, LO, col([2.2, 5.9, 9.6, 13.2], 0.6), rows(F0, FH, 5, 0.75, 1.35), w(m, TAUPE), { seed: 55, d: 0.25, bars: true })
    m.look({ tex: 18, col: 0xbdb5a9, rough: 0.85, age: 0.7 }); for (let k = 0; k < 6; k++) slab(m, -0.1, L + 0.1, F0 + k * FH - 0.18, F0 + k * FH + 0.1, 0, fine() ? 0.22 : 0.1, 'n'); shops(m, 0.3, L - 0.3, 1.5, 3.9, 3, 1, [0x27496b, 0xb98a2c, 0x7a2d2d])
    if (fine()) for (const [x, k] of [[4, 1], [11.4, 1], [7.7, 2], [4, 3], [11.4, 4]]) ac(m, x, F0 + k * FH + 0.2)
  })
  // guess: the two sides away from the pictures
  on(m, PSR[2], PSR[3], L => punched(m, 0, L, 0.5, LO, col([3, 6.8, 10.6, 14.4, 18]), rows(F0, FH, 5, 0.75, 1.25), w(m, GREY), { seed: 57 })); on(m, PSR[3], PSR[0], L => punched(m, 0, L, 0.5, LO, col([3, 7.6, 12.4]), rows(F0, FH, 5, 0.75, 1.25), w(m, GREY), { seed: 59 }))
  parapet(m, PSR, LO - 0.9, LO, 0.25, CREAM, 0x8d897f, 0xcfcab8)
  const t = Math.atan2(2.4, 20.6) * 180 / Math.PI; m.push().move(PSR[3][0], LO - 0.9, PSR[3][1]).turn(t)
  w(m, GREY)(); m.box(SPLIT / 2, 0, 7.75, SPLIT, HI - LO + 0.7, 15.45, 'bts'); m.look({ tex: 25, col: 0xe2e4e2, rough: 0.5, metal: 0.2, age: 0.6 }).box(SPLIT / 2, HI - LO + 0.7, 7.75, SPLIT + 0.5, 0.18, 15.9, '')
  m.pop(); room(m, 560.5, LO - 0.9, 127, 4.6, 4.9, 4.4, 0xd9cfae, t); if (fine()) { tank(m, 562, LO - 0.9, 122); tank(m, 559.8, LO - 0.9, 121.7) }
}
/** The office and shop house north of it: white, five storeys of dark green ribbon windows between white ledges on the road side, shops below. */
export const RIB: readonly P[] = [[545.9, 111], [566.2, 113.3], [570, 79.3], [549.7, 77.1]]
const T = 23.4, B0 = 4.6, RH = 3.55, WHITE = 0xe4e4df
export function ribbon(m: Mesher) {
  const white = w(m, WHITE), E = B0 + 5 * RH
  on(m, RIB[1], RIB[2], L => {
    m.look({ tex: 18, col: 0x5a6670, rough: 0.8, age: 0.6 }); slab(m, 0, 2.6, 1, E + 0.8, -0.1, 0.35, 'nb')
    for (let k = 0; k < 5; k++) { const y = B0 + k * RH; m.glass(0x23342f, 0.45, 0.5, 60 + k, { spandrel: 0, joints: 0 }); q(m, 2.6, L - 0.4, y + 0.95, y + RH - 0.25, -0.25, 0, k, 21, k + 0.85); white(); if (fine()) slab(m, 2.4, L + 0.1, y - 0.1, y + 0.95, -0.25, 0.1, 'n'); else q(m, 2.4, L, y - 0.3, y + 0.95, 0.05); m.look({ tex: 18, col: 0xd2d3ce, rough: 0.8, age: 0.8 }); slab(m, 2.4, L + 0.1, y - 0.28, y - 0.1, -0.25, 0.75, 'n')
      if (fine()) { m.look({ col: 0x3a4240, rough: 0.5, metal: 0.4 }); for (let i = 1; i < 21; i++) { const x = 2.6 + (L - 3) * i / 21; slab(m, x - 0.03, x + 0.03, y + 0.95, y + RH - 0.28, -0.25, -0.17, 'nbt') } if (k % 2) for (const x of [7.3 + k, 18.6, 27.4 - k]) ac(m, x, y - 0.1, 0.1) } }
    white(); slab(m, 2.4, L + 0.1, E - 0.28, E + 0.82, -0.25, 0.3, 'n'); q(m, L - 0.4, L, B0, E, 0); shops(m, 2.6, L, 1.1, B0 - 0.31, 8, 3, [0x7d1f24, 0x1f4d3a, 0xc18b22, 0x24416e, 0x5b2a55, 0x2c2c2c])
  })
  on(m, RIB[0], RIB[1], L => punched(m, 0, L, 0.5, E + 0.85, [[2, 4.2], [6.4, 8.6], [10.8, 13], [16.9, 18.2]], rows(B0, RH, 5, 1.05, 1.3), white, { seed: 71, d: 0.22 }))
  // guess: north and west sides
  on(m, RIB[2], RIB[3], L => punched(m, 0, L, 0.5, E + 0.85, [[2.5, 4.5], [8, 10], [13, 15]], rows(B0, RH, 5, 1.05, 1.3), white, { seed: 73 })); on(m, RIB[3], RIB[0], L => punched(m, 0, L, 0.5, E + 0.85, [[3, 5], [9, 11], [15, 17], [21, 23], [27, 29]], rows(B0, RH, 5, 1.05, 1.3), white, { seed: 75 }))
  const F = E - 0.1; parapet(m, RIB, F, E + 0.85, 0.25, WHITE, 0xa58f7c, 0xd6d6d0); const t = Math.atan2(2.3, 20.3) * 180 / Math.PI
  // the set-back top floor on the south-west with its worn sheet roof, the open terrace on the road side
  m.push().move(RIB[3][0], F, RIB[3][1]).turn(t); white(); m.box(6.6, 0, 20.5, 12, T - F + 1.6, 26, 'b'); m.look({ tex: 25, col: 0x8f8d87, rough: 0.7, metal: 0.3, age: 1 }); m.box(6.6, T - F + 1.6, 20.5, 12.8, 0.16, 26.8, ''); if (fine()) { m.glass(0x222a2e, 0.4, 0.5, 77, { spandrel: 0, joints: 0 }); for (let i = 0; i < 5; i++) m.quad([12.62, 0.9, 32 - i * 5], [12.62, 0.9, 30 - i * 5], [12.62, 2.3, 30 - i * 5], [12.62, 2.3, 32 - i * 5], i, 0, i + 0.8, 0.8) } m.pop()
  if (fine()) { tank(m, 565.5, F, 84); tank(m, 563.6, F, 83.8); tank(m, 566, F, 86.5, 0.6, 1.4, 0xe6e6e2); room(m, 562.5, F, 90, 3.4, 2.6, 3, WHITE, t) }
}
