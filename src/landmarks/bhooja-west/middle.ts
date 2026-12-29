import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { PANE } from '../../core/glass'
import { along, dist } from './frame'
import { type House, house, strip } from './house'
import { ac, board, curtain, face, fine, on, on4, PLASTER, type P, shed, slab, stair, tank, top, wall } from './kit'
/** Lumbini Avenue between the hospital row and the lane to Preston: the furniture house, three narrow blocks behind the motorcycle shop, the hotel and two rows of flats. Plans from the map, looks from picture 20 and street frames of January 2022. */
export const DAM: P[] = [[-901.8, 628], [-885.8, 635.2], [-882, 626.6], [-884, 616.5], [-886.4, 611.7], [-893.1, 608.7]], DY = 4.44, DT = DY + 16.6
/** Dark front in two folds under a flat frame: green band over the ground floor, picture window, two storeys of pale A-shaped struts, name above. */
export function damro(m: Mesher) {
  const [SW, SE, E1, E2, NE, NW] = DAM, g = PLASTER(0x8f8d88, 0.6), T = DT
  wall(m, NW, SW, DY - 1.5, T, PLASTER(0xc9c7bf, 0.7), { n: 5, f: 4, y: DY + 0.4, fh: 3.9, w: 1.4, s: 1.1, h: 1.3, seed: 101 }); wall(m, NE, NW, DY - 1.5, T, g, { n: 2, f: 4, y: DY + 0.4, fh: 3.9, w: 1.4, s: 1.1, h: 1.3, seed: 102 })
  // the south side is half house wall, half shop front: the wide fold with the name that one sees coming from the south
  const HALF = along(SW, SE, 7.6); wall(m, SW, HALF, DY - 1.5, T, PLASTER(0xd6d3c8, 0.6), { n: 2, f: 4, y: DY + 0.4, fh: 3.9, w: 1.6, s: 1, h: 1.4, seed: 103 })
  /** `name`: the big name at the top stands on the wide fold only. */
  const front = (A: P, B: P, name: boolean, seed: number) => on(m, A, B, L => {
    m.look({ tex: 23, col: 0x5c5650, rough: 0.5 }); face(m, 0, L, DY - 1.5, T - 0.8); curtain(m, 0.25, L - 0.25, DY, DY + 3.3, Math.max(2, Math.round(L / 1.6)), 1, 0.04, seed, { pane: PANE.greyGreen, rooms: ROOMS.shop, lit: 0.95, spandrel: 0.02, bar: 0x2b2d2f })
    board(m, 0, L, DY + 3.3, DY + 4.5, 0.05, 0x1f7a5c, name ? 'DAMRO' : '', 0xf2f2ec, 0.8); curtain(m, 0.3, L - 0.3, DY + 4.7, DY + 7.3, Math.max(1, Math.round(L / 3)), 1, 0.04, seed + 1, { pane: PANE.nearBlack, rooms: ROOMS.shop, lit: 0.9, spandrel: 0.02 }); curtain(m, 0.3, L - 0.3, DY + 7.7, T - 1, Math.max(2, Math.round(L / 1.4)), 2, 0.04, seed + 2, { pane: PANE.nearBlack })
    m.look({ tex: 23, col: 0xb3aca0, rough: 0.5 }); slab(m, 0, L, DY + 7.3, DY + 7.7, 0, 0.45); const n = Math.max(1, Math.round(L / 4)); for (let i = 0; i < n; i++) { const p = L / n, a = i * p + 0.25, b = (i + 0.5) * p, c = (i + 1) * p - 0.25; for (const [u, v] of [[a, b], [c, b]] as const) { const s = v > u ? 0.3 : -0.3, y0 = DY + 7.7, y1 = DY + 11.2; if (s > 0) m.quad([u, y0, 0.3], [u + s, y0, 0.3], [v + s / 2, y1, 0.3], [v - s / 2, y1, 0.3]); else m.quad([u + s, y0, 0.3], [u, y0, 0.3], [v - s / 2, y1, 0.3], [v + s / 2, y1, 0.3]) } }
    if (name && L > 9.5) board(m, 0.7, L - 0.7, DY + 11.5, DY + 13.3, 0.1, 0x4a443f, 'DAMRO', 0xe9e2cf, 1.3)
  })
  front(HALF, SE, true, 117); front(SE, E1, false, 105); front(E1, E2, true, 109); front(E2, NE, false, 113)
  m.look({ tex: 20, col: 0x9d9a94, rough: 0.9 }).cap(DAM, T - 0.8); m.look({ tex: 23, col: 0xcfcbc0, rough: 0.5 }); for (const [A, B] of [[SE, E1], [E1, E2], [E2, NE], [SW, SE], [NE, NW], [NW, SW]]) on(m, A, B, L => slab(m, -0.3, L + 0.3, T - 0.8, T, -0.9, 0.8, ''))
  if (fine()) { m.push().move(-893, T - 0.8, 620).turn(24); stair(m, 4, 5, 3, g); m.move(-2.8, 0, 4); tank(m); m.move(0, 0, -7); ac(m); m.pop() } else m.push().move(-893, T - 0.8, 620).turn(24).look(g).box(0, 0, 0, 4, 3, 5).pop()
}
/** The outline g-908_656 is three houses with gaps of 2.5 m: pale blue, pale rose with a blue sheet on the roof, and the shop house at the road corner. South side first. */
const G: P[] = [[-926.8, 655.6], [-897.2, 670.4], [-890, 656], [-919.6, 641.2]]; export const GY = 3.58
export const BLUE = strip(G, 0, 0.305), ROSE = strip(G, 0.36, 0.645), CORNER = strip(G, 0.7, 1)
const flats = (r: P[], y: number, lo: number, h: number, f: number, col: number, seed: number, o: Partial<House> = {}): House => ({ r, y, lo, h, f, c: PLASTER(col), seed, w: r.map((a, i) => { const L = dist(a, r[(i + 1) % r.length]), n = Math.max(1, Math.round(L / 3.4)); return { n, bal: (j: number, k: number) => k > 0 && j === (seed + i) % n, ...(i % 2 ? { w: 1.3 } : {}) } }), ...o })
export const blue = (m: Mesher) => { const L = dist(BLUE[0], BLUE[1]); house(m, { ...flats(BLUE, GY, 1.9, 18.6, 6, 0xc6d9e0, 201), w: [{ n: 2, w: 1.5, x0: 0.6, x1: L - 1.8 }, { n: 4, w: 1.1, flat: true }, { n: 3 }, { n: 4, w: 1.1, flat: true }], shop: [2], gf: 3.3 }, { tanks: 3 }) }
export const rose = (m: Mesher) => { house(m, { ...flats(ROSE, GY, 1.9, 18.6, 6, 0xe6d8cd, 211), w: [{ n: 2, w: 1.4 }, { n: 4, w: 1.1, flat: true }, { n: 3 }, { n: 4, w: 1.1, flat: true }], shop: [2], gf: 3.3 }, { tanks: 1, t: 0.72 }); on4(m, ROSE, GY + 18.6, at => at(0.45, 0.28, () => shed(m, 5.4, 6.4, 2.5, 0x3f7fb0, 0.3))) }
/** Shop house at the main road: black motorcycle shop in the street, two storeys of glass with name bands, grey side with white framed windows. */
export function corner(m: Mesher) {
  const [SW, SE, NE, NW] = CORNER, T = GY + 14, g = PLASTER(0xa3a5a4, 0.6), L0 = 1.9; wall(m, SW, SE, L0, T + 0.9, g, { n: 2, f: 4, y: GY + 0.2, fh: 3.45, w: 1.7, s: 0.9, h: 1.5, rim: 0xeeede8, seed: 221 }); wall(m, NW, SW, L0, T + 0.9, PLASTER(0xd9d8d2, 0.6), { n: 4, f: 4, y: GY + 0.2, fh: 3.45, w: 1.2, s: 1, h: 1.3, seed: 222 })
  const front = (A: P, B: P, main: boolean, seed: number) => on(m, A, B, L => {
    curtain(m, 0, L, GY, GY + 3.2, Math.round(L / 2), 1, 0.02, seed, { pane: PANE.nearBlack, rooms: ROOMS.shop, lit: 0.95, spandrel: 0.02, bar: 0x1d1e20 }); board(m, 0, L, GY + 3.2, GY + 4.6, 0, 0x1b1c1e); if (fine() && main) board(m, L * 0.3, L * 0.7, GY + 3.4, GY + 4.4, 0.1, 0x1b1c1e, 'JAWA YEZDI', 0xe9e7df, 0.65)
    curtain(m, 0, L, GY + 4.6, GY + 7.3, Math.round(L / 2.4), 1, 0.02, seed + 1, { pane: PANE.greyGreen, rooms: ROOMS.shop, lit: 0.85, spandrel: 0.02, bar: 0xe8e7e2 }); board(m, 0, L, GY + 7.3, GY + 8.6, 0.05, 0x7a5a3a); if (main) board(m, L * 0.05, L * 0.55, GY + 7.35, GY + 8.55, 0.16, 0x37322e, 'Scintilla', 0xf4f2ea, 0.85)
    curtain(m, 0, L, GY + 8.6, GY + 11.9, Math.round(L / 2.4), 1, 0.02, seed + 2, { pane: PANE.nearBlack, rooms: ROOMS.shop, lit: 0.7, spandrel: 0.02, bar: 0xe8e7e2 }); board(m, 0, L, GY + 11.9, GY + 13.1, 0.05, 0xf0efea); if (main) board(m, L * 0.05, L * 0.42, GY + 11.95, GY + 13.05, 0.16, 0xf0efea, 'SQUARES', 0x1f3f7a, 0.75)
    m.look(PLASTER(0xe9e8e2, 0.45)); face(m, 0, L, GY + 13.1, T + 0.9); for (const x of [0.02, L / 2 - 0.25, L - 0.52]) slab(m, x, x + 0.5, GY + 4.6, GY + 11.9, 0, 0.35, 'n'); m.look({ tex: 22, col: 0x55575a, rough: 0.4 }); face(m, 0, L, L0, GY)
  }); front(SE, NE, true, 231); front(NE, NW, false, 236)
  top(m, CORNER, T, 0.9, 0xd9d8d2); on4(m, CORNER, T, at => { at(0.45, 0.45, () => { stair(m, 4.6, 5.4, 3, PLASTER(0xc9c7c0, 0.6)); if (fine()) { m.push().move(-1, 3.14, 0); tank(m); m.pop() } }); if (fine()) { at(0.8, 0.2, () => ac(m)); at(0.8, 0.75, () => ac(m)) } })
}
/** Hotel: two bodies, white, the southern one higher; name over the door towards the lane. */
const H: P[] = [[-957.9, 661.4], [-939.7, 664.3], [-922.6, 636.3], [-947.7, 625.8]]
export const HOT = [strip(H, 0, 1, 0, 0.5), strip(H, 0, 1, 0.5, 1)], HY = 2.9
export function hotel(m: Mesher) {
  house(m, { ...flats(HOT[0], HY, 1.2, 20, 6, 0xe5e3dc, 241), w: [{ n: 5, w: 1.6, bal: (i, k) => k > 0 && i % 2 === 1 }, { n: 4, flat: true }, null, { n: 4, w: 1.4, flat: true }], gf: 3.8, shop: [0] }, { tanks: 3, acs: 5 }); house(m, { ...flats(HOT[1], HY, 1.2, 17.8, 5, 0xd3d5d3, 251), w: [null, { n: 4, flat: true }, { n: 7, w: 1.5, bal: (i, k) => k > 0 && i % 3 === 1 }, { n: 4, w: 1.4, flat: true }] }, { tanks: 3, acs: 5, s: 0.65 })
  on(m, HOT[0][0], HOT[0][1], L => { board(m, 1, L - 1, HY + 3.9, HY + 5, 0.03, 0x2a2440, 'HOTEL PREMIUM VEYRAJ SUITES', 0xf4e6c0, 0.62); m.look({ tex: 23, col: 0xc9c6bd, rough: 0.5 }); slab(m, L / 2 - 2.5, L / 2 + 2.5, HY + 3, HY + 3.3, 0.02, 2.2) }); on4(m, HOT[1], HY + 17.8, at => at(0.25, 0.5, () => shed(m, 7, 6, 2.5, 0xb9bdbd, 0.3)))
}
/** Three houses in a row beside the lane, north to south: white with rose bands, grey roof, and a taller white one with a front of level fins. */
const R1: P[] = [[-933.6, 752.1], [-922.4, 755.4], [-905.7, 713.6], [-917.7, 713]]; export const RY = 3.1
export const ROW1 = [strip(R1, 0, 1, 0, 0.4), strip(R1, 0, 1, 0.4, 0.68), strip(R1, 0, 1, 0.68, 1)]
export function row1(m: Mesher) {
  house(m, { ...flats(ROW1[0], RY, 1.7, 18.6, 6, 0xeceae5, 261), w: [{ n: 3, w: 1.3 }, { n: 4, w: 1.4, x0: 6 }, null, { n: 5, w: 1.2, flat: true }], shop: [1] }, { tanks: 2 }); on(m, ROW1[0][0], ROW1[0][1], L => { m.look({ col: 0xf4f3ee, rough: 0.6 }); if (fine()) for (let y = RY + 4; y < RY + 18.4; y += 0.8) slab(m, L - 3.4, L - 0.3, y, y + 0.12, 0, 0.5) }); on(m, ROW1[0][1], ROW1[0][2], () => { m.look({ col: 0xf4f3ee, rough: 0.6 }); if (fine()) for (let y = RY + 4; y < RY + 18.4; y += 0.8) slab(m, 0.3, 5.4, y, y + 0.12, 0, 0.5) })
  house(m, { ...flats(ROW1[1], RY, 1.7, 15.2, 5, 0xc6c4bd, 271), w: [null, { n: 3, bal: (i, k) => k > 0 && i !== 1 }, null, { n: 3, flat: true }], shop: [1] }, { tanks: 2 })
}
export function row1b(m: Mesher) { house(m, { ...flats(ROW1[2], RY, 1.7, 17.4, 6, 0xece5de, 281), w: [null, { n: 3, bal: (i, k) => k > 0 && i === 1 }, { n: 3 }, { n: 3, flat: true }], shop: [1], band: 0xd9b3a6 }, { tanks: 1 }); on4(m, ROW1[2], RY + 17.4, at => at(0.7, 0.3, () => { m.look({ tex: 25, col: 0xa8483c, rough: 0.5 }).box(0, 0, 0, 3, 1.7, 3) })) }
/** Long row further west, three houses: light with a blue edge, orange-brown, peach. */
const R2: P[] = [[-1033, 704], [-1015.5, 711.8], [-994.4, 654.1], [-1008.6, 644.5]]; export const OY = 2.15
export const ROW2 = [strip(R2, 0, 1, 0, 0.3), strip(R2, 0, 1, 0.3, 0.62), strip(R2, 0, 1, 0.62, 1)]
export function row2(m: Mesher) { const w: House['w'] = [{ n: 4 }, { n: 5, bal: (i, k) => k > 0 && i === 2 }, null, { n: 5, flat: true }]; house(m, { ...flats(ROW2[0], OY, 1, 18.6, 6, 0xe0b08c, 301), w, shop: [1], band: 0xb8573a }, { tanks: 2 }); house(m, { ...flats(ROW2[1], OY, 1, 16.6, 5, 0xb9694a, 311), w: [null, w[1], null, w[3]], shop: [1], band: 0xe3cdb8 }, { tanks: 2, acs: 2 }) }
export function row2b(m: Mesher) { house(m, { ...flats(ROW2[2], OY, 1, 18.6, 6, 0xe7e2d6, 321), w: [null, { n: 6, bal: (i, k) => k > 0 && i % 4 === 1 }, { n: 4 }, { n: 6, flat: true }], shop: [1], band: 0x8fb9cb }, { tanks: 3 }); on4(m, ROW2[2], OY + 18.6, at => at(0.68, 0.7, () => shed(m, 6, 7, 2.4, 0x8fb4c6, 0.3))) }
/** Office house with a white sheet over the whole roof. */
export const OFF: P[] = [[-957.8, 789], [-949, 797.8], [-938.6, 782.6], [-945, 776.2]], FY = 2
export function office(m: Mesher) { house(m, { ...flats(OFF, FY, 0.9, 20, 6, 0xe3e3df, 331), w: [{ n: 4, w: 1.8, rooms: ROOMS.office }, { n: 5, w: 1.8, rooms: ROOMS.office }, { n: 2, flat: true }, { n: 5, w: 1.3, flat: true }], shop: [0, 1], gf: 3.6, band: 0xb9bfc2 }, { tanks: 0, acs: 4 }); on4(m, OFF, FY + 20, at => { at(0.52, 0.5, () => shed(m, 10.6, 15, 2.2, 0xe9ebea, 0.6)) }) }
