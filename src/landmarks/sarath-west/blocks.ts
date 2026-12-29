// The dark glass office (map label Humac Solutions), Block D's two towers and Sun City's club house. Plans, levels and bays solved from the owner's pictures 37, 39 and 40, +-3 m; sides that no picture shows are marked.
import { PANE } from '../../core/glass'
import type { Mesher } from '../../core/mesh'
import { ROOMS } from '../../core/mesh'
import { words } from '../../build/letters'
import { fine, on, type P, parapet, q, slab } from '../kc-around/frame'
import { room, tank } from '../kc-around/kit'
import { type Edge, row } from './rows'
const WHITE = 0xe0e0de
export const OFFICE: readonly P[] = [[-2131, -2283], [-2107, -2277], [-2105, -2291], [-2062, -2287], [-2059, -2328], [-2103, -2328.5], [-2112, -2319], [-2129, -2293]]
const OF = 33.3 + 4.2, OH = 3.2, ON = 13, OT = OF + ON * OH
/** Bands of the office: white wall with rows of windows between x0 and x1. */
function white(m: Mesher, x0: number, x1: number, seed: number, z = 0) {
  m.look({ tex: 18, col: WHITE, rough: 0.8, age: 0.55 }); if (!fine()) { q(m, x0, x1, 32, OT, z, x0, 32); m.glass(...PANE.nearBlack, 0.5, seed, { spandrel: 0.45, rooms: ROOMS.office, joints: 1 }); q(m, x0 + 0.5, x1 - 0.5, OF, OT, z + 0.04, 0, 0, Math.round((x1 - x0) / 1.8), ON); return }
  m.glass(...PANE.nearBlack, 0.5, seed, { spandrel: 0.05, rooms: ROOMS.office, joints: 1 }); q(m, x0 + 0.4, x1 - 0.4, OF, OT, z - 0.45, 0, 0, Math.max(1, Math.round((x1 - x0) / 1.8)), ON)
  m.look({ tex: 18, col: WHITE, rough: 0.8, age: 0.55 }); slab(m, x0, x0 + 0.4, 32, OT, z - 0.45, z, 'nbtw'); slab(m, x1 - 0.4, x1, 32, OT, z - 0.45, z, 'nbte')
  q(m, x0 + 0.4, x1 - 0.4, 32, OF - 0.35, z, x0, 32); for (let k = 0; k < ON; k++) { const y = OF + k * OH; slab(m, x0 + 0.4, x1 - 0.4, y - 0.35, y + 0.95, z - 0.45, z, 'new') }
}
const black = (m: Mesher, x0: number, x1: number, seed: number, z = 0) => { m.glass(...PANE.nearBlack, 0.4, seed, { spandrel: 0.24, rooms: ROOMS.office, joints: 1 }); q(m, x0, x1, 32, OT, z, 0, -1.3, Math.round((x1 - x0) / 1.5), ON) }
export function office(m: Mesher, i: number) {
  on(m, OFFICE[i], OFFICE[(i + 1) % OFFICE.length], L => {
    if (i === 0) black(m, 0, L, 5)
    else if (i === 2) { // the south front: two deep dark recesses in the white frame
      let x = 0; for (const [w, kind] of [[9.3, 1], [11, 0], [15.2, 1], [L - 35.5, 0]]) { const d = fine() ? -1.6 : 0.02; if (kind) { black(m, x, x + w, 7 + x, d); if (fine()) { m.look({ tex: 18, col: WHITE, rough: 0.8, age: 0.5 }); m.quad([x, 32, 0], [x, 32, d], [x, OT, d], [x, OT, 0]); m.quad([x + w, 32, d], [x + w, 32, 0], [x + w, OT, 0], [x + w, OT, d]) } } else white(m, x, x + w, 9 + x); x += w }
    } else if (i === 1) { white(m, 0, L * 0.7, 11); black(m, L * 0.7, L, 12) } else if (i === 3) { black(m, 0, L * 0.45, 13); white(m, L * 0.45, L, 14) } else white(m, 0, L, 15 + i) // guess: north and west sides
    m.look({ tex: 23, col: 0xe6e5e1, rough: 0.5, age: 0.4 }); slab(m, -0.3, L + 0.3, OT, OT + 2.3, 0, fine() ? 0.35 : 0.1, 'n')
  })
}
export function officeRoof(m: Mesher) {
  m.look({ tex: 23, col: 0xc9c8c4, rough: 0.6, age: 0.5 }).cap(OFFICE, OT, false)
  parapet(m, OFFICE, OT + 1.2, OT + 2.3, 0.35, 0xdcdbd7, 0xd6d4ce); room(m, -2090, OT + 1.2, -2309, 16, 3.6, 9, 0xd9d8d4, 5); room(m, -2084, OT + 1.2, -2298, 5, 2.6, 4, 0xe2e1dd, 5); if (!fine()) return
  for (let k = 0; k < 4; k++) tank(m, -2110 + k * 2.2, OT + 1.2, -2313, 0.9, 1.9)
  m.look({ tex: 28, col: 0x9aa0a2, rough: 0.5, metal: 0.6 }); for (let k = 0; k < 5; k++) m.box(-2074 + (k % 3) * 3.2, OT + 1.6, -2318 + Math.floor(k / 3) * 3.4, 2.2, 1.5, 1.4, '')
}
/** Block D: ground floor for cars, 15 storeys of 2.9 m. The west tower stands over the mapped lane (OSM way 1456198989), so its ground floor is open there. */
export const DF = 36.8, DH = 2.9, DN = 15, DT = DF + DN * DH
export const DE = row([[-1983, -2274, -1983, -2286], [-1983, -2289, -1983, -2300.5], [-1983, -2303, -1983, -2314], [-1983, -2316.5, -1983, -2326], [-1984, -2327, -1996.5, -2327], [-1999.5, -2327, -2012, -2327], [-2013, -2326, -2013, -2315], [-2013, -2312.5, -2013, -2302], [-2013, -2299.5, -2013, -2289.5], [-2013, -2287, -2013, -2279], [-2012, -2278, -1999.5, -2276], [-1996.5, -2275.5, -1984, -2273.3]], 2.2)
export const DW = row([[-2022, -2286, -2022, -2296], [-2022, -2298.5, -2022, -2308], [-2022, -2310.5, -2022, -2318], [-2022, -2320.5, -2022, -2327], [-2023, -2328, -2034.5, -2328], [-2037.5, -2328, -2049, -2328], [-2050, -2327, -2050, -2317], [-2050, -2314.5, -2050, -2304], [-2050, -2301.5, -2050, -2292], [-2050, -2289.5, -2050, -2286], [-2049, -2285, -2037.5, -2285], [-2034.5, -2285, -2023, -2285]], 2.2)
/** Lane under the west tower: middle at the south and north face. */
export const LANE: readonly [P, P] = [[-2038.3, -2284], [-2033.1, -2329]]
export function flat(m: Mesher, e: Edge, i: number) {
  on(m, e.a, e.b, L => {
    const wall = (x0: number, x1: number, col = WHITE, top = DT + 1) => { m.look({ tex: 18, col, rough: 0.88, age: 0.75 }); q(m, x0, x1, DF - 0.4, top, 0, x0, DF) }
    if (e.kind !== 'front' || L < 4.5) { wall(0, L, e.kind === 'back' ? 0x8f8e8c : WHITE); if (e.kind === 'back' && fine()) { m.look({ col: 0xb5b2aa, rough: 0.6, age: 0.8 }); for (const x of [0.35, 0.6]) m.bar([L * x, DF, 0.12], [L * x, DT, 0.12], 0.06, 0.06, 4) } return }
    const w = 1.9, d = 1.3, mid = (L + w) / 2; if (!fine()) { wall(0, L); m.glass(0x20262a, 0.3, 0.5, i, { spandrel: 0.42, rooms: ROOMS.flat, joints: 1 }); q(m, w, L - 0.3, DF, DT, 0.04, 0, 0, 4, DN); return }
    wall(0, w); wall(L - 0.3, L); m.look({ tex: 18, col: 0xd2d1ce, rough: 0.88, age: 0.75 }); q(m, mid - 0.2, mid + 0.2, DF - 0.13, DT - 0.3, 0, 0, DF); m.look({ tex: 18, col: WHITE, rough: 0.88, age: 0.75 }); q(m, w, L - 0.3, DT - 0.3, DT + 1, 0, 0, DT); q(m, w, L - 0.3, DF - 0.4, DF - 0.13, 0, 0, DF)
    m.glass(0x20262a, 0.32, 0.45, i, { spandrel: 0, rooms: ROOMS.flat, joints: 0 }); for (let k = 0; k < DN; k++) q(m, 0.55, 1.45, DF + k * DH + 1, DF + k * DH + 2.2, 0.02, 0.1, k + 0.15, 0.6, k + 0.8)
    m.glass(0x1d2326, 0.3, 0.5, i + 40, { spandrel: 0.2, rooms: ROOMS.flat, joints: 1 }); q(m, w, L - 0.3, DF, DT, -d, 0, 0, 5, DN)
    m.look({ tex: 18, col: 0xb1afab, rough: 0.9, age: 0.8 }); for (const x of [w, mid + 0.2]) m.quad([x, DF, 0], [x, DF, -d], [x, DT, -d], [x, DT, 0]); for (const x of [mid - 0.2, L - 0.3]) m.quad([x, DF, -d], [x, DF, 0], [x, DT, 0], [x, DT, -d])
    for (const [a, b] of [[w, mid - 0.2], [mid + 0.2, L - 0.3]]) for (let k = 0; k < DN; k++) {
      const y = DF + k * DH, shut = (k * 7 + i * 3 + Math.round(a)) % 6 === 0; m.look({ tex: 18, col: 0xe6e6e4, rough: 0.86, age: 0.75 }); m.quad([a, y - 0.15, -d], [b, y - 0.15, -d], [b, y - 0.15, 0.2], [a, y - 0.15, 0.2]); q(m, a, b, y - 0.15, y + 0.95, 0.2, a, y); m.quad([a, y + 0.95, 0.2], [b, y + 0.95, 0.2], [b, y + 0.95, 0.06], [a, y + 0.95, 0.06])
      if (shut) { m.glass(0x3a4448, 0.4, 0.5, k + i, { spandrel: 0, rooms: ROOMS.flat, joints: 2 }); q(m, a, b, y + 0.95, y + DH - 0.15, 0.08, 0, 0, 4, 1) } // some flats have glazed their balcony, as in picture 40
    }
  })
}
const inLane = (z: number) => LANE[0][0] + (LANE[1][0] - LANE[0][0]) * (z - LANE[0][1]) / (LANE[1][1] - LANE[0][1])
/** Ground floor: walled car park set back behind pillars; two halves beside the lane under the west tower. */
export function ground(m: Mesher, west: boolean) {
  const f = 32.4, y = DF - 0.4, box = (p: readonly P[]) => { m.look({ tex: 18, col: 0x77746e, rough: 0.95, age: 0.85 }); m.wall(p, f, y, true) }; m.look({ tex: 20, col: 0x8a8782, rough: 0.95, age: 0.8 }).cap((west ? DW : DE).ring, y, false)
  if (west) { box([[-2048.6, -2286.4], [inLane(-2286.4) - 3.4, -2286.4], [inLane(-2326.6) - 3.4, -2326.6], [-2048.6, -2326.6]]); box([[inLane(-2286.4) + 3.4, -2286.4], [-2023.4, -2286.4], [-2023.4, -2326.6], [inLane(-2326.6) + 3.4, -2326.6]]) } else box([[-2011.6, -2279.6], [-1984.6, -2275.6], [-1984.6, -2325.6], [-2011.6, -2325.6]])
  if (!fine()) return
  m.look({ tex: 18, col: 0xd6d4cf, rough: 0.88, age: 0.8 }); for (const e of (west ? DW : DE).edges) if (e.kind === 'front') for (const t of [0.06, 0.5, 0.94]) { const x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t, s = Math.abs(e.b[1] - e.a[1]) > Math.abs(e.b[0] - e.a[0]), o = (s ? (e.b[1] < e.a[1] ? -1 : 1) : (e.b[0] > e.a[0] ? -1 : 1)) * 0.35; if (west && Math.abs(x - inLane(z)) < 3.6) continue; m.box(x + (s ? o : 0), f, z + (s ? 0 : o), 0.6, y - f, 0.6, 'bt') }
}
export function flatRoof(m: Mesher, west: boolean) {
  const r = (west ? DW : DE).ring, x = west ? -2036 : -1998; m.look({ tex: 20, col: 0x9a968e, rough: 0.92, age: 0.85 }).cap(r, DT); if (fine()) m.look({ tex: 18, col: 0xc4c2bd, rough: 0.88, age: 0.8 }).wall([...r].reverse(), DT, DT + 1, true)
  for (const [i, z] of [-2283, -2295, -2307, -2318].entries()) { room(m, x + (i % 2 ? 5.7 : -4.8), DT, west ? z - 7.4 + i : z - 1.2, 7, i % 2 ? 2.6 : 3.8, 4.5, 0xc9c7c2); if (fine()) for (let k = 0; k < 3; k++) tank(m, x + (i % 2 ? -6 : 3) + k * 2, DT, west ? z - 7.4 + i : z - 1.2, 0.75, 1.6, k === 1 ? 0xe4e4e0 : 0x24282b) }
  if (!west) { m.push().move(-1983.6, 0, -2316).turn(-90); m.look({ col: 0x9aa0a2, rough: 0.5, metal: 0.5 }); if (fine()) for (const a of [0, 4.6, 9.2]) m.bar([a, DT, -0.2], [a, DT + 4, -0.2], 0.07, 0.07, 4); m.look({ col: 0x2a5f96, rough: 0.5, glow: 0.7 }); if (fine()) words(m, 'ASIAN', 4.6, DT + 1.8, 0, 2, { mid: true, d: 0.1, back: true }); m.pop() }
}
/** Club house, map label The Oasis: a beige box of stepped height with a round open end to the east (four decks). The mapped road leaves less room than the picture shows, so the round end is smaller. */
export const CLUB: readonly P[] = [[-2176, -2308], [-2163, -2308], [-2158.5, -2314], [-2158.5, -2320], [-2164, -2320], [-2164, -2352], [-2176, -2352]]
export const DRUM: readonly P[] = Array.from({ length: 11 }, (_, k) => { const a = Math.PI / 2 - Math.PI * k / 10; return [-2164 + 9.6 * Math.cos(a), -2332 + 9.6 * Math.sin(a)] as P })
const BEIGE = 0xa89a88
export function club(m: Mesher) {
  const f = 31, t = 52; m.look({ tex: 18, col: BEIGE, rough: 0.88, age: 0.6 }); m.wall(CLUB, f, t, true); parapet(m, CLUB, t - 1, t, 0.25, BEIGE, 0x4f8f78)
  m.look({ tex: 18, col: BEIGE, rough: 0.88, age: 0.55 }).box(-2170, t - 1, -2331, 11, 7, 20, 'b'); m.look({ tex: 20, col: 0x8d8a84, rough: 0.9, age: 0.8 }).box(-2170, t + 6, -2331, 11.5, 0.2, 20.5, '')
  for (const [a, b] of [[CLUB[0], CLUB[1]], [CLUB[1], CLUB[2]]]) on(m, a, b, L => {
    m.look({ tex: 23, col: 0xb9bcbb, rough: 0.6, age: 0.6 }); slab(m, 0.6, L - 0.3, 36, 46, 0, 0.15, 'n'); m.look({ tex: 18, col: 0xd9d5cc, rough: 0.8, age: 0.5 }); slab(m, 0, L, 46.2, 46.7, 0, 0.3, 'n'); if (!fine()) return
    m.glass(0x20262a, 0.35, 0.6, 3, { spandrel: 0, rooms: ROOMS.lobby, joints: 1 }); q(m, L * 0.25, L * 0.75, 32.2, 34.8, 0.03, 0, 0, 4, 0.9); q(m, L * 0.3, L * 0.6, 48, 49.6, 0.03, 0, 1, 2, 1.8)
  })
  if (fine()) { on(m, [-2175.5, -2321], [-2164.5, -2321], L => { m.look({ col: 0x4a4039, rough: 0.5, glow: 0.6 }); words(m, 'THE OASIS', L / 2, t + 3, 0.03, 1.1, { mid: true, d: 0.08 }) }); on(m, CLUB[6], CLUB[0], L => { m.glass(0x20262a, 0.35, 0.5, 8, { spandrel: 0, rooms: ROOMS.office, joints: 0 }); for (let k = 0; k < 5; k++) for (let j = 0; j < 9; j++) q(m, 2 + j * (L - 4) / 9, 3.6 + j * (L - 4) / 9, 32.8 + k * 3.7, 34.4 + k * 3.7, 0.03, j, k + 0.1, j + 0.8, k + 0.75) }) } // guess: windows of the west side
  m.look({ tex: 18, col: 0x5a554e, rough: 0.95, age: 0.8 }); m.wall(DRUM.map(p => [-2164 + (p[0] + 2164) * 0.8, -2332 + (p[1] + 2332) * 0.8] as P), f, 44.4)
  m.look({ tex: 18, col: BEIGE, rough: 0.88, age: 0.65 }); for (const y of [31, 35.1, 38.3, 41.5]) { const h = y < 32 ? 2 : 1.2; m.wall(DRUM, y, y + h); if (fine()) { m.cap([...DRUM], y + h); if (y > 32) m.cap([...DRUM], y, false) } }
  m.wall(DRUM, 44.4, 45.6); m.look({ tex: 23, col: 0xd8d6d0, rough: 0.6, age: 0.6 }).cap([...DRUM], 45.6); m.look({ tex: 18, col: BEIGE, rough: 0.88, age: 0.6 }); if (fine()) for (let k = 0; k < DRUM.length; k += 2) m.box(-2164 + (DRUM[k][0] + 2164) * 0.96, 31, -2332 + (DRUM[k][1] + 2332) * 0.96, 0.6, 13.6, 0.6, 'bt')
}
